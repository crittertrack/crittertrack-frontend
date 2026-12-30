import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
import apiClient from '../../utils/apiClient';
import { ArrowLeft, ArrowRight, Edit, Eye, EyeOff, Loader2 } from 'lucide-react';
import NotSentBadge, { shownId } from '../shared/NotSentBadge';
import { deriveStoredStatus } from '../../utils/litterStatus';
import OverviewTab from './details/OverviewTab';
const GeneticsTab = React.lazy(() => import('./details/GeneticsTab'));
const OffspringTab = React.lazy(() => import('./details/OffspringTab'));
const WeightsTab = React.lazy(() => import('./details/WeightsTab'));
const PedigreesTab = React.lazy(() => import('./details/PedigreesTab'));
const GalleryTab = React.lazy(() => import('./details/GalleryTab'));
const FinanceOverviewCard = React.lazy(() => import('../shared/FinanceOverviewCard'));

const TABS = [
    { id: 'overview' },
    { id: 'genetics' },
    { id: 'offspring' },
    { id: 'weights' },
    { id: 'pedigrees' },
    { id: 'gallery' },
    { id: 'finances' },
];

const TabLoading = () => {
    const { t } = useTranslation();
    return (
    <div role="status" className="flex items-center justify-center py-10 text-sm text-gray-500 dark:text-dark-text-muted">
        <Loader2 className="animate-spin mr-2" size={18} /> {t('litters.details.page.loadingTab')}
    </div>
    );
};

const TabError = ({ message, onRetry }) => {
    const { t } = useTranslation();
    return (
    <div role="alert" className="py-8 text-center space-y-3">
        <p className="text-sm text-red-600 dark:text-red-400">{message}</p>
        <button type="button" onClick={onRetry} className="px-3 py-1.5 rounded border text-sm">{t('litters.details.page.retry')}</button>
    </div>
    );
};

