import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Loader2, RefreshCw, Search, Sparkles } from 'lucide-react';
import apiClient from '../../utils/apiClient';
import i18n from '../../i18n';
import { serverMessage } from '../../utils/serverMessage';
import { formatDate } from '../../utils/dateFormatter';
import { formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';
import AnimalImage from '../shared/AnimalImage';

// Values the owner would not recognise; the kept animal's value stays and the other goes to the timeline.
const NOT_OFFERED = new Set(['enclosureId', 'identifiers', 'colonyId', 'litterId']);
const hasLabel = (field) => i18n.exists(`changeLog.fields.${field}`);
const known = (value, t) => t(`animalList.${String(value).toLowerCase()}`, { defaultValue: String(value) });

const valueText = (field, value, names, t) => {
    if (value === null || value === undefined || value === '') return t('animals.list.none');
    if (typeof value === 'boolean') return t(value ? 'animalDetail.tabs.yes' : 'animalDetail.tabs.no');
    if (field === 'gender' || field === 'status') return known(value, t);
    if (names[value]) return `${names[value]} (${value})`;
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) return formatDate(value) || value;
    return String(value);
};

const reasonText = (reason, t) => {
    if (reason === 'same_id') return t('duplicates.sameId');
    if (reason === 'exact_name') return t('animalList.exactNameMatch');
    if (reason.startsWith('similar_name_')) return t('animalList.similarNameMatch', { type: `${reason.split('_')[2]}%` });
    if (reason === 'same_birthdate_species') return t('animalList.sameBirthdateSpecies');
    if (reason === 'same_parents') return t('animalList.sameParents');
    return reason;
};

const Photo = ({ src, name }) => (
    <span className="block w-14 h-14 bg-gray-100 dark:bg-dark-surface rounded overflow-hidden flex-shrink-0">
        <AnimalImage src={src} alt={name} className="w-full h-full object-cover" iconSize={20} />
    </span>
);

const AnimalSummary = ({ animal, t }) => (
    <div className="p-3 space-y-1 min-w-0 text-xs text-gray-600 dark:text-dark-text-secondary">
        <div className="flex items-start gap-2 flex-col sm:flex-row">
            <Photo src={animal.imageUrl || animal.photoUrl} name={animal.name} />
            <div className="min-w-0 max-w-full">
                <p className="font-semibold text-gray-800 dark:text-dark-text text-sm break-words">{formatAnimalDisplayName(animal)}</p>
                <p>{animal.id_public}</p>
                <p>{getLocalizedSpeciesName(animal.species)} • {known(animal.gender || 'Unknown', t)}</p>
            </div>
        </div>
        {animal.breederAssignedId && <p>{t('audit.animalList.id', { id: animal.breederAssignedId })}</p>}
        {animal.birthDate && <p>{t('animals.list.born')} {formatDate(animal.birthDate)}</p>}
        {(animal.sireId_public || animal.damId_public) && <p className="break-words">{t('animals.list.parents')} {[animal.sireId_public, animal.damId_public].filter(Boolean).join(' • ')}</p>}
        <p>{t('animals.list.status')} {known(animal.status || 'Unknown', t)}</p>
    </div>
);

const optionClass = (chosen) => `flex items-start gap-2 p-2 rounded-lg border cursor-pointer min-w-0 text-sm ${chosen
    ? 'border-primary dark:border-dark-primary bg-primary/20 dark:bg-dark-primary/20 text-gray-900 dark:text-dark-text'
    : 'border-gray-200 dark:border-dark-border text-gray-600 dark:text-dark-text-secondary'}`;

