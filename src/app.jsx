// CritterTrack Frontend Application
import React, { useState, useEffect, useCallback, useRef, useMemo, useImperativeHandle, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';
import { useParams, useNavigate, useLocation, useSearchParams, Routes, Route, Link as RouterLink } from 'react-router-dom';
import apiClient from './utils/apiClient';
import { resolveLiteMode } from './utils/liteMode';
import { LogOut, Cat, UserPlus, LogIn, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Trash2, Edit, Save, PlusCircle, Plus, ArrowLeft, Loader2, RefreshCw, User, Users, ClipboardList, BookOpen, Settings, Mail, Globe, Search, X, Mars, Venus, Eye, EyeOff, Heart, HeartOff, HeartHandshake, HeartPulse, Bell, XCircle, CheckCircle, Download, Upload, FileText, Link, Unlink, AlertCircle, DollarSign, Archive, ArrowLeftRight, RotateCcw, Info, Hourglass, MessageSquare, Ban, Flag, Scissors, VenusAndMars, Circle, Shield, Lock, AlertTriangle, ShoppingBag, Check, Star, Moon, MoonStar, Calculator, Network, TableOfContents, LayoutGrid, Home, Utensils, Wrench, Activity, ScrollText, Package, Calendar, Sparkles, QrCode, Images, Share2, Hash, Dna, TreeDeciduous, Tag, Egg, Brain, Trophy, Scale, FileCheck, Palette, Sprout, Ruler, FolderOpen, Leaf, Microscope, Stethoscope, UtensilsCrossed, Droplets, Droplet, Thermometer, Feather, Medal, Target, Key, Dumbbell, Gem, Flame, PawPrint, ArrowRight, LockOpen, Camera, BarChart2, Bird, Fish, Bug, Worm, Turtle, SlidersHorizontal, ScanHeart } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import 'flag-icons/css/flag-icons.min.css';
import { formatDate, formatDateShort, formatDateDisplay, litterAge, formatTimeAgo } from './utils/dateFormatter';
import { GENDER_OPTIONS, STATUS_OPTIONS, DEFAULT_SPECIES_OPTIONS } from './utils/constants';
import { getSpeciesDisplayName, getSpeciesLatinName } from './utils/speciesUtils';
import { getCountryFlag, getCountryName, US_STATES, getStateName, getCurrencySymbol } from './utils/locationUtils';
import { AnimalNameWithFlag } from './utils/animalDisplayName';
import { getDonationBadge, DonationBadge } from './utils/donationUtils';
import { getActionLabel, getActionColor } from './utils/activityUtils';
import { isMorningstar, isCrittertrack } from './utils/website-detection';
import TermsOfService from './components/TermsOfService';
import PrivacyPolicy from './components/PrivacyPolicy';
import MaintenanceMode from './MaintenanceMode';
import WelcomeGuideModal from './components/WelcomeGuideModal';
import ModerationAuthModal from './components/moderation/ModerationAuthModal';
import AuthView from './components/Auth/AuthView';
import { BroadcastPoll, BroadcastBanner, UrgentBroadcastPopup } from './components/Notifications/Banners';
import NotificationBar from './components/Notifications/NotificationBar';
import PendingDosesBar from './components/Notifications/PendingDosesBar';
import NotificationsHub from './components/Notifications/NotificationsHub';
import NotificationPanel from './components/Notifications/NotificationPanel';
import GlobalSearchBar from './components/PublicProfile/GlobalSearchBar';
import PublicProfileView from './components/PublicProfile/PublicProfileView';
import ModalMessage from './components/shared/ModalMessage';
import CustomAppLogo from './components/shared/CustomAppLogo';
import LiteModeToggle from './components/LiteModeToggle';
import LoadingSpinner from './components/shared/LoadingSpinner';
import OfflineBanner from './components/shared/OfflineBanner';
import SyncFailureBanner from './components/shared/SyncFailureBanner';
import { prefetchAppData } from './utils/prefetchOfflineData';
import { warmImageCache } from './utils/offlineImageCache';
import AnimalImageUpload from './components/AnimalImageUpload';
import { compressImageFile, compressImageToMaxSize, compressImageWithWorker } from './utils/imageCompression';
import ThemeToggle from './components/ThemeToggle';
import LanguageSwitcher from './components/LanguageSwitcher';
import PushToggleButton from './components/PushToggleButton';
import { registerNativePush, initNativePushListeners } from './utils/nativePush';

import AnimalModalV2 from './components/AnimalDetail/AnimalModalV2';
import LiteAnimalModal from './components/AnimalDetail/LiteAnimalModal';
import LiteViewAnimalModal from './components/AnimalDetail/LiteViewAnimalModal';
import LiteAnimalFormModal from './components/AnimalForm/LiteAnimalFormModal';
import AnimalFormModalV2 from './components/AnimalForm/AnimalFormModalV2';
import ViewAnimalModalV2 from './components/AnimalDetail/ViewAnimalModalV2';
import TransferAnimalModal from './components/Modals/TransferAnimalModal'; // Import the new modal

// Phase 7: Modals & Messages
import { ConflictResolutionModal, LitterSyncConflictModal } from './components/Modals/LitterConflictModals';
import { ParentSearchModal, LocalAnimalSearchModal, UserSearchModal } from './components/Modals/SearchModals';
import { SpeciesPickerModal, SpeciesManager, SpeciesSelector } from './components/Modals/SpeciesModals';
import { MessagesView } from './components/Messages/MessagesView';

// Phase 10: Custom Hooks for App state decomposition
import { useAppAuth } from './hooks/useAppAuth.ts';
import { useIdleTimeout } from './hooks/useIdleTimeout.ts';
import { useAppModals } from './hooks/useAppModals.ts';
import { usePublicAnimalNavigation } from './hooks/usePublicAnimalNavigation.ts';
import { usePrivateAnimalNavigation } from './hooks/usePrivateAnimalNavigation.ts';
import { useTransferWorkflow } from './hooks/useTransferWorkflow.ts';
import { useBreedingLines } from './hooks/useBreedingLines.ts';
import { useGeneralTasks } from './hooks/useGeneralTasks.ts';
import { useModerationMode } from './hooks/useModerationMode.ts';
import { AppRoutes } from './AppRoutes';
import NewsTickerBanner from './components/NewsTickerBanner';
import AdminAccountModeBanner from './components/AdminAccountModeBanner';
import { PublicAnimalPage, PublicProfilePage, PrivacyPolicyPage, PublicBreedingMaleDetail, PublicBreedingFemaleDetail, PublicGeneralAnimalDetail } from './PublicPages';
import MorningstarNotFound from './components/pages/home/MorningstarNotFound';
import ToolsDropdown from './components/ToolsDropdown';
import CommunityDropdown from './components/CommunityDropdown';
import LatestNewsCard from './components/LatestNewsCard';
import { clearRecentlyViewed } from './utils/recentlyViewed';
import FinanceDropdown from './components/FinanceDropdown';
import { API_BASE_URL } from './utils/apiConfig';
import { downloadBlob } from './utils/nativeDownload';
import { openExternalLink } from './utils/externalLink';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';

// Lazy-loaded  these are only reachable from rarely-hit branches (logged-out
// marketing views, non-owner edit fallback), so keep them out of the main bundle.
const GeneticsCalculator = lazy(() => import('./components/GeneticsCalculator'));
const EnquirePage = lazy(() => import('./components/pages/home/Enquire'));
const DonationView = lazy(() => import('./components/Donation/DonationView'));
const ResourcesPage = lazy(() => import('./components/tools/ResourcesPage'));
const SupportersPage = lazy(() => import('./components/Donation/SupportersPage'));
const HomePage = lazy(() => import('./components/pages/home/HomePage'));
const CareGuidelinesPage = lazy(() => import('./components/pages/home/CareGuidelines'));
const AdoptionPoliciesPage = lazy(() => import('./components/pages/home/AdoptionPolicies'));
const FAQPage = lazy(() => import('./components/pages/home/FAQ'));
const ContactPage = lazy(() => import('./components/pages/home/Contact'));
const SummaryBreedingPage = lazy(() => import('./components/pages/home/SummaryGuide.jsx'));
const ExperienceAndMentorshipPage = lazy(() => import('./components/pages/ExperienceAndMentorship'));
const SpaceHousingAndEquipmentPage = lazy(() => import('./components/pages/SpaceHousingAndEquipment'));
const GeneticsAndInheritancePage = lazy(() => import('./components/pages/GeneticsAndInheritance'));
const SelectingBreedingMicePage = lazy(() => import('./components/pages/SelectingBreedingMice'));
const HealthVeterinaryCareAndWelfarePage = lazy(() => import('./components/pages/HealthVeterinaryCareAndWelfare'));
const QuarantineBiosecurityPage = lazy(() => import('./components/pages/QuarantineBiosecurity'));
const PregnancyBirthAndLitterCarePage = lazy(() => import('./components/pages/PregnancyBirthAndLitterCare'));
const FinancesAndBudgetingPage = lazy(() => import('./components/pages/FinancesAndBudgeting'));
const OffspringSurplusMalesAndPlacementPage = lazy(() => import('./components/pages/OffspringSurplusMalesAndPlacement'));
const RecordsTimeAndLongTermCommitmentPage = lazy(() => import('./components/pages/RecordsTimeAndLongTermCommitment'));
const AnimalForm = lazy(() => import('./components/AnimalForm'));
// Admin/moderator-only panel  pulls in recharts + ~10 admin tab components, so it
// must never be part of the main bundle every visitor downloads.
const AdminPanel = lazy(() => import('./components/EnhancedAdminPanel'));

// App version for cache invalidation - increment to force cache clear
const APP_VERSION = '7.0.6';

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes in milliseconds

// ==================== PARENT CARD COMPONENT ====================
const ParentCard = ({ parentId, parentType, authToken, API_BASE_URL, onViewAnimal }) => {
    const { t } = useTranslation();
    const [parentData, setParentData] = React.useState(null);
    const [loading, setLoading] = React.useState(false);
    const [notFound, setNotFound] = React.useState(false);

    React.useEffect(() => {
        if (!parentId) {
            setParentData(null);
            setNotFound(false);
            return;
        }

        const fetchParent = async () => {
            setLoading(true);
            setNotFound(false);
            try {
                // Try to fetch from authenticated endpoint (can access any animal globally)
                try {
                    const response = await apiClient.get(`/animals/any/${parentId}`);
                    if (response.data) {
                        setParentData(response.data);
                        setLoading(false);
                        return;
                    }
                } catch (authError) {
                    // If authenticated endpoint fails, try public
                }

                // Try fetching from global public animals database
                const publicResponse = await apiClient.get(`/public/global/animals?id_public=${parentId}`);
                if (publicResponse.data && publicResponse.data.length > 0) {
                    setParentData(publicResponse.data[0]);
                } else {
                    // Animal not found in either collection - treat as if no parent recorded
                    console.warn(`[ParentCard] Parent ${parentId} not found in local or public collections`);
                    setNotFound(true);
                    setParentData(null);
                }
            } catch (error) {
                console.error(`[ParentCard] Error fetching ${parentType}:`, error);
                setNotFound(true);
                setParentData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchParent();
    }, [parentId, parentType, authToken, API_BASE_URL]);

    if (!parentId || notFound) {
        return (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <p className="text-gray-500 text-sm">No {parentType} recorded</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="border-2 border-gray-300 rounded-lg p-4 flex justify-center items-center">
                <Loader2 size={24} className="animate-spin text-gray-400" />
            </div>
        );
    }

    if (!parentData) {
        return (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <p className="text-gray-500 text-sm">Loading {parentType} data...</p>
            </div>
        );
    }

    const imgSrc = parentData.imageUrl || parentData.photoUrl || null;

    return (
        <div 
            className="border-2 border-gray-300 rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => onViewAnimal(parentData)}
        >
            <div className="bg-gray-50 px-3 py-2 border-b border-gray-300">
                <p className="text-xs font-semibold text-gray-600">{parentType}</p>
            </div>
            <div className="p-3 flex items-center gap-3">
                {/* Image */}
                <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden flex items-center justify-center flex-shrink-0">
                    {imgSrc ? (
                        <img src={imgSrc} alt={parentData.name} className="w-full h-full object-cover" />
                    ) : (
                        <Cat size={24} className="text-gray-400" />
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    {/* Name */}
                    <div className="text-sm font-semibold text-gray-800 min-w-0">
                        <AnimalNameWithFlag
                            animal={parentData}
                            wrapperClassName="inline-flex max-w-full items-start justify-start gap-1 text-left"
                            textClassName="truncate leading-tight text-left"
                            flagClassName="inline-block h-4 w-6 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden"
                        />
                    </div>
                    {/* ID */}
                    <p className="text-xs text-gray-500">{parentData.id_public}</p>
                    {/* Icon row */}
                    <div className="flex items-center space-x-2 mt-1">
                        {parentData.isOwned ? <Heart size={12} className="text-black" title={t('animalList.ownedAnimal')} /> : <HeartOff size={12} className="text-black" title={t('animalDetail.notOwned')} />}
                        {parentData.isDisplay ? <Eye size={12} className="text-black" title={t('animalList.publicAnimal')} /> : <EyeOff size={12} className="text-black" title={t('animalList.privateAnimal')} />}
                        {parentData.isInMating && <Hourglass size={12} className="text-black" title={t('animalList.inMating')} />}
                        {parentData.isPregnant && <ScanHeart size={12} className="text-black" title={t('animalList.pregnant')} />}
                        {parentData.isNursing && <Droplet size={12} className="text-black" title={t('animalList.nursing')} />}
                    </div>
                </div>
            </div>
            {/* Status bar */}
            <div className="w-full bg-gray-100 py-1 text-center border-t border-gray-300">
                <p className="text-xs font-medium text-gray-700">{parentData.status || 'Unknown'}</p>
            </div>
        </div>
    );
};

// ==================== APP COMPONENT ====================
const App = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const location = useLocation();
    const [adminAccountMode, setAdminAccountMode] = useState(() => {
        try {
            return JSON.parse(sessionStorage.getItem('adminAccountSession') || 'null');
        } catch {
            return null;
        }
    });
    const [endingAdminAccountMode, setEndingAdminAccountMode] = useState(false);
    const endingAdminAccountModeRef = useRef(false);
    const [adminAccountNotice] = useState(() => {
        try {
            const notice = JSON.parse(sessionStorage.getItem('adminAccountNotice') || 'null');
            sessionStorage.removeItem('adminAccountNotice');
            return notice;
        } catch {
            return null;
        }
    });
    
    // Phase 10: Initialize custom hooks for state management
    // Phase 10b: Modal state management
    const modals = useAppModals();
    
    // Phase 10a: Auth & Idle Timeout (will be called later after showModalMessage defined)
    const [authTokenTemp, setAuthTokenTemp] = useState(null);
    const [userProfileTemp, setUserProfileTemp] = useState(null);

    // Phase 10c: Animal Navigation
    const publicAnimalNav = usePublicAnimalNavigation();
    const privateAnimalNav = usePrivateAnimalNavigation(authTokenTemp, API_BASE_URL);
    
    // Phase 10d: Transfer Workflow
    const transferWorkflow = useTransferWorkflow(authTokenTemp, API_BASE_URL, (title, message) => {
        setModalMessage({ title, message });
        setShowModal(true);
    });
    
    // Phase 10e: Breeding Lines
    const breedingLinesState = useBreedingLines(authTokenTemp, API_BASE_URL);

    // Phase 10e-2: Standalone (not animal/enclosure-linked) Feeding & Care tasks
    const generalTasksState = useGeneralTasks(authTokenTemp, API_BASE_URL);
    
    // Temporarily store auth for hook setup
    const [modalMessage, setModalMessage] = useState({ title: '', message: '' });
    const [showModal, setShowModal] = useState(false);
    
    // Define showModalMessage function for hooks
    const showModalMessage = useCallback((title, message) => {
        setModalMessage({ title, message });
        setShowModal(true);
    }, []);
    
    // Phase 10f: Moderation Mode
    const modMode = useModerationMode(authTokenTemp, API_BASE_URL, userProfileTemp, showModalMessage);
    const {
        setInModeratorMode: setAccountViewModeratorMode,
        setShowAdminPanel: setAccountViewAdminPanel,
    } = modMode;
    useEffect(() => {
        if (adminAccountMode) {
            setAccountViewModeratorMode(false);
            setAccountViewAdminPanel(false);
        }
    }, [adminAccountMode, setAccountViewModeratorMode, setAccountViewAdminPanel]);
    
    // Now initialize auth hook with showModalMessage callback
    const {
        authToken: authTokenAuth,
        setAuthToken: setAuthTokenAuth,
        userProfile: userProfileAuth,
        setUserProfile: setUserProfileAuth,
        fetchUserProfile: fetchUserProfileAuth
    } = useAppAuth(API_BASE_URL, showModalMessage);
    
    // Sync auth from useAppAuth hook into temp storage
    useEffect(() => {
        setAuthTokenTemp(authTokenAuth);
        setUserProfileTemp(userProfileAuth);
    }, [authTokenAuth, userProfileAuth]);
    
    // Use auth values from hook
    const authToken = authTokenAuth;
    const setAuthToken = setAuthTokenAuth;
    const userProfile = userProfileAuth;
    const setUserProfile = setUserProfileAuth;
    const fetchUserProfile = fetchUserProfileAuth;

    const handleStartAdminAccountMode = useCallback(async (targetUser, reason) => {
        const moderationProofToken = sessionStorage.getItem('moderationProofToken');
        if (!moderationProofToken) {
            throw new Error('Verify your moderation password again before opening an account.');
        }
        if (!authToken) throw new Error('Your administrator session has expired. Please sign in again.');

        const response = await apiClient.post('/admin-account/start', {
            targetUserId: targetUser._id,
            reason,
            moderationProofToken,
        });
        const adminToken = authToken;
        const session = { ...response.data.session, reason };
        try {
            sessionStorage.setItem('adminAccountOriginalToken', adminToken);
            sessionStorage.setItem('adminAccountSession', JSON.stringify(session));
            sessionStorage.setItem('adminAccountMode', 'active');
            sessionStorage.removeItem('moderationProofToken');
        } catch (error) {
            sessionStorage.removeItem('adminAccountOriginalToken');
            sessionStorage.removeItem('adminAccountSession');
            sessionStorage.removeItem('adminAccountMode');
            try {
                await apiClient.post('/admin-account/end', {}, {
                    headers: { Authorization: `Bearer ${response.data.token}` },
                });
            } catch (endError) {
                console.error('Failed to close account session after browser storage failed:', endError);
            }
            throw new Error(`Could not safely store the account session in this tab: ${error.message}`);
        }

        try {
            localStorage.setItem('authToken', response.data.token);
        } catch (error) {
            sessionStorage.removeItem('adminAccountOriginalToken');
            sessionStorage.removeItem('adminAccountSession');
            sessionStorage.removeItem('adminAccountMode');
            await apiClient.post('/admin-account/end', {}, {
                headers: { Authorization: `Bearer ${response.data.token}` },
            });
            throw new Error(`Could not switch accounts because browser storage is unavailable: ${error.message}`);
        }
        setAdminAccountMode(session);
        setAccountViewAdminPanel(false);
        setAccountViewModeratorMode(false);
        setUserProfile(null);
        setAuthToken(response.data.token);
        window.location.assign('/');
    }, [authToken, setAccountViewAdminPanel, setAccountViewModeratorMode, setAuthToken, setUserProfile]);

    const restoreAdminAccountMode = useCallback(async ({ endServerSession = true, expired = false } = {}) => {
        if (endingAdminAccountModeRef.current) return;
        endingAdminAccountModeRef.current = true;
        setEndingAdminAccountMode(true);
        const targetToken = localStorage.getItem('authToken');
        let endError = null;
        if (endServerSession && targetToken && sessionStorage.getItem('adminAccountMode') === 'active') {
            try {
                await apiClient.post('/admin-account/end', {}, {
                    headers: { Authorization: `Bearer ${targetToken}` },
                    timeout: 10000,
                });
            } catch (error) {
                endError = error;
                console.error('Failed to end admin account session on the server:', error);
            }
        }

        const originalAdminToken = sessionStorage.getItem('adminAccountOriginalToken');
        sessionStorage.removeItem('adminAccountOriginalToken');
        sessionStorage.removeItem('adminAccountSession');
        sessionStorage.removeItem('adminAccountMode');
        setAdminAccountMode(null);
        setUserProfile(null);
        if (originalAdminToken) {
            localStorage.setItem('authToken', originalAdminToken);
            setAuthToken(originalAdminToken);
        } else {
            localStorage.removeItem('authToken');
            clearRecentlyViewed();
            setAuthToken(null);
            setUserProfile(null);
        }
        setEndingAdminAccountMode(false);
        endingAdminAccountModeRef.current = false;
        if (endError) {
            sessionStorage.setItem('adminAccountNotice', JSON.stringify({
                title: t('appMessages.accountViewEnded'),
                message: t('appMessages.accountViewEndedBody'),
            }));
        } else if (expired) {
            sessionStorage.setItem('adminAccountNotice', JSON.stringify({
                title: t('appMessages.accountViewExpired'),
                message: t('appMessages.accountViewExpiredBody'),
            }));
        }
        window.location.assign('/');
    }, [setAuthToken, setUserProfile, t]);

    useEffect(() => {
        if (adminAccountNotice) showModalMessage(adminAccountNotice.title, adminAccountNotice.message);
    }, [adminAccountNotice, showModalMessage]);

    useEffect(() => {
        const handleAccountSessionExpired = () => {
            restoreAdminAccountMode({ endServerSession: false, expired: true });
        };
        window.addEventListener('admin-account-session-expired', handleAccountSessionExpired);
        return () => window.removeEventListener('admin-account-session-expired', handleAccountSessionExpired);
    }, [restoreAdminAccountMode]);

    useEffect(() => {
        if (!adminAccountMode?.expiresAt) return undefined;
        const delay = new Date(adminAccountMode.expiresAt).getTime() - Date.now();
        if (delay <= 0) {
            restoreAdminAccountMode({ endServerSession: false, expired: true });
            return undefined;
        }
        const timeout = window.setTimeout(
            () => restoreAdminAccountMode({ endServerSession: false, expired: true }),
            delay
        );
        return () => window.clearTimeout(timeout);
    }, [adminAccountMode, restoreAdminAccountMode]);

    // Keeps local userProfile state in sync right after a Customize-tab hidden-sections save,
    // so reopening the Animal Form for the same species in this session shows the latest choice
    // without waiting for a full profile refetch.
    const handleHiddenSectionsUpdate = useCallback((updatedSpecies, data) => {
        setUserProfile(prev => prev ? ({
            ...prev,
            uiPreferences: {
                ...prev.uiPreferences,
                hiddenFormSections: { ...(prev.uiPreferences?.hiddenFormSections || {}), [updatedSpecies]: data }
            }
        }) : prev);
    }, [setUserProfile]);
    
    // Setup idle timeout with auth
    useIdleTimeout(authToken, () => handleLogout(), (title, message) => {
        setModalMessage({ title, message });
        setShowModal(true);
    });
    
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [userCount, setUserCount] = useState('...');
    
    // Derive currentView from URL path
    const currentView = location.pathname.split('/')[1] || 'list';

    // Lite mode --------------------------------------------------------------
    // Lite is reachable via the header toggle (LiteModeToggle), which sets the account's
    // uiMode, on both web and the native Android app. Lite is the Full frontend with a
    // deliberately smaller surface:
    //   - main nav drops Contacts, Marketplace, Calendar, Community, Tools, Finance
    //   - management drops the Reproduction, Health and Feeding & Care tabs
    // Every other surface is the Full frontend  the old per-branch Lite conditionals have
    // all been removed, and the Lite* components are thin wrappers over the Full ones.
    const isLite = resolveLiteMode(userProfile);
    
    // Map hook states to legacy variable names for backward compatibility
    const { viewingPublicAnimal, setViewingPublicAnimal, publicAnimalViewHistory, setPublicAnimalViewHistory, publicAnimalInitialTab, setPublicAnimalInitialTab, handleViewPublicAnimal, handleBackFromPublicAnimal, handleCloseAllPublicAnimals } = publicAnimalNav;
    const { animalToView, setAnimalToView, animalToEdit, setAnimalToEdit, animalViewHistory, privateAnimalInitialTab, setPrivateAnimalInitialTab, privateBetaView, setPrivateBetaView, speciesToAdd, setSpeciesToAdd, editReturnPathRef, viewReturnPathRef, handleViewAnimal, handleEditAnimal, handleCancelEditAnimal, handleBackFromAnimal, handleCloseAllAnimals, handleSaveAnimal, handleArchiveAnimal, handleDeleteAnimal, toggleAnimalOwned, handleRestoreViewOnlyAnimal } = privateAnimalNav;
    const { showTransferModal, setShowTransferModal, budgetModalOpen, setBudgetModalOpen, transferAnimal, setTransferAnimal, preSelectedTransferAnimal, preSelectedTransactionType, setPreSelectedTransferAnimal, setPreSelectedTransactionType, transferUserQuery, setTransferUserQuery, transferUserResults, setTransferUserResults, transferSelectedUser, setTransferSelectedUser, transferSearching, setTransferSearching, transferSearchPerformed, setTransferSearchPerformed, transferPrice, setTransferPrice, transferNotes, setTransferNotes, handleSearchTransferUser, handleSelectTransferUser, handleSubmitTransfer, handleCloseTransferWorkflow, handleOpenTransferWithAnimal, bulkMode, setBulkMode, transferAnimals, setTransferAnimals, handleSubmitBulkTransfer, handleOpenBulkTransferWithAnimals } = transferWorkflow;
    const { breedingLineDefs, setBreedingLineDefs, animalBreedingLines, setAnimalBreedingLines, BL_PRESETS_APP, saveBreedingLineDefs, toggleAnimalBreedingLine, setAnimalBreedingLinesDirect } = breedingLinesState;
    const { inModeratorMode, setInModeratorMode, showAdminPanel, setShowAdminPanel, showModerationAuthModal, setShowModerationAuthModal, modCurrentContext, setModCurrentContext, handleToggleModerationMode, handleModerationAuth } = modMode;
    const { setAnimalViewHistory } = privateAnimalNav;

    // Local state not covered by hooks
    const [detailViewTab, setDetailViewTab] = useState(1);
    const [viewAnimalBreederInfo, setViewAnimalBreederInfo] = useState(null);
    const [speciesOptions, setSpeciesOptions] = useState([]);
    const [speciesSearchTerm, setSpeciesSearchTerm] = useState('');
    const [speciesCategoryFilter, setSpeciesCategoryFilter] = useState('All');
    const [locations, setLocations] = useState([]);

    const fetchLocations = useCallback(async () => {
        if (!authToken) return;
        try {
            const res = await apiClient.get(`/locations`);
            setLocations(res.data || []);
        } catch (err) {
            console.error('[fetchLocations]', err);
            setLocations([]);
        }
    }, [authToken, API_BASE_URL]);

    useEffect(() => {
        if (authToken) fetchLocations();
    }, [authToken, fetchLocations]);

    // Native (Capacitor) FCM push registration  no-op on web, where Web Push (PushToggleButton) is used instead.
    useEffect(() => {
        if (!authToken) return;
        let cleanup = () => {};
        (async () => {
            cleanup = await initNativePushListeners(authToken, API_BASE_URL);
            await registerNativePush();
        })();
        return () => cleanup();
    }, [authToken]);

    // Load the core app datasets (and their photos) into the offline cache as soon as the user
    // is signed in  up front, not lazily whenever a screen happens to be opened  so the app
    // still works offline even for screens never visited yet. Re-runs on reconnect so the
    // cache stays fresh. See utils/prefetchOfflineData.js.
    const wasOnlineRef = useRef(true);
    useEffect(() => {
        if (!authToken) return;
        prefetchAppData();
        const onNetworkStatus = (e) => {
            if (e.detail.online && !wasOnlineRef.current) prefetchAppData();
            wasOnlineRef.current = e.detail.online;
        };
        window.addEventListener('api-network-status', onNetworkStatus);
        return () => window.removeEventListener('api-network-status', onNetworkStatus);
    }, [authToken]);

    useEffect(() => {
        if (userProfile?.profileImage) warmImageCache(userProfile.profileImage);
    }, [userProfile?.profileImage]);

    // Detect mobile/app environment
    React.useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);
    
    // Version check - clear localStorage cache if version changed
    React.useEffect(() => {
        const storedVersion = localStorage.getItem('appVersion');
        if (storedVersion !== APP_VERSION) {
            // Clear all filter-related localStorage items
            const filterKeys = [
                'animalList_statusFilter',
                'animalList_searchInput',
                'animalList_appliedNameFilter',
                'animalList_selectedGenders',
                'animalList_selectedSpecies',
                'animalList_statusFilterPregnant',
                'animalList_statusFilterNursing',
                'animalList_statusFilterMating',
                'animalList_showOwned',
                'animalList_showUnowned',
                'animalList_ownedFilterActive',
                'animalList_publicFilter'
            ];
            
            filterKeys.forEach(key => {
                localStorage.removeItem(key);
            });
            
            // Update stored version
            localStorage.setItem('appVersion', APP_VERSION);
        }
    }, []);
    
    // Sync species favorites between localStorage and backend
    useEffect(() => {
        const syncSpeciesFavorites = async () => {
            if (!authToken) return;
            
            try {
                // Distinguish "never set on this device" from "explicitly set to empty"  only the
                // former should adopt the backend's list wholesale.
                const hasLocalFavorites = localStorage.getItem('speciesFavorites') !== null;
                const localFavorites = JSON.parse(localStorage.getItem('speciesFavorites') || '[]');
                
                // Fetch from backend
                const response = await apiClient.get(`/users/species-favorites`);
                
                const backendFavorites = response.data?.speciesFavorites || [];
                
                if (!hasLocalFavorites) {
                    // First time on this device  adopt whatever the backend already has.
                    localStorage.setItem('speciesFavorites', JSON.stringify(backendFavorites));
                    return;
                }
                
                // localStorage is the source of truth once initialized (every toggle already pushes
                // its full list to the backend immediately via the 'speciesFavoritesChanged' listener
                // below)  union-merging backend favorites back in here would resurrect species the
                // user had just unfavorited. Only push local -> backend to repair any drift.
                if (JSON.stringify(localFavorites) !== JSON.stringify(backendFavorites)) {
                    await apiClient.post(`/users/species-favorites`, 
                        { speciesFavorites: localFavorites }
                    );
                }
            } catch (error) {
                console.error('[SPECIES FAVORITES] Sync error:', error);
                // Silently fail - user can still use localStorage
            }
        };
        
        syncSpeciesFavorites();
    }, [authToken, API_BASE_URL]);

    // Listen for favorites changes to sync to backend
    useEffect(() => {
        if (!authToken) return;
        
        const syncToBackend = async (e) => {
            try {
                const favorites = e.detail; // from custom event
                await apiClient.post(`/users/species-favorites`, 
                    { speciesFavorites: favorites }
                );
            } catch (error) {
                console.error('[SPECIES FAVORITES] Failed to sync to backend:', error);
            }
        };
        
        window.addEventListener('speciesFavoritesChanged', syncToBackend);
        return () => window.removeEventListener('speciesFavoritesChanged', syncToBackend);
    }, [authToken, API_BASE_URL]);
    
    // Fetch and display user count on login/register screen
    useEffect(() => {
        const fetchUserCount = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/public/users/count`);
                if (response.ok) {
                    const data = await response.json();
                    const count = data.totalUsers || 'many';
                    const formattedCount = typeof count === 'number' ? count.toLocaleString() : count;
                    setUserCount(formattedCount);
                }
            } catch (err) {
                console.error('Failed to fetch user count:', err);
                // Keep the "..." placeholder if fetch fails
            }
        };
        fetchUserCount();
    }, [API_BASE_URL, setUserCount]);
    
    // Tutorial context hook
 
    // NOTE: animalToEdit, speciesToAdd, etc. are now handled by custom hooks (usePrivateAnimalNavigation, etc.)
    // Removed from here to avoid conflicts with hook state
    const [isRegister, setIsRegister] = useState(false); 
    
    const [showNotifications, setShowNotifications] = useState(false);
    const [notificationCount, setNotificationCount] = useState(0);
    
    const [showMessages, setShowMessages] = useState(false);
    const [unreadMessageCount, setUnreadMessageCount] = useState(0);
    const [unreadAdminMessageCount, setUnreadAdminMessageCount] = useState(0);
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [sendingMessage, setSendingMessage] = useState(false);

    const [showUserSearchModal, setShowUserSearchModal] = useState(false);
    const [viewingPublicProfile, setViewingPublicProfile] = useState(null);
    // NOTE: viewingPublicAnimal, publicAnimalViewHistory now handled by usePublicAnimalNavigation hook
    // NOTE: animalToView, animalToEdit, animalViewHistory now handled by usePrivateAnimalNavigation hook
    // NOTE: breedingLineDefs, animalBreedingLines now handled by useBreedingLines hook
    // All breeding line logic consolidated into custom hook for reusability--------------------------------------------------------
    const [parentCardKey, setParentCardKey] = useState(0); // Force parent cards to refetch when tab opens
    const [animalDataRefreshTrigger, setAnimalDataRefreshTrigger] = useState(0); // Force entire animal data refresh after ANY edit
    const pedigreeAbortControllerRef = useRef(null); // Cancel pedigree fetches when switching views
    const fullAnimalAbortControllerRef = useRef(null); // Cancel full animal fetch when switching views
    const animalRefreshAbortControllerRef = useRef(null); // Cancel refresh fetch when switching to edit
    const [showTabs, setShowTabs] = useState(true); // Toggle for collapsible tabs panel
    const [sireData, setSireData] = useState(null);
    const [damData, setDamData] = useState(null);
    const [offspringData, setOffspringData] = useState([]);
    
    // Wrapper around handleSaveAnimal to trigger data refresh on any save
    const handleSaveAnimalWithRefresh = async (...args) => {
        const result = await handleSaveAnimal(...args);
        // Trigger full refresh of animal data after save
        setAnimalDataRefreshTrigger(t => t + 1);
        return result;
    };

    // Add Sibling: open blank form pre-filled with same species/birthdate/parents
    const [siblingTemplate, setSiblingTemplate] = React.useState(null);
    // Bumped to force-remount the sibling form (fresh blank fields) after "Save & Add Another".
    const [siblingFormKey, setSiblingFormKey] = React.useState(0);
    const [siblingsAddedCount, setSiblingsAddedCount] = React.useState(0);
    const handleAddSibling = React.useCallback((sourceAnimal) => {
        if (!sourceAnimal) return;
        const birthDate = sourceAnimal.birthDate
            ? new Date(sourceAnimal.birthDate).toISOString().substring(0, 10)
            : '';
        setSiblingTemplate({
            species: sourceAnimal.species,
            birthDate,
            sireId_public: sourceAnimal.sireId_public || null,
            damId_public: sourceAnimal.damId_public || null,
        });
        setSiblingsAddedCount(0);
        setAnimalToView(null);
    }, [setAnimalToView]);

    // Immediately apply a partial/full animal update to animalToView and broadcast to all listeners
    const handleAnimalFieldUpdate = React.useCallback((updatedAnimal) => {
        if (!updatedAnimal?.id_public) return;
        setAnimalToView(prev => prev ? { ...prev, ...updatedAnimal } : updatedAnimal);
        window.dispatchEvent(new CustomEvent('animal-updated', { detail: updatedAnimal }));
    }, []);

    // Toggle owned status with optimistic update + API sync
    const handleToggleAnimalOwned = React.useCallback(async (animalId, newOwnedValue) => {
        // Optimistic update
        const patch = { id_public: animalId, isOwned: newOwnedValue };
        setAnimalToView(prev => prev?.id_public === animalId ? { ...prev, isOwned: newOwnedValue } : prev);
        window.dispatchEvent(new CustomEvent('animal-updated', { detail: patch }));
        // Persist
        try {
            await apiClient.put(`/animals/${animalId}`, { isOwned: newOwnedValue });
        } catch (err) {
            // Revert
            const revert = { id_public: animalId, isOwned: !newOwnedValue };
            setAnimalToView(prev => prev?.id_public === animalId ? { ...prev, isOwned: !newOwnedValue } : prev);
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: revert }));
            console.error('Failed to update owned status:', err);
        }
    }, [API_BASE_URL, authToken]);
    
    // Auto-select Pedigree tab (5) when a new animal is viewed from DirectParentTree navigation
    // This ensures the Pedigree tab is always active when navigating through the pedigree tree
    React.useEffect(() => {
        if (animalToView) {
            setDetailViewTab(5);
        }
    }, [animalToView]);
    
    // Clear history when public animal view is completely closed
    React.useEffect(() => {
        if (!viewingPublicAnimal) {
            setPublicAnimalViewHistory([]);
        }
    }, [viewingPublicAnimal]);
    
    // Force parent cards to refetch when Lineage tab opens
    React.useEffect(() => {
        if (detailViewTab === 5) {
            setParentCardKey(k => k + 1);
        }
    }, [detailViewTab]);
    
    // Fetch parent animals when viewing an animal (ONLY in detail, ABORT if editing)
    React.useEffect(() => {
        // Cancel if switching to edit view
        if (animalToEdit) {
            if (pedigreeAbortControllerRef.current) {
                pedigreeAbortControllerRef.current.abort();
            }
            return;
        }

        if (!animalToView) {
            setSireData(null);
            setDamData(null);
            setOffspringData([]);
            return;
        }

        // Create abort controller for this fetch
        const controller = new AbortController();
        pedigreeAbortControllerRef.current = controller;
        
        const fetchPedigreeData = async () => {
            try {
                const sireId = animalToView.sireId_public;
                const damId = animalToView.damId_public;
                
                // Fetch parents using /any/ endpoint to get parents regardless of ownership
                if (sireId) {
                    try {
                        const response = await apiClient.get(`/animals/any/${sireId}`, {
                            signal: controller.signal
                        });
                        if (!controller.signal.aborted) {
                            setSireData(response.data);
                        }
                    } catch (e) {
                        if (e.name !== 'CanceledError' && !controller.signal.aborted) {
                            setSireData(null);
                        }
                    }
                }
                
                if (damId) {
                    try {
                        const response = await apiClient.get(`/animals/any/${damId}`, {
                            signal: controller.signal
                        });
                        if (!controller.signal.aborted) {
                            setDamData(response.data);
                        }
                    } catch (e) {
                        if (e.name !== 'CanceledError' && !controller.signal.aborted) {
                            setDamData(null);
                        }
                    }
                }
                
                // Fetch offspring using the dedicated offspring endpoint
                try {
                    const offspringResponse = await apiClient.get(`/animals/${animalToView.id_public}/offspring`, {
                        signal: controller.signal
                    });
                    
                    if (!controller.signal.aborted) {
                        const litters = offspringResponse.data || [];
                        // Flatten offspring from all litters into a single array
                        const allOffspring = [];
                        litters.forEach(litter => {
                            if (litter.offspring && Array.isArray(litter.offspring)) {
                                allOffspring.push(...litter.offspring);
                            }
                        });
                        
                        setOffspringData(allOffspring);
                    }
                } catch (e) {
                    if (e.name !== 'CanceledError' && !controller.signal.aborted) {
                        setOffspringData([]);
                    }
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error('Error fetching pedigree data:', error);
                }
            }
        };
        
        fetchPedigreeData();

        // Cleanup: abort on unmount or when dependencies change
        return () => {
            if (pedigreeAbortControllerRef.current === controller) {
                controller.abort();
            }
        };
    }, [animalToView, authToken, animalDataRefreshTrigger, animalToEdit]);
    
    // Fetch full animal record when a new animal is opened for viewing (ONLY in detail, ABORT if editing)
    // (the list uses slim=true which strips appearance/genetics fields)
    React.useEffect(() => {
        // Cancel if switching to edit view
        if (animalToEdit) {
            if (fullAnimalAbortControllerRef.current) {
                fullAnimalAbortControllerRef.current.abort();
            }
            return;
        }

        if (!animalToView?.id_public || !authToken) return;

        // Create abort controller for this fetch
        const controller = new AbortController();
        fullAnimalAbortControllerRef.current = controller;

        apiClient.get(`/animals/${animalToView.id_public}`, {
            signal: controller.signal
        })
        .then(res => {
            if (!controller.signal.aborted) {
                setAnimalToView(res.data);
            }
        })
        .catch(err => {
            if (err.name !== 'CanceledError' && !controller.signal.aborted) {
                // silently keep the slim data if the fetch fails
            }
        });

        // Cleanup: abort on unmount or when dependencies change
        return () => {
            if (fullAnimalAbortControllerRef.current === controller) {
                controller.abort();
            }
        };
    }, [animalToView?.id_public, animalToEdit, authToken, API_BASE_URL]); // Added animalToEdit

    // Re-fetch the current animal from server when data is saved/updated (ONLY if NOT editing)
    React.useEffect(() => {
        // Don't refetch if user is editing - save handler will update the data
        if (animalToEdit || !animalToView?.id_public || animalDataRefreshTrigger === 0 || !authToken) return;
        
        // Create abort controller for this fetch
        const controller = new AbortController();
        animalRefreshAbortControllerRef.current = controller;

        const refetchCurrentAnimal = async () => {
            try {
                const response = await apiClient.get(`/animals/${animalToView.id_public}`, {
                    signal: controller.signal
                });
                // Update the animal state with fresh data from server
                if (!controller.signal.aborted) {
                    setAnimalToView(response.data);
                    // Broadcast settled server state to all components
                    window.dispatchEvent(new CustomEvent('animal-updated', { detail: response.data }));
                }
            } catch (error) {
                if (error.name !== 'CanceledError' && !controller.signal.aborted) {
                    console.error('Error refetching animal data:', error);
                }
            }
        };
        
        refetchCurrentAnimal();

        // Cleanup: abort on unmount or when dependencies change
        return () => {
            if (animalRefreshAbortControllerRef.current === controller) {
                controller.abort();
            }
        };
    }, [animalDataRefreshTrigger, animalToView?.id_public, authToken, API_BASE_URL, animalToEdit]);

    // Global: keep animalToView in sync with any animal-updated event from anywhere in the app
    React.useEffect(() => {
        const handleGlobalAnimalUpdate = (e) => {
            const updated = e.detail;
            if (!updated?.id_public) return;
            setAnimalToView(prev => {
                if (!prev || prev.id_public !== updated.id_public) return prev;
                return { ...prev, ...updated };
            });
        };
        window.addEventListener('animal-updated', handleGlobalAnimalUpdate);
        return () => window.removeEventListener('animal-updated', handleGlobalAnimalUpdate);
    }, []);
    
    const [showPedigreeChart, setShowPedigreeChart] = useState(false);
    const [copySuccessAnimal, setCopySuccessAnimal] = useState(false);
    const [showQRAnimal, setShowQRAnimal] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [enlargedImageUrl, setEnlargedImageUrl] = useState(null);
    const handleImageDownload = async (imageUrl) => {
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            await downloadBlob(blob, `crittertrack-image-${Date.now()}.jpg`);
        } catch (error) {
            console.error('Failed to download image:', error);
        }
    };
    const [breedingRecordLitters, setBreedingRecordLitters] = useState({});
    const [expandedBreedingRecords, setExpandedBreedingRecords] = useState({});
    const [showCreateLitterModal, setShowCreateLitterModal] = useState(false);
    const [showLinkLitterModal, setShowLinkLitterModal] = useState(false);
    const [breedingRecordForLitter, setBreedingRecordForLitter] = useState(null);

    // Fetch litter data when breeding records expand (for male/female counts and COI)
    React.useEffect(() => {
        if (!animalToView?.breedingRecords?.length || !authToken) return;
        Object.entries(expandedBreedingRecords).forEach(([idxStr, isExpanded]) => {
            if (!isExpanded) return;
            const idx = parseInt(idxStr);
            const record = animalToView.breedingRecords[idx];
            if (!record?.litterId || breedingRecordLitters[record.litterId] !== undefined) return;
            apiClient.get(`/litters`)
                .then(res => {
                    const litter = res.data.find(l => l.litter_id_public === record.litterId);
                    if (litter) setBreedingRecordLitters(prev => ({ ...prev, [record.litterId]: litter }));
                })
                .catch(() => {});
        });
    }, [expandedBreedingRecords, animalToView?.breedingRecords, authToken, API_BASE_URL]);
    
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [feedbackSpecies, setFeedbackSpecies] = useState('');
    const [feedbackText, setFeedbackText] = useState('');
    const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
    
    const [showWelcomeGuide, setShowWelcomeGuide] = useState(false);
    const [hasSeenWelcomeGuide, setHasSeenWelcomeGuide] = useState(false);

    const [showBetaSurvey, setShowBetaSurvey] = useState(false);
    
    const [showTermsModal, setShowTermsModal] = useState(false);
    const [showPrivacyModal, setShowPrivacyModal] = useState(false);
    
    // Animals for offspring calculator
    const [myAnimalsForCalculator, setMyAnimalsForCalculator] = useState([]);
    
    // Cached litters to prevent re-fetching on navigation
    const [cachedLitters, setCachedLitters] = useState(null);
    const [litterCacheTimestamp, setLitterCacheTimestamp] = useState(0);
    
    // Available animals showcase (mixed: for sale + for stud)
    const [availableAnimals, setAvailableAnimals] = useState([]);
    const [currentAvailableIndex, setCurrentAvailableIndex] = useState(0);
    
    // NOTE: Transfer modal states now handled by useTransferWorkflow hook
    // (showTransferModal, transferAnimal, preSelectedTransferAnimal, etc.)
    
    // Archive states
    const [showArchiveScreen, setShowArchiveScreen] = useState(false);
    const [archivedAnimals, setArchivedAnimals] = useState([]);
    const [soldTransferredAnimals, setSoldTransferredAnimals] = useState([]);
    const [archiveLoading, setArchiveLoading] = useState(false);
    
    // Tutorial modal states
    // NOTE: showAdminPanel, inModeratorMode now handled by useModerationMode hook
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showToolsMenu, setShowToolsMenu] = useState(false);
    const [showCommunityMenu, setShowCommunityMenu] = useState(false);
    const communityMenuDesktopRef = useRef(null);
    const communityMenuMobileRef = useRef(null);
    const profileMenuDesktopRef = useRef(null);
    const [showFinanceMenu, setShowFinanceMenu] = useState(false);
    const financeMenuDesktopRef = useRef(null);
    const financeMenuMobileRef = useRef(null);
    const profileMenuMobileRef = useRef(null);
    const toolsMenuDesktopRef = useRef(null);
    const toolsMenuMobileRef = useRef(null);
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [maintenanceMessage, setMaintenanceMessage] = useState('');
    const [showUrgentNotification, setShowUrgentNotification] = useState(false);
    const [urgentNotificationData, setUrgentNotificationData] = useState({ title: '', content: '' });

    const consecutiveAuthErrors = useRef(0);

    const handleLogout = useCallback((expired = false) => {
        const accountModeToken = localStorage.getItem('authToken');
        if (sessionStorage.getItem('adminAccountMode') === 'active' && accountModeToken) {
            apiClient.post('/admin-account/end', {}, {
                headers: { Authorization: `Bearer ${accountModeToken}` },
            }).catch(error => console.error('Failed to end admin account session during logout:', error));
        }
        sessionStorage.removeItem('adminAccountOriginalToken');
        sessionStorage.removeItem('adminAccountSession');
        sessionStorage.removeItem('adminAccountMode');
        sessionStorage.removeItem('moderationProofToken');
        setAdminAccountMode(null);
        setAuthToken(null);
        setUserProfile(null);
        setInModeratorMode(false);
        setShowAdminPanel(false);
        localStorage.removeItem('authToken');
        clearRecentlyViewed();
        localStorage.removeItem('moderationAuthenticated');
        localStorage.removeItem('keepSignedIn');
        localStorage.removeItem('ct_bldefs');
        localStorage.removeItem('ct_blassign');
        setBreedingLineDefs(Array.from({ length: 10 }, (_, i) => ({ id: i, name: '', color: BL_PRESETS_APP[i] })));
        setAnimalBreedingLines({});
        navigate('/');
        if (expired) {
            showModalMessage(t('appMessages.sessionExpired'), t('appMessages.sessionExpiredBody'));
        }
    }, [showModalMessage, t]);

    // Phase 10a: Use idle timeout hook
    useIdleTimeout(authToken, handleLogout, showModalMessage);

    // Detect mobile/app environment
    React.useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Poll for maintenance mode and urgent notifications
    useEffect(() => {
        // Skip maintenance check for the excluded owner accounts - they should always have access
        const isMaintenanceExempt = ['CTU1', 'CTU2'].includes(userProfile?.id_public);
        if (!authToken || isMaintenanceExempt) {
            return; // Don't need to check if exempt or not logged in
        }

        // Capture current values in refs so interval callback doesn't re-trigger effect
        let currentMaintenanceMode = false;

        const pollForUpdates = async () => {
            try {
                const response = await apiClient.get(`/admin/maintenance-status`);
                const data = response.data;
                
                if (data.active && !currentMaintenanceMode) {
                    // Maintenance mode just activated
                    currentMaintenanceMode = true;
                    setMaintenanceMode(true);
                    setMaintenanceMessage(data.message || i18n.t('uiLeftovers.maintenanceInProgress'));
                    
                    // Show urgent notification to user about maintenance
                    setUrgentNotificationData({
                        title: i18n.t('uiLeftovers.maintenanceTitle'),
                        content: data.message || i18n.t('uiLeftovers.maintenanceLogout')
                    });
                    setShowUrgentNotification(true);
                    
                    // Logout user after 5 seconds
                    setTimeout(() => {
                        handleLogout();
                    }, 5000);
                } else if (!data.active && currentMaintenanceMode) {
                    // Maintenance mode just deactivated
                    currentMaintenanceMode = false;
                    setMaintenanceMode(false);
                    setMaintenanceMessage('');
                    showModalMessage(t('appMessages.notice'), t('appMessages.maintenanceOff'));
                }
            } catch (error) {
                console.error('Error checking maintenance status:', error);
            }
        };

        const pollInterval = setInterval(pollForUpdates, 300000); // Check every 5 minutes
        pollForUpdates(); // Check immediately on mount

        return () => clearInterval(pollInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [authToken, API_BASE_URL]);

    // Listen for urgent notifications via WebSocket or server-sent events
    useEffect(() => {
        if (!authToken) {
            return;
        }

        // TODO: Implement urgent notifications when backend EventSource endpoint is available
        // EventSource doesn't support custom headers, so auth needs to be handled via query params
        // For now, urgent notifications are disabled to prevent 401 errors
        
        return () => {
            // Cleanup if needed
        };
    }, [authToken, userProfile, maintenanceMode, API_BASE_URL, showModalMessage, handleLogout]);

    // Poll for user account status changes (suspension/ban)
    useEffect(() => {
        if (!authToken) {
            return;
        }

        const pollUserStatus = async () => {
            try {
                const response = await apiClient.get(`/auth/status`);
                consecutiveAuthErrors.current = 0; // reset on successful response
                const data = response.data;
                
                // Check if suspension was recently lifted (within 24 hours)
                if (data.suspensionLifted) {
                    const savedNotification = localStorage.getItem('suspensionLiftedNotification');
                    if (!savedNotification) {
                        console.log('[AUTH] Suspension has been lifted for user');
                        // Clear the suspension info from localStorage
                        localStorage.removeItem('suspensionEndTime');
                        localStorage.removeItem('suspensionReason');
                        // Store notification with 24-hour expiry
                        const expiresAt = new Date().getTime() + (24 * 60 * 60 * 1000);
                        localStorage.setItem('suspensionLiftedNotification', JSON.stringify({ expiresAt }));
                        // Force a page reload to update the UI
                        window.location.reload();
                    }
                }
                
                // Check if user status has changed to suspended or banned
                if (data.accountStatus === 'suspended' || data.accountStatus === 'banned') {
                    console.log('[AUTH] User account status changed:', data.accountStatus);
                    
                    // Logout user and show message
                    handleLogout();
                    
                    const title = data.accountStatus === 'suspended' ? t('appMessages.accountSuspended') : t('appMessages.accountBanned');
                    const message = data.accountStatus === 'suspended' 
                        ? (data.suspensionReason || t('appMessages.suspendedDefault'))
                        : (data.banReason || t('appMessages.bannedDefault'));
                    
                    showModalMessage(title, message);
                }
            } catch (error) {
                // If we get a 403 with forceLogout flag, handle it immediately
                if (error.response?.status === 403 && error.response?.data?.forceLogout) {
                    consecutiveAuthErrors.current = 0;
                    const accountStatus = error.response?.data?.accountStatus;
                    const message = error.response?.data?.message || t('appMessages.statusChangedDefault');
                    
                    console.log('[AUTH] Force logout on status check:', { accountStatus, message });
                    handleLogout();
                    showModalMessage(
                        accountStatus === 'suspended' ? t('appMessages.accountSuspended') : t('appMessages.accountStatusChanged'),
                        message
                    );
                } else if (error.response?.status === 401) {
                    // Token may appear invalid transiently on network reconnection.
                    // Only logout after 3 consecutive 401s to avoid spurious sign-outs.
                    consecutiveAuthErrors.current += 1;
                    console.log(`[AUTH] Status check 401 (${consecutiveAuthErrors.current}/3)`);
                    if (consecutiveAuthErrors.current >= 3) {
                        console.log('[AUTH] Persistent 401 ? logging out');
                        consecutiveAuthErrors.current = 0;
                        handleLogout();
                    }
                } else {
                    // Network error or 5xx transient, reset counter and stay silent
                    consecutiveAuthErrors.current = 0;
                }
                // Other errors are non-critical (network, server errors) - don't logout
            }
        };

        // Poll every 2 minutes for user status changes
        const statusPollInterval = setInterval(pollUserStatus, 120000);
        
        // Also check immediately on mount
        pollUserStatus();

        return () => clearInterval(statusPollInterval);
    }, [authToken, API_BASE_URL, handleLogout, showModalMessage]);

    // Note: Onboarding tutorial is no longer auto-triggered for new users
    // Instead, users see a one-time WelcomeGuideModal that explains profile setup
    // Tutorials are available manually via the Help button (?) in the header

    // Clear pre-selected transfer data when leaving budget view
    useEffect(() => {
        if (currentView !== 'budget') {
            setPreSelectedTransferAnimal(null);
            setPreSelectedTransactionType(null);
        }
    }, [currentView]);

    // Auth token effect - clear localStorage/state on logout (apiClient reads token from localStorage directly)
    useEffect(() => {
        if (authToken) {
            // no-op: apiClient's interceptor reads the token from localStorage on each request
        } else {
            localStorage.removeItem('authToken');
            setUserProfile(null);
            // Only redirect to home if not on a public route. Note: /calculator is the Offspring Calculator.
            // On the Morningstar subdomain every path is public (no authentication required).
            const publicRoutes = ['donation', 'calculator', 'breeder', 'animal', 'resources', 'supporters'];
            const currentPath = location.pathname.split('/')[1] || '';
            const isPublicRoute = isMorningstar() || publicRoutes.includes(currentPath);
if (!isPublicRoute) {
    navigate('/');
}

        }
    }, [authToken, navigate, location.pathname]);

    // Handle ?message= query param to open messages with a specific user
    useEffect(() => {
        if (!authToken || !userProfile) return;
        
        const params = new URLSearchParams(window.location.search);
        const messageUserId = params.get('message');
        
        if (messageUserId) {
            // Clear the query param from URL
            window.history.replaceState({}, '', window.location.pathname);
            
            // Fetch the user's profile to get their name
            apiClient.get(`/public/profile/${messageUserId}`)
                .then(res => {
                    const targetProfile = res.data;
                    setSelectedConversation({
                        otherUserId: targetProfile.userId_backend || messageUserId,
                        otherUser: {
                            id_public: targetProfile.id_public || messageUserId,
                            personalName: targetProfile.personalName,
                            breederName: targetProfile.breederName,
                            showPersonalName: targetProfile.showPersonalName,
                            showBreederName: targetProfile.showBreederName,
                            profileImage: targetProfile.profileImage
                        }
                    });
                    setShowMessages(true);
                })
                .catch(err => {
                    console.error('Failed to load user for messaging:', err);
                    showModalMessage(t('common.error'), t('appMessages.conversationFailed'));
                });
        }
    }, [authToken, userProfile, showModalMessage]);

    // Check if user has seen welcome guide  backend flag is authoritative, localStorage is a fast-path cache
    useEffect(() => {
        if (!authToken || !userProfile) return;
        
        const storageKey = `${userProfile._id}_hasSeenWelcomeGuide`;

        // Backend flag (survives cache clears)
        if (userProfile.hasSeenProfileSetupGuide) {
            localStorage.setItem(storageKey, 'true'); // sync cache
            setHasSeenWelcomeGuide(true);
            return;
        }

        // Fall back to localStorage
        const hasSeen = localStorage.getItem(storageKey) === 'true';
        setHasSeenWelcomeGuide(hasSeen);
        
        // Show modal if they haven't seen it
        if (!hasSeen) {
            setShowWelcomeGuide(true);
        }
    }, [authToken, userProfile]);

    // The beta follow-up survey no longer auto-opens on login. It can still be opened manually
    // via onReopenBetaSurvey (see the notification/banner that passes betaSurveyStatus).

    // Fetch animals for offspring calculator when needed
    useEffect(() => {
        const fetchAnimalsForCalculator = async () => {
            if ((currentView === 'calculator' || currentView === 'coi' || currentView === 'pedigree' || currentView === 'target' || currentView === 'lineage') && authToken) {
                try {
                    const response = await apiClient.get(`/animals?isOwned=true&slim=false`);
                    setMyAnimalsForCalculator(response.data || []);

                } catch (error) {
                    console.error('Failed to fetch animals for calculator:', error);
                    setMyAnimalsForCalculator([]);
                }
            }
        };
        fetchAnimalsForCalculator();
    }, [currentView, authToken, API_BASE_URL]);


    // Fetch breeder info when viewing an animal
    useEffect(() => {
        const fetchViewBreederInfo = async () => {
            if (animalToView?.breederId_public && currentView === 'view-animal') {
                try {
                    const response = await apiClient.get(
                        `/public/profiles/search?query=${animalToView.breederId_public}&limit=1`
                    );
                    if (response.data && response.data.length > 0) {
                        setViewAnimalBreederInfo(response.data[0]);
                    }
                } catch (error) {
                    console.error('Failed to fetch breeder info for view:', error);
                    setViewAnimalBreederInfo(null);
                }
            } else {
                setViewAnimalBreederInfo(null);
            }
        };
        fetchViewBreederInfo();
    }, [animalToView, currentView, API_BASE_URL]);

    const fetchNotificationCount = useCallback(async () => {
        if (!authToken) return;
        try {
            const response = await apiClient.get(`/notifications/unread-count`);
            setNotificationCount(response.data?.count || 0);
        } catch (error) {
            console.error('Failed to fetch notification count:', error);
        }
    }, [authToken, API_BASE_URL]);

    const fetchUnreadMessageCount = useCallback(async () => {
        if (!authToken) return;
        try {
            const response = await apiClient.get(`/messages/unread-count`);
            setUnreadMessageCount(response.data?.count || 0);
            setUnreadAdminMessageCount(response.data?.adminCount || 0);
        } catch (error) {
            // Silently fail for message count - backend may not have this endpoint yet
            if (error.response?.status !== 404 && error.response?.status !== 500) {
                console.error('Failed to fetch message count:', error);
            }
            setUnreadMessageCount(0);
            setUnreadAdminMessageCount(0);
        }
    }, [authToken, API_BASE_URL]);

    useEffect(() => {
        if (authToken) {
            fetchNotificationCount();
            fetchUnreadMessageCount();
            // Poll for new notifications and messages every 60 seconds
            const interval = setInterval(() => {
                fetchNotificationCount();
                fetchUnreadMessageCount();
            }, 60000);
            return () => clearInterval(interval);
        }
    }, [authToken, fetchNotificationCount, fetchUnreadMessageCount]);

    // Close profile dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            const inDesktop = profileMenuDesktopRef.current?.contains(e.target);
            const inMobile = profileMenuMobileRef.current?.contains(e.target);
            const inToolsDesktop = toolsMenuDesktopRef.current?.contains(e.target);
            const inToolsMobile = toolsMenuMobileRef.current?.contains(e.target);
            const inFinanceDesktop = financeMenuDesktopRef.current?.contains(e.target);
            const inFinanceMobile = financeMenuMobileRef.current?.contains(e.target);

            if (!inDesktop && !inMobile) setShowProfileMenu(false);
            if (!inToolsDesktop && !inToolsMobile) setShowToolsMenu(false);
            if (!communityMenuDesktopRef.current?.contains(e.target) && !communityMenuMobileRef.current?.contains(e.target)) setShowCommunityMenu(false);
            if (!inFinanceDesktop && !inFinanceMobile) setShowFinanceMenu(false);
        };
        if (showProfileMenu || showToolsMenu || showFinanceMenu || showCommunityMenu) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showProfileMenu, showToolsMenu, showFinanceMenu, showCommunityMenu]);
	
    // Fetch global species list
    useEffect(() => {
        const fetchSpeciesAndConfigs = async () => {
            try {
                const speciesResponse = await apiClient.get(`/species`);
                setSpeciesOptions(speciesResponse.data);
            } catch (error) {
                console.error('Failed to fetch species:', error);
                // Fallback to defaults if API fails
                setSpeciesOptions([
                    { name: 'Fancy Mouse', category: 'Mammal', isDefault: true },
                    { name: 'Fancy Rat', category: 'Mammal', isDefault: true },
                    { name: 'Russian Dwarf Hamster', category: 'Mammal', isDefault: true },
                    { name: 'Campbells Dwarf Hamster', category: 'Mammal', isDefault: true },
                    { name: 'Chinese Dwarf Hamster', category: 'Mammal', isDefault: true },
                    { name: 'Syrian Hamster', category: 'Mammal', isDefault: true },
                    { name: 'Guinea Pig', category: 'Mammal', isDefault: true },
                    { name: 'Bronze Baboon', category: 'Invertebrate', isDefault: true },
                    { name: 'Kigoma Baboon', category: 'Invertebrate', isDefault: true },
                    { name: 'Rear-Horned Baboon', category: 'Invertebrate', isDefault: true },
                    { name: 'Pumpkin Patch', category: 'Invertebrate', isDefault: true }
                ]);
            }
        };
        fetchSpeciesAndConfigs();
    }, [API_BASE_URL]);
	
    const handleSubmitFeedback = async (e) => {
        e.preventDefault();
        if (!feedbackSpecies || !feedbackText.trim()) return;
        
        setFeedbackSubmitting(true);
        try {
            await apiClient.post(
                `/feedback/species`,
                {
                    species: feedbackSpecies,
                    feedback: feedbackText.trim(),
                    type: 'species-customization'
                }
            );
            
            showModalMessage(t('appMessages.feedbackSent'), t('appMessages.feedbackThanks'));
            setShowFeedbackModal(false);
            setFeedbackSpecies('');
            setFeedbackText('');
        } catch (error) {
            console.error('Failed to submit feedback:', error);
            showModalMessage(t('common.error'), t('appMessages.feedbackFailed'));
        } finally {
            setFeedbackSubmitting(false);
        }
    };
    
    const handleDismissWelcomeGuide = async () => {
        try {
            // Save to database
            await apiClient.post(
                `/users/dismiss-profile-setup-guide`,
                {}
            );
            
            // Update state
            setHasSeenWelcomeGuide(true);
            setShowWelcomeGuide(false);
            
            // Save to localStorage as backup
            if (userProfile?._id) {
                localStorage.setItem(`${userProfile._id}_hasSeenWelcomeGuide`, 'true');
            }
        } catch (error) {
            console.error('[WELCOME GUIDE] Failed to dismiss:', error);
            // Still hide the modal even if save failed
            setShowWelcomeGuide(false);
        }
    };

    const handleCloseBetaSurvey = async () => {
        setShowBetaSurvey(false);
        if (authToken) await fetchUserProfile(authToken);
    };

    const handleLoginSuccess = (token, keepSignedIn = false) => {
        setAuthToken(token);
        try {
            localStorage.setItem('authToken', token);
            if (keepSignedIn) {
                localStorage.setItem('keepSignedIn', 'true');
            } else {
                localStorage.removeItem('keepSignedIn');
            }
        } catch (e) {
            console.warn('Could not persist authToken to localStorage', e);
        }
        const requestedEnclosureId = location.pathname === '/enclosures'
            ? new URLSearchParams(location.search).get('open')
            : null;
        navigate(requestedEnclosureId
            ? `/enclosures?open=${encodeURIComponent(requestedEnclosureId)}`
            : '/');
        setIsRegister(false);
    };

    // Set up global handler for viewing public animals from search modal
    useEffect(() => {
        window.handleViewPublicAnimal = (animal) => {
            publicAnimalNav.handleViewPublicAnimal(animal);
        };
        return () => {
            delete window.handleViewPublicAnimal;
        };
    }, [publicAnimalNav]);

    if (!authToken) {
        // Allow unauthenticated users to access search and genetics calculator
        const mainTitle = isRegister ? t('appMessages.createAccount') : t('appMessages.welcome');
        
        // Handle public profile viewing for non-logged-in users
        if (viewingPublicProfile) {
            return (
                <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6 font-sans">
                    {showModal && <ModalMessage title={modalMessage.title} message={modalMessage.message} onClose={() => setShowModal(false)} />}
                    {viewingPublicAnimal && (
                        <ViewAnimalModalV2 
                            animal={viewingPublicAnimal}
                            userProfile={userProfile}
                            mode="public"
                            onClose={handleBackFromPublicAnimal}
                            API_BASE_URL={API_BASE_URL}
                            authToken={authToken}
                            onViewProfile={(user) => setViewingPublicProfile(user)}
                            onViewAnimal={handleViewPublicAnimal}
                        />
                    )}

                    <header className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-4 rounded-xl shadow-lg mb-6">
                        <div className="mb-3">
                            <GlobalSearchBar 
                                API_BASE_URL={API_BASE_URL}
                                userId={userProfile?.id_public}
                                onSelectUser={(user) => setViewingPublicProfile(user)}
                                onSelectAnimal={handleViewPublicAnimal}
                            />
                        </div>
                        <div className="flex justify-between items-center">
                            <CustomAppLogo size="w-10 h-10" />
                            <div className="flex items-center space-x-3">
                                <LanguageSwitcher compact />
                                <button 
                                    onClick={() => { setViewingPublicProfile(null); navigate('/'); }}
                                    className="px-3 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text font-semibold rounded-lg transition flex items-center"
                                >
                                    <LogIn size={18} className="mr-1" /> {t('auth.login')}
                                </button>
                            </div>
                        </div>
                    </header>

                    {showUserSearchModal && (
                        <UserSearchModal 
                            onClose={() => setShowUserSearchModal(false)} 
                            showModalMessage={showModalMessage} 
                            API_BASE_URL={API_BASE_URL}
                            onSelectUser={(user) => {
                                setShowUserSearchModal(false);
                                setViewingPublicProfile(user);
                            }}
                        />
                    )}
                    
                    <PublicProfileView 
                        profile={viewingPublicProfile}
                        onBack={() => {
                            setViewingPublicAnimal(null);
                            setPublicAnimalViewHistory([]);
                            setPublicAnimalInitialTab(1);
                            setViewingPublicProfile(null);
                            navigate('/');
                        }}
                        onViewAnimal={handleViewPublicAnimal}
                        API_BASE_URL={API_BASE_URL}
                        authToken={authToken}
                        setModCurrentContext={setModCurrentContext}
                        currentUserIdPublic={userProfile?.id_public}
                        currentUserRole={userProfile?.role}
                    />

                </div>
            );
        }
        
        // Offspring Calculator for non-logged-in users
        if (currentView === 'calculator') {
            return (
                <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6 font-sans">
                    {showModal && <ModalMessage title={modalMessage.title} message={modalMessage.message} onClose={() => setShowModal(false)} />}
                    
                    <header className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-4 rounded-xl shadow-lg mb-6">
                        <div className="mb-3">
                            <GlobalSearchBar 
                                API_BASE_URL={API_BASE_URL}
                                userId={userProfile?.id_public}
                                onSelectUser={(user) => { navigate(`/user/${user.id_public}`); }}
                                onSelectAnimal={handleViewPublicAnimal}
                            />
                        </div>
                        <div className="flex justify-between items-center">
                            <CustomAppLogo size="w-10 h-10" />
                            <div className="flex items-center space-x-3">
                                <button 
                                    onClick={() => navigate('/')}
                                    className="px-3 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text font-semibold rounded-lg transition flex items-center"
                                >
                                    <LogIn size={18} className="mr-1" /> {t('auth.login')}
                                </button>
                            </div>
                        </div>
                    </header>
                    
                    {showUserSearchModal && (
                        <UserSearchModal 
                            onClose={() => setShowUserSearchModal(false)} 
                            showModalMessage={showModalMessage} 
                            API_BASE_URL={API_BASE_URL}
                            onSelectUser={(user) => {
                                setShowUserSearchModal(false);
                                setViewingPublicProfile(user);
                            }}
                        />
                    )}
                    
                    {viewingPublicAnimal && (
                        <ViewAnimalModalV2 
                            animal={viewingPublicAnimal}
                            mode="public"
                            onClose={handleBackFromPublicAnimal}
                            API_BASE_URL={API_BASE_URL}
                            authToken={authToken}
                            onViewProfile={(user) => setViewingPublicProfile(user)}
                            onViewAnimal={handleViewPublicAnimal}
                            setShowImageModal={setShowImageModal}
                            setEnlargedImageUrl={setEnlargedImageUrl}
                        />
                    )}
                    
                    <Suspense fallback={<LoadingSpinner />}>
                        <GeneticsCalculator
                            API_BASE_URL={API_BASE_URL}
                            authToken={null}
                            userRole={null}
                        />
                    </Suspense>
                </div>
            );
        }
        
        // Donation view for non-logged-in users
        if (currentView === 'donation') {
            return (
                <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center justify-center p-6 font-sans">
                    {showModal && <ModalMessage title={modalMessage.title} message={modalMessage.message} onClose={() => setShowModal(false)} />}
                    
                    <Suspense fallback={<LoadingSpinner />}>
                        <DonationView onBack={() => navigate('/')} authToken={authToken} userProfile={userProfile} />
                    </Suspense>
                </div>
            );
        }

        // Resources page for non-logged-in users
        if (currentView === 'resources') {
            return (
                <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6 font-sans">
                    {showModal && <ModalMessage title={modalMessage.title} message={modalMessage.message} onClose={() => setShowModal(false)} />}

                    <header className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-4 rounded-xl shadow-lg mb-6 flex justify-between items-center">
                        <CustomAppLogo size="w-10 h-10" />
                        <div className="flex items-center gap-2">
                            <LanguageSwitcher compact />
                            <button
                                onClick={() => navigate('/')}
                                className="px-3 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text font-semibold rounded-lg transition flex items-center"
                            >
                                <LogIn size={18} className="mr-1" /> {t('auth.login')}
                            </button>
                        </div>
                    </header>

                    <Suspense fallback={<LoadingSpinner />}>
                        <ResourcesPage API_BASE_URL={API_BASE_URL} />
                    </Suspense>
                </div>
            );
        }

        // Morningstar page for non-logged-in users
        if (currentView === 'morningstar') {
            return (
                <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6 font-sans">
                    {showModal && <ModalMessage title={modalMessage.title} message={modalMessage.message} onClose={() => setShowModal(false)} />}

                    <header className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-4 rounded-xl shadow-lg mb-6 flex justify-between items-center">
                        <CustomAppLogo size="w-10 h-10" />
                        <div className="flex items-center gap-2">
                            <LanguageSwitcher compact />
                            <button
                                onClick={() => navigate('/')}
                                className="px-3 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text font-semibold rounded-lg transition flex items-center"
                            >
                                <LogIn size={18} className="mr-1" /> {t('auth.login')}
                            </button>
                        </div>
                    </header>

                    <Suspense fallback={<LoadingSpinner />}>
    <HomePage />
</Suspense>
                </div>
            );
        }

        // Supporters credits page for non-logged-in users
        if (currentView === 'supporters') {
            return (
                <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6 font-sans">
                    {showModal && <ModalMessage title={modalMessage.title} message={modalMessage.message} onClose={() => setShowModal(false)} />}

                    <header className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-4 rounded-xl shadow-lg mb-6 flex justify-between items-center">
                        <CustomAppLogo size="w-10 h-10" />
                        <div className="flex items-center gap-2">
                            <LanguageSwitcher compact />
                            <button
                                onClick={() => navigate('/')}
                                className="px-3 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text font-semibold rounded-lg transition flex items-center"
                            >
                                <LogIn size={18} className="mr-1" /> Login
                            </button>
                        </div>
                    </header>

                    <Suspense fallback={<LoadingSpinner />}>
                        <SupportersPage />
                    </Suspense>
                </div>
            );
        }

        
        // Default auth view with search button
        return (
            <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center justify-center p-6 font-sans">
                {showModal && <ModalMessage title={modalMessage.title} message={modalMessage.message} onClose={() => setShowModal(false)} />}

                <div className="w-full max-w-7xl mx-auto">
                    <NewsTickerBanner authToken={null} API_BASE_URL={API_BASE_URL} />
                </div>

                <header className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-4 rounded-xl shadow-lg mb-6 flex justify-between items-center">
                        <div className="flex-shrink-0">
                            <CustomAppLogo size="w-8 h-8" />
                        </div>
                        <div className="flex items-center gap-1.5">
                            <ThemeToggle />
                            <LanguageSwitcher compact />
                            <button 
                                onClick={() => navigate('/resources')}
                                className="px-2.5 py-1.5 text-sm bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text font-semibold rounded-lg transition flex items-center"
                            >
                                <BookOpen size={16} className="mr-1" /> {t('auth.resources')}
                            </button>
                            <button 
                                onClick={() => navigate('/calculator')}
                                className="px-2.5 py-1.5 text-sm bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-semibold rounded-lg transition flex items-center"
                            >
                                <Cat size={16} className="mr-1" /> {t('auth.calculator')}
                            </button>
                        </div>
                    </header>

                {showUserSearchModal && (
                    <UserSearchModal 
                        onClose={() => setShowUserSearchModal(false)} 
                        showModalMessage={showModalMessage} 
                        API_BASE_URL={API_BASE_URL}
                        onSelectUser={(user) => {
                            setShowUserSearchModal(false);
                            setViewingPublicProfile(user);
                        }}
                    />
                )}
                
                {viewingPublicAnimal && (
                    <ViewAnimalModalV2 
                        animal={viewingPublicAnimal}
                        mode="public"
                        onClose={handleBackFromPublicAnimal}
                        API_BASE_URL={API_BASE_URL}
                        authToken={authToken}
                        onViewProfile={(user) => setViewingPublicProfile(user)}
                        onViewAnimal={handleViewPublicAnimal}
                        setShowImageModal={setShowImageModal}
                        setEnlargedImageUrl={setEnlargedImageUrl}
                    />
                )}
                
                {/* Logo above all content */}
                <div className="flex flex-col items-center mb-6">
                    <CustomAppLogo size="w-32 h-32" />
                </div>
                
                {/* 3-Column Layout: Donation | Auth Form | Features */}
                <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* LEFT: Join banner (desktop only) above the compact Support card (all sizes) */}
                    <div className="flex flex-col gap-6">
                    <div className="hidden items-center gap-4 rounded-xl bg-gradient-to-r from-blue-100 to-purple-100 p-5 shadow dark:from-dark-info-blue/20 dark:to-dark-accent-purple-bg lg:flex">
                        <Users size={32} className="flex-shrink-0 text-primary-dark dark:text-dark-primary" />
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 dark:text-dark-text">
                                {t('auth.joinCommunity', { count: userCount })}
                            </h3>
                            <p className="text-sm text-gray-700 dark:text-dark-text-secondary">
                                {t('auth.joinCommunitySub')}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-xl bg-white p-3 shadow-lg dark:bg-dark-card-bg">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <div className="flex-shrink-0 rounded-full bg-gradient-to-r from-pink-500 to-red-500 p-2">
                                <Heart size={17} className="fill-current text-white" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-sm font-bold text-gray-800 dark:text-dark-text">{t('auth.supportCrittertrack')}</h3>
                                <p className="text-xs leading-snug text-gray-600 dark:text-dark-text-secondary">{t('auth.supportCrittertrackSub')}</p>
                            </div>
                        </div>
                        {Capacitor.isNativePlatform() ? (
                            <button
                                type="button"
                                onClick={() => openExternalLink('https://ko-fi.com/crittertrack')}
                                className="flex-shrink-0 rounded-lg bg-gradient-to-r from-pink-500 to-red-500 px-3 py-2 text-xs font-semibold text-white shadow transition hover:from-pink-600 hover:to-red-600"
                            >
                                {t('auth.supportCrittertrack')}
                            </button>
                        ) : (
                            <RouterLink
                                to="/donation"
                                className="flex-shrink-0 rounded-lg bg-gradient-to-r from-pink-500 to-red-500 px-3 py-2 text-xs font-semibold text-white shadow transition hover:from-pink-600 hover:to-red-600"
                            >
                                {t('auth.supportCrittertrack')}
                            </RouterLink>
                        )}
                    </div>
                    {/* Most recent news article (desktop only, under Support) - title + preview, full article opens in a modal */}
                    <div className="hidden lg:block">
                        <LatestNewsCard />
                    </div>
                    </div>

                    {/* MIDDLE: Auth Form */}
                    <div>
                        <AuthView 
                            onLoginSuccess={handleLoginSuccess} 
                            showModalMessage={showModalMessage} 
                            isRegister={isRegister} 
                            setIsRegister={setIsRegister} 
                            mainTitle={mainTitle}
                            onShowTerms={() => setShowTermsModal(true)}
                            onShowPrivacy={() => setShowPrivacyModal(true)}
                            userCount={userCount}
                        />
                    </div>
                    
                    {/* RIGHT: Features Summary */}
                    <div className="hidden lg:block">
                        <div className="rounded-xl bg-white p-6 shadow-lg dark:bg-dark-card-bg">
                            <h3 className="mb-4 text-xl font-bold text-gray-800 dark:text-dark-text">{t('auth.whatsIncluded')}</h3>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <div className="bg-primary/20 dark:bg-dark-primary/20 p-2 rounded-lg mt-0.5">
                                        <Cat size={18} className="text-primary-dark dark:text-dark-primary" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-800 dark:text-dark-text text-sm">{t('auth.featureAnimalManagement')}</h4>
                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('auth.featureAnimalManagementSub')}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="bg-primary/20 dark:bg-dark-primary/20 p-2 rounded-lg mt-0.5">
                                        <BookOpen size={18} className="text-primary-dark dark:text-dark-primary" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-800 dark:text-dark-text text-sm">{t('auth.featureLitterTracking')}</h4>
                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('auth.featureLitterTrackingSub')}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="bg-primary/20 dark:bg-dark-primary/20 p-2 rounded-lg mt-0.5">
                                        <Calculator size={18} className="text-primary-dark dark:text-dark-primary" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-800 dark:text-dark-text text-sm">{t('auth.featureGeneticsCalculator')}</h4>
                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('auth.featureGeneticsCalculatorSub')}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="bg-primary/20 dark:bg-dark-primary/20 p-2 rounded-lg mt-0.5">
                                        <DollarSign size={18} className="text-primary-dark dark:text-dark-primary" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-800 dark:text-dark-text text-sm">{t('auth.featureBudgetTracking')}</h4>
                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('auth.featureBudgetTrackingSub')}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="bg-primary/20 dark:bg-dark-primary/20 p-2 rounded-lg mt-0.5">
                                        <Search size={18} className="text-primary-dark dark:text-dark-primary" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-800 dark:text-dark-text text-sm">{t('auth.featurePublicProfiles')}</h4>
                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('auth.featurePublicProfilesSub')}</p>
                                    </div>
                                </div>
                            </div>
                    </div>
                </div>
                </div>
                
                {showTermsModal && <TermsOfService onClose={() => setShowTermsModal(false)} />}
                {showPrivacyModal && <PrivacyPolicy onClose={() => setShowPrivacyModal(false)} />}
            </div>
        );
    }

     return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center font-sans px-7 sm:px-9 pt-4 sm:pt-0">
         {adminAccountMode && (
             <AdminAccountModeBanner
                 session={adminAccountMode}
                 onExit={() => restoreAdminAccountMode()}
                 exiting={endingAdminAccountMode}
             />
         )}
         {/* Welcome Guide Modal - Shows once to brand new users on first login */}
            {showWelcomeGuide && (
                <WelcomeGuideModal 
                    onClose={handleDismissWelcomeGuide}
                />
            )}
            
            {showModal && <ModalMessage title={modalMessage.title} message={modalMessage.message} onClose={() => setShowModal(false)} />}
            {showUserSearchModal && (
                <UserSearchModal 
                    onClose={() => setShowUserSearchModal(false)} 
                    showModalMessage={showModalMessage} 
                    API_BASE_URL={API_BASE_URL}
                    onSelectUser={(user) => {
                        setShowUserSearchModal(false);
                        navigate(`/user/${user.id_public}`);
                    }}
                />
            )}
            {viewingPublicAnimal && (
                <ViewAnimalModalV2 
                    animal={viewingPublicAnimal}
                    mode="public"
                    onClose={handleBackFromPublicAnimal}
                    API_BASE_URL={API_BASE_URL}
                    authToken={authToken}
                    onViewProfile={(user) => navigate(`/user/${user.id_public}`)}
                    onViewAnimal={handleViewPublicAnimal}
                    setShowImageModal={setShowImageModal}
                    setEnlargedImageUrl={setEnlargedImageUrl}
                />
            )}

            {showTransferModal && (
               <TransferAnimalModal
    animal={transferAnimal}
    animals={transferAnimals}
    bulkMode={bulkMode}
    userQuery={transferWorkflow.transferUserQuery}
    setUserQuery={transferWorkflow.setTransferUserQuery}
    userResults={transferWorkflow.transferUserResults}
    selectedUser={transferWorkflow.transferSelectedUser}
    onSelectUser={transferWorkflow.handleSelectTransferUser}
    searching={transferWorkflow.transferSearching}
    searchPerformed={transferWorkflow.transferSearchPerformed}
    price={transferWorkflow.transferPrice}
    setPrice={transferWorkflow.setTransferPrice}
    notes={transferWorkflow.transferNotes}
    setNotes={transferWorkflow.setTransferNotes}
    onSearchUsers={transferWorkflow.handleSearchTransferUser}
    onClose={handleCloseTransferWorkflow}
    onSubmit={bulkMode ? handleSubmitBulkTransfer : handleSubmitTransfer}
    showModalMessage={showModalMessage}
/>
            )}
            
             <div className="w-full max-w-7xl mx-auto">
                <NewsTickerBanner
                    authToken={authToken}
                    API_BASE_URL={API_BASE_URL}
                    betaSurveyStatus={userProfile?.betaSurveyFollowupStatus}
                    onReopenBetaSurvey={() => setShowBetaSurvey(true)}
                />
            </div>

            <header className="w-full bg-white dark:bg-dark-card-bg p-3 sm:p-4 rounded-xl shadow-lg mb-6 max-w-7xl overflow-visible transition-colors duration-200">
                {/* Desktop: Two row layout with search bar on top */}
                <div className="hidden md:block mb-3">
                    <GlobalSearchBar 
                        API_BASE_URL={API_BASE_URL}
                        userId={userProfile?.id_public}
                        onSelectUser={(user) => navigate(`/user/${user.id_public}`)}
                        onSelectAnimal={handleViewPublicAnimal}
                    />
                </div>
                
                <div className="hidden md:flex justify-between items-center">
                    <CustomAppLogo size="w-10 h-10" />
                    
                    <nav className={`flex space-x-3 ${isLite ? 'flex-1' : ''}`}>
                        {true && (
                        <>
                        <button onClick={() => navigate('/')} className={`px-4 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${isLite ? 'flex-1' : ''} ${currentView === 'list' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <Cat size={18} className="mb-1" />
                            <span>{t('nav.animals')}</span>
                        </button>
                        <button onClick={() => navigate('/litters')} data-tutorial-target="litters-btn" className={`px-4 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${isLite ? 'flex-1' : ''} ${currentView === 'litters' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <BookOpen size={18} className="mb-1" />
                            <span>{t('nav.litters')}</span>
                        </button>
                        {!isLite && (<>
                        <button onClick={() => navigate('/contacts')} className={`px-4 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${currentView === 'contacts' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <Users size={18} className="mb-1" />
                            <span>{t('nav.contacts')}</span>
                        </button>
                        <button onClick={() => navigate('/marketplace')} className={`px-4 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${currentView === 'marketplace' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <ShoppingBag size={18} className="mb-1" />
                            <span>{t('nav.marketplace')}</span>
                        </button>
                        <button onClick={() => navigate('/calendar')} className={`px-4 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${currentView === 'calendar' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <Calendar size={18} className="mb-1" />
                            <span>{t('nav.calendar')}</span>
                        </button>
                        <div className="relative" ref={communityMenuDesktopRef}>
                            <button onClick={() => setShowCommunityMenu(p => !p)} className={`px-4 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${currentView === 'community' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                <Users size={18} className="mb-1" />
                                <span>{t('nav.community')}</span>
                            </button>
                            {showCommunityMenu && (
                                <CommunityDropdown onLinkClick={() => setShowCommunityMenu(false)} />
                            )}
                        </div>
                        <div className="relative" ref={toolsMenuDesktopRef}>
                            <button onClick={() => setShowToolsMenu(p => !p)} className={`px-4 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${['calculator', 'coi', 'target', 'pedigree', 'lineage'].includes(currentView) ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                <Wrench size={18} className="mb-1" />
                                <span>{t('nav.tools')}</span>
                            </button>
                            {showToolsMenu && (
                                <ToolsDropdown onLinkClick={() => setShowToolsMenu(false)} />
                            )}
                        </div>
                        <div className="relative" ref={financeMenuDesktopRef}>
                            <button onClick={() => setShowFinanceMenu(p => !p)} className={`px-4 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${['budget', 'inventory'].includes(currentView) ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                <DollarSign size={18} className="mb-1" />
                                <span>{t('nav.finance')}</span>
                            </button>
                            {showFinanceMenu && (
                                <FinanceDropdown onLinkClick={() => setShowFinanceMenu(false)} />
                            )}
                        </div>
                        </>)}
                        </>
                        )}
                    </nav>

                    <div className="flex items-center space-x-3">
                        <ThemeToggle />

                        <PushToggleButton authToken={authToken} API_BASE_URL={API_BASE_URL} showModalMessage={showModalMessage} />

                        <LiteModeToggle userProfile={userProfile} setUserProfile={setUserProfile} showModalMessage={showModalMessage} />

                        <LanguageSwitcher compact />

                        <button
                            onClick={() => {
                                setShowNotifications(true);
                                setNotificationCount(0);
                                fetchNotificationCount();
                            }}
                            data-tutorial-target="notification-bell"
                            className="relative flex flex-col items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-600 dark:bg-dark-card-bg dark:hover:bg-dark-surface-hover dark:text-dark-text-secondary py-2 px-3 rounded-lg transition duration-150 shadow-sm"
                            title={t('nav.notifications')}
                        >
                            <Bell size={18} />
                            {notificationCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                                    {notificationCount > 9 ? '9+' : notificationCount}
                                </span>
                            )}
                        </button>
                        
                        <button
                            onClick={() => setShowMessages(true)}
                            data-tutorial-target="messages-btn"
                            className={`relative flex flex-col items-center justify-center py-2 px-3 rounded-lg transition duration-150 shadow-sm ${unreadAdminMessageCount > 0 ? 'bg-red-50 hover:bg-red-100 text-red-700 ring-1 ring-red-300 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-300 dark:ring-red-800' : 'bg-gray-100 hover:bg-gray-200 text-black dark:bg-dark-card-bg dark:hover:bg-dark-surface-hover dark:text-dark-text-secondary'}`}
                            title={unreadAdminMessageCount > 0 ? t('nav.adminMessageNeedsResponse') : t('nav.messages')}
                        >
                            <MessageSquare size={18} />
                            {unreadAdminMessageCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                                    {unreadAdminMessageCount > 9 ? '9+' : unreadAdminMessageCount}
                                </span>
                            )}
                            {unreadAdminMessageCount === 0 && unreadMessageCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                                    {unreadMessageCount > 9 ? '9+' : unreadMessageCount}
                                </span>
                            )}
                        </button>
                        
                        {/* Avatar / Profile Dropdown */}
                        <div className="relative" ref={profileMenuDesktopRef}>
                            <button
                                onClick={() => setShowProfileMenu(p => !p)}
                                className="w-10 h-10 rounded-full bg-primary dark:bg-dark-primary flex items-center justify-center text-sm font-bold text-black hover:ring-2 hover:ring-primary/60 transition overflow-hidden flex-shrink-0 shadow-md"
                                title={t('nav.account')}
                            >
                                {(userProfile?.profileImage || userProfile?.profileImageUrl)
                                    ? <img src={userProfile.profileImage || userProfile.profileImageUrl} alt="" className="w-full h-full object-cover" />
                                    : (userProfile?.personalName || userProfile?.breederName || '?').slice(0, 2).toUpperCase()
                                }
                            </button>
                            {showProfileMenu && (
                                <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-dark-card-bg rounded-xl shadow-xl border border-gray-200 dark:border-dark-text-muted py-1 z-50">
                                    <button onClick={() => { if (userProfile?.id_public) { navigate(`/user/${userProfile.id_public}`); setShowProfileMenu(false); } }}
                                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-700">
                                        <User size={15} /> {t('nav.profile')}
                                    </button>
                                    <button onClick={() => { navigate('/help'); setShowProfileMenu(false); }}
                                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-700">
                                        <BookOpen size={15} /> {t('nav.helpCenter')}
                                    </button>

                                    <button onClick={() => { navigate('/report'); setShowProfileMenu(false); }}
                                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-700">
                                        <MessageSquare size={15} /> {t('nav.reportIssue')}
                                    </button>
                                    {['admin', 'moderator'].includes(userProfile?.role) && (
                                        <button onClick={() => { inModeratorMode ? setShowAdminPanel(!showAdminPanel) : setShowModerationAuthModal(true); setShowProfileMenu(false); }}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                                            <Shield size={15} /> {inModeratorMode ? t('nav.panel') : t('nav.moderation')}
                                        </button>
                                    )}
                                    {true && (
                                        <>
                                            <hr className="my-1 border-gray-200" />
                                            <button onClick={() => handleLogout(false)}
                                                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                                                <LogOut size={15} /> {t('nav.logout')}
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}                        </div>
                    </div>
                </div>

                {/* Mobile: Four row layout with search bar */}
                <div className="md:hidden overflow-x-visible">
                    {/* First row: Search bar */}
                    <div className="mb-3">
                        <GlobalSearchBar 
                            API_BASE_URL={API_BASE_URL}
                            userId={userProfile?.id_public}
                            onSelectUser={(user) => navigate(`/user/${user.id_public}`)}
                            onSelectAnimal={handleViewPublicAnimal}
                        />
                    </div>
                    
                    {/* Second row: Logo and action buttons */}
                    <div className="flex justify-between items-center mb-3 gap-2">
                        <CustomAppLogo size="w-8 h-8" lite={false} className="flex-shrink-0" />
                        
                        <div className="flex items-center space-x-2 flex-shrink-0">
                            <ThemeToggle />

                            <PushToggleButton authToken={authToken} API_BASE_URL={API_BASE_URL} showModalMessage={showModalMessage} />

                            <LiteModeToggle userProfile={userProfile} setUserProfile={setUserProfile} showModalMessage={showModalMessage} />

                            <LanguageSwitcher compact />

                            <button
                                onClick={() => {
                                    setShowNotifications(true);
                                    setNotificationCount(0);
                                    fetchNotificationCount();
                                }}
                                data-tutorial-target="notification-bell"
                                className="relative flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-600 dark:bg-dark-card-bg dark:hover:bg-dark-surface-hover dark:text-dark-text-secondary p-2 rounded-lg transition duration-150 shadow-sm"
                                title={t('nav.notifications')}
                            >
                                <Bell size={18} />
                                {notificationCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold text-[10px]">
                                        {notificationCount > 9 ? '9+' : notificationCount}
                                    </span>
                                )}
                            </button>
                            
                            <button
                                onClick={() => setShowMessages(true)}
                                data-tutorial-target="messages-btn"
                                className={`relative flex items-center justify-center p-2 rounded-lg transition duration-150 shadow-sm ${unreadAdminMessageCount > 0 ? 'bg-red-50 hover:bg-red-100 text-red-700 ring-1 ring-red-300 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-300 dark:ring-red-800' : 'bg-gray-100 hover:bg-gray-200 text-black dark:bg-dark-card-bg dark:hover:bg-dark-surface-hover dark:text-dark-text-secondary'}`}
                                title={unreadAdminMessageCount > 0 ? t('nav.adminMessageNeedsResponse') : t('nav.messages')}
                            >
                                <MessageSquare size={18} />
                                {unreadAdminMessageCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold text-[10px]">
                                        {unreadAdminMessageCount > 9 ? '9+' : unreadAdminMessageCount}
                                    </span>
                                )}
                                {unreadAdminMessageCount === 0 && unreadMessageCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold text-[10px]">
                                        {unreadMessageCount > 9 ? '9+' : unreadMessageCount}
                                    </span>
                                )}
                            </button>

                            {/* Avatar / Profile Dropdown (mobile) */}
                            <div className="relative" ref={profileMenuMobileRef}>
                                <button
                                    onClick={() => setShowProfileMenu(p => !p)}
                                    className="w-9 h-9 rounded-full bg-primary dark:bg-dark-primary flex items-center justify-center text-sm font-bold text-black hover:ring-2 hover:ring-primary/60 transition overflow-hidden flex-shrink-0 shadow-md"
                                    title={t('nav.account')}
                                >
                                    {(userProfile?.profileImage || userProfile?.profileImageUrl)
                                        ? <img src={userProfile.profileImage || userProfile.profileImageUrl} alt="" className="w-full h-full object-cover" />
                                        : (userProfile?.personalName || userProfile?.breederName || '?').slice(0, 2).toUpperCase()
                                    }
                                </button>
                                {showProfileMenu && (
                                    <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-dark-card-bg rounded-xl shadow-xl border border-gray-200 dark:border-dark-text-muted py-1 z-50">
                                        <button onClick={() => { if (userProfile?.id_public) { navigate(`/user/${userProfile.id_public}`); setShowProfileMenu(false); } }}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-700">
                                            <User size={15} /> {t('nav.profile')}
                                        </button>
                                        <button onClick={() => { navigate('/help'); setShowProfileMenu(false); }}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-700">
                                            <BookOpen size={15} /> {t('nav.helpCenter')}
                                        </button>
                                        {true && (
                                            <button onClick={() => { navigate('/report'); setShowProfileMenu(false); }}
                                                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-700">
                                                <MessageSquare size={15} /> {t('nav.reportIssue')}
                                            </button>
                                        )}
                                        {['admin', 'moderator'].includes(userProfile?.role) && (
                                            <button onClick={() => { inModeratorMode ? setShowAdminPanel(!showAdminPanel) : setShowModerationAuthModal(true); setShowProfileMenu(false); }}
                                                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                                                <Shield size={15} /> {inModeratorMode ? t('nav.panel') : t('nav.moderation')}
                                            </button>
                                        )}
                                        {true && (
                                            <>
                                                <hr className="my-1 border-gray-200" />
                                                <button onClick={() => handleLogout(false)}
                                                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                                                    <LogOut size={15} /> {t('nav.logout')}
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Third & Fourth rows: legacy nav  Contacts/Marketplace hidden in Lite mode,
                        and the Calendar/Community row is skipped entirely (the conditional below
                        already unwraps this block when isLite). */}
                    {true && (
                    <>
                    <nav className={`grid grid-cols-${isLite ? '2' : '4'} gap-1 mb-1`}>
                        <button onClick={() => navigate('/')} className={`px-2 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${currentView === 'list' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <Cat size={18} className="mb-0.5" />
                            <span>{t('nav.animals')}</span>
                        </button>
                        <button onClick={() => navigate('/litters')} data-tutorial-target="litters-btn" className={`px-2 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${currentView === 'litters' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <BookOpen size={18} className="mb-0.5" />
                            <span>{t('nav.litters')}</span>
                        </button>
                        {!isLite && (<>
                        <button onClick={() => navigate('/contacts')} className={`px-2 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${currentView === 'contacts' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <Users size={18} className="mb-0.5" />
                            <span>{t('nav.contacts')}</span>
                        </button>
                        <button onClick={() => navigate('/marketplace')} data-tutorial-target="marketplace-btn" className={`px-2 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${currentView === 'marketplace' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <ShoppingBag size={18} className="mb-0.5" />
                            <span>{t('nav.marketplace')}</span>
                        </button>
                        </>)}
                    </nav>

                    {!isLite && (<nav className="grid grid-cols-4 gap-1">
                        <button onClick={() => navigate('/calendar')} className={`px-2 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${currentView === 'calendar' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <Calendar size={18} className="mb-0.5" />
                            <span>{t('nav.calendar')}</span>
                        </button>
                        <div className="relative" ref={communityMenuMobileRef}>
                            <button onClick={() => setShowCommunityMenu(p => !p)} className={`w-full px-2 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${currentView === 'community' ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                <Users size={18} className="mb-0.5" />
                                <span>{t('nav.community')}</span>
                            </button>
                            {showCommunityMenu && (
                                <CommunityDropdown onLinkClick={() => setShowCommunityMenu(false)} />
                            )}
                        </div>
                        <div className="relative" ref={toolsMenuMobileRef}>
                            <button onClick={() => setShowToolsMenu(p => !p)} className={`w-full px-2 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${['calculator', 'coi', 'target', 'pedigree', 'lineage'].includes(currentView) ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                <Wrench size={18} className="mb-0.5" />
                                <span>{t('nav.tools')}</span>
                            </button>
                            {showToolsMenu && (
                                <ToolsDropdown onLinkClick={() => setShowToolsMenu(false)} />
                            )}
                        </div>
                        <div className="relative" ref={financeMenuMobileRef}>
                            <button onClick={() => setShowFinanceMenu(p => !p)} data-tutorial-target="budget-btn" className={`w-full px-2 py-2 text-xs font-medium rounded-lg transition duration-150 flex flex-col items-center ${['budget', 'inventory'].includes(currentView) ? 'bg-primary dark:bg-dark-primary text-black shadow-md' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                                <DollarSign size={18} className="mb-0.5" />
                                <span>{t('nav.finance')}</span>
                            </button>
                            {showFinanceMenu && (
                                <FinanceDropdown onLinkClick={() => setShowFinanceMenu(false)} />
                            )}
                        </div>
                    </nav>)}
                    </>
                    )}
                </div>
            </header>

            {/* Support banner: link to Ko-fi */}
            <a
              href="https://ko-fi.com/crittertrack"
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <div className="w-full max-w-7xl mx-auto mb-2 bg-gradient-to-r from-pink-500 to-red-500 text-white text-sm py-1.5 rounded-lg shadow-md flex items-center justify-center gap-1.5">
                <Heart size={14} className="text-pink-200" />
                <span className="px-3">Appreciating CritterTrack? Show your ongoing support by subscribing or donating here!</span>
              </div>
            </a>

            {/* Unified alerts/notifications banner unread messages/notifications, moderator
                warnings/notices, and optional care/breeding alerts. Shown on every page. */}
            <NotificationBar
                authToken={authToken}
                API_BASE_URL={API_BASE_URL}
                userProfile={userProfile}
                setShowNotifications={setShowNotifications}
                setShowMessages={setShowMessages}
            />

            {/* Medication doses due now: Given / Snooze / Skip (renders nothing when none are pending) */}
            <PendingDosesBar authToken={authToken} />

            {/* Urgent Broadcast Popup (warning/alert) */}
            <UrgentBroadcastPopup authToken={authToken} API_BASE_URL={API_BASE_URL} />

            {showNotifications && (
                <NotificationPanel
                    authToken={authToken}
                    API_BASE_URL={API_BASE_URL}
                    onClose={() => {
                        setShowNotifications(false);
                        fetchNotificationCount();
                    }}
                    onNotificationChange={fetchNotificationCount}
                    showModalMessage={showModalMessage}
                    onViewAnimal={(animalId_public, viewFromNotification) => {
                        // Fetch animal with notification flag to override private animal access
                        apiClient.get(`/animals/any/${animalId_public}?viewFromNotification=${viewFromNotification}`)
                            .then(res => {
                                setAnimalToView(res.data);
                                navigate('/view-animal');
                                setShowNotifications(false);
                            })
                            .catch(err => {
                                console.error('Failed to load animal:', err);
                                showModalMessage(t('common.error'), t('appMessages.animalLoadFailed'));
                            });
                    }}
                />
            )}
            
            {showMessages && (
                <MessagesView
                    authToken={authToken}
                    API_BASE_URL={API_BASE_URL}
                    onClose={() => {
                        setShowMessages(false);
                        setSelectedConversation(null);
                        fetchUnreadMessageCount();
                    }}
                    showModalMessage={showModalMessage}
                    selectedConversation={selectedConversation}
                    setSelectedConversation={setSelectedConversation}
                    userProfile={userProfile}
                />
            )}
            
            {/* Species Customization Feedback Modal */}
            {showFeedbackModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
                    <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl p-6 w-full max-w-lg">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-dark-text">{t('speciesRequest.title')}</h3>
                            <button 
                                onClick={() => setShowFeedbackModal(false)}
                                aria-label={t('speciesRequest.close')}
                                className="text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text transition"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary mb-4">
                            {t('speciesRequest.intro')}
                        </p>
                        
                        <form onSubmit={handleSubmitFeedback} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">{t('speciesRequest.species')}</label>
                                <select
                                    value={feedbackSpecies}
                                    onChange={(e) => setFeedbackSpecies(e.target.value)}
                                    required
                                    className="w-full p-2 border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text"
                                >
                                    <option value="">{t('speciesRequest.selectSpecies')}</option>
                                    {speciesOptions.map(s => (
                                        <option key={s._id || s.name} value={s.name}>{s.name}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">
                                    {t('speciesRequest.question')}
                                </label>
                                <textarea
                                    value={feedbackText}
                                    onChange={(e) => setFeedbackText(e.target.value)}
                                    required
                                    rows={4}
                                    placeholder={t('speciesRequest.placeholder')}
                                    className="w-full p-2 border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted"
                                />
                            </div>
                            
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowFeedbackModal(false);
                                        setFeedbackSpecies('');
                                        setFeedbackText('');
                                    }}
                                    className="flex-1 px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text rounded-lg transition"
                                >
                                    {t('speciesRequest.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={feedbackSubmitting}
                                    className="flex-1 px-4 py-2 bg-accent dark:bg-dark-accent hover:bg-accent/80 dark:hover:bg-dark-accent/80 text-white rounded-lg transition disabled:opacity-50 flex items-center justify-center"
                                >
                                    {feedbackSubmitting ? <Loader2 className="animate-spin mr-2" size={18} /> : <Mail size={18} className="mr-2" />}
                                    {feedbackSubmitting ? t('speciesRequest.sending') : t('speciesRequest.send')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Moderation Auth Modal */}
            {showModerationAuthModal && authToken && !inModeratorMode && (
                <ModerationAuthModal
                    isOpen={showModerationAuthModal}
                    onClose={() => setShowModerationAuthModal(false)}
                    onSuccess={(moderationProofToken) => {
                        setInModeratorMode(true);
                        setShowModerationAuthModal(false);
                        localStorage.setItem('moderationAuthenticated', 'true');
                        if (moderationProofToken) {
                            sessionStorage.setItem('moderationProofToken', moderationProofToken);
                        }
                    }}
                    API_BASE_URL={API_BASE_URL}
                    authToken={authToken}
                />
            )}

            {/* Moderation Panel - Opens while in Moderator Mode */}
            {showAdminPanel && inModeratorMode && ['admin', 'moderator'].includes(userProfile?.role) && (
                <Suspense fallback={<LoadingSpinner />}>
                    <AdminPanel
                        isOpen={showAdminPanel}
                        onClose={() => setShowAdminPanel(false)}
                        authToken={authToken}
                        API_BASE_URL={API_BASE_URL}
                        userRole={userProfile?.role}
                        onStartAccountMode={handleStartAdminAccountMode}
                        userEmail={userProfile?.email}
                        userId={userProfile?.id_public}
                        username={userProfile?.personalName}
                        skipAuthentication={true}
                    />
                </Suspense>
            )}

            {/* Animal detail overlay - renders on top of whatever route is active */}
            {animalToView && (() => {
                // Only show editable modal if: user created it AND it's not marked as view-only
                const iCurrentlyOwn = animalToView.creatorId_public === userProfile?.id_public && !animalToView.isViewOnly;
                if (iCurrentlyOwn) {
                    const AnimalModalComponent = isLite ? LiteAnimalModal : AnimalModalV2;
                    return (
                        <AnimalModalComponent
                            animal={animalToView}
                            onClose={handleBackFromAnimal}
                            onEdit={handleEditAnimal}
                            onArchive={handleArchiveAnimal}
                            onAddSibling={handleAddSibling}
                            onTransfer={handleOpenTransferWithAnimal}
                            API_BASE_URL={API_BASE_URL}
                            authToken={authToken}
                            onViewAnimal={handleViewAnimal}
                            onUpdateAnimal={handleAnimalFieldUpdate}
                            onToggleOwned={toggleAnimalOwned}
                            userProfile={userProfile}
                            handleReturnTransferredAnimal={transferWorkflow.handleReturnTransferredAnimal}
                            handleWithdrawTransfer={transferWorkflow.handleWithdrawTransfer}
                            handleAcceptTransfer={transferWorkflow.handleAcceptTransfer}
                            handleRejectTransfer={transferWorkflow.handleRejectTransfer}
                            breedingLineDefs={breedingLinesState.breedingLineDefs}
                            animalBreedingLines={breedingLinesState.animalBreedingLines}
                            toggleAnimalBreedingLine={toggleAnimalBreedingLine}
                            setAnimalBreedingLinesDirect={setAnimalBreedingLinesDirect}
                            setShowImageModal={setShowImageModal}
                            setEnlargedImageUrl={setEnlargedImageUrl}
                        />
                    );
                } else {
                    const ViewAnimalModalComponent = ViewAnimalModalV2;
                    return (
                        <ViewAnimalModalComponent
                                animal={animalToView}
                                mode="private"
                                onClose={handleBackFromAnimal}
                                API_BASE_URL={API_BASE_URL}
                                authToken={authToken}
                                setShowImageModal={setShowImageModal}
                                setEnlargedImageUrl={setEnlargedImageUrl}
                                onViewAnimal={handleViewAnimal}
                                breedingLineDefs={breedingLineDefs}
                                animalBreedingLines={animalBreedingLines}
                                toggleAnimalBreedingLine={null}
                            />
                    );
                }
            })()}

            {/* Animal edit overlay */}
            {animalToEdit && (
                (() => {
                    const iCurrentlyOwn = animalToEdit.creatorId_public === userProfile?.id_public;
                    const AnimalFormComponent = isLite ? LiteAnimalFormModal : AnimalFormModalV2;
                    return (
                        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 flex items-start justify-center p-4">
                            {iCurrentlyOwn ? (
                                <AnimalFormComponent
                                    formTitle={`Edit ${animalToEdit.name}`}
                                    animalToEdit={animalToEdit}
                                    species={animalToEdit.species}
                                    onSave={handleSaveAnimalWithRefresh}
                                    onCancel={handleCancelEditAnimal}
                                    onDelete={handleDeleteAnimal}
                                    authToken={authToken}
                                    showModalMessage={showModalMessage}
                                    API_BASE_URL={API_BASE_URL}
                                    userProfile={userProfile}
                                    handleReturnTransferredAnimal={transferWorkflow.handleReturnTransferredAnimal}
                                    handleWithdrawTransfer={transferWorkflow.handleWithdrawTransfer}
                                    GENDER_OPTIONS={GENDER_OPTIONS}
                                    STATUS_OPTIONS={STATUS_OPTIONS}
                                    onHiddenSectionsUpdate={handleHiddenSectionsUpdate}
                                />
                            ) : (
                                <Suspense fallback={<LoadingSpinner />}>
                                    <AnimalForm
                                        formTitle={`Edit ${animalToEdit.name}`}
                                        animalToEdit={animalToEdit}
                                        species={animalToEdit.species}
                                        onSave={handleSaveAnimalWithRefresh}
                                        onCancel={handleCancelEditAnimal}
                                        onDelete={handleDeleteAnimal}
                                        authToken={authToken}
                                        showModalMessage={showModalMessage}
                                        API_BASE_URL={API_BASE_URL}
                                        userProfile={userProfile}
                                        X={X} Search={Search} Loader2={Loader2} LoadingSpinner={LoadingSpinner}
                                        PlusCircle={PlusCircle} ArrowLeft={ArrowLeft} Save={Save} Trash2={Trash2} RotateCcw={RotateCcw}
                                        GENDER_OPTIONS={GENDER_OPTIONS}
                                        STATUS_OPTIONS={STATUS_OPTIONS}
                                        AnimalImageUpload={AnimalImageUpload}
                                        onHiddenSectionsUpdate={handleHiddenSectionsUpdate}
                                    />
                                </Suspense>
                            )}
                        </div>
                    );
                })()
            )}

            {/* Add Sibling overlay */}
            {siblingTemplate && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 flex items-start justify-center p-4">
                    <Suspense fallback={<LoadingSpinner />}>
                    <AnimalForm
                        key={`sibling-${siblingFormKey}`}
                        formTitle={`Add Sibling (${siblingTemplate.species})${siblingsAddedCount > 0 ? ` \u2014 ${siblingsAddedCount} added` : ''}`}
                        animalToEdit={null}
                        species={siblingTemplate.species}
                        initialValues={siblingTemplate}
                        onSave={handleSaveAnimalWithRefresh}
                        onCancel={() => setSiblingTemplate(null)}
                        onSaveAndAddAnother={() => {
                            setSiblingsAddedCount(c => c + 1);
                            setSiblingFormKey(k => k + 1);
                        }}
                        addAnotherLabel="Save & Add Another Sibling"
                        onDelete={null}
                        authToken={authToken}
                        showModalMessage={showModalMessage}
                        API_BASE_URL={API_BASE_URL}
                        userProfile={userProfile}
                        X={X}
                        Search={Search}
                        Loader2={Loader2}
                        LoadingSpinner={LoadingSpinner}
                        PlusCircle={PlusCircle}
                        ArrowLeft={ArrowLeft}
                        Save={Save}
                        Trash2={Trash2}
                        RotateCcw={RotateCcw}
                        GENDER_OPTIONS={GENDER_OPTIONS}
                        STATUS_OPTIONS={STATUS_OPTIONS}
                        AnimalImageUpload={AnimalImageUpload}
                        onHiddenSectionsUpdate={handleHiddenSectionsUpdate}
                    />
                    </Suspense>
                </div>
            )}

            <main className="w-full flex-grow max-w-7xl">
                <AppRoutes
                  authToken={authToken}
                  setAuthToken={setAuthToken}
                  userProfile={userProfile}
                  setUserProfile={setUserProfile}
                  fetchUserProfile={fetchUserProfile}
                  showModalMessage={showModalMessage}
                  handleLogout={handleLogout}
                  modals={modals}
                  setShowMessages={setShowMessages}
                  setSelectedConversation={setSelectedConversation}
                  setBudgetModalOpen={setBudgetModalOpen}
                  myAnimalsForCalculator={myAnimalsForCalculator}
                  cachedLitters={cachedLitters}
                  setCachedLitters={setCachedLitters}
                  litterCacheTimestamp={litterCacheTimestamp}
                  setLitterCacheTimestamp={setLitterCacheTimestamp}
                  animalToView={animalToView}
                  animalToEdit={animalToEdit}
                  handleViewAnimal={handleViewAnimal}
                  handleEditAnimal={handleEditAnimal}
                  handleSaveAnimal={handleSaveAnimalWithRefresh}
                  handleDeleteAnimal={handleDeleteAnimal}
                  handleBackFromAnimal={handleBackFromAnimal}
                  handleCloseAllAnimals={handleCloseAllAnimals}
                  handleArchiveAnimal={handleArchiveAnimal}
                  privateAnimalInitialTab={privateAnimalInitialTab}
                  privateBetaView={privateBetaView}
                  editReturnPathRef={editReturnPathRef}
                  showArchiveScreen={showArchiveScreen}
                  setShowArchiveScreen={setShowArchiveScreen}
                  archivedAnimals={archivedAnimals}
                  setArchivedAnimals={setArchivedAnimals}
                  soldTransferredAnimals={soldTransferredAnimals}
                  setSoldTransferredAnimals={setSoldTransferredAnimals}
                  archiveLoading={archiveLoading}
                  setArchiveLoading={setArchiveLoading}
                  breedingLineDefs={breedingLineDefs}
                  animalBreedingLines={animalBreedingLines}
                  setAnimalBreedingLines={setAnimalBreedingLines}
                  saveBreedingLineDefs={saveBreedingLineDefs}
                  toggleAnimalBreedingLine={toggleAnimalBreedingLine}
                  BL_PRESETS_APP={BL_PRESETS_APP}
                  generalTasksState={generalTasksState}
                  preSelectedTransferAnimal={preSelectedTransferAnimal}
                  preSelectedTransactionType={preSelectedTransactionType}
                  setPreSelectedTransferAnimal={setPreSelectedTransferAnimal}
                  setPreSelectedTransactionType={setPreSelectedTransactionType}
                  setTransferAnimal={setTransferAnimal}
                  setShowTransferModal={setShowTransferModal}
                  handleOpenBulkTransferWithAnimals={handleOpenBulkTransferWithAnimals}
                  speciesToAdd={speciesToAdd}
                  setSpeciesToAdd={setSpeciesToAdd}
                  speciesOptions={speciesOptions}
                  setSpeciesOptions={setSpeciesOptions}
                  speciesSearchTerm={speciesSearchTerm}
                  setSpeciesSearchTerm={setSpeciesSearchTerm}
                  speciesCategoryFilter={speciesCategoryFilter}
                  setSpeciesCategoryFilter={setSpeciesCategoryFilter}
                  locations={locations}
                  fetchLocations={fetchLocations}
                  setShowImageModal={setShowImageModal}
                  setEnlargedImageUrl={setEnlargedImageUrl}
                  showTransferModal={showTransferModal}
                  transferAnimal={transferAnimal}
                  X={X}
                  Search={Search}
                  Loader2={Loader2}
                  LoadingSpinner={LoadingSpinner}
                  PlusCircle={PlusCircle}
                  ArrowLeft={ArrowLeft}
                  Save={Save}
                  Trash2={Trash2}
                  RotateCcw={RotateCcw}
                  GENDER_OPTIONS={GENDER_OPTIONS}
                  STATUS_OPTIONS={STATUS_OPTIONS}
                  AnimalImageUpload={AnimalImageUpload}
                  API_BASE_URL={API_BASE_URL}
                />
            </main>

            {/* Image Enlarge Modal */}
            {showImageModal && enlargedImageUrl && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[9999] p-4"
                    onClick={() => setShowImageModal(false)}
                >
                    <div className="relative max-w-7xl max-h-full flex flex-col items-center gap-4">
                        <button
                            onClick={(e) => { e.stopPropagation(); setShowImageModal(false); }}
                            aria-label={t('imageViewer.close')}
                            className="self-end text-white hover:text-gray-300 transition"
                        >
                            <X size={32} />
                        </button>
                        <img
                            src={enlargedImageUrl}
                            alt={t('imageViewer.alt')}
                            className="max-w-full max-h-[75vh] object-contain"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <button
                            onClick={(e) => { e.stopPropagation(); handleImageDownload(enlargedImageUrl); }}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition"
                        >
                            <Download size={20} />
                            {t('imageViewer.download')}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

// Router Wrapper Component
const AppRouter = () => {
    const { t } = useTranslation();
    const [clientIp, setClientIp] = useState(null);
    // The /user/:userId route renders outside of <App>, so it needs its own
    // Messages modal state/overlay rather than reaching into App's (out of scope there).
    const authToken = localStorage.getItem('authToken');
    const [showMessages, setShowMessages] = useState(false);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [modalMessage, setModalMessage] = useState({ title: '', message: '' });
    const [showModal, setShowModal] = useState(false);
    const showModalMessage = useCallback((title, message) => {
        setModalMessage({ title, message });
        setShowModal(true);
    }, []);

    const { authToken: authTokenMorningstar, setAuthToken, userProfile: userProfileMorningstar, fetchUserProfile } = useAppAuth(API_BASE_URL, showModalMessage);

    // Native Android only: route target="_blank" link clicks through the system browser 
    // the WebView used by Capacitor has no browser chrome, so target="_blank" is otherwise a no-op.
    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;
        const handleExternalLinkClick = (e) => {
            const anchor = e.target.closest('a[target="_blank"]');
            if (!anchor?.href) return;
            e.preventDefault();
            openExternalLink(anchor.href);
        };
        document.addEventListener('click', handleExternalLinkClick);
        return () => document.removeEventListener('click', handleExternalLinkClick);
    }, []);

    // Native Android only: the hardware back button goes back through the SPA's own route
    // history (shares the same history stack react-router uses) when possible; at the root,
    // require a second press within 2s before exiting so one stray press doesn't kill the app.
    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;
        let lastBackPress = 0;
        const listenerPromise = CapacitorApp.addListener('backButton', ({ canGoBack }) => {
            if (canGoBack) {
                window.history.back();
                return;
            }
            const now = Date.now();
            if (now - lastBackPress < 2000) {
                CapacitorApp.exitApp();
            } else {
                lastBackPress = now;
                showModalMessage(t('appMessages.exitTitle'), t('appMessages.exitBody'));
            }
        });
        return () => { listenerPromise.then(l => l.remove()); };
    }, [showModalMessage]);

    useEffect(() => {
        const getClientIp = async () => {
            try {
                const response = await apiClient.get(`/client-ip`);
                const detectedIp = response.data.ip || response.data.clientIp;
                setClientIp(detectedIp);
            } catch (error) {
                console.warn('Could not determine IP');
                setClientIp('unknown');
            }
        };
        getClientIp();
    }, []);

    const ADMIN_IP = '86.80.92.156';
    const ADMIN_TOKEN = localStorage.getItem('crittertrack_admin_token');
    const isAdminIP = clientIp === ADMIN_IP;
    const hasAdminToken = ADMIN_TOKEN === 'emergency_access_jan5_2025_secure';

    if (false && clientIp && !isAdminIP && !hasAdminToken) {
        return <MaintenanceMode />;
    }

    if (false && !clientIp) {
        return <MaintenanceMode />;
    }

    return (
        <>
            <OfflineBanner />
            <SyncFailureBanner />
            <Routes>
                <Route path="/privacypolicy" element={<PrivacyPolicyPage />} />
                <Route path="/animal/:animalId" element={<PublicAnimalPage />} />
                <Route path="/user/:userId/*" element={
                    <PublicProfilePage
                        onOpenMessages={(conversation) => {
                            setSelectedConversation(conversation);
                            setShowMessages(true);
                        }}
                    />
                } />
                {/* Morningstar hostname � fully independent public website.
                     All Morningstar routes are rendered here, before any CritterTrack
                     authentication or shell logic can take control. */}
                {isMorningstar() && (
                    <>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/about-me" element={<HomePage />} />
                        <Route path="/adoption-process" element={<HomePage />} />
                        <Route path="/breeding-objectives" element={<HomePage />} />
                        <Route path="/breeding-lines" element={<HomePage />} />
                        <Route path="/breeding-males" element={<HomePage />} />
                        <Route path="/breeding-females" element={<HomePage />} />
                        <Route path="/planned-litters" element={<HomePage />} />
                        <Route path="/mated-litters" element={<HomePage />} />
                        <Route path="/born-litters" element={<HomePage />} />
                        <Route path="/past-litters" element={<HomePage />} />
                        <Route path="/ready-for-adoption" element={<HomePage />} />
                        <Route path="/available-for-reservation" element={<HomePage />} />
                        <Route path="/care-guidelines" element={<CareGuidelinesPage />} />
                        <Route path="/adoption-policies" element={<AdoptionPoliciesPage />} />
                        <Route path="/faq" element={<FAQPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/introducing-mice" element={<HomePage />} />
                        <Route path="/enquire" element={<EnquirePage />} />
                        <Route path="/summary-guide" element={<SummaryBreedingPage />} />
                        <Route path="/experience-and-mentorship" element={<ExperienceAndMentorshipPage />} />
                        <Route path="/space-housing-and-equipment" element={<SpaceHousingAndEquipmentPage />} />
                        <Route path="/genetics-and-inheritance" element={<GeneticsAndInheritancePage />} />
                        <Route path="/selecting-breeding-mice" element={<SelectingBreedingMicePage />} />
                        <Route path="/health-and-welfare" element={<HealthVeterinaryCareAndWelfarePage />} />
                        <Route path="/quarantine-and-biosecurity" element={<QuarantineBiosecurityPage />} />
                        <Route path="/pregnancy-birth-and-litter-care" element={<PregnancyBirthAndLitterCarePage />} />
                        <Route path="/finances" element={<FinancesAndBudgetingPage />} />
                        <Route path="/offspring-and-placement" element={<OffspringSurplusMalesAndPlacementPage />} />
                        <Route path="/time-records-and-commitment" element={<RecordsTimeAndLongTermCommitmentPage />} />
                        {/* Morningstar animal detail routes — pass auth state/actions so that
                            login success can persist and navigate to /breeding-admin. */}
                        <Route path="/animal/male/:id_public" element={<PublicBreedingMaleDetail setAuthToken={setAuthToken} fetchUserProfile={fetchUserProfile} showModalMessage={showModalMessage} />} />
                        <Route path="/animal/female/:id_public" element={<PublicBreedingFemaleDetail setAuthToken={setAuthToken} fetchUserProfile={fetchUserProfile} showModalMessage={showModalMessage} />} />
                        <Route path="/animal/general/:id_public" element={<PublicGeneralAnimalDetail setAuthToken={setAuthToken} fetchUserProfile={fetchUserProfile} showModalMessage={showModalMessage} />} />
                        {/* Unknown Morningstar routes  Morningstar-specific not-found */}
                        <Route path="*" element={<MorningstarNotFound />} />
                    </>
                )}
                {/* CritterTrack hostname � full authenticated application shell */}
                {!isMorningstar() && <Route path="/*" element={<App />} />}
            </Routes>
            {showMessages && (
                <MessagesView
                    authToken={authToken}
                    API_BASE_URL={API_BASE_URL}
                    onClose={() => {
                        setShowMessages(false);
                        setSelectedConversation(null);
                    }}
                    showModalMessage={showModalMessage}
                    selectedConversation={selectedConversation}
                    setSelectedConversation={setSelectedConversation}
                />
            )}
            {showModal && <ModalMessage title={modalMessage.title} message={modalMessage.message} onClose={() => setShowModal(false)} />}
        </>
    );
};

export default AppRouter;

