import React, { useState, useEffect } from 'react';
import { Mars, Venus, VenusAndMars, Eye, EyeOff, Heart, HeartOff, Loader2, Users, Circle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import AddOffspringModal from './AddOffspringModal';
import apiClient from '../../../utils/apiClient';
import { varietyOf } from './helpers';

// Stored animal status -> animalList.<key> (same keys the animal list uses). Unknown statuses show as stored.
const STATUS_KEYS = { Pet: 'pet', Growout: 'growout', Breeder: 'breeder', Available: 'available', Booked: 'booked', Retired: 'retired', Deceased: 'deceased', Culled: 'culled', Rehomed: 'rehomed', Unknown: 'unknown' };

const OffspringTab = ({ litter, offspring, loading, onView, onOffspringChanged, onUnlink, animalBreedingLines = {}, breedingLineDefs = [], speciesOptions = [] }) => {
    const { t } = useTranslation();
    const statusText = (s) => (STATUS_KEYS[s] ? t(`animalList.${STATUS_KEYS[s]}`, { defaultValue: s }) : s);
    const [search, setSearch] = useState('');
    const [genderFilter, setGenderFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [addOpen, setAddOpen] = useState(false);
    const [creatorNames, setCreatorNames] = useState({});
    useEffect(() => {
        const ids = [...new Set((offspring || []).filter(a => !a.ownerId_public && a.creatorId_public).map(a => a.creatorId_public))];
        if (!ids.length) return;
        let cancelled = false;
        (async () => {
            const results = await Promise.all(ids.map(async (id) => {
                try {
                    const res = await apiClient.get(`/public/profile/${id}`);
                    const p = res.data || {};
                    return [id, p.breederName || p.personalName || id];
                } catch (e) {
                    return [id, id];
                }
            }));
            if (cancelled) return;
            setCreatorNames(prev => {
                const next = { ...prev };
                results.forEach(([id, name]) => { next[id] = name; });
                return next;
            });
        })();
        return () => { cancelled = true; };
    }, [offspring]);
    if (loading) return <div className="flex items-center py-8 text-gray-500"><Loader2 className="animate-spin mr-2" size={18} /> {t('litters.details.offspringTab.loading')}</div>;
    const filtered = offspring.filter(a => {
        if (search && !(a.name || '').toLowerCase().includes(search.toLowerCase())) return false;
        if (genderFilter !== 'all' && a.gender !== genderFilter) return false;
        if (statusFilter !== 'all' && a.status !== statusFilter) return false;
        return true;
    });
    const total = offspring.length;
    const male = offspring.filter(a => a.gender === 'Male').length;
    const female = offspring.filter(a => a.gender === 'Female').length;
    const intersex = offspring.filter(a => a.gender === 'Intersex').length;
    const mixed = 0; // excluded
    const unknown = total - male - female - intersex - mixed;
    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
                <input value={search} onChange={e => setSearch(e.target.value)} className="border rounded px-2 py-1 text-sm" placeholder={t('litters.details.offspringTab.search')} />
                <select value={genderFilter} onChange={e => setGenderFilter(e.target.value)} className="border rounded px-2 py-1 text-sm">
                    <option value="all">{t('litters.details.offspringTab.allGenders')}</option>
                    <option value="Male">{t('animalList.male')}</option>
                    <option value="Female">{t('animalList.female')}</option>
                    <option value="Intersex">{t('animalList.intersex')}</option>
                    <option value="Mixed">{t('animalList.mixed')}</option>
                    <option value="Unknown">{t('animalList.unknown')}</option>
                </select>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-2 py-1 text-sm">
                    <option value="all">{t('litters.details.offspringTab.allStatuses')}</option>
                    {[...new Set(offspring.map(a => a.status).filter(Boolean))].map(s => <option key={s} value={s}>{statusText(s)}</option>)}
                </select>
                <span className="text-xs text-gray-500 flex items-center gap-2">{t('litters.details.offspringTab.total', { count: total })} / <Mars size={12} className="text-blue-500"/> {male} / <Venus size={12} className="text-pink-500"/> {female} / <VenusAndMars size={12} className="text-purple-500"/> {intersex} / <Circle size={12} className="text-gray-400"/> {unknown}</span>
                <button type="button" onClick={() => setAddOpen(true)} className="ml-auto px-3 py-1 text-sm rounded bg-primary text-black">{t('litters.details.offspringTab.add')}</button>
            </div>
            {!filtered.length ? (
                <div className="py-8 text-center text-sm text-gray-500 dark:text-dark-text-muted">{t('litters.details.offspringTab.none')}</div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filtered.map(a => (
                        <div key={a.id_public || a._id} className="rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card-bg p-3">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-2">
                                    {a.gender === 'Male' ? <Mars size={14} className="text-blue-500"/> : a.gender === 'Female' ? <Venus size={14} className="text-pink-500"/> : a.gender === 'Intersex' ? <VenusAndMars size={14} className="text-purple-500"/> : a.gender === 'Mixed' ? <Users size={14} className="text-teal-500"/> : <Circle size={14} className="text-gray-400"/>}
                                    <span className="font-medium text-sm">{formatAnimalDisplayName(a)}</span>
                                </div>
                                <div className="flex gap-1">
                                    {(a.isDisplay || a.isPublic || a.isDisplayAnimal) ? <Eye size={14} className="text-green-500" /> : <EyeOff size={14} className="text-gray-400" />}
                                    {a.isOwned || a.owned ? <Heart size={14} className="text-red-500" /> : <HeartOff size={14} className="text-gray-400" />}
                                </div>
                            </div>
                            <button type="button" onClick={() => onView && onView(a)} className="flex gap-3 mt-2 w-full text-left">
                                {(a.imageUrl || a.photoUrl) ? (
                                    <img src={a.imageUrl || a.photoUrl} alt="" className="w-16 h-16 rounded-lg object-cover" />
                                ) : (
                                    <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-dark-surface" />
                                )}
                                <div className="text-xs space-y-1 min-w-0">
                                    <div className="truncate">{a.variety || varietyOf(a) || t('litters.details.offspringTab.unknown')}</div>
                                    <div className="font-mono truncate">{a.geneticCode || t('litters.details.offspringTab.unknown')}</div>
                                    <div>{a.status ? statusText(a.status) : t('litters.details.offspringTab.unknown')}</div>
                                    <div className="text-gray-500">{a.ownerId_public ? (a.ownerInfo?.breederName || a.ownerInfo?.personalName || a.manualownerName || a.ownerId_public) : (a.manualownerName || creatorNames[a.creatorId_public] || a.creatorId_public || a.owner || a.ownerName || '')}</div>
                                </div>
                            </button>
                            <button type="button" onClick={() => onUnlink?.(a)} className="mt-2 text-xs text-red-500">{t('litters.details.offspringTab.unlink')}</button>
                        </div>
                    ))}
                </div>
            )}
        <AddOffspringModal
            open={addOpen}
            onClose={() => setAddOpen(false)}
            litter={litter}
            offspring={offspring}
            onComplete={onOffspringChanged}
            speciesOptions={speciesOptions}
        />
        </div>
    );
};

export default OffspringTab;