/** Choose which animal stays and, per value that differs, which one to use. */
const MergePanel = ({ pair, onCancel, onMerged, showModalMessage }) => {
    const { t } = useTranslation();
    const [keepIndex, setKeepIndex] = useState(0);
    const [comparison, setComparison] = useState(null);
    const [take, setTake] = useState([]);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const keep = pair[keepIndex];
    const remove = pair[1 - keepIndex];
    const id = `${pair[0].id_public}-${pair[1].id_public}`;

    useEffect(() => {
        let current = true;
        setComparison(null);
        setTake([]);
        setError('');
        apiClient.post('/animals/duplicates/preview', { keepId: keep.id_public, deleteId: remove.id_public })
            .then(({ data }) => { if (current) setComparison(data); })
            .catch((err) => { if (current) setError(serverMessage(err.response?.data?.message) || t('duplicates.compareFailed')); });
        return () => { current = false; };
    }, [keep.id_public, remove.id_public, t]);

    const choices = (comparison?.choices || [])
        .map((choice) => ({ ...choice, fields: choice.fields.filter(({ field }) => hasLabel(field) && !NOT_OFFERED.has(field)) }))
        .filter(({ fields }) => fields.length > 0);
    const hidden = (comparison?.choices || []).length - choices.length;

    const merge = async () => {
        setSaving(true);
        try {
            const { data } = await apiClient.post('/animals/duplicates/merge', { keepId: keep.id_public, deleteId: remove.id_public, take });
            showModalMessage(t('animals.list.success'), serverMessage(data.message) || t('animals.list.merged'));
            onMerged();
        } catch (err) {
            showModalMessage(t('animals.list.error'), serverMessage(err.response?.data?.message) || t('animals.list.mergeFailed'));
            setSaving(false);
        }
    };

    const setChoice = (key, fromRemoved) => setTake((prev) => (fromRemoved ? [...new Set([...prev, key])] : prev.filter((k) => k !== key)));
    const Option = ({ choice, removed }) => {
        const chosen = take.includes(choice.key) === removed;
        return (
            <label className={optionClass(chosen)}>
                <input type="radio" name={`${id}-${choice.key}`} checked={chosen} onChange={() => setChoice(choice.key, removed)} className="mt-1 flex-shrink-0" />
                <span className="min-w-0 break-words">
                    {choice.key === 'imageUrl'
                        ? <Photo src={choice.fields[0][removed ? 'removed' : 'kept']} name={(removed ? remove : keep).name} />
                        : choice.fields.map(({ field, ...values }) => (
                            <span key={field} className="block">
                                {choice.fields.length > 1 && <span className="text-xs">{t(`changeLog.fields.${field}`)}: </span>}
                                {valueText(field, values[removed ? 'removed' : 'kept'], comparison.names || {}, t)}
                            </span>
                        ))}
                </span>
            </label>
        );
    };

    return (
        <div className="p-3 sm:p-4 border-t border-gray-200 dark:border-dark-border space-y-4">
            <fieldset>
                <legend className="text-sm font-semibold text-gray-800 dark:text-dark-text mb-2">{t('duplicates.whichStays')}</legend>
                <div className="grid grid-cols-2 gap-2">
                    {pair.map((animal, index) => (
                        <label key={animal.id_public} className={optionClass(index === keepIndex)}>
                            <input type="radio" name={`${id}-keep`} checked={index === keepIndex} disabled={saving} onChange={() => setKeepIndex(index)} className="mt-1 flex-shrink-0" />
                            <span className="min-w-0 break-words">{formatAnimalDisplayName(animal)}<span className="block text-xs">{animal.id_public}</span></span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {error ? <p className="text-sm text-red-600 dark:text-red-400" role="alert">{error}</p> : !comparison ? (
                <div className="flex justify-center py-4"><Loader2 size={24} className="animate-spin text-gray-400" /></div>
            ) : (
                <>
                    {choices.length > 0 && (
                        <div className="space-y-3">
                            <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">{t('duplicates.chooseValues')}</p>
                            {choices.map((choice) => (
                                <fieldset key={choice.key}>
                                    <legend className="text-xs font-medium text-gray-500 dark:text-dark-text-muted mb-1">{t(`changeLog.fields.${choice.fields[0].field}`)}</legend>
                                    <div className="grid grid-cols-2 gap-2">
                                        {/* Same sides as the two animals above. */}
                                        {[0, 1].map((index) => <React.Fragment key={index}>{Option({ choice, removed: index !== keepIndex })}</React.Fragment>)}
                                    </div>
                                </fieldset>
                            ))}
                        </div>
                    )}
                    <div className="text-sm text-gray-600 dark:text-dark-text-secondary space-y-1">
                        {choices.length === 0 && <p>{t('duplicates.nothingToChoose')}</p>}
                        <p>{t('duplicates.explain', { keep: formatAnimalDisplayName(keep) })}</p>
                        {hidden > 0 && <p>{t('duplicates.otherDifferences', { count: hidden })}</p>}
                        <p className="font-medium text-red-700 dark:text-red-400">{t('duplicates.removed', { name: formatAnimalDisplayName(remove), id: remove.id_public })}</p>
                    </div>
                </>
            )}

            <div className="flex flex-wrap gap-2 justify-end">
                <button type="button" onClick={onCancel} disabled={saving} className="px-3 py-2 text-sm font-medium rounded-lg bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text transition disabled:opacity-50">
                    {t('profile.edit.cancel')}
                </button>
                <button type="button" onClick={merge} disabled={saving || !comparison} className="px-3 py-2 text-sm font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition disabled:opacity-50 flex items-center gap-2">
                    {saving && <Loader2 size={14} className="animate-spin" />}
                    {t('animals.list.merge')}
                </button>
            </div>
        </div>
    );
};

const DuplicatesScreen = ({ onBack, backLabel, onMerged, showModalMessage }) => {
    const { t } = useTranslation();
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [merging, setMerging] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        setMerging(null);
        try {
            const { data } = await apiClient.get('/animals/duplicates');
            setGroups(data.groups || []);
        } catch (err) {
            showModalMessage(t('animals.list.error'), serverMessage(err.response?.data?.message) || t('animals.list.dupLoadFailed'));
        } finally {
            setLoading(false);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => { load(); }, [load]);

    const dismiss = async (id1, id2) => {
        try {
            await apiClient.post('/animals/duplicates/dismiss', { id1, id2 });
            await load(); // the other one may still resemble a third animal
        } catch (err) {
            showModalMessage(t('animals.list.error'), serverMessage(err.response?.data?.message) || t('animals.list.dupDismissFailed'));
        }
    };

    const pairs = groups.flatMap(({ primary, duplicates = [] }) => duplicates.map(({ animal, reasons = [] }) => ({ key: `${primary.id_public}|${animal.id_public}`, animals: [primary, animal], reasons })));

    return (
        <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
                <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-dark-text-secondary hover:text-gray-800 dark:hover:text-dark-text transition">
                    <ChevronLeft size={16} />
                    {backLabel}
                </button>
                <button type="button" onClick={load} disabled={loading} className="flex items-center gap-1 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text-secondary transition disabled:opacity-50">
                    <RefreshCw size={12} />
                    {t('animalList.refresh')}
                </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
                <Search size={18} className="text-amber-600 dark:text-amber-400" />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{t('animals.list.findDuplicates')}</h3>
                {!loading && <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-full">{pairs.length}</span>}
            </div>

            {loading ? (
                <div className="flex justify-center py-12"><Loader2 size={32} className="animate-spin text-gray-400 dark:text-dark-text-muted" /></div>
            ) : pairs.length === 0 ? (
                <div className="text-center py-16 text-gray-500 dark:text-dark-text-muted">
                    <Sparkles size={48} className="text-gray-300 dark:text-dark-border mx-auto mb-3" />
                    <p className="text-sm font-medium">{t('animals.list.noDuplicates')}</p>
                    <p className="text-xs mt-1">{t('animals.list.cleanCollection')}</p>
                </div>
            ) : pairs.map(({ key, animals, reasons }) => (
                <div key={key} className="bg-white dark:bg-dark-card-bg rounded-lg border border-amber-200 dark:border-amber-700/60 shadow-sm">
                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-t-lg border-b border-amber-100 dark:border-amber-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <p className="text-xs text-amber-800 dark:text-amber-300 font-medium">{reasons.map((reason) => reasonText(reason, t)).join(' • ')}</p>
                        {merging !== key && (
                            <div className="flex gap-2 flex-shrink-0">
                                <button type="button" onClick={() => dismiss(...animals.map((a) => a.id_public))} className="text-xs px-3 py-1.5 bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover border border-gray-300 dark:border-dark-border text-gray-700 dark:text-dark-text-secondary rounded transition">
                                    {t('animals.list.notDuplicate')}
                                </button>
                                <button type="button" onClick={() => setMerging(key)} className="text-xs px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded transition">
                                    {t('animals.list.merge')}
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-dark-border">
                        {animals.map((animal) => <AnimalSummary key={animal.id_public} animal={animal} t={t} />)}
                    </div>
                    {merging === key && <MergePanel pair={animals} showModalMessage={showModalMessage} onCancel={() => setMerging(null)} onMerged={() => { onMerged(); load(); }} />}
                </div>
            ))}
        </div>
    );
};

export default DuplicatesScreen;
