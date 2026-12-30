import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../utils/apiClient';
import { Circle, Eye, EyeOff, Edit, Lightbulb, Loader2, Mars, Venus, Plus, Search, BookOpen, Trash2 } from 'lucide-react';
import NotSentBadge, { shownId } from '../shared/NotSentBadge';
import { formatDateShort } from '../../utils/dateFormatter';
import { deriveStoredStatus, LITTER_STATUS_LABELS } from '../../utils/litterStatus';
import { formatAnimalDisplayName } from '../../utils/animalDisplayName';
import InfoButton from '../shared/InfoButton';
import AnimalImage from '../shared/AnimalImage';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
import { getSpeciesDisplayName } from '../../utils/speciesUtils';
import { resolveLiteMode } from '../../utils/liteMode';

const DEFAULT_SPECIES_OPTIONS = ['Fancy Mouse', 'Fancy Rat', 'Russian Dwarf Hamster', 'Campbells Dwarf Hamster', 'Chinese Dwarf Hamster', 'Syrian Hamster', 'Guinea Pig'];

// Runs `worker` over `items` with at most `limit` in flight at once. Firing one request per litter
// simultaneously (1000+ litters) overwhelms the server/proxy and drops connections (502 / HTTP2 errors).
const runWithConcurrency = (items, limit, worker) => {
    let next = 0;
    const lanes = Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (next < items.length) {
            const item = items[next++];
            try { await worker(item); } catch { /* workers handle their own errors */ }
        }
    });
    return Promise.all(lanes);
};

// Cards are always white; the status shows through the border colour and the badge.
const STATUS_COLORS = {
    planned: 'border-indigo-300 dark:border-indigo-800/60 bg-white dark:bg-dark-card-bg',
    mated: 'border-sky-300 dark:border-sky-800/60 bg-white dark:bg-dark-card-bg',
    pregnant: 'border-pink-300 dark:border-pink-800/60 bg-white dark:bg-dark-card-bg',
    born: 'border-gray-400 dark:border-dark-text-muted bg-white dark:bg-dark-card-bg',
    lost: 'border-rose-300 dark:border-rose-800/60 bg-white dark:bg-dark-card-bg',
};

// The app's coloured gender icons (same colours as the animal cards and lists).
const GENDER_ICON_PROPS = { size: 14, strokeWidth: 2.5, className: 'shrink-0' };
const MaleIcon = ({ size = 14 }) => <Mars {...GENDER_ICON_PROPS} size={size} className="text-primary shrink-0" />;
const FemaleIcon = ({ size = 14 }) => <Venus {...GENDER_ICON_PROPS} size={size} className="text-accent shrink-0" />;
const UnknownIcon = ({ size = 14 }) => <Circle {...GENDER_ICON_PROPS} size={size} className="text-gray-500 dark:text-dark-text-muted shrink-0" />;

const STATUS_BADGE_BG = {
    planned: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300',
    mated: 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300',
    pregnant: 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300',
    born: 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text',
    lost: 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300',
};

const getStatusColor = (status) => STATUS_COLORS[status] || STATUS_COLORS.born;
const getBadgeBg = (status) => STATUS_BADGE_BG[status] || STATUS_BADGE_BG.born;
const QUICK_ACTIONS = {
    planned: { action: 'mated', labelKey: 'markMated', color: 'bg-sky-500 hover:bg-sky-600' },
    mated: { action: 'pregnant', labelKey: 'markPregnant', color: 'bg-pink-500 hover:bg-pink-600' },
    pregnant: { action: 'born', labelKey: 'markBorn', color: 'bg-gray-500 hover:bg-gray-600' },
    born: { action: 'weaned', labelKey: 'markWeaned', color: 'bg-emerald-500 hover:bg-emerald-600' },
};
const getQuickAction = (status) => QUICK_ACTIONS[status] || null;

const ParentPanel = ({ icon, label, animal, fallbackId, onView, align = 'left' }) => {
    const { t } = useTranslation();
    return (
    <div className={`min-w-0 flex-1 rounded-lg bg-gray-50 dark:bg-dark-surface border border-gray-100 dark:border-dark-border px-2.5 py-1.5 ${align === 'right' ? 'text-right' : 'text-left'}`}>
        <div className={`flex items-center gap-1 ${align === 'right' ? 'justify-end' : ''}`}>
            {icon}
            <span className="text-[10px] font-semibold tracking-wider text-gray-400 dark:text-dark-text-muted">{label}</span>
        </div>
        {animal || fallbackId ? (
            <div className={`mt-1 flex items-center gap-2 ${align === 'right' ? 'flex-row-reverse' : ''}`}>
                {/* Photo + name work the same for private/transferred parents: the server sends both. */}
                <div className="shrink-0 w-9 h-9 rounded-md overflow-hidden bg-gray-100 dark:bg-dark-card-bg">
                    <AnimalImage src={animal?.imageUrl || animal?.photoUrl || null} alt="" iconSize={16} />
                </div>
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); if (onView) onView(animal || { id_public: fallbackId }); }}
                    title={animal ? formatAnimalDisplayName(animal) : fallbackId}
                    className={`block min-w-0 flex-1 line-clamp-2 break-words text-sm leading-snug font-medium text-gray-800 dark:text-dark-text hover:underline ${align === 'right' ? 'text-right' : 'text-left'}`}
                >
                    {animal ? formatAnimalDisplayName(animal) : fallbackId}
                </button>
            </div>
        ) : (
            <span className="block text-sm text-gray-400 dark:text-dark-text-muted">{t('litters.overview.unknown')}</span>
        )}
    </div>
    );
};

