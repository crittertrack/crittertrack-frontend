import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '../../../i18n';
import apiClient from '../../../utils/apiClient';
import { getLitterAppearanceFields } from '../../../utils/litterSpeciesPresentation';
import { getLocalizedSpeciesName } from '../../../utils/speciesUtils';

const AddOffspringModal = ({ open, onClose, litter, offspring = [], onComplete, speciesOptions = [] }) => {
    const { t } = useTranslation();
    const [mode, setMode] = useState('quick');
    const [name, setName] = useState('');
    const [gender, setGender] = useState('Unknown');
    const [appearance, setAppearance] = useState({});
    const [animals, setAnimals] = useState([]);
    const [animalsLoading, setAnimalsLoading] = useState(false);
    const [savingId, setSavingId] = useState(null);
    const [search, setSearch] = useState('');
    const [error, setError] = useState('');
    const animalsRequestStarted = useRef(false);
    // Animals already linked to a different litter can't be linked again.
    const [otherLitterIds, setOtherLitterIds] = useState(() => new Set());
    const [selectedIds, setSelectedIds] = useState(() => new Set());

    const species = litter?.species || litter?.sire?.species || litter?.dam?.species || '';
    const appearanceFields = getLitterAppearanceFields(species, speciesOptions);
    const linkedIds = useMemo(() => new Set([
        ...(litter?.offspringIds_public || []),
        ...(offspring || []).map(animal => animal.id_public),
    ].filter(Boolean)), [litter?.offspringIds_public, offspring]);
    const candidates = useMemo(() => {
        const query = search.trim().toLowerCase();
        return animals.filter(animal => (
            animal.id_public &&
            !linkedIds.has(animal.id_public) &&
            !otherLitterIds.has(animal.id_public) &&
            (!species || animal.species === species) &&
            (!query || `${animal.name || ''} ${animal.id_public} ${animal.species || ''}`.toLowerCase().includes(query))
        ));
    }, [animals, linkedIds, otherLitterIds, search, species]);

    useEffect(() => {
        if (!open || mode !== 'link' || animals.length || animalsRequestStarted.current) return;
        let cancelled = false;
        animalsRequestStarted.current = true;
        setAnimalsLoading(true);
        setError('');
        Promise.resolve(apiClient.get('/litters'))
            .then(res => {
                if (cancelled || !Array.isArray(res?.data)) return;
                const ids = new Set();
                res.data.forEach(l => {
                    if (l._id === litter?._id) return;
                    (l.offspringIds_public || []).forEach(id => ids.add(id));
                });
                setOtherLitterIds(ids);
            })
            .catch(() => {});
        apiClient.get('/animals')
            .then(res => {
                if (!Array.isArray(res.data)) throw new Error(i18n.t('litters.details.addOffspring.errInvalidList'));
                if (!cancelled) setAnimals(res.data);
            })
            .catch(err => {
                if (!cancelled) {
                    animalsRequestStarted.current = false;
                    setError(err.response?.data?.message || err.message || i18n.t('litters.details.addOffspring.errLoad'));
                }
            })
            .finally(() => {
                if (!cancelled) setAnimalsLoading(false);
            });
        return () => {
            cancelled = true;
            animalsRequestStarted.current = false;
        };
    }, [open, mode, animals.length]);

    if (!open) return null;

    // Only count ticks that are still on the visible list (search/filter or another save may drop some).
    const selectedCount = candidates.filter(animal => selectedIds.has(animal.id_public)).length;

    const countsFor = (linkedAnimals, linkedCount) => {
        const maleCount = linkedAnimals.filter(animal => animal.gender === 'Male').length;
        const femaleCount = linkedAnimals.filter(animal => animal.gender === 'Female').length;
        const unknownCount = linkedAnimals.length - maleCount - femaleCount;
        const litterSizeBorn = Math.max(Number(litter.litterSizeBorn || litter.numberBorn || 0), linkedCount);
        return { maleCount, femaleCount, unknownCount, litterSizeBorn, numberBorn: litterSizeBorn };
    };

    const saveAnimalLink = async (animal, isNew = false) => {
        const animalId = animal.id_public;
        if (!animalId || !litter?._id) {
            setError(t('litters.details.addOffspring.errMissingId'));
            return;
        }
        if (species && animal.species !== species) {
            setError(t('litters.details.addOffspring.errSpecies', { species }));
            return;
        }
        setSavingId(animalId);
        setError('');
        try {
            const existing = offspring || [];
            const existingIds = [...new Set([
                ...(litter.offspringIds_public || []),
                ...existing.map(item => item.id_public),
            ].filter(Boolean))];
            const linkedAnimals = [...existing, animal];
            if (!isNew) {
                await apiClient.put(`/animals/${encodeURIComponent(animalId)}`, {
                    sireId_public: litter.sireId_public || litter.sire?.id_public || null,
                    damId_public: litter.damId_public || litter.dam?.id_public || null,
                });
            }
            await apiClient.put(`/litters/${encodeURIComponent(litter._id)}`, {
                offspringIds_public: [...new Set([...existingIds, animalId])],
                ...countsFor(linkedAnimals, existingIds.length + 1),
            });
            await onComplete?.(animal);
            onClose();
        } catch (err) {
            console.error('[AddOffspringModal]', err);
            setError(err.response?.data?.message || (isNew
                ? t('litters.details.addOffspring.errCreatedNotLinked')
                : t('litters.details.addOffspring.errLink')));
        } finally {
            setSavingId(null);
        }
    };

    const toggleSelected = (animalId) => setSelectedIds(current => {
        const next = new Set(current);
        if (next.has(animalId)) next.delete(animalId); else next.add(animalId);
        return next;
    });

    // Links every ticked animal in one go: parents first (per animal), then ONE litter update with
    // the full list, so nothing races on a stale offspring list.
    const linkSelected = async () => {
        const picked = candidates.filter(animal => selectedIds.has(animal.id_public));
        if (!picked.length) return;
        if (!litter?._id) {
            setError(t('litters.details.addOffspring.errMissingId'));
            return;
        }
        const wrongSpecies = picked.find(animal => species && animal.species !== species);
        if (wrongSpecies) {
            setError(t('litters.details.addOffspring.errSpecies', { species }));
            return;
        }
        setSavingId('multi');
        setError('');
        try {
            const parentPatch = {
                sireId_public: litter.sireId_public || litter.sire?.id_public || null,
                damId_public: litter.damId_public || litter.dam?.id_public || null,
            };
            const results = await Promise.allSettled(picked.map(animal =>
                apiClient.put(`/animals/${encodeURIComponent(animal.id_public)}`, parentPatch)));
            const ok = picked.filter((_, i) => results[i].status === 'fulfilled');
            const failedCount = picked.length - ok.length;
            if (ok.length) {
                const existing = offspring || [];
                const existingIds = [...new Set([
                    ...(litter.offspringIds_public || []),
                    ...existing.map(item => item.id_public),
                ].filter(Boolean))];
                const allIds = [...new Set([...existingIds, ...ok.map(animal => animal.id_public)])];
                await apiClient.put(`/litters/${encodeURIComponent(litter._id)}`, {
                    offspringIds_public: allIds,
                    ...countsFor([...existing, ...ok], allIds.length),
                });
                await onComplete?.(ok[0]);
            }
            if (failedCount) {
                // Keep the modal open on the ones that failed so they can be retried.
                setSelectedIds(new Set(picked.filter((_, i) => results[i].status === 'rejected').map(animal => animal.id_public)));
                setError(t('litters.details.addOffspring.errLinkSome', { count: failedCount }));
            } else {
                onClose();
            }
        } catch (err) {
            console.error('[AddOffspringModal]', err);
            setError(err.response?.data?.message || t('litters.details.addOffspring.errLink'));
        } finally {
            setSavingId(null);
        }
    };

    const handleQuickAdd = async (event) => {
        event.preventDefault();
        if (!name.trim()) {
            setError(t('litters.details.addOffspring.errName'));
            return;
        }
        if (!species) {
            setError(t('litters.details.addOffspring.errNoSpecies'));
            return;
        }
        const animal = {
            name: name.trim(),
            species,
            gender,
            birthDate: litter.birthDate || undefined,
            status: 'Pet',
            sireId_public: litter.sireId_public || litter.sire?.id_public || null,
            damId_public: litter.damId_public || litter.dam?.id_public || null,
            color: appearance.color?.trim() || null,
            coat: appearance.coat?.trim() || null,
            ...Object.fromEntries(appearanceFields
                .filter(({ key }) => !['color', 'coat'].includes(key) && appearance[key]?.trim())
                .map(({ key }) => [key, appearance[key].trim()])),
            isOwned: true,
        };
        setSavingId('new');
        setError('');
        try {
            const res = await apiClient.post('/animals', animal);
            if (!res.data?.id_public) throw new Error(t('litters.details.addOffspring.errNoId'));
            await saveAnimalLink(res.data, true);
        } catch (err) {
            console.error('[AddOffspringModal]', err);
            setError(err.response?.data?.message || err.message || t('litters.details.addOffspring.errCreate'));
            setSavingId(null);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="add-offspring-title">
            <div className="bg-white dark:bg-dark-card-bg rounded-lg p-4 w-full max-w-md max-h-[90vh] overflow-y-auto space-y-3">
                <div className="flex items-center justify-between">
                    <h2 id="add-offspring-title" className="text-base font-semibold">{t('litters.details.addOffspring.title')}</h2>
                    <button type="button" onClick={onClose} className="px-2 py-1 text-sm">{t('litters.details.addOffspring.close')}</button>
                </div>
                <div className="flex gap-2">
                    <button type="button" onClick={() => { setMode('quick'); setError(''); }} className={`px-3 py-1 text-sm rounded ${mode === 'quick' ? 'bg-primary text-black' : 'border'}`}>{t('litters.details.addOffspring.quick')}</button>
                    <button type="button" onClick={() => { setMode('link'); setError(''); }} className={`px-3 py-1 text-sm rounded ${mode === 'link' ? 'bg-primary text-black' : 'border'}`}>{t('litters.details.addOffspring.link')}</button>
                </div>
                {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                {mode === 'quick' ? (
                    <form onSubmit={handleQuickAdd} className="space-y-3">
                        <label className="block text-xs font-medium">
                            {t('litters.details.addOffspring.name')}
                            <input value={name} onChange={e => setName(e.target.value)} placeholder={t('litters.details.addOffspring.namePlaceholder')} className="mt-1 w-full border rounded px-2 py-1 text-sm" required />
                        </label>
                        <label className="block text-xs font-medium">
                            {t('litters.details.addOffspring.gender')}
                            <select value={gender} onChange={e => setGender(e.target.value)} className="mt-1 w-full border rounded px-2 py-1 text-sm">
                                <option value="Male">{t('animalList.male')}</option>
                                <option value="Female">{t('animalList.female')}</option>
                                <option value="Intersex">{t('animalList.intersex')}</option>
                                <option value="Unknown">{t('animalList.unknown')}</option>
                            </select>
                        </label>
                        {appearanceFields.map(({ key, label }) => (
                            <label key={key} className="block text-xs font-medium">
                                {label}
                                <input
                                    aria-label={label}
                                    value={appearance[key] || ''}
                                    onChange={event => setAppearance(current => ({ ...current, [key]: event.target.value }))}
                                    placeholder={label}
                                    className="mt-1 w-full border rounded px-2 py-1 text-sm"
                                />
                            </label>
                        ))}
                        <p className="text-xs text-gray-500">{t('litters.details.addOffspring.inherited')}</p>
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={onClose} className="px-3 py-1 text-sm">{t('litters.details.addOffspring.cancel')}</button>
                            <button type="submit" disabled={savingId !== null} className="px-3 py-1 text-sm rounded bg-primary text-black disabled:opacity-50">
                                {savingId === 'new' ? <Loader2 className="inline animate-spin" size={14} /> : t('litters.details.addOffspring.add')}
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('litters.details.addOffspring.search')} aria-label={t('litters.details.addOffspring.search')} className="w-full border rounded px-2 py-1 text-sm" />
                        <div className="max-h-60 overflow-auto space-y-2">
                            {animalsLoading ? (
                                <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="animate-spin" size={16} /> {t('litters.details.addOffspring.loading')}</p>
                            ) : candidates.length ? candidates.map(animal => (
                                <label key={animal.id_public} className="flex items-center gap-2 border rounded px-2 py-1 text-sm cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4"
                                        checked={selectedIds.has(animal.id_public)}
                                        disabled={savingId !== null}
                                        onChange={() => toggleSelected(animal.id_public)}
                                    />
                                    <span>{animal.name || animal.id_public} <span className="text-xs text-gray-500">{getLocalizedSpeciesName(animal.species)}</span></span>
                                </label>
                            )) : !error && <p className="text-sm text-gray-500">{t('litters.details.addOffspring.none')}</p>}
                        </div>
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={onClose} className="px-3 py-1 text-sm">{t('litters.details.addOffspring.done')}</button>
                            <button
                                type="button"
                                disabled={savingId !== null || selectedCount === 0}
                                onClick={linkSelected}
                                className="px-3 py-1 text-sm rounded bg-primary text-black disabled:opacity-50"
                            >
                                {savingId === 'multi' ? <Loader2 className="inline animate-spin" size={14} /> : t('litters.details.addOffspring.linkSelected', { count: selectedCount })}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default AddOffspringModal;
