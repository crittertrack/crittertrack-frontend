import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Check, Circle, Loader2, Mars, Venus } from 'lucide-react';
import apiClient from '../../../utils/apiClient';
import DatePicker from '../../DatePicker';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import { formatDate, formatDateShort } from '../../../utils/dateFormatter';
import { getDateLocale } from '../../../utils/dateLocale';
import { isDeadStatus } from '../../../utils/constants';
import { currentUserId } from '../../../utils/offlineUser';
import { fallingBehind, fromGrams, readingsOf, readWeight, unitOf, WEIGHT_UNITS, withWeight } from '../../../utils/litterWeights';
import { Panel } from './ui';

const today = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const DAY = 86400000;
const SIZE = { height: 240, left: 52, right: 12, top: 14, bottom: 30 };

const Growth = ({ pups, behind, selected, onSelect, show }) => {
    const { t } = useTranslation();
    // Drawn at its real width, so that the text stays readable on a phone.
    const box = useRef(null);
    const [width, setWidth] = useState(600);
    useEffect(() => {
        const measure = () => { if (box.current?.clientWidth) setWidth(box.current.clientWidth); };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, []);
    const points = pups.flatMap((pup) => pup.readings);
    const times = points.map((point) => new Date(point.date).getTime());
    const [from, to] = [Math.min(...times), Math.max(...times)];
    if (!points.length || from === to) return <p ref={box} className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('litters.details.weights.chartLater')}</p>;
    const highest = Math.max(...points.map((point) => point.grams)) * 1.05;
    const { height, left, right, top, bottom } = SIZE;
    const x = (date) => left + ((new Date(date).getTime() - from) / (to - from)) * (width - left - right);
    const y = (grams) => height - bottom - (grams / highest) * (height - top - bottom);
    const days = [...new Set(points.map((point) => point.date))].sort();
    const step = Math.max(1, Math.ceil(days.length / Math.max(2, Math.floor(width / 110))));
    // The one that is looked at comes last, so that it lies on top.
    const order = [...pups].sort((a, b) => (a.id === selected) - (b.id === selected) || !!behind[a.id] - !!behind[b.id]);
    const colour = (id) => (id === selected ? 'text-blue-600 dark:text-blue-400' : behind[id] ? 'text-amber-600 dark:text-amber-400' : 'text-gray-400 dark:text-gray-500');
    return (
        <div ref={box}>
        <svg width={width} height={height} className="block max-w-full" role="img" aria-label={t('litters.details.weights.chart')}>
            {[0, 0.5, 1].map((part) => (
                <g key={part} className="text-gray-500 dark:text-dark-text-muted">
                    <line x1={left} x2={width - right} y1={y(highest * part)} y2={y(highest * part)} stroke="currentColor" strokeOpacity="0.25" />
                    <text x={left - 6} y={y(highest * part)} dy="0.32em" textAnchor="end" fontSize="12" fill="currentColor">{show(highest * part, 1)}</text>
                </g>
            ))}
            {days.filter((day, index) => index % step === 0).map((day) => (
                <text key={day} x={x(day)} y={height - 8} textAnchor={x(day) > width - 60 ? 'end' : 'middle'} fontSize="12" fill="currentColor" className="text-gray-500 dark:text-dark-text-muted">
                    {new Date(`${day}T00:00:00`).toLocaleDateString(getDateLocale(), { day: 'numeric', month: 'short' })}
                </text>
            ))}
            {order.map(({ id, name, readings }) => (
                <g key={id} className={`${colour(id)} cursor-pointer`} onClick={() => onSelect(id)}>
                    <polyline points={readings.map((point) => `${x(point.date)},${y(point.grams)}`).join(' ')} fill="none" stroke="transparent" strokeWidth="14" />
                    <polyline points={readings.map((point) => `${x(point.date)},${y(point.grams)}`).join(' ')} fill="none" stroke="currentColor" strokeWidth={id === selected ? 3 : 2} strokeLinejoin="round" />
                    {readings.map((point) => (
                        <circle key={point.date} cx={x(point.date)} cy={y(point.grams)} r="4" fill="currentColor">
                            <title>{`${name}\n${formatDate(point.date)}: ${show(point.grams)}`}</title>
                        </circle>
                    ))}
                </g>
            ))}
        </svg>
        </div>
    );
};

const SexIcon = ({ gender }) => (gender === 'Male' ? <Mars size={14} className="shrink-0 text-blue-500" /> : gender === 'Female' ? <Venus size={14} className="shrink-0 text-pink-500" /> : <Circle size={12} className="shrink-0 text-gray-400" />);