const Stat = ({ value, label }) => {
    // Display '-' if value is null, undefined, empty, or NaN
    const displayValue = value == null || value !== value // NaN check: NaN !== NaN is true
        ? '-'
        : value;
    
    return (
        <div className="flex-1 text-center min-w-0">
            <div className="text-sm font-medium text-gray-900 dark:text-dark-text">
              {displayValue}
            </div>
            <div className="text-[10px] text-gray-500 dark:text-dark-text-muted">{label}</div>
        </div>
    );
};

const isNum = (v) => v !== null && v !== undefined && v !== '' && !isNaN(Number(v));

const LitterCard = ({
    litter,
    status,
    offspring,
    onTogglePublic,
    onQuickAction,
    onEdit,
    onDetails,
    onViewAnimal,
    onDelete,
    canDelete = true,
    deleting = false,
    coiCalculating = false,
}) => {
    const { t } = useTranslation();
    const quick = getQuickAction(status);
    const coi = litter.inbreedingCoefficient;
    const hasBirth = status === 'born';

    // Only treat a figure as recorded when it is actually stored; never show a made-up 0.
    const sexCounts = [litter.maleCount, litter.femaleCount, litter.unknownCount];
    const anySexRecorded = sexCounts.some(isNum);
    const sexSum = sexCounts.reduce((s, v) => s + (isNum(v) ? Number(v) : 0), 0);
    const bornRaw = litter.litterSizeBorn ?? litter.numberBorn;
    const born = isNum(bornRaw) ? Number(bornRaw) : (anySexRecorded ? sexSum : null);

    // Extraction toggle flags (same as StatsSection/OverviewTab)
    // When extractStillbornFromTotal is true, stillborn are subtracted from total born
    // When extractLossesFromTotal is true, losses & culls are subtracted from total born
    const extractStillbornFromTotal = litter.extractStillbornFromTotal === true;
    const extractLossesFromTotal = litter.extractLossesFromTotal === true;

    const stillborn = litter.stillbornCount ?? null;
    const lossesRaw = litter.lossesCount ?? litter.losses;
    const losses = isNum(lossesRaw) ? Number(lossesRaw) : null;
    // Culls count from the litter
    const cullsCount = litter.cullsCount !== null ? litter.cullsCount : 0;
    // Total loss = stillborn + losses + culls (combined)
    // Use Number() to ensure stillborn and losses are valid numbers, default to 0 if null/undefined
    const totalLoss = stillborn !== null || losses !== null || cullsCount !== 0
        ? Math.max(0, (Number(stillborn) || 0) + (Number(losses) || 0) + cullsCount)
        : null;
    // View total born - applies extraction toggles for card display.
    // When extractStillbornFromTotal is true, stillborn are subtracted from total born.
    // When extractLossesFromTotal is true, losses & culls are subtracted from total born.
    const viewTotalBorn = born !== null
        ? (() => {
            let total = born;
            if (extractStillbornFromTotal && stillborn !== null) {
                total -= Number(stillborn) || 0;
            }
            if (extractLossesFromTotal && losses !== null) {
                total -= Number(losses) || 0;
            }
            if (extractLossesFromTotal && cullsCount !== 0) {
                total -= cullsCount;
            }
            return Math.max(0, total);
        })()
        : null;
    // Total surviving = raw total born - stillborn - losses - culls.
// Always subtracts all categories regardless of extraction toggle flags,
// so the card total surviving is consistent and not double-affected by toggles.
    const totalSurviving = born !== null
        ? Math.max(
            0,
            born -
            (stillborn || 0) -
            (losses || 0) -
            (cullsCount || 0)
        )
        : null;
    const linked = Array.isArray(litter.offspringIds_public)
        ? litter.offspringIds_public.length
        : 0;

    // Always show all 4 stats on the card (mobile + desktop).
    // statCount is used to determine whether to show the stats section;
    // we set it to 4 so the section always renders.
    // Individual stat values display '-' when null/undefined.
    const showBorn = true;
    const showLosses = true;
    const showSurviving = true;
    const showLinked = true;
    const statCount = 4;
    const showSex = anySexRecorded && (hasBirth || sexSum > 0);
    const males = Number(litter.maleCount) || 0;
    const females = Number(litter.femaleCount) || 0;
    const unknown = Number(litter.unknownCount) || 0;

    const birthDateObj = litter.birthDate ? new Date(litter.birthDate) : null;
    const ageStr = birthDateObj && !isNaN(birthDateObj.getTime())
        ? (() => {
            const now = new Date();
            let y = now.getFullYear() - birthDateObj.getFullYear();
            let m = now.getMonth() - birthDateObj.getMonth();
            let d = now.getDate() - birthDateObj.getDate();
            if (d < 0) { m -= 1; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
            if (m < 0) { y -= 1; m += 12; }
            const parts = [];
            if (y > 0) parts.push(t('litters.overview.ageYears', { count: y }));
            if (m > 0) parts.push(t('litters.overview.ageMonths', { count: m }));
            if (d > 0 || parts.length === 0) parts.push(t('litters.overview.ageDays', { count: d }));
            return parts.join(' ');
        })()
        : null;

    const dateLabel = litter.birthDate
        ? `${t('litters.overview.bornOn', { date: formatDateShort(litter.birthDate) })}${ageStr ? ` · ${ageStr}` : ''}`
        : litter.birthDateUnknown
            ? t('litters.overview.bornUnknown')
            : status === 'lost'
                ? (litter.pregnancyLostReason ? t('litters.overview.lostReason', { reason: litter.pregnancyLostReason }) : t('litters.overview.lost'))
                : litter.pregnancyDate
                    ? t('litters.overview.pregnantSince', { date: formatDateShort(litter.pregnancyDate) })
                    : litter.matingDate
                        ? (status === 'planned' ? t('litters.overview.plannedMatingOn', { date: formatDateShort(litter.matingDate) }) : t('litters.overview.matedOn', { date: formatDateShort(litter.matingDate) }))
                        : t('litters.overview.noDates');

    const emptyHint = status === 'lost'
        ? (litter.pregnancyLostReason ? t('litters.overview.emptyLostReason', { reason: litter.pregnancyLostReason }) : t('litters.overview.emptyLost'))
        : status === 'planned'
            ? t('litters.overview.emptyPlanned')
            : litter.expectedDueDate
                ? t('litters.overview.emptyDue', { date: formatDateShort(litter.expectedDueDate) })
                : t('litters.overview.emptyNone');

    // Born litters already confirmed as weaned, or past the 90-day nursing cutoff, have no further transition.
    const daysSinceBirth = litter.birthDate
        ? Math.floor((Date.now() - new Date(litter.birthDate)) / (1000 * 60 * 60 * 24))
        : null;
    const pastNursingCutoff = daysSinceBirth !== null && daysSinceBirth > 90;
    const showPrimary = quick && !(status === 'born' && (litter.weaningConfirmed || pastNursingCutoff));

    const handleCardKeyDown = (e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDetails(litter); }
    };

    return (
        <div
            data-testid="litter-card"
            role="link"
            tabIndex={0}
            onClick={() => onDetails(litter)}
            onKeyDown={handleCardKeyDown}
            className={`rounded-xl border p-3.5 shadow-sm flex flex-col gap-3 cursor-pointer transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${getStatusColor(status)}`}
        >
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onTogglePublic(litter); }}
                            title={litter.isDisplayLitter ? t('litters.overview.publicHide') : t('litters.overview.privateShow')}
                            aria-label={litter.isDisplayLitter ? t('litters.overview.publicHide') : t('litters.overview.privateShow')}
                            className={`shrink-0 p-1 -ml-1 rounded-md hover:bg-gray-100 dark:hover:bg-dark-surface ${litter.isDisplayLitter ? 'text-green-600 dark:text-green-500' : 'text-gray-500 dark:text-dark-text-muted'}`}
                        >
                            {litter.isDisplayLitter ? <Eye size={16} /> : <EyeOff size={16} />}
                        </button>
                        <div className="font-semibold text-gray-900 dark:text-dark-text truncate">
                            {litter.breedingPairCodeName
                                ? litter.breedingPairCodeName
                                : <span className="text-gray-400 dark:text-gray-500 font-light">{t('litters.overview.unnamed')}</span>}
                        </div>
                    </div>
                    <div className="mt-1 text-xs text-gray-500 dark:text-dark-text-muted truncate">
                        {[shownId(litter.litter_id_public), dateLabel].filter(Boolean).join(t('litters.overview.idDateSeparator'))} <NotSentBadge record={litter} />
                    </div>
                </div>
                <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${getBadgeBg(status)}`}>
                    {t(`litters.status.${status}`, { defaultValue: LITTER_STATUS_LABELS[status] || status })}
                </span>
            </div>

            {/* Sire | COI | Dam */}
            <div className="flex items-stretch gap-1.5">
                <ParentPanel
                    icon={<MaleIcon size={12} />}
                    label={t('litters.overview.sire')} animal={litter.sire} fallbackId={litter.sireId_public} onView={onViewAnimal}
                />
                <div className="shrink-0 flex flex-col items-center justify-center min-w-[3.25rem] text-center" title={t('litters.overview.coiTitle')}>
                    <span className="text-[10px] font-semibold tracking-wider text-gray-400 dark:text-dark-text-muted">{t('litters.overview.coi')}</span>
                    {coiCalculating ? (
                        <Loader2 size={12} className="animate-spin text-gray-500 dark:text-dark-text-muted" />
                    ) : coi != null ? (
                        <span className="text-xs font-semibold text-gray-700 dark:text-dark-text">{Number(coi).toFixed(2)}%</span>
                    ) : (
                        <span className="text-xs text-gray-400 dark:text-dark-text-muted">—</span>
                    )}
                </div>
                <ParentPanel
                    icon={<FemaleIcon size={12} />}
                    label={t('litters.overview.dam')} animal={litter.dam} fallbackId={litter.damId_public} onView={onViewAnimal} align="right"
                />
            </div>

            {/* Statistics */}
            {statCount > 0 || showSex ? (
                <div className="space-y-2">
                    {statCount > 0 && (
                        <div className="flex items-start divide-x divide-gray-100 dark:divide-dark-border">
                        {showBorn && <Stat value={viewTotalBorn} label={t('litters.overview.totalBorn')} />}
                        {showLosses && <Stat value={totalLoss} label={t('litters.overview.totalLoss')} />}
                        {showSurviving && <Stat value={totalSurviving} label={t('litters.overview.totalSurviving')} />}    
                        {showLinked && <Stat value={linked} label={t('litters.overview.totalLinked')} />}
                        </div>
                    )}
                    {showSex && (
                        <div className="flex items-center justify-center gap-4 text-xs text-gray-600 dark:text-dark-text-secondary">
                            <span className="inline-flex items-center gap-1" title={t('litters.overview.males')}><MaleIcon size={13} />{t('litters.overview.maleCount', { count: males })}</span>
                            <span className="inline-flex items-center gap-1" title={t('litters.overview.females')}><FemaleIcon size={13} />{t('litters.overview.femaleCount', { count: females })}</span>
                            <span className="inline-flex items-center gap-1" title={t('litters.overview.unknownSex')}><UnknownIcon size={13} />{t('litters.overview.unknownCount', { count: unknown })}</span>
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-xs text-center text-gray-400 dark:text-dark-text-muted py-1">{emptyHint}</div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 mt-auto pt-3 border-t border-gray-100 dark:border-dark-border">
                {showPrimary && (
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onQuickAction(litter, quick.action); }}
                        className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white shadow-sm ${quick.color}`}
                    >
                        {t(`litters.overview.${quick.labelKey}`)}
                    </button>
                )}
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onDetails(litter); }}
                    className={`${showPrimary ? '' : 'flex-1 justify-center'} px-2.5 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-dark-text-secondary hover:bg-gray-100 dark:hover:bg-dark-surface flex items-center gap-1`}
                >
                    <BookOpen size={13} /> {t('litters.overview.details')}
                </button>
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onEdit(litter); }}
                    title={t('litters.overview.edit')}
                    aria-label={t('litters.overview.editAria')}
                    className="p-1.5 rounded-lg text-gray-500 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface"
                >
                    <Edit size={14} />
                </button>
                {canDelete && (
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onDelete(litter); }}
                        title={t('litters.overview.deleteLitter')}
                        aria-label={t('litters.overview.deleteLitter')}
                        disabled={deleting}
                        className="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"
                    >
                        {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    </button>
                )}
            </div>
        </div>
    );
};

