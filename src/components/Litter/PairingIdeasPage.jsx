import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ArrowLeft, CalendarPlus, Loader2, Mars, Pencil, Plus, Trash2, Venus, X } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import AnimalPicker from '../shared/AnimalPicker';
import InfoButton from '../shared/InfoButton';
import { formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { breedingLineGlyph, breedingLineTextStyle, compareBreedingLines } from '../../utils/breedingLineColor';
import { isDeadStatus } from '../../utils/constants';
import { getDateLocale } from '../../utils/dateLocale';
import { formatCoi } from '../../utils/pairingCoi';
import { isLethalLabel } from '../../i18n/geneText';
import { expectedColors } from './pairingColors';

const MAX_COMPARE = 4;
const MAX_COLORS = 8;
const INPUT = 'w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted';
const BUTTON = 'flex items-center gap-1 text-sm font-medium px-3 py-2 border border-gray-300 dark:border-dark-text-muted rounded-lg dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-surface-hover disabled:opacity-50';
const PRIMARY = 'flex items-center gap-1 text-sm font-medium px-4 py-2 rounded-lg bg-primary dark:bg-dark-primary text-black shadow-md disabled:opacity-50';

/** Why this animal of a saved pair cannot simply be bred: translation keys. */
export const animalWarnings = (animal) => {
    if (!animal) return ['gone'];
    return [
        isDeadStatus(animal.status) && 'dead',
        animal.archived && 'archived',
        animal.isOwned === false && 'notOwned',
        animal.isNeutered && 'neutered',
        animal.isInfertile && 'infertile',
    ].filter(Boolean);
};
const canPlan = (idea) => [idea.sire, idea.dam].every((animal) => animal && !isDeadStatus(animal.status));
const nameOf = (idea, role) => (idea[role] ? formatAnimalDisplayName(idea[role]) : idea[`${role}Name`] || idea[`${role}Id_public`]);

const RoleIcon = ({ role }) => (role === 'sire'
    ? <Mars size={16} strokeWidth={2.5} className="text-primary flex-shrink-0" aria-hidden="true" />
    : <Venus size={16} strokeWidth={2.5} className="text-accent flex-shrink-0" aria-hidden="true" />);

const PairNames = ({ idea, onViewAnimal }) => ['sire', 'dam'].map((role) => (
    <span key={role} className="flex items-center gap-1.5 min-w-0 font-semibold text-gray-900 dark:text-dark-text">
        <RoleIcon role={role} />
        {idea[role] && onViewAnimal
            ? <button type="button" onClick={() => onViewAnimal(idea[role])} className="text-left min-w-0 break-words hover:underline">{nameOf(idea, role)}</button>
            : <span className="min-w-0 break-words">{nameOf(idea, role)}</span>}
    </span>
));

const PairingIdeasPage = ({ showModalMessage, onViewAnimal, breedingLineDefs = [], animalBreedingLines = {} }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'failed'
    const [ideas, setIdeas] = useState([]);
    const [animals, setAnimals] = useState([]);
    const [pair, setPair] = useState({ sire: null, dam: null });
    const [picking, setPicking] = useState(null); // 'sire' | 'dam'
    const [notes, setNotes] = useState('');
    const [busy, setBusy] = useState(false);
    const [editing, setEditing] = useState(null); // { id, notes }
    const [chosen, setChosen] = useState([]); // ids of the pairs to compare
    const [colors, setColors] = useState({}); // id -> result of expectedColors

    const load = useCallback(async () => {
        try {
            const { data } = await apiClient.get('/pairing-ideas');
            setIdeas(Array.isArray(data) ? data : []);
            setStatus('ready');
        } catch (error) {
            console.error('[Trial pairs] Failed to load:', error);
            setStatus('failed');
        }
    }, []);
    useEffect(() => { load(); }, [load]);
    useEffect(() => {
        // Without the animals the saved pairs can still be used.
        apiClient.get('/animals').then(({ data }) => setAnimals(Array.isArray(data) ? data : []))
            .catch((error) => console.error('[Trial pairs] Failed to load animals:', error));
    }, []);

    const choices = useMemo(() => {
        if (!picking) return [];
        const other = pair[picking === 'sire' ? 'dam' : 'sire'];
        return animals.filter((a) => a.gender === (picking === 'sire' ? 'Male' : 'Female') && !a.isViewOnly
            && (!other || a.species === other.species)
            && !animalWarnings(a).some((warning) => warning !== 'notOwned')); // a borrowed stud is fine
    }, [animals, picking, pair]);

    const compared = useMemo(() => chosen.map((id) => ideas.find((idea) => idea._id === id)).filter(Boolean), [chosen, ideas]);
    useEffect(() => {
        let current = true;
        (async () => {
            for (const idea of compared) {
                if (colors[idea._id]) continue;
                const result = await expectedColors(idea.sire, idea.dam, t);
                if (!current) return;
                setColors((prev) => ({ ...prev, [idea._id]: result }));
            }
        })();
        return () => { current = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [compared]);

    const report = (error) => showModalMessage(t('common.error'), error.response?.data?.message || t('pairingIdeas.saveFailed'));

    const save = async () => {
        setBusy(true);
        try {
            await apiClient.post('/pairing-ideas', { sireId: pair.sire.id_public, damId: pair.dam.id_public, notes });
            setPair({ sire: null, dam: null });
            setNotes('');
            await load();
        } catch (error) {
            report(error);
        } finally {
            setBusy(false);
        }
    };

    const saveNotes = async () => {
        setBusy(true);
        try {
            const { data } = await apiClient.put(`/pairing-ideas/${editing.id}`, { notes: editing.notes });
            setIdeas((prev) => prev.map((idea) => (idea._id === editing.id ? { ...idea, notes: data.notes } : idea)));
            setEditing(null);
        } catch (error) {
            report(error);
        } finally {
            setBusy(false);
        }
    };

    const remove = async (idea) => {
        if (!window.confirm(t('pairingIdeas.confirmDelete', { sire: nameOf(idea, 'sire'), dam: nameOf(idea, 'dam') }))) return;
        try {
            await apiClient.delete(`/pairing-ideas/${idea._id}`);
        } catch (error) {
            if (error.response?.status !== 404) { report(error); return; } // already gone is fine
        }
        setIdeas((prev) => prev.filter((other) => other._id !== idea._id));
        setChosen((prev) => prev.filter((id) => id !== idea._id));
    };

    const plan = (idea) => navigate('/litters/new', { state: { trialPair: { id: idea._id, sireId: idea.sireId_public, damId: idea.damId_public, species: idea.sire.species, notes: idea.notes || '' } } });

    const linesOf = (idea) => {
        const { common, sireOnly, damOnly } = compareBreedingLines(idea.sireId_public, idea.damId_public, animalBreedingLines, breedingLineDefs);
        const list = (lines) => lines.map((line) => <span key={line.id} className="mr-2"><span style={breedingLineTextStyle(line.color)} aria-hidden="true">{breedingLineGlyph(line.color)}</span> {line.name}</span>);
        if (!common.length && !sireOnly.length && !damOnly.length) return null;
        return (
            <>
                {common.length > 0 && <div>{t('pairingIdeas.linesShared')}: {list(common)}</div>}
                {sireOnly.length > 0 && <div>{t('pairingIdeas.linesSire')}: {list(sireOnly)}</div>}
                {damOnly.length > 0 && <div>{t('pairingIdeas.linesDam')}: {list(damOnly)}</div>}
            </>
        );
    };

    const colorsOf = (idea) => {
        const result = colors[idea._id];
        if (!result) return <Loader2 size={16} className="animate-spin" aria-label={t('pairingIdeas.calculating')} />;
        if (result.reason) return <span className="text-gray-500 dark:text-dark-text-muted">{t(`pairingIdeas.noColors.${result.reason}`)}</span>;
        const percent = (value) => `${value.toLocaleString(getDateLocale(), { maximumFractionDigits: 1 })}%`;
        const rest = result.outcomes.slice(MAX_COLORS);
        return (
            <ul className="space-y-1">
                {result.outcomes.slice(0, MAX_COLORS).map(({ label, percentage }, i) => (
                    <li key={i} className={`flex justify-between gap-2 ${isLethalLabel(label) ? 'text-red-600 dark:text-red-400' : ''}`}><span className="min-w-0 break-words">{label}</span><span className="tabular-nums">{percent(percentage)}</span></li>
                ))}
                {rest.length > 0 && <li className="flex justify-between gap-2 text-gray-500 dark:text-dark-text-muted"><span>{t('pairingIdeas.otherColors', { count: rest.length })}</span><span className="tabular-nums">{percent(rest.reduce((sum, { percentage }) => sum + percentage, 0))}</span></li>}
            </ul>
        );
    };

    const comparison = () => {
        const lowest = Math.min(...compared.map((idea) => idea.coi));
        const unique = compared.length > 1 && compared.filter((idea) => idea.coi === lowest).length === 1;
        const rows = [
            ['coi', (idea) => <><strong className="text-lg">{formatCoi(idea.coi)}</strong>{unique && idea.coi === lowest && <span className="ml-2 text-xs text-gray-600 dark:text-dark-text-secondary">{t('pairingIdeas.lowest')}</span>}</>],
            ['colors', colorsOf],
            ['lines', (idea) => linesOf(idea) || '–'],
            ['notes', (idea) => <span className="whitespace-pre-wrap break-words">{idea.notes || '–'}</span>],
        ];
        return (
            <section className="mt-6">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-2">{t('pairingIdeas.compare')}</h2>
                <div className="overflow-x-auto border border-gray-200 dark:border-dark-border rounded-lg">
                    <table className="w-full text-sm text-left text-gray-800 dark:text-dark-text">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-dark-border">
                                <td className="p-3" />
                                {compared.map((idea) => <th key={idea._id} scope="col" className="p-3 min-w-[11rem] align-top"><PairNames idea={idea} /></th>)}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                            {rows.map(([key, cell]) => (
                                <tr key={key}>
                                    <th scope="row" className="p-3 align-top text-xs font-medium text-gray-600 dark:text-dark-text-secondary">{t(`pairingIdeas.${key}`)}</th>
                                    {compared.map((idea) => <td key={idea._id} className="p-3 align-top">{cell(idea)}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        );
    };

    const card = (idea) => {
        const warnings = ['sire', 'dam'].flatMap((role) => animalWarnings(idea[role]).map((warning) => t(`pairingIdeas.warning.${warning}`, { name: nameOf(idea, role) })));
        const isChosen = chosen.includes(idea._id);
        const isEditing = editing?.id === idea._id;
        return (
            <li key={idea._id} className="p-3 sm:p-4 border border-gray-200 dark:border-dark-border rounded-lg" data-testid="trial-pair">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1"><PairNames idea={idea} onViewAnimal={onViewAnimal} /></div>
                    <div className="text-right flex-shrink-0">
                        <p className="text-xl font-semibold text-gray-900 dark:text-dark-text">{formatCoi(idea.coi)}</p>
                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('pairingIdeas.coi')}</p>
                    </div>
                </div>
                {warnings.map((warning) => (
                    <p key={warning} className="mt-2 flex gap-2 text-sm text-gray-800 dark:text-dark-text"><AlertTriangle size={16} className="flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />{warning}</p>
                ))}
                <div className="mt-2 text-sm text-gray-600 dark:text-dark-text-secondary">{linesOf(idea)}</div>
                {isEditing ? (
                    <div className="mt-2">
                        <textarea value={editing.notes} maxLength={2000} rows={3} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} aria-label={t('pairingIdeas.notes')} className={INPUT} />
                        <div className="mt-2 flex gap-2">
                            <button type="button" onClick={saveNotes} disabled={busy} className={PRIMARY}>{t('pairingIdeas.saveNotes')}</button>
                            <button type="button" onClick={() => setEditing(null)} disabled={busy} className={BUTTON}>{t('pairingIdeas.cancel')}</button>
                        </div>
                    </div>
                ) : idea.notes && <p className="mt-2 text-sm text-gray-800 dark:text-dark-text whitespace-pre-wrap break-words">{idea.notes}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label className={`flex items-center gap-2 text-sm mr-auto py-2 ${isChosen || chosen.length < MAX_COMPARE ? 'cursor-pointer text-gray-800 dark:text-dark-text' : 'text-gray-400 dark:text-dark-text-muted'}`}>
                        <input type="checkbox" checked={isChosen} disabled={!isChosen && chosen.length >= MAX_COMPARE} onChange={() => setChosen((prev) => (isChosen ? prev.filter((id) => id !== idea._id) : [...prev, idea._id]))} className="h-4 w-4 accent-primary" />
                        {t('pairingIdeas.compare')}
                    </label>
                    {!isEditing && <button type="button" onClick={() => setEditing({ id: idea._id, notes: idea.notes || '' })} className={BUTTON}><Pencil size={14} /> {t(idea.notes ? 'pairingIdeas.editNotes' : 'pairingIdeas.addNotes')}</button>}
                    <button type="button" onClick={() => remove(idea)} className={BUTTON}><Trash2 size={14} /> {t('pairingIdeas.delete')}</button>
                    <button type="button" onClick={() => plan(idea)} disabled={!canPlan(idea)} className={PRIMARY}><CalendarPlus size={16} /> {t('pairingIdeas.plan')}</button>
                </div>
            </li>
        );
    };

    return (
        <div className="w-full max-w-5xl mx-auto p-2 sm:p-4">
            <div className="bg-white dark:bg-dark-card-bg border border-transparent dark:border-dark-text-muted rounded-xl shadow-lg p-3 sm:p-6">
                <button type="button" onClick={() => navigate('/litters')} className="flex items-center gap-1 text-sm text-gray-600 dark:text-dark-text-secondary hover:underline"><ArrowLeft size={16} /> {t('pairingIdeas.back')}</button>
                <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-gray-900 dark:text-dark-text flex items-center gap-2">
                    {t('pairingIdeas.title')}
                    <InfoButton title={t('pairingIdeas.title')} lessonId="trial-pairs"><p>{t('pairingIdeas.info')}</p></InfoButton>
                </h1>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('pairingIdeas.intro')}</p>

                <section className="mt-6 p-3 sm:p-4 border border-gray-200 dark:border-dark-border rounded-lg">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">{t('pairingIdeas.new')}</h2>
                    <div className="grid sm:grid-cols-2 gap-3 mb-3">
                        {['sire', 'dam'].map((role) => (pair[role] ? (
                            <div key={role} className="flex items-center gap-2 p-2 border border-gray-300 dark:border-dark-text-muted rounded-lg text-sm dark:text-dark-text">
                                <RoleIcon role={role} />
                                <span className="flex-1 min-w-0 break-words font-medium">{formatAnimalDisplayName(pair[role])}</span>
                                <button type="button" onClick={() => setPair({ ...pair, [role]: null })} aria-label={t('pairingIdeas.clear', { name: formatAnimalDisplayName(pair[role]) })} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-dark-surface-hover"><X size={16} /></button>
                            </div>
                        ) : (
                            <button key={role} type="button" onClick={() => setPicking(role)} className={`${BUTTON} justify-center`}><RoleIcon role={role} /> {t(role === 'sire' ? 'pairingIdeas.chooseSire' : 'pairingIdeas.chooseDam')}</button>
                        )))}
                    </div>
                    {picking && <AnimalPicker key={picking} animals={choices} onPick={(animal) => { setPair({ ...pair, [picking]: animal }); setPicking(null); }} onClose={() => setPicking(null)} />}
                    <label className="block">
                        <span className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('pairingIdeas.notes')}</span>
                        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} rows={2} placeholder={t('pairingIdeas.notesPlaceholder')} className={INPUT} />
                    </label>
                    <button type="button" onClick={save} disabled={!pair.sire || !pair.dam || busy} className={`${PRIMARY} mt-3`}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} {t('pairingIdeas.save')}</button>
                </section>

                {status === 'loading' && <div className="py-10 flex justify-center"><Loader2 size={24} className="animate-spin text-gray-500" aria-label={t('common.loading')} /></div>}
                {status === 'failed' && (
                    <div className="py-10 text-center text-gray-700 dark:text-dark-text">
                        <p>{t('pairingIdeas.loadFailed')}</p>
                        <button type="button" onClick={() => { setStatus('loading'); load(); }} className={`${BUTTON} mx-auto mt-3`}>{t('pairingIdeas.tryAgain')}</button>
                    </div>
                )}
                {status === 'ready' && (
                    <>
                        {compared.length > 0 && comparison()}
                        <h2 className="mt-6 text-lg font-semibold text-gray-800 dark:text-dark-text">{t('pairingIdeas.list')}</h2>
                        {ideas.length === 0
                            ? <p className="py-4 text-sm text-gray-600 dark:text-dark-text-secondary">{t('pairingIdeas.empty')}</p>
                            : <><p className="text-sm text-gray-600 dark:text-dark-text-secondary mb-3">{t('pairingIdeas.listHint', { max: MAX_COMPARE })}</p><ul className="space-y-3">{ideas.map(card)}</ul></>}
                    </>
                )}
            </div>
        </div>
    );
};

export default PairingIdeasPage;
