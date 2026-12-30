import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, Loader2 } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import InfoButton from '../shared/InfoButton';
import { formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { breedingLineGlyph, breedingLineTextStyle } from '../../utils/breedingLineColor';
import { getDateLocale } from '../../utils/dateLocale';
import LineHealthSection from './LineHealthSection';
import { Bar, Section, Table, Tile, percent } from './lineReportParts';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';

const SELECT = 'w-full py-2.5 px-3 border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-primary';
const ALL = 'all'; // every animal, with or without a line
const FEW_GENERATIONS = 3;
const LARGE_SHARE = 25;

/** 'rising' | 'falling' | 'stable': the average next litter compared with the animals of today. */
export const coiTrend = ({ nextCoi, averageCoi }) => {
    if (nextCoi === null || averageCoi === null) return null;
    if (nextCoi - averageCoi > 1) return 'rising';
    return averageCoi - nextCoi > 1 ? 'falling' : 'stable';
};
const TREND_ICONS = { rising: ArrowUpRight, falling: ArrowDownRight, stable: ArrowRight };

const LineReportPage = ({ breedingLineDefs = [], onViewAnimal }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const lines = useMemo(() => breedingLineDefs.filter((l) => l.name && l.enabled !== false), [breedingLineDefs]);
    const [lineId, setLineId] = useState(null);
    const [species, setSpecies] = useState('');
    const [report, setReport] = useState(null);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    const line = lineId === ALL ? undefined : lines.find((l) => l.id === lineId) || lines[0];
    const activeId = line ? line.id : ALL;
    // Some sentences speak of "this line"; for all animals there is a separate version of those.
    const tl = (key, values) => t(`lineReport.${key}`, line ? values : { ...values, context: ALL });

    useEffect(() => {
        let current = true; // a slow answer for an earlier choice must not replace a newer one
        setReport(null);
        setError('');
        apiClient.get('/pedigree/line-report', { params: { line: activeId, species } })
            .then(({ data }) => { if (current) setReport(data); })
            .catch((err) => { if (current) setError(err.response?.data?.message || t('lineReport.failed')); });
        return () => { current = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeId, species, attempt]);

    // After filling in reasons: new numbers, while the page stays where it is.
    const shown = useRef('');
    shown.current = `${activeId}|${species}`;
    const refresh = () => {
        const asked = shown.current;
        apiClient.get('/pedigree/line-report', { params: { line: activeId, species } })
            .then(({ data }) => { if (shown.current === asked) setReport(data); })
            .catch(() => {}); // the old numbers stay
    };

    const name = (id) => (report.animals[id] ? formatAnimalDisplayName(report.animals[id]) : id);
    const animal = (id) => (report.animals[id] && onViewAnimal
        ? <button type="button" onClick={() => onViewAnimal(report.animals[id])} className="text-left font-medium hover:underline break-words">{name(id)}</button>
        : <span className="font-medium break-words">{name(id)}</span>);

    const conclusion = () => {
        const trend = coiTrend(report);
        const Icon = trend && TREND_ICONS[trend];
        return (
            <div className="mt-6 p-4 rounded-lg bg-gray-50 dark:bg-dark-surface text-gray-800 dark:text-dark-text space-y-2">
                {trend
                    ? <p className="flex gap-2"><Icon size={20} className="flex-shrink-0 mt-0.5" aria-hidden="true" /><span><strong>{t(`lineReport.trend.${trend}`)}</strong> {tl('trend.numbers', { now: percent(report.averageCoi), next: percent(report.nextCoi) })}</span></p>
                    : <p>{tl('noPairs')}</p>}
                {report.founders.filter((f) => f.share >= LARGE_SHARE).map((f) => <p key={f.id_public}>{tl('leansOn', { share: percent(f.share), name: name(f.id_public) })}</p>)}
                <p className={report.knownGenerations < FEW_GENERATIONS ? 'flex gap-2' : 'text-sm text-gray-600 dark:text-dark-text-secondary'}>
                    {report.knownGenerations < FEW_GENERATIONS && <AlertTriangle size={20} className="flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />}
                    <span>{t('lineReport.known', { number: report.knownGenerations.toLocaleString(getDateLocale()) })}</span>
                </p>
            </div>
        );
    };

    const details = () => {
        const maxCoi = Math.max(...report.generations.map((g) => g.averageCoi));
        const maxShare = Math.max(0, ...report.founders.map((f) => f.share));
        return (
            <>
                {conclusion()}
                <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <Tile label={t('lineReport.tiles.animals')} value={report.currentAnimals} />
                    <Tile label={t('lineReport.tiles.coi')} value={percent(report.averageCoi)} />
                    <Tile label={t('lineReport.tiles.next')} value={percent(report.nextCoi)} />
                    <Tile label={tl('tiles.kinship')} value={percent(report.averageKinship)} />
                </div>

                <Section id="generations" title={t('lineReport.generations.title')} hint={tl('generations.hint')}>
                    <Table head={[t('lineReport.generations.generation'), t('lineReport.generations.animals'), t('lineReport.generations.average'), '', t('lineReport.generations.highest')]}>
                        {report.generations.map((g) => (
                            <tr key={g.generation}>
                                <td className="py-2 pr-3 tabular-nums">{g.generation}</td>
                                <td className="py-2 pr-3 tabular-nums">{g.animals}</td>
                                <td className="py-2 pr-3 tabular-nums">{percent(g.averageCoi)}</td>
                                <td className="py-2 pr-3 w-1/2"><Bar value={g.averageCoi} max={maxCoi} title={percent(g.averageCoi)} /></td>
                                <td className="py-2 pr-3 tabular-nums">{percent(g.highestCoi)}</td>
                            </tr>
                        ))}
                    </Table>
                </Section>

                <Section id="founders" title={t('lineReport.founders.title')} hint={t('lineReport.founders.hint')}>
                    <Table head={[t('lineReport.animal'), t('lineReport.founders.share'), '', t('lineReport.founders.in')]}>
                        {report.founders.map((f) => (
                            <tr key={f.id_public}>
                                <td className="py-2 pr-3">{animal(f.id_public)}</td>
                                <td className="py-2 pr-3 tabular-nums">{percent(f.share)}</td>
                                <td className="py-2 pr-3 w-2/5"><Bar value={f.share} max={maxShare} title={percent(f.share)} /></td>
                                <td className="py-2 pr-3">{t('lineReport.founders.count', { count: f.carriers, total: report.currentAnimals })}</td>
                            </tr>
                        ))}
                    </Table>
                    {report.founderCount > report.founders.length && <p className="mt-2 text-sm text-gray-600 dark:text-dark-text-secondary">{t('lineReport.founders.more', { shown: report.founders.length, total: report.founderCount })}</p>}
                    {report.unknownShare > 0 && <p className="mt-2 text-sm text-gray-600 dark:text-dark-text-secondary">{t('lineReport.founders.unknown', { share: percent(report.unknownShare) })}</p>}
                </Section>

                {(report.rareFounders.length > 0 || report.lostFounders.length > 0) && (
                    <Section id="rare" title={t('lineReport.rare.title')} hint={tl('rare.hint')}>
                        <ul className="space-y-2 text-sm text-gray-800 dark:text-dark-text">
                            {report.rareFounders.map((f) => (
                                <li key={f.id_public}>{animal(f.id_public)} <span className="text-gray-600 dark:text-dark-text-secondary">{t('lineReport.rare.onlyIn')}</span> {f.carrierIds.map((id, i) => <React.Fragment key={id}>{i > 0 && ', '}{animal(id)}</React.Fragment>)}</li>
                            ))}
                        </ul>
                        {report.lostFounders.length > 0 && <p className="mt-2 text-sm text-gray-600 dark:text-dark-text-secondary">{tl('rare.lost', { names: report.lostFounders.map((f) => name(f.id_public)).join(', ') })}</p>}
                    </Section>
                )}

                <Section id="candidates" title={t('lineReport.candidates.title')} hint={tl('candidates.hint')}>
                    {report.candidates.length === 0 ? <p className="text-sm">{tl('candidates.none')}</p> : (
                        <Table head={[t('lineReport.animal'), tl('candidates.kinship'), t('lineReport.candidates.coi')]}>
                            {report.candidates.map((c) => (
                                <tr key={c.id_public}>
                                    <td className="py-2 pr-3">
                                        {animal(c.id_public)} {['Male', 'Female', 'Intersex', 'Unknown'].includes(c.gender) && <span className="text-gray-600 dark:text-dark-text-secondary">· {t(`animalList.${c.gender.toLowerCase()}`)}</span>}
                                        {c.unknownParents > 0 && <span className="block text-xs text-amber-700 dark:text-amber-400">{t(c.unknownParents === 2 ? 'lineReport.candidates.noParents' : 'lineReport.candidates.oneParent')}</span>}
                                    </td>
                                    <td className="py-2 pr-3 tabular-nums">{percent(c.kinship)}</td>
                                    <td className="py-2 pr-3 tabular-nums">{percent(c.coi)}</td>
                                </tr>
                            ))}
                        </Table>
                    )}
                </Section>
            </>
        );
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-dark-card-bg rounded-xl shadow-lg">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-2 flex items-center gap-2">
                {t('nav.lineReport')}
                <InfoButton title={t('nav.lineReport')} lessonId="breeding-line-report"><p>{t('lineReport.info')}</p></InfoButton>
            </h1>
            <p className="text-gray-600 dark:text-dark-text-secondary mb-4">{t('lineReport.intro')}</p>

            {lines.length === 0 && (
                <p className="mb-4 text-sm text-gray-600 dark:text-dark-text-secondary">
                    {t('lineReport.noLines')} <button type="button" onClick={() => navigate('/settings/breeding-lines')} className="font-medium underline">{t('lineReport.toSettings')}</button>
                </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                    <span className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">{line && <span style={breedingLineTextStyle(line.color)} aria-hidden="true">{breedingLineGlyph(line.color)} </span>}{t('lineReport.line')}</span>
                    <select value={String(activeId)} onChange={(e) => { setLineId(e.target.value === ALL ? ALL : lines.find((l) => String(l.id) === e.target.value).id); setSpecies(''); }} className={SELECT}>
                        {lines.map((l) => <option key={l.id} value={String(l.id)}>{l.name}</option>)}
                        <option value={ALL}>{t('lineReport.allAnimals')}</option>
                    </select>
                </label>
                {report?.speciesList?.length > 1 && (
                    <label className="block">
                        <span className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">{t('lineReport.species')}</span>
                        <select value={report.species} onChange={(e) => setSpecies(e.target.value)} className={SELECT}>
                            {report.speciesList.map((s) => <option key={s} value={s}>{getLocalizedSpeciesName(s)}</option>)}
                        </select>
                    </label>
                )}
            </div>

            {error && (
                <div className="py-8 text-center">
                    <p role="alert" className="text-red-600 dark:text-red-400">{error}</p>
                    <button type="button" onClick={() => setAttempt((n) => n + 1)} className="mt-3 px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg dark:text-dark-text">{t('lineReport.tryAgain')}</button>
                </div>
            )}
            {!report && !error && <div className="flex justify-center py-12"><Loader2 size={32} className="animate-spin text-gray-400" /></div>}
            {report && report.totalAnimals === 0 && !report.health?.total && <p className="py-8 text-center text-gray-600 dark:text-dark-text-secondary">{tl('empty')}</p>}
            {report && (report.totalAnimals > 0 || report.health?.total > 0) && report.currentAnimals === 0 && <p className="py-8 text-center text-gray-600 dark:text-dark-text-secondary">{tl('noneLeft')}</p>}
            {report && report.currentAnimals > 0 && details()}
            {report?.health?.total > 0 && <LineHealthSection key={`${activeId}|${report.species}`} health={report.health} line={activeId} species={report.species} allAnimals={!line} animal={animal} onSaved={refresh} />}
        </div>
    );
};

export default LineReportPage;