const LittersOverviewPage = ({
    authToken,
    API_BASE_URL,
    userProfile,
    setUserProfile,
    showModalMessage,
    onViewAnimal,
    handleViewAnimal,
    handleEditAnimal,
    speciesOptions = [],
    cachedLitters,
    setCachedLitters,
    litterCacheTimestamp,
    setLitterCacheTimestamp,
    breedingLineDefs = [],
    animalBreedingLines = {},
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [litters, setLitters] = useState([]);
    const showTrialPairs = !resolveLiteMode(userProfile);
    const [trialPairCount, setTrialPairCount] = useState(0);
    useEffect(() => {
        if (!showTrialPairs) return undefined;
        let current = true;
        // Only the number on the button; the litters themselves do not depend on it.
        apiClient.get('/pairing-ideas/count').then(({ data }) => { if (current) setTrialPairCount(data?.count || 0); }).catch(() => {});
        return () => { current = false; };
    }, [showTrialPairs]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [litterStatusFilter, setLitterStatusFilter] = useState('all');
    const [speciesFilter, setSpeciesFilter] = useState('');
    const [yearFilter, setYearFilter] = useState('');
    const [litterOffspringMap, setLitterOffspringMap] = useState({});
    const [coiCacheRef] = useState({});
    const [coiCalculating, setCoiCalculating] = useState(new Set());
    const [deletingLitterIds, setDeletingLitterIds] = useState(new Set());

    const viewAnimal = onViewAnimal || handleViewAnimal;
    const getStatus = (litter) => deriveStoredStatus(litter);
    const autoCalcAvailable = !!userProfile?.autoCalcAvailable;
    const autoCalcDueDate = userProfile?.uiPreferences?.autoCalcDueDate !== false;
    const autoCalcWeaningDate = userProfile?.uiPreferences?.autoCalcWeaningDate !== false;

    const setAutoCalcPref = async (key, value) => {
        const previous = userProfile?.uiPreferences?.[key] !== false;
        const updateProfile = (nextValue) => setUserProfile?.(prev => prev ? ({
            ...prev,
            uiPreferences: { ...prev.uiPreferences, [key]: nextValue },
        }) : prev);
        updateProfile(value);
        try {
            await apiClient.patch('/users/preferences', { [key]: value });
        } catch (err) {
            console.error('[LittersOverviewPage] Failed to save automatic date preference:', err);
            updateProfile(previous);
            showModalMessage(t('common.error'), t('litters.overview.msg.saveSettingFailed'));
        }
    };

    const fetchLitters = useCallback(async () => {
        setLoading(true);
        try {
            const response = await apiClient.get('/litters');
            const littersData = Array.isArray(response.data) ? response.data : [];
            if (setLitterCacheTimestamp) setLitterCacheTimestamp(Date.now());

            const parentIds = new Set();
            littersData.forEach(l => {
                if (l.sireId_public) parentIds.add(l.sireId_public);
                if (l.damId_public) parentIds.add(l.damId_public);
            });

            // GET /animals ignores an `ids` param (it returns all of the user's animals), so don't
            // send hundreds of IDs in the URL. Only IDs not owned by the user are looked up
            // publicly, in chunks to keep each URL well under proxy length limits.
            const anyAnimals = await apiClient.get('/animals').catch(() => ({ data: [] }));
            const anyMap = new Map((anyAnimals.data || []).map(a => [a.id_public, a]));

            const missingIds = [...parentIds].filter(id => !anyMap.has(id));
            const CHUNK_SIZE = 100;
            const chunks = [];
            for (let i = 0; i < missingIds.length; i += CHUNK_SIZE) chunks.push(missingIds.slice(i, i + CHUNK_SIZE));
            const publicResults = await Promise.all(
                chunks.map(ids => apiClient.get('/public/animals', { params: { ids } }).catch(() => ({ data: [] })))
            );
            const publicMap = new Map(publicResults.flatMap(r => r.data || []).map(a => [a.id_public, a]));
            const getParent = (id_public) => (id_public && (anyMap.get(id_public) || publicMap.get(id_public))) || null;

            // Keep the parent the backend already resolved (GET /litters looks parents up among ALL animals,
            // including private ones now owned by someone else, e.g. sold animals). The lookups above only see
            // the user's own and public animals, so without this fallback such parents showed as a bare ID.
            const enriched = littersData.map(litter => ({
                ...litter,
                sire: getParent(litter.sireId_public) || litter.sire || null,
                dam: getParent(litter.damId_public) || litter.dam || null,
            }));
            setLitters(enriched);
            if (setCachedLitters) setCachedLitters(enriched);

            const littersNeedingCOI = enriched.filter(l => {
                if (!l.sireId_public || !l.damId_public) return false;
                if (l.inbreedingCoefficient != null) return false;
                const cacheKey = `${l.sireId_public}:${l.damId_public}`;
                if (coiCacheRef[cacheKey] != null) {
                    setLitters(prev => prev.map(x => x._id === l._id ? { ...x, inbreedingCoefficient: coiCacheRef[cacheKey] } : x));
                    return false;
                }
                return true;
            });

            if (littersNeedingCOI.length > 0) {
                setCoiCalculating(new Set(littersNeedingCOI.map(l => l._id)));
                runWithConcurrency(littersNeedingCOI, 3, async (litter) => {
                    const cacheKey = `${litter.sireId_public}:${litter.damId_public}`;
                    const coiController = new AbortController();
                    const timeout = setTimeout(() => coiController.abort(), 15000);
                    try {
                        const coiResponse = await apiClient.get('/animals/inbreeding/pairing', {
                            params: { sireId: litter.sireId_public, damId: litter.damId_public },
                            signal: coiController.signal,
                        });
                        const coi = coiResponse.data.inbreedingCoefficient ?? 0;
                        coiCacheRef[cacheKey] = coi;
                        setLitters(prev => prev.map(l => l._id === litter._id ? { ...l, inbreedingCoefficient: coi } : l));
                        apiClient.put(`/litters/${litter._id}`, { inbreedingCoefficient: coi }).catch(() => {});
                    } catch { coiCacheRef[cacheKey] = 0; }
                    finally {
                        clearTimeout(timeout);
                        setCoiCalculating(prev => { const next = new Set(prev); next.delete(litter._id); return next; });
                    }
                });
            }

            // No per-litter /offspring fan-out here: the cards only need the linked-offspring count,
            // which GET /litters already returns as offspringIds_public (see LitterCard).
        } catch (err) {
            showModalMessage(i18n.t('common.error'), i18n.t('litters.overview.msg.loadFailed'));
        } finally {
            setLoading(false);
        }
    }, [showModalMessage, setLitterCacheTimestamp, setCachedLitters, coiCacheRef]);

    useEffect(() => {
        fetchLitters();
        window.addEventListener('offline-synced', fetchLitters);
        return () => window.removeEventListener('offline-synced', fetchLitters);
    }, [fetchLitters]);

    // Warm the lazy-loaded details chunk so opening a litter does not wait on the download.
    useEffect(() => {
        import('./DetailsPage').catch(() => {});
    }, []);

    const handleMarkAsMated = async (litter) => {
        if (!litter.sireId_public || !litter.damId_public) {
            showModalMessage(t('common.error'), t('litters.overview.msg.needSireDam'));
            return;
        }
        const today = new Date().toISOString().split('T')[0];
        try {
            await apiClient.put(`/litters/${litter._id}`, { matingDate: today, isPlanned: false });
            await fetchLitters();
            window.dispatchEvent(new Event('animals-changed'));
        } catch (err) {
            showModalMessage(t('common.error'), t('litters.overview.msg.markMatedFailed'));
        }
    };

    const handleMarkAsPregnant = async (litter) => {
        if (!litter.damId_public) {
            showModalMessage(t('common.error'), t('litters.overview.msg.noDam'));
            return;
        }
        const today = new Date().toISOString().split('T')[0];
        try {
            await Promise.all([
                apiClient.put(`/litters/${litter._id}`, { pregnancyDate: today }),
                apiClient.put(`/animals/${litter.damId_public}`, { isPregnant: true, isInMating: false }),
            ]);
            await fetchLitters();
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: litter.damId_public, isPregnant: true, isInMating: false } }));
        } catch (err) {
            showModalMessage(t('common.error'), t('litters.overview.msg.markPregnantFailed'));
        }
    };

    const handleMarkAsBorn = async (litter) => {
        const today = new Date().toISOString().split('T')[0];
        try {
            await apiClient.put(`/litters/${litter._id}`, { birthDate: today });
            try { await apiClient.put(`/animals/${litter.damId_public}`, { isPregnant: false, isNursing: true }); } catch {}
            await fetchLitters();
        } catch (err) {
            showModalMessage(t('common.error'), t('litters.overview.msg.markBornFailed'));
        }
    };

    const handleMarkAsWeaned = async (litter) => {
        const today = new Date().toISOString().split('T')[0];
        try {
            await apiClient.put(`/litters/${litter._id}`, { weaningDate: today, weaningConfirmed: true });
            await fetchLitters();
        } catch (err) {
            showModalMessage(t('common.error'), t('litters.overview.msg.markWeanedFailed'));
        }
    };

    const toggleLitterPublic = async (litter) => {
        const newVal = !litter.isDisplayLitter;
        setLitters(prev => prev.map(l => l._id === litter._id ? { ...l, isDisplayLitter: newVal } : l));
        try { await apiClient.put(`/litters/${litter._id}`, { isDisplayLitter: newVal }); } catch (err) {
            setLitters(prev => prev.map(l => l._id === litter._id ? { ...l, isDisplayLitter: !newVal } : l));
            showModalMessage(t('common.error'), t('litters.overview.msg.visibilityFailed'));
        }
    };

    const deleteLitter = async (litter) => {
        const label = litter.breedingPairCodeName || litter.litter_id_public || t('litters.overview.msg.thisLitter');
        if (!window.confirm(t('litters.overview.msg.deleteConfirm', { label }))) return;

        setDeletingLitterIds(previous => new Set(previous).add(litter._id));
        try {
            const response = await apiClient.delete(`/litters/${encodeURIComponent(litter._id)}`);
            setLitters(previous => previous.filter(item => item._id !== litter._id));
            setLitterOffspringMap(previous => {
                const next = { ...previous };
                delete next[litter._id];
                return next;
            });
            if (setCachedLitters) setCachedLitters(previous => (previous || []).filter(item => item._id !== litter._id));
            if (setLitterCacheTimestamp) setLitterCacheTimestamp(Date.now());
            showModalMessage(
                response.queued ? t('litters.overview.msg.deleteQueuedTitle') : t('common.success'),
                response.queued
                    ? t('litters.overview.msg.deleteQueued', { label })
                    : t('litters.overview.msg.deleted', { label })
            );
        } catch (error) {
            console.error('[LittersOverviewPage] Failed to delete litter:', error);
            showModalMessage(t('common.error'), error.response?.data?.message || t('litters.overview.msg.deleteFailed', { label }));
        } finally {
            setDeletingLitterIds(previous => {
                const next = new Set(previous);
                next.delete(litter._id);
                return next;
            });
        }
    };

    const handleQuickAction = (litter, action) => {
        const status = getStatus(litter);
        if (action === 'mated' && status === 'planned') return handleMarkAsMated(litter);
        if (action === 'pregnant' && status === 'mated') return handleMarkAsPregnant(litter);
        if (action === 'born' && status === 'pregnant') return handleMarkAsBorn(litter);
        if (action === 'weaned' && status === 'born') return handleMarkAsWeaned(litter);
    };

    const availableYears = useMemo(() => {
        const years = litters.map(l => l.birthDate || l.matingDate || l.pairingDate).filter(Boolean).map(d => { const p = new Date(d); return isNaN(p.getTime()) ? null : p.getFullYear(); }).filter(Boolean);
        return [...new Set(years)].sort((a, b) => b - a);
    }, [litters]);

    const availableSpeciesInLitters = useMemo(() => {
        const speciesSet = new Set();
        litters.forEach(litter => { const species = litter.sire?.species || litter.dam?.species || litter.species; if (species) speciesSet.add(species); });
        const known = DEFAULT_SPECIES_OPTIONS.filter(s => speciesSet.has(s));
        const extra = [...speciesSet].filter(s => !DEFAULT_SPECIES_OPTIONS.includes(s)).sort();
        return [...known, ...extra];
    }, [litters]);

    const filteredLitters = useMemo(() => {
        return litters.filter(litter => {
            const sire = litter.sire || null; const dam = litter.dam || null;
            if (litterStatusFilter !== 'all') { const status = deriveStoredStatus(litter); if (status !== litterStatusFilter) return false; }
            if (speciesFilter) { if ((sire?.species || dam?.species || litter.species) !== speciesFilter) return false; }
            if (yearFilter) { const ref = litter.birthDate || litter.matingDate || litter.pairingDate; if (!ref) return false; const p = new Date(ref); const y = isNaN(p.getTime()) ? null : p.getFullYear(); if (!y || y.toString() !== yearFilter) return false; }
            if (!searchQuery) return true;
            const q = searchQuery.toLowerCase();
            const has = (v) => v != null && v.toString().toLowerCase().includes(q);
            return has(litter.litter_id_public) || has(litter.breedingPairCodeName)
                || has(sire?.name) || has(sire?.id_public) || has(litter.sireId_public)
                || has(dam?.name) || has(dam?.id_public) || has(litter.damId_public);
        }).sort((a, b) => {
            const rank = (s) => s === 'pregnant' ? 0 : s === 'mated' ? 1 : s === 'planned' ? 2 : 3;
            const ar = rank(deriveStoredStatus(a)); const br = rank(deriveStoredStatus(b));
            if (ar !== br) return ar - br;
            const ad = (a.birthDate || a.matingDate) ? new Date(a.birthDate || a.matingDate).getTime() : null;
            const bd = (b.birthDate || b.matingDate) ? new Date(b.birthDate || b.matingDate).getTime() : null;
            if (ad === null && bd === null) return 0; if (ad === null) return 1; if (bd === null) return -1;
            return bd - ad;
        });
    }, [litters, searchQuery, litterStatusFilter, speciesFilter, yearFilter]);

    const litterStats = filteredLitters.reduce((acc, l) => { acc.litters++; acc.males += l.maleCount ?? 0; acc.females += l.femaleCount ?? 0; acc.unknown += l.unknownCount ?? 0; return acc; }, { litters: 0, males: 0, females: 0, unknown: 0 });

    const goEdit = (litter) => navigate(`/litters/${encodeURIComponent(litter.litter_id_public || litter._id)}/edit`);
    // Pass the litter already in the list so the details page can show it instantly.
    const goDetails = (litter) => navigate(`/litters/${encodeURIComponent(litter.litter_id_public || litter._id)}`, { state: { litterPreview: litter, litterList: filteredLitters } });
    const goNew = () => navigate('/litters/new');

    const selectClass = 'px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card-bg text-gray-800 dark:text-dark-text';

    return (
        <div className="w-full max-w-7xl mx-auto p-2 sm:p-4">
        <div className="bg-white dark:bg-dark-card-bg border border-transparent dark:border-dark-text-muted rounded-xl shadow-lg p-3 sm:p-6 space-y-4" data-testid="litters-container">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-dark-text">{t('litters.overview.title')}</h1>
                    <p className="text-sm text-gray-600 dark:text-dark-text-secondary">
                        {t('litters.overview.subtitle')}
                    </p>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
                    {autoCalcAvailable && (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm" aria-label={t('litters.overview.autoAria')}>
                            {[
                                { key: 'autoCalcDueDate', label: t('litters.overview.autoDueDate'), checked: autoCalcDueDate, hint: t('litters.overview.autoDueDateHint') },
                                { key: 'autoCalcWeaningDate', label: t('litters.overview.autoWeaningDate'), checked: autoCalcWeaningDate, hint: t('litters.overview.autoWeaningHint') },
                            ].map(({ key, label, checked, hint }) => (
                                <label key={key} className="flex items-center gap-1.5 cursor-pointer select-none" title={`${hint} ${t('litters.overview.neverOverwritten')}`}>
                                    <input
                                        type="checkbox"
                                        role="switch"
                                        checked={checked}
                                        onChange={(e) => setAutoCalcPref(key, e.target.checked)}
                                        className="accent-primary h-3.5 w-3.5"
                                    />
                                    <span className={`font-semibold ${checked ? 'text-gray-700 dark:text-dark-text-secondary' : 'text-gray-400 dark:text-dark-text-muted'}`}>{label}</span>
                                </label>
                            ))}
                            <InfoButton title={t('litters.overview.infoTitle')} lessonId="litter-auto-calculations">
                                <p><span className="font-semibold">{t('litters.overview.autoDueDate')}</span> {t('litters.overview.autoDueDateInfo')}</p>
                                <p><span className="font-semibold">{t('litters.overview.autoWeaningDate')}</span> {t('litters.overview.autoWeaningInfo')}</p>
                                <p>{t('litters.overview.autoInfoFooter')}</p>
                            </InfoButton>
                        </div>
                    )}
                    {showTrialPairs && (
                        <button
                            type="button"
                            onClick={() => navigate('/litters/ideas')}
                            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-dark-text-muted text-gray-800 dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-sm font-medium flex items-center gap-1"
                        >
                            <Lightbulb size={16} /> {t('pairingIdeas.title')}{trialPairCount > 0 && ` (${trialPairCount})`}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={goNew}
                        className="px-4 py-2 rounded-lg bg-primary dark:bg-dark-primary text-black text-sm font-medium flex items-center gap-1 shadow-md"
                    >
                        <Plus size={16} /> {t('litters.overview.addEntry')}
                    </button>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t('litters.overview.searchPlaceholder')}
                        className={`${selectClass} w-full pl-9`}
                    />
                </div>
                <select value={litterStatusFilter} onChange={(e) => setLitterStatusFilter(e.target.value)} className={selectClass}>
                    <option value="all">{t('litters.overview.allStatuses')}</option>
                    {Object.entries(LITTER_STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{t(`litters.status.${value}`, { defaultValue: label })}</option>
                    ))}
                </select>
                <select value={speciesFilter} onChange={(e) => setSpeciesFilter(e.target.value)} className={selectClass}>
                    <option value="">{t('litters.overview.allSpecies')}</option>
                    {availableSpeciesInLitters.map(s => (
                        <option key={s} value={s}>{getSpeciesDisplayName(s)}</option>
                    ))}
                </select>
                <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className={selectClass}>
                    <option value="">{t('litters.overview.allYears')}</option>
                    {availableYears.map(y => (
                        <option key={y} value={String(y)}>{y}</option>
                    ))}
                </select>
            </div>

            {!loading && litters.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-gray-700 dark:text-dark-text" data-testid="litter-stats">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                        <BookOpen size={14} strokeWidth={2.5} className="shrink-0" />
                        {t('litters.overview.litterCount', { count: litterStats.litters })}
                    </span>
                    <span className="inline-flex items-center gap-1.5" title={t('litters.overview.males')}><MaleIcon />{litterStats.males}</span>
                    <span className="inline-flex items-center gap-1.5" title={t('litters.overview.females')}><FemaleIcon />{litterStats.females}</span>
                    <span className="inline-flex items-center gap-1.5" title={t('litters.overview.unknownSex')}><UnknownIcon />{litterStats.unknown}</span>
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center py-16 text-gray-500 dark:text-dark-text-muted">
                    <Loader2 className="animate-spin mr-2" size={20} /> {t('litters.overview.loading')}
                </div>
            ) : litters.length === 0 ? (
                <div className="text-center py-16 text-gray-500 dark:text-dark-text-muted">
                    <p className="mb-3">{t('litters.overview.noneYet')}</p>
                    <button type="button" onClick={goNew} className="px-4 py-2 rounded-lg bg-primary dark:bg-dark-primary text-black text-sm font-medium">
                        {t('litters.overview.addFirst')}
                    </button>
                </div>
            ) : filteredLitters.length === 0 ? (
                <div className="text-center py-16 text-gray-500 dark:text-dark-text-muted">{t('litters.overview.noMatch')}</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredLitters.map(litter => (
                        <LitterCard
                            key={litter._id}
                            litter={litter}
                            status={getStatus(litter)}
                            offspring={litterOffspringMap[litter._id]}
                            onTogglePublic={toggleLitterPublic}
                            onQuickAction={handleQuickAction}
                            onEdit={goEdit}
                            onDetails={goDetails}
                            onViewAnimal={viewAnimal}
                            onDelete={deleteLitter}
                            canDelete={!userProfile?._id || String(litter.creatorId) === String(userProfile._id)}
                            deleting={deletingLitterIds.has(litter._id)}
                            coiCalculating={coiCalculating.has(litter._id)}
                        />
                    ))}
                </div>
            )}
        </div>
        </div>
    );
};

export default LittersOverviewPage;