// All pups of a litter under each other: type a weight, press Enter, next.
const WeightsTab = ({ litterId, birthDate, offspring, onSaved, onAddOffspring }) => {
    const { t } = useTranslation();
    const [date, setDate] = useState(today);
    const [unit, setUnit] = useState(() => unitOf(offspring.find((animal) => readingsOf(animal).length)));
    const [typed, setTyped] = useState({});
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);
    const [selected, setSelected] = useState(null);
    const inputs = useRef([]);

    const me = currentUserId();
    // Only the full record of an own animal can be changed; for others the server leaves things out.
    const mine = offspring.filter((animal) => animal.id_public && (String(animal.creatorId || '') === me || animal.isCoOwner) && !animal.isPrivate);
    const alive = mine.filter((animal) => !isDeadStatus(animal.status));
    const pups = useMemo(() => offspring.map((animal) => ({ id: animal.id_public, name: formatAnimalDisplayName(animal), readings: readingsOf(animal) })).filter((pup) => pup.readings.length), [offspring]);
    const behind = useMemo(() => fallingBehind(offspring.filter((animal) => !isDeadStatus(animal.status)), birthDate), [offspring, birthDate]);
    const number = (value) => value.toLocaleString(getDateLocale(), { maximumFractionDigits: 2, useGrouping: false });
    const show = (grams, digits) => `${number(digits ? parseFloat(fromGrams(grams, unit).toFixed(digits)) : fromGrams(grams, unit))} ${unit}`;

    if (!offspring.length) {
        return (
            <div className="py-8 text-center space-y-3">
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('litters.details.weights.noOffspring')}</p>
                <button type="button" onClick={onAddOffspring} className="px-4 py-2 rounded-lg bg-primary dark:bg-dark-primary text-black text-sm font-medium">{t('litters.details.weights.toOffspring')}</button>
            </div>
        );
    }

    const savedOn = (animal) => readingsOf(animal).find((reading) => reading.date === date);
    const valueOf = (animal) => typed[animal.id_public] ?? (savedOn(animal) ? number(fromGrams(savedOn(animal).grams, unit)) : '');
    const isWrong = (animal) => readWeight(typed[animal.id_public]) === null;
    const isSaved = (animal) => !!savedOn(animal) && readWeight(typed[animal.id_public]) === fromGrams(savedOn(animal).grams, unit);
    const changed = alive.filter((animal) => String(typed[animal.id_public] ?? '').trim() !== '' && (isWrong(animal) || !isSaved(animal)));
    const wrong = changed.filter(isWrong);

    const save = async (event) => {
        event.preventDefault();
        if (!changed.length || wrong.length || saving) return;
        setSaving(true);
        setMessage(null);
        // Someone else, or another device, may have added a weight since this page was opened.
        let current = offspring;
        try {
            const { data } = await apiClient.get(`/litters/${encodeURIComponent(litterId)}/offspring`);
            if (Array.isArray(data)) current = data;
        } catch { /* without a newer answer, what is on the page counts */ }
        const failed = {};
        for (const animal of changed) {
            const id = animal.id_public;
            try {
                const latest = current.find((item) => item.id_public === id) || animal;
                await apiClient.put(`/animals/${encodeURIComponent(id)}`, withWeight(latest, { date, weight: readWeight(typed[id]), unit }));
            } catch (error) {
                console.error('[WeightsTab] Failed to save a weight:', error);
                failed[id] = typed[id];
            }
        }
        const count = changed.length - Object.keys(failed).length;
        if (count) { await onSaved?.(); window.dispatchEvent(new Event('animals-changed')); }
        setTyped(failed);
        setSaving(false);
        const names = changed.filter((animal) => failed[animal.id_public] !== undefined).map(formatAnimalDisplayName).join(', ');
        setMessage(names ? { error: true, text: t('litters.details.weights.failed', { names }) } : { text: t('litters.details.weights.saved', { count }) });
    };

    const next = (event, index) => {
        if (event.key !== 'Enter') return;
        const following = inputs.current.slice(index + 1).find(Boolean);
        if (!following) return; // the last one: Enter saves
        event.preventDefault();
        following.focus();
        following.select();
    };

    const lastText = (animal) => {
        const [last, before] = readingsOf(animal).reverse();
        if (!last) return t('litters.details.weights.never');
        const text = `${show(last.grams)} · ${formatDateShort(last.date)}`;
        if (!before) return text;
        const difference = last.grams - before.grams;
        const days = Math.round((new Date(last.date) - new Date(before.date)) / DAY);
        return `${text} · ${t('litters.details.weights.change', { count: days, change: `${difference > 0 ? '+' : difference < 0 ? '−' : ''}${show(Math.abs(difference))}` })}`;
    };
    const warning = (id) => behind[id] && t(`litters.details.weights.${behind[id].kind}`, { percent: behind[id].percent });
    const days = [...new Set(pups.flatMap((pup) => pup.readings.map((reading) => reading.date)))].sort().reverse();
    const field = 'border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-surface text-gray-900 dark:text-dark-text';
    const chosen = pups.find((pup) => pup.id === selected);

    return (
        <div className="space-y-4">
            {alive.length > 0 ? (
                <form onSubmit={save} noValidate>
                    <Panel title={t('litters.details.weights.title')}>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary mb-3">{t('litters.details.weights.hint')}</p>
                        <div className="flex flex-wrap items-end gap-3 mb-2">
                            <label className="text-sm text-gray-700 dark:text-dark-text">
                                <span className="block mb-1">{t('litters.details.weights.date')}</span>
                                <DatePicker value={date} maxDate={new Date()} onChange={(event) => { setDate(event.target.value || today()); setTyped({}); setMessage(null); }} className={`${field} px-2 py-1.5 w-32`} />
                            </label>
                            <label className="text-sm text-gray-700 dark:text-dark-text">
                                <span className="block mb-1">{t('litters.details.weights.unit')}</span>
                                <select value={unit} onChange={(event) => setUnit(event.target.value)} className={`${field} px-2 py-1.5`}>
                                    {WEIGHT_UNITS.map((value) => <option key={value} value={value}>{value}</option>)}
                                </select>
                            </label>
                        </div>
                        <ul className="divide-y divide-gray-100 dark:divide-dark-border">
                            {alive.map((animal, index) => {
                                const id = animal.id_public;
                                const name = formatAnimalDisplayName(animal);
                                const bad = wrong.includes(animal);
                                return (
                                    <li key={id} className="py-2 flex items-center gap-3">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900 dark:text-dark-text"><SexIcon gender={animal.gender} /><span className="truncate">{name}</span></div>
                                            <div className="text-xs text-gray-600 dark:text-dark-text-secondary">{lastText(animal)}</div>
                                            {warning(id) && <div className="mt-0.5 flex items-start gap-1 text-xs text-amber-700 dark:text-amber-400"><AlertTriangle size={13} className="shrink-0 mt-px" />{warning(id)}</div>}
                                        </div>
                                        <input
                                            ref={(element) => { inputs.current[index] = element; }}
                                            type="text" inputMode="decimal" autoComplete="off" enterKeyHint={index < alive.length - 1 ? 'next' : 'done'}
                                            aria-label={t('litters.details.weights.weightOf', { name })} aria-invalid={bad}
                                            value={valueOf(animal)} disabled={saving}
                                            onChange={(event) => { setTyped((old) => ({ ...old, [id]: event.target.value })); setMessage(null); }}
                                            onFocus={(event) => event.target.select()} onKeyDown={(event) => next(event, index)}
                                            className={`${field} w-24 shrink-0 px-2 py-2 text-right text-base ${bad ? '!border-red-500' : ''}`}
                                        />
                                        <span className="w-5 shrink-0 text-sm text-gray-500 dark:text-dark-text-muted">{unit}</span>
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                            <button type="submit" disabled={!changed.length || !!wrong.length || saving} className="px-4 py-2 rounded-lg bg-primary dark:bg-dark-primary text-black text-sm font-medium flex items-center gap-1.5 disabled:opacity-50">
                                {saving && <Loader2 size={14} className="animate-spin" />}{t('litters.details.weights.save')}
                            </button>
                            {wrong.length > 0 && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{t('litters.details.weights.notNumber')}</p>}
                            {message && <p role={message.error ? 'alert' : 'status'} className={`flex items-center gap-1 text-sm ${message.error ? 'text-red-600 dark:text-red-400' : 'text-green-700 dark:text-green-400'}`}>{!message.error && <Check size={14} />}{message.text}</p>}
                        </div>
                    </Panel>
                </form>
            ) : <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('litters.details.weights.noneAlive')}</p>}

            {pups.length > 0 && (
                <Panel title={t('litters.details.weights.growth')}>
                    <Growth pups={pups} behind={behind} selected={selected} onSelect={(id) => setSelected((old) => (old === id ? null : id))} show={show} />
                    <p className="mt-1 text-sm text-gray-600 dark:text-dark-text-secondary">{chosen ? <strong className="text-blue-700 dark:text-blue-400">{chosen.name}</strong> : t('litters.details.weights.choose')}</p>
                    <div className="mt-3 overflow-x-auto">
                        <table className="text-sm text-gray-900 dark:text-dark-text whitespace-nowrap">
                            <thead>
                                <tr className="text-left text-gray-600 dark:text-dark-text-secondary">
                                    <th className="py-1 pr-4 font-medium">{t('litters.details.weights.pup')}</th>
                                    {days.map((day) => <th key={day} className="py-1 pr-4 font-medium text-right">{formatDateShort(day)}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {pups.map((pup) => (
                                    <tr key={pup.id} className={`border-t border-gray-100 dark:border-dark-border ${pup.id === selected ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
                                        <td className="py-1.5 pr-4">
                                            <button type="button" aria-pressed={pup.id === selected} onClick={() => setSelected((old) => (old === pup.id ? null : pup.id))} className="underline decoration-dotted flex items-center gap-1">
                                                <span className="max-w-[8rem] sm:max-w-xs truncate">{pup.name}</span>{behind[pup.id] && <AlertTriangle size={13} className="text-amber-600 dark:text-amber-400" aria-label={warning(pup.id)} />}
                                            </button>
                                        </td>
                                        {days.map((day) => { const reading = pup.readings.find((item) => item.date === day); return <td key={day} className="py-1.5 pr-4 text-right tabular-nums">{reading ? show(reading.grams) : '–'}</td>; })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Panel>
            )}
            {Object.keys(behind).length > 0 && <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('litters.details.weights.vet')}</p>}
        </div>
    );
};

export default WeightsTab;