const LitterDetailsPage = ({ showModalMessage, onViewAnimal, handleViewAnimal, breedingLineDefs = [], animalBreedingLines = {}, speciesOptions = [] }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    // /litters/:ctlId (canonical) and /litter/:ctilid (legacy alias) both render this page.
    const { ctlId, ctilid: legacyId } = useParams();
    const ctilid = ctlId || legacyId;
    const [searchParams, setSearchParams] = useSearchParams();
    // The overview list passes the litter it already has through the route state, so the page can
    // render immediately while the full record is fetched in the background.
    const location = useLocation();
    const litterPreview = (() => {
        const candidate = location?.state?.litterPreview;
        if (!candidate) return null;
        return [candidate.litter_id_public, candidate._id].includes(ctilid) ? candidate : null;
    })();
    // The ordered list shown on the overview, so we can step to the next listed litter.
    const litterList = Array.isArray(location?.state?.litterList) ? location.state.litterList : null;
    const nextLitter = (() => {
        if (!litterList) return null;
        const idx = litterList.findIndex(l => l && (l.litter_id_public === ctilid || l._id === ctilid));
        return idx >= 0 && idx < litterList.length - 1 ? litterList[idx + 1] : null;
    })();
    const goNext = () => {
        if (!nextLitter) return;
        // Keep the current tab (e.g. Finances) when stepping to the next litter.
        const tab = searchParams.get('tab');
        const query = tab && TABS.some(item => item.id === tab) ? `?tab=${encodeURIComponent(tab)}` : '';
        navigate(`/litters/${encodeURIComponent(nextLitter.litter_id_public || nextLitter._id)}${query}`, { state: { litterPreview: nextLitter, litterList } });
    };
    const hasLitterRef = React.useRef(!!litterPreview);
    const [litter, setLitter] = useState(litterPreview);
    const [loading, setLoading] = useState(!litterPreview);
    const [notFound, setNotFound] = useState(false);
    const daysSinceLitterBirth = litter && litter.birthDate
        ? Math.floor((new Date() - new Date(litter.birthDate)) / (1000 * 60 * 60 * 24))
        : 0;

    // Determine if "Mark Weaned" button should show
    // - Litter must be nursing (not yet weaned)
    // - Within auto-weaning cut-off (90 days from litter birth date by default)
    // - weaningDate NOT yet set (per your "date=confirmed" workflow
    // - Button must NOT show for litters past the auto-weaning cut-off.
    //   The isNursing flag may not be auto-updated for very old litters,
    //   so we also explicitly check that the litter is within the nursing window.
    // - AUTO-WEANING: If litter is past the 90-day cutoff AND not yet weaned, the button is
    //   hidden and the litter is confirmed on its stored weaning date (see the effect below).
    const isPastWeaningCutoff = daysSinceLitterBirth > 90 && !!litter.birthDate && !litter.weaningConfirmed;
    
    const showWeanedButton = !!litter && 
        !!litter.isNursing && 
        !isPastWeaningCutoff && 
        !litter.weaningConfirmed &&
        // Safety: if birth date exists, ensure litter is within the realistic nursing window.
        // This prevents the wean button from showing when isNursing flag hasn't been 
        // auto-updated past the species' maxNursingDays cutoff (DEFAULT_MAX_NURSING_DAYS = 90).
        (litter.birthDate == null || daysSinceLitterBirth < 365); // 1-year safety margin

    // Button onClick - sets BOTH fields (your workflow)
    const handleMarkAsMated = async (litter) => {
        if (!litter.sireId_public || !litter.damId_public) {
            if (showModalMessage) showModalMessage(t('common.validationError'), t('common.missingSireAndDam'));
            return;
        }
        const today = new Date().toISOString().split('T')[0];
        try {
            await apiClient.put(`/litters/${litter._id}`, { matingDate: today, isPlanned: false });
            await load();
            window.dispatchEvent(new Event('animals-changed'));
        } catch (err) {
            if (showModalMessage) showModalMessage(i18n.t('litters.details.page.error'), i18n.t('litters.details.page.errMated'));
        }
    };
    const handleMarkAsPregnant = async (litter) => {
        if (!litter.damId_public) {
            if (showModalMessage) showModalMessage(i18n.t('litters.details.page.error'), i18n.t('litters.details.page.errNoDam'));
            return;
        }
        const today = new Date().toISOString().split('T')[0];
        try {
            await Promise.all([
                apiClient.put(`/litters/${litter._id}`, { pregnancyDate: today }),
                apiClient.put(`/animals/${litter.damId_public}`, { isPregnant: true, isInMating: false }),
            ]);
            await load();
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: litter.damId_public, isPregnant: true, isInMating: false } }));
        } catch (err) {
            if (showModalMessage) showModalMessage(i18n.t('litters.details.page.error'), i18n.t('litters.details.page.errPregnant'));
        }
    };
    const handleMarkAsBorn = async (litter) => {
        const today = new Date().toISOString().split('T')[0];
        try {
            await apiClient.put(`/litters/${litter._id}`, { birthDate: today });
            try { await apiClient.put(`/animals/${litter.damId_public}`, { isPregnant: false, isNursing: true }); } catch {}
            await load();
        } catch (err) {
            if (showModalMessage) showModalMessage(i18n.t('litters.details.page.error'), i18n.t('litters.details.page.errBorn'));
        }
    };
    const handleMarkAsWeaned = async (litter) => {
        const today = new Date().toISOString().split('T')[0];
        try {
            await apiClient.put(`/litters/${litter._id}`, { weaningDate: today, weaningConfirmed: true });
            await load();
        } catch (err) {
            if (showModalMessage) showModalMessage(i18n.t('litters.details.page.error'), i18n.t('litters.details.page.errWeaned'));
        }
    };
    const handleMarkWeaned = handleMarkAsWeaned;
    const handleQuickAction = (litter, action) => {
        const st = status;
        if (action === 'mated' && st === 'planned') return handleMarkAsMated(litter);
        if (action === 'pregnant' && st === 'mated') return handleMarkAsPregnant(litter);
        if (action === 'born' && st === 'pregnant') return handleMarkAsBorn(litter);
        if (action === 'weaned' && st === 'born') return handleMarkWeaned(litter);
    };
    const [offspring, setOffspring] = useState([]);
    const [offspringStatus, setOffspringStatus] = useState('idle');
    const [offspringError, setOffspringError] = useState('');
    const [geneticsSummary, setGeneticsSummary] = useState(null);
    const [geneticsStatus, setGeneticsStatus] = useState('idle');
    const [geneticsError, setGeneticsError] = useState('');
    const [galleryImages, setGalleryImages] = useState([]);
    const [galleryStatus, setGalleryStatus] = useState('idle');
    const [galleryError, setGalleryError] = useState('');

    const viewAnimal = onViewAnimal || handleViewAnimal;
    const requestedTab = searchParams.get('tab');
    const activeTab = TABS.some(item => item.id === requestedTab) ? requestedTab : 'overview';

    const load = useCallback(async () => {
        if (!hasLitterRef.current) setLoading(true);
        setNotFound(false);
        try {
            const res = await apiClient.get(`/litters/${encodeURIComponent(ctilid)}?view=overview`);
            setLitter(res.data);
            hasLitterRef.current = true;
            return true;
        } catch (err) {
            console.error('[LitterDetailsPage] Failed to load litter:', err);
            if (err?.response?.status === 404) setNotFound(true);
            else if (showModalMessage) showModalMessage(i18n.t('litters.details.page.error'), i18n.t('litters.details.page.errLoadLitter'));
            if (!hasLitterRef.current) setLitter(null);
            return false;
        } finally {
            setLoading(false);
        }
    }, [ctilid, showModalMessage]);

    useEffect(() => {
        load();
        window.addEventListener('offline-synced', load);
        return () => window.removeEventListener('offline-synced', load);
    }, [load]);

    // AUTO-WEANING: If litter is past the 90-day nursing cutoff and not yet weaned,
    // mark it as weaned when the page loads. The stored (expected) weaning date is kept as is;
    // without one, or while it is still in the future, nothing is saved.
    useEffect(() => {
        if (!litter) return;
        const isPastWeaningCutoff = daysSinceLitterBirth > 90 && !!litter.birthDate && !litter.weaningConfirmed;
        const weaningDatePassed = !!litter.weaningDate && new Date(litter.weaningDate) <= new Date();
        if (isPastWeaningCutoff && weaningDatePassed) {
            apiClient.put(`/litters/${litter._id}`, { weaningConfirmed: true })
                .then(() => load())
                .catch(() => {}); // Silently fail - it is tried again the next time the page opens
        }
    }, [litter, daysSinceLitterBirth, load]);

    const loadOffspring = useCallback(async (retry = false) => {
        if (!retry && offspringStatus !== 'idle') return offspringStatus === 'loaded';
        setOffspringStatus('loading');
        setOffspringError('');
        try {
            const res = await apiClient.get(`/litters/${encodeURIComponent(ctilid)}/offspring`);
            if (!Array.isArray(res.data)) throw new Error(i18n.t('litters.details.page.errOffspringInvalid'));
            setOffspring(res.data);
            setOffspringStatus('loaded');
            return true;
        } catch (err) {
            console.error('[LitterDetailsPage] Failed to load litter offspring:', err);
            setOffspringError(err.response?.data?.message || i18n.t('litters.details.page.errOffspring'));
            setOffspringStatus('error');
            return false;
        }
    }, [ctilid, offspringStatus]);

    const loadGeneticsSummary = useCallback(async (retry = false) => {
        if (!retry && geneticsStatus !== 'idle') return geneticsStatus === 'loaded';
        setGeneticsStatus('loading');
        setGeneticsError('');
        try {
            const res = await apiClient.get(`/litters/${encodeURIComponent(ctilid)}/genetics-summary`);
            setGeneticsSummary(res.data || {});
            setGeneticsStatus('loaded');
            return true;
        } catch (err) {
            console.error('[LitterDetailsPage] Failed to load genetics summary:', err);
            setGeneticsError(err.response?.data?.message || i18n.t('litters.details.page.errGenetics'));
            setGeneticsStatus('error');
            return false;
        }
    }, [ctilid, geneticsStatus]);

    const loadGallery = useCallback(async (retry = false) => {
        if (!retry && galleryStatus !== 'idle') return galleryStatus === 'loaded';
        setGalleryStatus('loading');
        setGalleryError('');
        try {
            const res = await apiClient.get(`/litters/${encodeURIComponent(ctilid)}/gallery`);
            if (!Array.isArray(res.data)) throw new Error(i18n.t('litters.details.page.errGalleryInvalid'));
            setGalleryImages(res.data);
            setGalleryStatus('loaded');
            return true;
        } catch (err) {
            console.error('[LitterDetailsPage] Failed to load litter gallery:', err);
            setGalleryError(err.response?.data?.message || i18n.t('litters.details.page.errGallery'));
            setGalleryStatus('error');
            return false;
        }
    }, [ctilid, galleryStatus]);

    useEffect(() => {
        if (!litter) return;
        if (activeTab === 'offspring' || activeTab === 'weights') loadOffspring();
        if (activeTab === 'genetics') {
            loadGeneticsSummary();
            loadOffspring();
        }
        if (activeTab === 'gallery') loadGallery();
    }, [activeTab, litter, loadOffspring, loadGeneticsSummary, loadGallery]);

    const refreshLitterAndOffspring = useCallback(async () => {
        const litterLoaded = await load();
        const offspringLoaded = await loadOffspring(true);
        return litterLoaded && offspringLoaded;
    }, [load, loadOffspring]);

    const status = useMemo(() => deriveStoredStatus(litter), [litter]);
    const setTab = (id) => {
        const next = new URLSearchParams(searchParams);
        if (id === 'overview') next.delete('tab'); else next.set('tab', id);
        // Carry the navigation state (litter list + preview) over, otherwise changing tab drops it
        // and the Next litter button disappears.
        setSearchParams(next, { replace: true, state: location.state });
    };

    const toggleVisibility = async () => {
        const next = !litter.isDisplayLitter;
        setLitter(prev => ({ ...prev, isDisplayLitter: next }));
        try {
            await apiClient.put(`/litters/${litter._id}`, { isDisplayLitter: next });
        } catch {
            setLitter(prev => ({ ...prev, isDisplayLitter: !next }));
            if (showModalMessage) showModalMessage(i18n.t('litters.details.page.error'), i18n.t('litters.details.page.errVisibility'));
        }
    };

    const handleUnlinkOffspring = async (animal) => {
        const animalId = animal?.id_public;
        if (!animalId || !litter?._id) {
            showModalMessage?.(t('litters.details.page.error'), t('litters.details.page.errUnlinkId'));
            return;
        }
        if (!window.confirm(t('common.removeAnimalFromLitterConfirmation', { name: animal.name || animalId }))) return;

        try {
            await apiClient.put(`/litters/${encodeURIComponent(litter._id)}`, {
                offspringIds_public: (litter.offspringIds_public || []).filter(id => id !== animalId),
            });
            const refreshed = await refreshLitterAndOffspring();
            if (refreshed) showModalMessage?.(t('litters.details.page.success'), t('litters.details.page.unlinked'));
            else showModalMessage?.(t('litters.details.page.error'), t('litters.details.page.unlinkedNoRefresh'));
        } catch (err) {
            console.error('[LitterDetailsPage] Failed to unlink offspring:', err);
            showModalMessage?.(t('litters.details.page.error'), err.response?.data?.message || t('litters.details.page.errUnlink'));
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center py-20 text-gray-500"><Loader2 className="animate-spin mr-2" size={20} /> {t('litters.details.page.loadingLitter')}</div>;
    }

    if (notFound || !litter) {
        return (
            <div className="max-w-3xl mx-auto p-6 text-center space-y-3">
                <p className="text-gray-700 dark:text-dark-text">{notFound ? t('litters.details.page.notFound') : t('litters.details.page.notLoaded')}</p>
                <button type="button" onClick={() => navigate('/litters')} className="px-4 py-2 rounded-lg border border-gray-300 dark:border-dark-border text-sm">{t('litters.details.page.backToLitters')}</button>
            </div>
        );
    }

    return (
        <div className="w-full max-w-7xl mx-auto p-2 sm:p-4">
        <div className="bg-white dark:bg-dark-card-bg border border-transparent dark:border-dark-text-muted rounded-xl shadow-lg p-3 sm:p-6 space-y-5" data-testid="litter-details">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <button
                        type="button"
                        onClick={() => navigate('/litters')}
                        className="shrink-0 px-3 py-2 rounded-lg border border-gray-300 dark:border-dark-border text-sm font-medium text-gray-700 dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-surface flex items-center gap-1.5"
                    >
                        <ArrowLeft size={16} /> {t('litters.details.page.backToOverview')}
                    </button>
                    <h1 className="min-w-0 truncate text-lg font-semibold text-gray-900 dark:text-dark-text" data-testid="litter-title">
                        {litter.breedingPairCodeName
                            ? <>{litter.breedingPairCodeName}{shownId(litter.litter_id_public) && <span className="font-normal text-gray-500 dark:text-dark-text-muted">{t('litters.details.page.litterIdSuffix', { id: litter.litter_id_public })}</span>}</>
                            : shownId(litter.litter_id_public) || t('litters.overview.unnamed')}
                    </h1>
                    <NotSentBadge record={litter} className="shrink-0" />
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={toggleVisibility}
                        title={litter.isDisplayLitter ? t('litters.details.page.makePrivate') : t('litters.details.page.makePublic')}
                        className={`px-3 py-2 rounded-lg border text-sm font-medium flex items-center gap-1.5 hover:bg-gray-50 dark:hover:bg-dark-surface ${litter.isDisplayLitter ? 'border-green-300 dark:border-green-700 text-green-700 dark:text-green-500' : 'border-gray-300 dark:border-dark-border text-gray-600 dark:text-dark-text-secondary'}`}
                    >
                        {litter.isDisplayLitter ? <Eye size={16} /> : <EyeOff size={16} />}
                        {litter.isDisplayLitter ? t('litters.details.page.public') : t('litters.details.page.private')}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate(`/litters/${encodeURIComponent(litter.litter_id_public)}/edit`)}
                        className="px-4 py-2 rounded-lg bg-primary dark:bg-dark-primary text-black text-sm font-medium flex items-center gap-1.5 shadow-sm"
                    >
                        <Edit size={14} /> {t('litters.details.page.edit')}
                    </button>
                    {nextLitter && (
                        <button
                            type="button"
                            onClick={goNext}
                            title={t('litters.details.page.nextTitle', { id: nextLitter.litter_id_public || '' })}
                            aria-label={t('litters.details.page.next')}
                            className="shrink-0 px-3 py-2 rounded-lg border border-gray-300 dark:border-dark-border text-sm font-medium text-gray-700 dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-surface flex items-center gap-1.5"
                        >
                            {t('litters.details.page.next')} <ArrowRight size={16} />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap gap-1 border-b border-gray-200 dark:border-dark-border" role="tablist">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        onClick={() => setTab(tab.id)}
                        className={`shrink-0 px-4 py-2 text-sm font-medium -mb-px border-b-2 ${activeTab === tab.id ? 'border-primary dark:border-dark-primary text-gray-900 dark:text-dark-text' : 'border-transparent text-gray-500 dark:text-dark-text-muted hover:text-gray-700'}`}
                    >
                        {t(`litters.details.page.tab_${tab.id}`)}
                    </button>
                ))}
            </div>

            {activeTab === 'overview' && (
                <OverviewTab
                    litter={litter}
                    status={status}
                    speciesOptions={speciesOptions}
                    onView={viewAnimal}
                    onEdit={() => navigate(`/litters/${encodeURIComponent(litter.litter_id_public)}/edit`)}
                    breedingLineDefs={breedingLineDefs}
                    animalBreedingLines={animalBreedingLines}
                    showWeanedButton={showWeanedButton}
                    handleMarkWeaned={handleMarkWeaned}
                    handleQuickAction={handleQuickAction}
                />
            )}
            {activeTab === 'genetics' && (
                geneticsStatus === 'error' || offspringStatus === 'error'
                    ? <TabError
                        message={geneticsStatus === 'error' ? geneticsError : offspringError}
                        onRetry={() => {
                            if (geneticsStatus === 'error') loadGeneticsSummary(true);
                            if (offspringStatus === 'error') loadOffspring(true);
                        }}
                    />
                    : geneticsStatus !== 'loaded' || offspringStatus !== 'loaded'
                        ? <TabLoading />
                        : <React.Suspense fallback={<TabLoading />}>
                            <GeneticsTab
                                litter={{ ...litter, ...geneticsSummary }}
                                offspring={offspring}
                                breedingLineDefs={breedingLineDefs}
                                animalBreedingLines={animalBreedingLines}
                            />
                        </React.Suspense>
            )}
            {activeTab === 'pedigrees' && (
                <React.Suspense fallback={<TabLoading />}>
                    <PedigreesTab litter={litter} onViewAnimal={viewAnimal} />
                </React.Suspense>
            )}
            {activeTab === 'offspring' && (
                offspringStatus === 'error'
                    ? <TabError message={offspringError} onRetry={() => loadOffspring(true)} />
                    : <React.Suspense fallback={<TabLoading />}>
                        <OffspringTab
                            litter={litter}
                            offspring={offspring}
                            loading={offspringStatus !== 'loaded'}
                            onView={viewAnimal}
                            onOffspringChanged={refreshLitterAndOffspring}
                            onUnlink={handleUnlinkOffspring}
                            animalBreedingLines={animalBreedingLines}
                            breedingLineDefs={breedingLineDefs}
                            speciesOptions={speciesOptions}
                        />
                    </React.Suspense>
            )}
            {activeTab === 'weights' && (
                offspringStatus === 'error'
                    ? <TabError message={offspringError} onRetry={() => loadOffspring(true)} />
                    : offspring.length === 0 && offspringStatus !== 'loaded'
                        ? <TabLoading />
                        : <React.Suspense fallback={<TabLoading />}>
                            <WeightsTab
                                litterId={ctilid}
                                birthDate={litter.birthDate}
                                offspring={offspring}
                                onSaved={() => loadOffspring(true)}
                                onAddOffspring={() => setTab('offspring')}
                            />
                        </React.Suspense>
            )}
            {activeTab === 'gallery' && (
                galleryStatus === 'error'
                    ? <TabError message={galleryError} onRetry={() => loadGallery(true)} />
                    : galleryStatus !== 'loaded'
                        ? <TabLoading />
                        : <React.Suspense fallback={<TabLoading />}>
                            <GalleryTab images={galleryImages} />
                        </React.Suspense>
            )}
            {activeTab === 'finances' && (
                <React.Suspense fallback={<TabLoading />}>
                    {litter.litter_id_public && (
                        <FinanceOverviewCard
                            key={localStorage.getItem('budgetCurrency')}
                            kind="litter"
                            id={litter.litter_id_public}
                            bare
                            toolbarExtra={(
                                <div className="flex items-center gap-2">
                                <button type="button" onClick={() => navigate('/reservations')} data-testid="go-to-reservations" className="text-xs px-2 py-1 rounded-lg border border-gray-300 dark:border-dark-text-muted text-gray-700 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover">{t('litters.details.page.reservations')}</button>
                                <select
                                    aria-label={t('litters.details.page.currency')}
                                    value={localStorage.getItem('budgetCurrency') || 'USD'}
                                    onChange={(e) => { localStorage.setItem('budgetCurrency', e.target.value); window.location.reload(); }}
                                    className="text-sm border rounded px-2 py-1 dark:bg-dark-surface dark:text-dark-text"
                                >
                                    {['USD','EUR','GBP','AUD','CAD'].map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                                </div>
                            )}
                        />
                    )}
                </React.Suspense>
            )}

        </div>
        </div>
    );
};

export default LitterDetailsPage;
