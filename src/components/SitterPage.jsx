import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, ChevronLeft, ChevronRight, Loader2, Phone, Undo2 } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { getDateLocale } from '../utils/dateLocale';
import { itemTitle, rememberSitterToken, shiftDay, sitterApi, visiblePlan } from '../utils/sitter';

const PRIMARY = 'shrink-0 min-h-[44px] px-4 rounded-lg bg-primary dark:bg-dark-primary text-black font-semibold flex items-center justify-center gap-2 disabled:opacity-50';
const PLAIN = 'shrink-0 min-h-[44px] px-3 bg-white dark:bg-dark-card-bg rounded-lg border border-gray-300 dark:border-dark-border text-sm font-medium text-gray-700 dark:text-dark-text flex items-center justify-center gap-1.5 disabled:opacity-50';
const MUTED = 'text-sm text-gray-600 dark:text-dark-text-secondary';
const NAMES_SHOWN = 8;

const dayText = (day, options = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat(getDateLocale(), { timeZone: 'UTC', ...options }).format(new Date(day));

const Block = ({ title, aside, children }) => (
    <section className="bg-white dark:bg-dark-card-bg rounded-xl shadow-sm p-4">
        <div className="flex items-baseline justify-between gap-3">
            <h2 className="min-w-0 break-words text-lg font-semibold text-gray-900 dark:text-dark-text">{title}</h2>
            {aside && <span className={`shrink-0 ${MUTED}`}>{aside}</span>}
        </div>
        {children}
    </section>
);

/** For somebody who looks after the animals: a secret link, no account. Shows and ticks the care of one day. */
const SitterPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { token } = useParams();
    const [params] = useSearchParams();
    const enclosureId = params.get('enclosure');
    const isPreview = params.get('preview') === '1';
    const [view, setView] = useState(null);
    const [gone, setGone] = useState(''); // the link does not work
    const [error, setError] = useState('');
    const [busy, setBusy] = useState('');
    const [message, setMessage] = useState('');
    const [sent, setSent] = useState(false);
    const shownDay = useRef(null); // null = today, also after midnight
    const latest = useRef(0);

    const show = useCallback((data) => { setView(data); setError(''); }, []);
    const load = useCallback(async (day = shownDay.current) => {
        const turn = ++latest.current;
        try {
            const { data } = await sitterApi.get(`/${encodeURIComponent(token)}`, { params: { ...(day && { day }), ...(isPreview && { preview: 1 }) } });
            if (turn !== latest.current) return;
            shownDay.current = data.day === data.today ? null : data.day;
            if (!isPreview) rememberSitterToken(token);
            show(data);
        } catch (err) {
            if (turn !== latest.current) return;
            if (err.response?.status === 404) {
                if (!isPreview) rememberSitterToken(null);
                setGone(err.response.data?.message || t('sitter.gone'));
            } else setError(err.response?.data?.message || t('sitter.noConnection'));
        }
    }, [token, isPreview, show, t]);

    useEffect(() => { load(); }, [load]);
    // The list can be old when the phone comes out of a pocket.
    useEffect(() => {
        const refresh = () => { if (document.visibilityState === 'visible') load(); };
        document.addEventListener('visibilitychange', refresh);
        return () => document.removeEventListener('visibilitychange', refresh);
    }, [load]);
    useEffect(() => {
        const robots = document.createElement('meta');
        robots.name = 'robots';
        robots.content = 'noindex';
        document.head.appendChild(robots);
        return () => robots.remove();
    }, []);

    const send = async (key, path, body) => {
        if (busy) return false;
        setBusy(key);
        setError('');
        latest.current += 1; // an older answer may not replace this one
        try {
            const { data } = await sitterApi.post(`/${encodeURIComponent(token)}/${path}`, body);
            show(data);
            return true;
        } catch (err) {
            if (err.response?.status === 404) setGone(err.response.data?.message || t('sitter.gone'));
            else {
                if (err.response?.status === 409) await load();
                setError(err.response?.data?.message || t('sitter.noConnection'));
            }
            return false;
        } finally {
            setBusy('');
        }
    };

    if (gone) return <main className="max-w-xl mx-auto p-6 text-center"><p role="alert" className="mt-10 text-gray-800 dark:text-dark-text">{gone}</p></main>;
    if (!view) {
        return (
            <main className="max-w-xl mx-auto p-10 text-center space-y-4">
                {error ? <><p role="alert" className="text-gray-800 dark:text-dark-text">{error}</p><button type="button" onClick={() => load()} className={`${PLAIN} mx-auto`}>{t('enclosures.care.tryAgain')}</button></>
                    : <Loader2 className="mx-auto animate-spin text-gray-500" aria-label={t('enclosures.care.loading')} />}
            </main>
        );
    }

    const canTick = view.canTick && !isPreview;
    const isToday = view.day === view.today;
    const time = (value) => new Intl.DateTimeFormat(getDateLocale(), { hour: '2-digit', minute: '2-digit', timeZone: view.timeZone }).format(new Date(value));
    const { only, medication, enclosures, general, total, done } = view.plan ? visiblePlan(view.plan, enclosureId) : { medication: [], enclosures: [], general: [], total: 0, done: 0 };
    const go = (day) => { setSent(false); load(day); };
    // The end of the instructions can be read later; on the first day they are open.
    const isFirstDay = view.day === view.from;

    const details = (item) => {
        const lines = [];
        if (item.kind === 'medication') lines.push([item.time && time(item.time), item.place].filter(Boolean).join(' · '));
        if (item.since) lines.push(t('sitter.since', { date: dayText(item.since, { weekday: 'long', day: 'numeric', month: 'short' }) }));
        (item.foods || []).forEach(({ food, names }) => {
            const who = names.length > NAMES_SHOWN ? t('enclosures.detail.animalsCount', { count: names.length }) : names.join(', ');
            const what = food && names.length > 1 && /\(\d/.test(food) ? t('sitter.perAnimal', { food }) : food;
            lines.push([who, what].filter(Boolean).join(': '));
        });
        if (item.times > 1) lines.push(t('sitter.timesADay', { count: item.times }));
        if (item.again) lines.push(t('sitter.again', { time: time(item.again) }));
        if (item.supplies) lines.push(t('sitter.uses', { supplies: item.supplies }));
        if (item.notes) lines.push(item.notes);
        return lines.filter(Boolean);
    };
    const row = (item) => {
        const title = [item.animal, itemTitle(item, t)].filter(Boolean).join(' · ');
        return (
            <li key={item.key} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0 text-sm">
                    <p className="font-medium text-gray-900 dark:text-dark-text break-words">{title}</p>
                    {details(item).map((line) => <p key={line} className="whitespace-pre-line break-words text-gray-600 dark:text-dark-text-secondary">{line}</p>)}
                </div>
                {item.done && (
                    <div className="shrink-0 flex items-center gap-2">
                        <span className="flex items-center gap-1 text-sm font-medium text-green-700 dark:text-green-400"><Check size={18} />{t('sitter.done')}</span>
                        {canTick && item.eventId && (
                            <button type="button" disabled={!!busy} onClick={() => send(item.key, 'undo', { id: item.eventId })} aria-label={t('sitter.undoItem', { task: title })} title={t('enclosures.care.undo')} className={PLAIN}>
                                {busy === item.key ? <Loader2 size={16} className="animate-spin" /> : <Undo2 size={16} />}
                            </button>
                        )}
                    </div>
                )}
                {!item.done && canTick && (item.notBefore
                    ? <span className={`shrink-0 ${MUTED}`}>{t('sitter.notBefore', { time: time(item.notBefore) })}</span>
                    : (
                        <button type="button" disabled={!!busy} onClick={() => send(item.key, 'done', { key: item.key })} aria-label={t('enclosures.care.taskDone', { task: title })} className={PRIMARY}>
                            {busy === item.key ? <Loader2 size={16} className="animate-spin" /> : <Check size={18} />}{t('enclosures.care.done')}
                        </button>
                    ))}
            </li>
        );
    };
    const rows = (items) => <ul className="mt-1 divide-y divide-gray-100 dark:divide-dark-border">{items.map(row)}</ul>;
    const quiet = enclosures.filter((e) => !e.items.length).map((e) => e.name);

    return (
        <main className="max-w-xl mx-auto w-full p-3 sm:p-4 space-y-4">
            <header className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-text break-words">{t('sitter.hello', { name: view.sitterName })}</h1>
                    <p className={MUTED}>{t('sitter.lookingAfter', { name: view.ownerName })}</p>
                </div>
                <LanguageSwitcher compact />
            </header>

            {isPreview && <p role="status" className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-sm text-blue-900 dark:text-blue-200">{t('sitter.preview')}</p>}

            <nav aria-label={t('sitter.chooseDay')} className="flex items-center justify-between gap-2 bg-white dark:bg-dark-card-bg rounded-xl shadow-sm p-2">
                <button type="button" onClick={() => go(shiftDay(view.day, -1))} disabled={view.day <= view.from || !!busy} aria-label={t('sitter.dayBefore')} className={PLAIN}><ChevronLeft size={20} /></button>
                <div className="min-w-0 text-center">
                    <p aria-live="polite" className="font-semibold text-gray-900 dark:text-dark-text first-letter:uppercase">{dayText(view.day)}</p>
                    {isToday ? <p className={MUTED}>{t('enclosures.care.today')}</p>
                        : view.today >= view.from && <button type="button" onClick={() => go(view.today)} className="text-sm underline text-gray-700 dark:text-dark-text">{t('sitter.toToday')}</button>}
                </div>
                <button type="button" onClick={() => go(shiftDay(view.day, 1))} disabled={view.day >= view.to || !!busy} aria-label={t('sitter.dayAfter')} className={PLAIN}><ChevronRight size={20} /></button>
            </nav>

            {error && <p role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-sm text-red-700 dark:text-red-300">{error}</p>}

            {(view.instructions || view.phone) && !only && (
                <details key={isFirstDay ? 'open' : 'closed'} open={isFirstDay} className="bg-white dark:bg-dark-card-bg rounded-xl shadow-sm p-4">
                    <summary className="cursor-pointer text-lg font-semibold text-gray-900 dark:text-dark-text">{t('sitter.instructions')}</summary>
                    {view.instructions && <p className="mt-2 whitespace-pre-line break-words text-gray-800 dark:text-dark-text">{view.instructions}</p>}
                </details>
            )}
            {view.phone && !only && <a href={`tel:${view.phone.replace(/[^\d+]/g, '')}`} className={`${PLAIN} w-full`}><Phone size={16} />{t('sitter.call', { phone: view.phone })}</a>}

            {only && <button type="button" onClick={() => navigate(`/sitter/${encodeURIComponent(token)}`)} className={PLAIN}><ChevronLeft size={16} />{t('sitter.showAll')}</button>}

            {view.plan && !view.canTick && <p className={MUTED}>{t('sitter.later')}</p>}
            {view.plan && isToday && total > 0 && (
                <p role="status" className={`p-3 rounded-lg font-medium ${done === total ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300' : 'bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text'}`}>
                    {done === total ? t('sitter.allDone') : t('sitter.progress', { done, total })}
                </p>
            )}
            {view.plan && total === 0 && <p className="p-4 rounded-xl bg-white dark:bg-dark-card-bg text-gray-800 dark:text-dark-text">{t('sitter.nothing')}</p>}

            {medication.length > 0 && <Block title={t('sitter.medication')}>{rows(medication)}</Block>}
            {enclosures.filter((e) => e.items.length).map((e) => (
                <Block key={e.id || 'none'} title={e.name || t('sitter.noEnclosure')} aside={e.animals > 0 && t('enclosures.detail.animalsCount', { count: e.animals })}>{rows(e.items)}</Block>
            ))}
            {general.length > 0 && <Block title={t('sitter.general')}>{rows(general)}</Block>}
            {total > 0 && quiet.length > 0 && <p className={MUTED}>{t('sitter.quiet', { names: quiet.join(', ') })}</p>}

            {!view.plan && (
                <Block title={t('sitter.wasDone')}>
                    {view.earlier.length ? (
                        <ul className="mt-2 space-y-1 text-sm text-gray-800 dark:text-dark-text">
                            {view.earlier.map(({ item, at }) => <li key={at}><span className="text-gray-600 dark:text-dark-text-secondary">{time(at)}</span> {[item.place, item.animal, itemTitle(item, t)].filter(Boolean).join(' · ')}</li>)}
                        </ul>
                    ) : <p className={`mt-1 ${MUTED}`}>{t('sitter.nothingTicked')}</p>}
                </Block>
            )}

            {!isPreview && (
                <Block title={t('sitter.seenSomething')}>
                    <form className="mt-2 space-y-3" onSubmit={async (event) => {
                        event.preventDefault();
                        if (message.trim() && await send('message', 'message', { text: message.trim(), day: view.day })) { setMessage(''); setSent(true); }
                    }}>
                        <textarea value={message} rows={2} maxLength={1000} aria-label={t('sitter.message', { name: view.ownerName })} placeholder={t('sitter.message', { name: view.ownerName })} onChange={({ target }) => { setMessage(target.value); setSent(false); }}
                            className="w-full p-2 text-base border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-surface text-gray-900 dark:text-dark-text" />
                        <div className="flex items-center gap-3">
                            <button type="submit" disabled={!message.trim() || !!busy} className={PLAIN}>{busy === 'message' && <Loader2 size={16} className="animate-spin" />}{t('sitter.send')}</button>
                            {sent && <p role="status" className="flex items-center gap-1 text-sm text-green-700 dark:text-green-400"><Check size={16} />{t('sitter.sent', { name: view.ownerName })}</p>}
                        </div>
                    </form>
                    {view.messages.length > 0 && (
                        <ul className="mt-3 space-y-2">
                            {[...view.messages].reverse().map((m) => <li key={m.at} className="text-sm"><span className="text-gray-600 dark:text-dark-text-secondary">{dayText(m.at, { day: 'numeric', month: 'short', timeZone: view.timeZone })} {time(m.at)}</span><p className="whitespace-pre-line break-words text-gray-800 dark:text-dark-text">{m.text}</p></li>)}
                        </ul>
                    )}
                </Block>
            )}
        </main>
    );
};

export default SitterPage;
