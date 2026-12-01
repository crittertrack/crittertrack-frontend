import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, RefreshCw, Archive, ArchiveRestore, ArrowLeftRight, Loader2, Search, X } from 'lucide-react';
import apiClient from '../utils/apiClient';
import InfoButton from './shared/InfoButton';
import { STATUS_OPTIONS } from '../utils/constants';

const STATUS_TRANSLATION_KEYS = {
    Pet: 'pet',
    Growout: 'growout',
    Breeder: 'breeder',
    Available: 'available',
    Booked: 'booked',
    Retired: 'retired',
    Deceased: 'deceased',
    Culled: 'culled',
    Rehomed: 'rehomed',
    Unknown: 'unknown',
};

const ArchiveScreen = ({
    onBack,
    soldOwnerFilter,
    setSoldOwnerFilter,
    collapsedMgmtSections,
    setCollapsedMgmtSections,
    navigate,
    authToken,
    API_BASE_URL,
    showModalMessage,
    fetchAnimals,
    MgmtAnimalCard,
    SectionHeader,
    userProfile
}) => {
    const { t } = useTranslation();
    // Temporary, single-user request  show the animal's own owner field on archived cards.
    const showOwnerField = userProfile?.id_public === 'CTU2';
    const [archivedAnimals, setArchivedAnimals] = useState([]);
    const [soldTransferredAnimals, setSoldTransferredAnimals] = useState([]);
    const [archiveLoading, setArchiveLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [unarchivingAll, setUnarchivingAll] = useState(false);

    const fetchArchiveData = useCallback(async () => {
        if (!authToken) return;
        setArchiveLoading(true);
        try {
            const response = await apiClient.get('/animals/archived');
            const data = response.data || {};

            const archived = Array.isArray(data.archived) ? data.archived : Object.values(data.archived || {});
            const soldTransferred = Array.isArray(data.soldTransferred) ? data.soldTransferred : Object.values(data.soldTransferred || {});

            setArchivedAnimals(archived);
            setSoldTransferredAnimals(soldTransferred);
        } catch (error) {
            console.error('Failed to fetch archive data:', error);
            setArchivedAnimals([]);
            setSoldTransferredAnimals([]);
        } finally {
            setArchiveLoading(false);
        }
    }, [authToken, API_BASE_URL]);

    useEffect(() => { fetchArchiveData(); }, [fetchArchiveData]);

    const matchesSearch = useCallback((animal, query) => {
        if (!query) return true;
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return [animal.name, animal.prefix, animal.suffix, animal.id_public, animal.species, animal.manualownerName]
            .filter(Boolean)
            .some(field => field.toLowerCase().includes(q));
    }, []);

    const filteredArchivedAnimals = useMemo(
        () => archivedAnimals.filter(a => matchesSearch(a, searchQuery) && (!statusFilter || a.status === statusFilter)),
        [archivedAnimals, searchQuery, statusFilter, matchesSearch]
    );
    const filteredSoldTransferredAnimals = useMemo(
        () => soldTransferredAnimals.filter(a => matchesSearch(a, searchQuery) && (!statusFilter || a.status === statusFilter)),
        [soldTransferredAnimals, searchQuery, statusFilter, matchesSearch]
    );

    // Only offer statuses that actually appear in the archive, not the full app-wide list.
    const availableStatuses = useMemo(() => {
        const all = [...archivedAnimals, ...soldTransferredAnimals].map(a => a.status).filter(Boolean);
        return STATUS_OPTIONS.filter(s => all.includes(s));
    }, [archivedAnimals, soldTransferredAnimals]);

    const handleUnarchive = async (animal) => {
        try {
            const res = await apiClient.put(`/animals/${animal.id_public}`, { archived: false });
            // Merge onto the known animal instead of trusting res.data alone \u2014 a queued
            // (offline) write only echoes back { archived: false }, missing id_public and
            // every other field, which would otherwise silently break the animal-updated merge.
            const updatedAnimal = { ...animal, ...(res.data?.animal || res.data), id_public: animal.id_public, archived: false };
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: updatedAnimal }));
            window.dispatchEvent(new Event('animals-changed'));
            showModalMessage(t('archive.successTitle'), t('archive.unarchiveSuccess'));
            fetchArchiveData();
            fetchAnimals();
        } catch (err) {
            showModalMessage(t('archive.errorTitle'), err.response?.data?.message || t('archive.unarchiveFailed'));
        }
    };

    // Unarchives every animal currently in the "Archived" bucket (excludes Sold/Transferred,
    // which is intentionally not offered a bulk-restore since those animals aren't owned anymore).
    // Respects the current search/status filters so a user narrowing the list can restore just
    // the filtered subset rather than being forced to always act on everything.
    const handleUnarchiveAll = async () => {
        const targets = filteredArchivedAnimals;
        if (targets.length === 0) return;

        const confirmed = window.confirm(t('archive.confirmUnarchiveAll', { count: targets.length }));
        if (!confirmed) return;

        setUnarchivingAll(true);
        let successCount = 0;
        let failCount = 0;
        try {
            for (const animal of targets) {
                try {
                    const res = await apiClient.put(`/animals/${animal.id_public}`, { archived: false });
                    const updatedAnimal = { ...animal, ...(res.data?.animal || res.data), id_public: animal.id_public, archived: false };
                    window.dispatchEvent(new CustomEvent('animal-updated', { detail: updatedAnimal }));
                    successCount += 1;
                } catch (err) {
                    console.error(`Failed to unarchive ${animal.id_public}:`, err);
                    failCount += 1;
                }
            }
            window.dispatchEvent(new Event('animals-changed'));
            if (failCount === 0) {
                showModalMessage(t('archive.successTitle'), t('archive.unarchiveAllSuccess', { count: successCount }));
            } else {
                showModalMessage(
                    t('archive.partialSuccessTitle'),
                    t('archive.unarchiveAllPartialSuccess', { successCount, failCount })
                );
            }
            fetchArchiveData();
            fetchAnimals();
        } finally {
            setUnarchivingAll(false);
        }
    };

    return (
        <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
                <button
                    onClick={onBack}
                    className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-dark-text-secondary hover:text-gray-800 dark:hover:text-dark-text transition"
                >
                    <ChevronLeft size={16} />
                    {t('archive.back')}
                </button>
                <button
                    onClick={fetchArchiveData}
                    disabled={archiveLoading}
                    className="flex items-center gap-1 text-xs text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text-secondary transition disabled:opacity-50"
                >
                    <RefreshCw size={12} />
                    {t('archive.refresh')}
                </button>
            </div>

            <div className="flex items-center gap-2">
                <Archive size={18} className="text-gray-600 dark:text-dark-text-secondary" />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{t('archive.title')}</h3>
                <span className="text-xs bg-gray-100 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary px-2 py-0.5 rounded-full">
                    {t('archive.animalCount', { count: archivedAnimals.length + soldTransferredAnimals.length })}
                </span>
                <InfoButton title={t('archive.title')} lessonId="archive-overview">
                    <p>{t('archive.infoArchived')}</p>
                    <p>{t('archive.infoSoldTransferred')}</p>
                    <p>{t('archive.infoUnarchive')}</p>
                </InfoButton>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-dark-text-muted" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder={t('archive.searchPlaceholder')}
                        className="w-full pl-9 pr-8 py-1.5 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text placeholder:text-gray-400 dark:placeholder:text-dark-text-muted focus:ring-2 focus:ring-purple-300 dark:focus:ring-dark-accent-purple focus:border-purple-400 dark:focus:border-dark-accent-purple"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text-secondary"
                            title={t('archive.clearSearch')}
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>
                {availableStatuses.length > 0 && (
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="text-sm border border-gray-300 dark:border-dark-border rounded-lg px-2 py-1.5 bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-2 focus:ring-purple-300 dark:focus:ring-dark-accent-purple focus:border-purple-400 dark:focus:border-dark-accent-purple"
                        title={t('archive.filterByStatus')}
                    >
                        <option value="">{t('archive.allStatuses')}</option>
                        {availableStatuses.map(s => (
                            <option key={s} value={s}>
                                {t(`animalList.${STATUS_TRANSLATION_KEYS[s] || s}`, { defaultValue: s })}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {archiveLoading ? (
                <div className="flex justify-center py-12">
                    <Loader2 size={32} className="animate-spin text-gray-400 dark:text-dark-text-muted" />
                </div>
            ) : (
                <div className="space-y-3 sm:space-y-4">

                    {/* -- SOLD / TRANSFERRED -------------------------------- */}
                    <div className="border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden shadow-sm">
                        <SectionHeader
                            sectionKey="soldTransferred"
                            icon={<ArrowLeftRight size={18} className="text-orange-600 dark:text-orange-400" />}
                            title={t('archive.soldTransferred')}
                            count={filteredSoldTransferredAnimals.length}
                            bgClass="bg-orange-50 dark:bg-orange-900/20"
                        />
                        {!collapsedMgmtSections['soldTransferred'] && (() => {
                            const soldOwners = [...new Map(
                                filteredSoldTransferredAnimals
                                    .filter(a => a.manualownerName)
                                    .map(a => [a.creatorId_public || a.manualownerName, { key: a.creatorId_public || a.manualownerName, label: a.manualownerName }])
                            ).values()].sort((a, b) => a.label.localeCompare(b.label));
                            const filteredSoldList = soldOwnerFilter
                                ? filteredSoldTransferredAnimals.filter(a => (a.creatorId_public || a.manualownerName) === soldOwnerFilter)
                                : filteredSoldTransferredAnimals;
                            return (
                                <div className="p-3 space-y-2">
                                    {filteredSoldTransferredAnimals.length === 0
                                        ? <div className="text-sm text-gray-400 dark:text-dark-text-muted text-center py-4">{searchQuery ? t('archive.noMatchingSoldTransferred') : t('archive.noSoldTransferred')}</div>
                                        : <>
                                            {soldOwners.length > 1 && (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-medium text-gray-500 dark:text-dark-text-secondary whitespace-nowrap">{t('archive.filterByRecipient')}</span>
                                                    <select
                                                        value={soldOwnerFilter}
                                                        onChange={e => setSoldOwnerFilter(e.target.value)}
                                                        className="flex-1 text-xs border border-gray-300 dark:border-dark-border rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-orange-300 dark:focus:ring-orange-700 focus:border-orange-400 dark:focus:border-orange-600 bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                    >
                                                        <option value="">{t('archive.allRecipients', { count: filteredSoldTransferredAnimals.length })}</option>
                                                        {soldOwners.map(o => (
                                                            <option key={o.key} value={o.key}>
                                                                {o.label} ({filteredSoldTransferredAnimals.filter(a => (a.creatorId_public || a.manualownerName) === o.key).length})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )}
                                            <div className="space-y-1.5">
                                                {filteredSoldList.map(a => (
                                                    <MgmtAnimalCard
                                                        key={a._id || a.id_public}
                                                        animal={a}
                                                        extras={
                                                            a.manualownerName ? (
                                                                <button
                                                                    className="flex items-center gap-1.5 shrink-0 min-w-0 hover:opacity-80 transition-opacity"
                                                                    title={t('archive.viewProfile', { name: a.manualownerName })}
                                                                    onClick={e => { e.stopPropagation(); if (a.creatorIdPublic) navigate(`/user/${a.creatorIdPublic}`); }}
                                                                >
                                                                    {a.ownerAvatar
                                                                        ? <img src={a.ownerAvatar} alt={a.manualownerName} className="w-5 h-5 rounded-full object-cover shrink-0 border border-orange-200 dark:border-orange-700/60" />
                                                                        : <span className="w-5 h-5 rounded-full bg-orange-200 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 text-[10px] font-bold flex items-center justify-center shrink-0">{a.manualownerName.charAt(0).toUpperCase()}</span>
                                                                    }
                                                                    <span className="text-xs text-orange-700 dark:text-orange-300 font-medium max-w-[110px] truncate whitespace-nowrap">{a.manualownerName}</span>
                                                                </button>
                                                            ) : null
                                                        }
                                                    />
                                                ))}
                                            </div>
                                        </>
                                    }
                                </div>
                            );
                        })()}
                    </div>

                    {/* -- ARCHIVED ANIMALS -------------------------------- */}
                    <div className="border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden shadow-sm">
                        <SectionHeader
                            sectionKey="archived"
                            icon={<Archive size={18} className="text-gray-600 dark:text-dark-text-secondary" />}
                            title={t('archive.archivedAnimals')}
                            count={filteredArchivedAnimals.length}
                            bgClass="bg-gray-50 dark:bg-dark-surface"
                        />
                        {!collapsedMgmtSections['archived'] && (
                            <div className="p-3 space-y-1.5">
                                {filteredArchivedAnimals.length > 0 && (
                                    <div className="flex justify-end pb-1">
                                        <button
                                            onClick={handleUnarchiveAll}
                                            disabled={unarchivingAll}
                                            className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg border bg-blue-500 dark:bg-dark-info-blue text-white hover:bg-blue-600 dark:hover:bg-dark-info-blue-hover border-blue-500 dark:border-dark-info-blue disabled:opacity-50 whitespace-nowrap"
                                            title={t('archive.unarchiveAllTitle')}
                                        >
                                            {unarchivingAll ? <Loader2 size={12} className="animate-spin" /> : <ArchiveRestore size={12} />}
                                            {t('archive.unarchiveAll', { count: filteredArchivedAnimals.length })}
                                        </button>
                                    </div>
                                )}
                                {filteredArchivedAnimals.length === 0
                                    ? <div className="text-sm text-gray-400 dark:text-dark-text-muted text-center py-4">{searchQuery ? t('archive.noMatchingArchived') : t('archive.noArchived')}</div>
                                    : filteredArchivedAnimals.map(a => (
                                        <MgmtAnimalCard
                                            key={a._id || a.id_public}
                                            animal={a}
                                            middleContent={showOwnerField ? a.manualownerName : null}
                                            extras={
                                                <button
                                                    onClick={e => { e.stopPropagation(); handleUnarchive(a); }}
                                                    className="text-xs px-2 py-0.5 rounded font-medium border bg-blue-500 dark:bg-dark-info-blue text-white hover:bg-blue-600 dark:hover:bg-dark-info-blue-hover border-blue-500 dark:border-dark-info-blue whitespace-nowrap"
                                                >
                                                    {t('archive.unarchive')}
                                                </button>
                                            }
                                        />
                                    ))
                                }
                            </div>
                        )}
                    </div>

                    {archivedAnimals.length === 0 && soldTransferredAnimals.length === 0 && (
                        <div className="text-center py-16 text-gray-400 dark:text-dark-text-muted">
                            <Archive size={48} className="mx-auto mb-3 text-gray-300 dark:text-dark-border" />
                            <p className="text-sm font-medium">{t('archive.noRecordsTitle')}</p>
                            <p className="text-xs mt-1">{t('archive.noRecordsDescription')}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ArchiveScreen;