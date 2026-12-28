import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import apiClient from './utils/apiClient';
import { Loader2, XCircle, Download, X, Lock } from 'lucide-react';
import CustomAppLogo from './components/shared/CustomAppLogo';
import LegalDocument from './components/shared/LegalDocument';
import LanguageSwitcher from './components/LanguageSwitcher';
import { useTranslation } from 'react-i18next';
import ViewAnimalModalV2 from './components/AnimalDetail/ViewAnimalModalV2';
import PublicProfileView from './components/PublicProfile/PublicProfileView';
import { API_BASE_URL } from './utils/apiConfig';
import { downloadBlob } from './utils/nativeDownload';
import { trackRecentlyViewed } from './utils/recentlyViewed';
import { formatAnimalDisplayName } from './utils/animalDisplayName';

// Lazy-loaded morningstar detail pages, rendered inside the public layout so that
// logged-in and incognito visitors see the same shell for /morningstar/* routes.
const BreedingMaleDetail = lazy(() => import('./components/pages/home/BreedingMaleDetail'));
const BreedingFemaleDetail = lazy(() => import('./components/pages/home/BreedingFemaleDetail'));
const GeneralAnimalDetail = lazy(() => import('./components/pages/home/GeneralAnimalDetail'));


const PrivateAnimalScreen = ({ onBack }) => {
    const { t } = useTranslation();
    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center justify-center p-6">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8 max-w-md text-center">
                <Lock size={64} className="text-gray-500 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-gray-800 mb-2">{t('publicPages.privateAnimalTitle')}</h1>
                <p className="text-gray-600 mb-6">
                    {t('publicPages.privateAnimalDesc')}
                </p>
                <button
                    onClick={onBack}
                    className="w-full px-4 py-2 bg-primary dark:bg-dark-primary text-black font-semibold rounded-lg hover:bg-primary/90 transition"
                >
                    {t('publicPages.goBack')}
                </button>
            </div>
        </div>
    );
};

// Public layout wrapper for morningstar detail pages —
// No crittertrack header/logo/home. Just a full-page content area
// with the dark/light background theme matching the rest of the app.
function PublicMorningstarLayout({ children }) {
    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <Suspense fallback={
                <div className="min-h-[60vh] flex items-center justify-center">
                    <Loader2 className="animate-spin text-primary" size={48} />
                </div>
            }>
                {children}
            </Suspense>
        </div>
    );
}

const PublicBreedingMaleDetail = ({setAuthToken, fetchUserProfile, showModalMessage}) => (
    <PublicMorningstarLayout>
        <BreedingMaleDetail
            setAuthToken={setAuthToken}
            fetchUserProfile={fetchUserProfile}
            showModalMessage={showModalMessage}
        />
    </PublicMorningstarLayout>
);

const PublicBreedingFemaleDetail = ({setAuthToken, fetchUserProfile, showModalMessage}) => (
    <PublicMorningstarLayout>
        <BreedingFemaleDetail
            setAuthToken={setAuthToken}
            fetchUserProfile={fetchUserProfile}
            showModalMessage={showModalMessage}
        />
    </PublicMorningstarLayout>
);

const PublicGeneralAnimalDetail = ({setAuthToken, fetchUserProfile, showModalMessage}) => (
    <PublicMorningstarLayout>
        <GeneralAnimalDetail
            setAuthToken={setAuthToken}
            fetchUserProfile={fetchUserProfile}
            showModalMessage={showModalMessage}
        />
    </PublicMorningstarLayout>
);

const PublicAnimalPage = () => {
    const { animalId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const [animal, setAnimal] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [isPrivate, setIsPrivate] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [enlargedImageUrl, setEnlargedImageUrl] = useState(null);
    const [userProfile, setUserProfile] = useState(null);

    // Check if user is in moderator mode
    const authToken = localStorage.getItem('authToken');
    const inModeratorMode = localStorage.getItem('moderationAuthenticated') === 'true';

    // Load the authenticated user's profile for ViewAnimalModalV2.
    // Public visitors simply keep userProfile as null.
    useEffect(() => {
        let cancelled = false;

        const fetchUserProfile = async () => {
            if (!authToken) {
                setUserProfile(null);
                return;
            }

            try {
                const response = await apiClient.get('/users/profile');
                if (!cancelled) {
                    setUserProfile(response.data || null);
                }
            } catch (error) {
                if (!cancelled) {
                    console.error('Error fetching current user profile:', error);
                    setUserProfile(null);
                }
            }
        };

        fetchUserProfile();

        return () => {
            cancelled = true;
        };
    }, [authToken]);

    // Determine where to go back to
    const handleGoBack = () => {
        // Check if there's a referrer in location state
        if (location.state?.from) {
            navigate(location.state.from);
        } else {
            // Default to home
            navigate('/');
        }
    };

    // "Home" button always hard-navigates to the My Animals screen, ignoring any
    // referrer/back-history state. Chained animal-to-animal navigation (sire/dam/
    // offspring links) can build up a deep or looping history stack, which made the
    // history-based handleGoBack() re-open the same animal instead of leaving. Using
    // replace:true here also clears that stale history entry instead of adding to it.
    const handleGoHome = () => {
        navigate('/', { replace: true });
    };

    const handleImageDownload = async (imageUrl) => {
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            await downloadBlob(blob, `crittertrack-image-${Date.now()}.jpg`);
        } catch (error) {
            console.error('Failed to download image:', error);
        }
    };

    useEffect(() => {
        const fetchAnimal = async () => {
            try {
                // First try to fetch from public animals
                const response = await apiClient.get(`/public/global/animals?id_public=${animalId}`);
                if (response.data?.[0]) {
                    const found = response.data[0];
                    setAnimal(found);
                    trackRecentlyViewed({
                        type: 'animal',
                        id: found.id_public || animalId,
                        name: formatAnimalDisplayName(found),
                        image: found.imageUrl || found.photoUrl || null,
                        subtitle: found.species || '',
                    });
                    setLoading(false);
                    return;
                }
                
                // If not found in public, try to fetch from private to determine if it's private or truly not found
                if (authToken) {
                    try {
                        const privateResponse = await apiClient.get(`/animals/${animalId}`);
                        if (privateResponse.data) {
                            // Animal exists but is private
                            setIsPrivate(true);
                            setLoading(false);
                            return;
                        }
                    } catch (error) {
                        // Not found in private either, it's truly not found
                    }
                }
                
                // Truly not found
                setNotFound(true);
                setLoading(false);
            } catch (error) {
                console.error('Animal not found or not public:', error);
                setNotFound(true);
                setLoading(false);
            }
        };
        fetchAnimal();
    }, [animalId, authToken]);

    if (loading) {
        return (
            <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex items-center justify-center p-6">
                <Loader2 className="animate-spin text-primary" size={48} />
            </div>
        );
    }

    if (isPrivate) {
        return (
            <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
                <header className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-4 rounded-xl shadow-lg mb-6 flex justify-between items-center">
                    <CustomAppLogo size="w-10 h-10" />
                    <button
                        onClick={handleGoHome}
                        className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition"
                    >
                        {t('publicPages.home')}
                    </button>
                </header>
                <PrivateAnimalScreen onBack={handleGoBack} />
            </div>
        );
    }

    if (notFound) {
        return (
            <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center justify-center p-6">
                <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8 max-w-md text-center">
                    <XCircle size={64} className="text-red-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">{t('publicPages.animalNotFoundTitle')}</h1>
                    <p className="text-gray-600 mb-6">
                        {t('publicPages.animalNotFoundDesc')}
                    </p>
                    <button
                        onClick={handleGoBack}
                        className="w-full px-4 py-2 bg-primary dark:bg-dark-primary text-black font-semibold rounded-lg hover:bg-primary/90 transition"
                    >
                        {t('publicPages.loginRegister')}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <header className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-4 rounded-xl shadow-lg mb-6 flex justify-between items-center">
                <CustomAppLogo size="w-10 h-10" />
                <button
                    onClick={handleGoHome}
                    className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition"
                >
                    {t('publicPages.home')}
                </button>
            </header>
            <ViewAnimalModalV2
                animal={animal}
                userProfile={userProfile}
                mode="public"
                onClose={handleGoBack}
                API_BASE_URL={API_BASE_URL}
                authToken={authToken}
                onViewProfile={(user) => navigate(`/user/${user.id_public}`)}
                onViewAnimal={(animal) => navigate(`/animal/${animal.id_public}`)}
                setShowImageModal={setShowImageModal}
                setEnlargedImageUrl={setEnlargedImageUrl}
            />
            
            {/* Image Modal */}
            {showImageModal && enlargedImageUrl && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[90] p-4"
                    onClick={() => setShowImageModal(false)}
                >
                    <div className="relative max-w-7xl max-h-full flex flex-col items-center gap-4">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowImageModal(false);
                            }}
                            className="self-end text-white hover:text-gray-300 transition"
                        >
                            <X size={32} />
                        </button>
                        <img 
                            src={enlargedImageUrl} 
                            alt={t('audit.publicPages.enlargedView')} 
                            className="max-w-full max-h-[75vh] object-contain"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleImageDownload(enlargedImageUrl);
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition"
                        >
                            <Download size={20} />
                            {t('common.downloadImage')}
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

// Public Profile Page Component
const PublicProfilePage = ({ onOpenMessages }) => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const { t } = useTranslation();

    // Public profiles are routinely landed on directly (shared links, QR codes, deep links)
    // with no prior in-app history entry, so a plain navigate(-1) either no-ops or exits to
    // whatever page/tab was open before this one instead of going anywhere useful. react-router
    // marks that very first entry's location.key as 'default', so use that to detect "nothing to
    // go back to" and fall back to the home screen instead.
    const handleBack = () => {
        if (location.key !== 'default') {
            navigate(-1);
        } else {
            navigate('/');
        }
    };

    // "Home" button always hard-navigates to the My Animals screen, ignoring any
    // back-history state. See matching comment in PublicAnimalPage's handleGoHome.
    const handleGoHome = () => {
        navigate('/', { replace: true });
    };

    // Check if user is logged in and in moderator mode
    const authToken = localStorage.getItem('authToken');
    const [userProfile, setUserProfile] = useState(null);
    const [modCurrentContext, setModCurrentContext] = useState(null);

    useEffect(() => {
        // Fetch current user profile if authenticated
        const fetchUserProfile = async () => {
            if (authToken) {
                try {
                    const response = await apiClient.get(`/users/profile`);
                    setUserProfile(response.data);
                } catch (error) {
                    console.error('Error fetching user profile:', error);
                }
            }
        };
        fetchUserProfile();
    }, [authToken]);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await apiClient.get(`/public/profile/${userId}`);
                setProfile(response.data);
                const p = response.data || {};
                const breederLabel = (p.showBreederName && p.breederName) ? p.breederName
                    : ((p.showPersonalName && p.personalName) ? p.personalName : null);
                if (breederLabel) {
                    trackRecentlyViewed({
                        type: 'breeder',
                        id: p.id_public || userId,
                        name: breederLabel,
                        image: p.profileImage || null,
                        subtitle: p.id_public || userId,
                    });
                }
                setLoading(false);
            } catch (error) {
                console.error('Profile not found or not public:', error);
                setNotFound(true);
                setLoading(false);
            }
        };
        fetchProfile();
    }, [userId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex items-center justify-center p-6">
                <Loader2 className="animate-spin text-primary" size={48} />
            </div>
        );
    }

    if (notFound) {
        return (
            <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center justify-center p-6">
                <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8 max-w-md text-center">
                    <XCircle size={64} className="text-red-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">{t('publicPages.profileNotFoundTitle')}</h1>
                    <p className="text-gray-600 mb-6">
                        {t('publicPages.profileNotFoundDesc')}
                    </p>
                    <button
                        onClick={authToken ? handleGoHome : handleBack}
                        className="w-full px-4 py-2 bg-primary dark:bg-dark-primary text-black font-semibold rounded-lg hover:bg-primary/90 transition"
                    >
                        {authToken ? t('publicPages.goHome') : t('publicPages.loginRegister')}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <header className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-4 rounded-xl shadow-lg mb-6 flex justify-between items-center">
                <CustomAppLogo size="w-10 h-10" />
                <button
                    onClick={handleGoHome}
                    className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition"
                >
                    {t('publicPages.home')}
                </button>
            </header>
            <PublicProfileView
                profile={profile}
                onBack={handleGoHome}
                onViewAnimal={(animal) => navigate(`/animal/${animal.id_public}`, { state: { from: `/user/${userId}` } })}
                API_BASE_URL={API_BASE_URL}
                authToken={authToken}
                setModCurrentContext={setModCurrentContext}
                currentUserIdPublic={userProfile?.id_public}
                currentUserRole={userProfile?.role}
                onStartMessage={authToken ? () => {
                    // Open the Messages modal directly with this profile's conversation,
                    // without navigating away from the public profile page.
                    if (onOpenMessages) {
                        onOpenMessages({
                            otherUserId: profile.userId_backend || profile.id_public,
                            otherUser: {
                                id_public: profile.id_public,
                                personalName: profile.personalName,
                                breederName: profile.breederName,
                                showPersonalName: profile.showPersonalName,
                                showBreederName: profile.showBreederName,
                                profileImage: profile.profileImage
                            }
                        });
                    } else {
                        // Fallback for contexts where the modal can't be opened directly
                        navigate(`/?message=${profile.id_public}`);
                    }
                } : null}
            />
        </div>
    );
};

// Standalone Privacy Policy page  same content as the login-flow PrivacyPolicy modal,
// but at its own public URL (no auth, no modal backdrop) so it can be linked from the
// Play Store listing / app store metadata, which requires a directly-loadable page.
const PrivacyPolicyPage = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const authToken = localStorage.getItem('authToken');

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <header className="w-full max-w-4xl bg-white dark:bg-dark-card-bg p-4 rounded-xl shadow-lg mb-6 flex justify-between items-center">
                <CustomAppLogo size="w-10 h-10" />
                <div className="flex items-center gap-3">
                    <LanguageSwitcher compact />
                    <button
                        onClick={() => navigate('/')}
                        className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition"
                    >
                        {authToken ? t('legal.dashboard') : t('legal.home')}
                    </button>
                </div>
            </header>
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl max-w-4xl w-full mb-8">
                <div className="p-6 border-b border-gray-200 dark:border-dark-border">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text">{t('auth.privacyPolicy')}</h1>
                </div>
                <div className="p-6 space-y-6 text-gray-700 dark:text-dark-text-secondary">
                    <LegalDocument kind="privacy" />
                </div>
            </div>
        </div>
    );
};

// Router Wrapper Component
export { PublicAnimalPage, PublicProfilePage, PrivacyPolicyPage, PublicBreedingMaleDetail, PublicBreedingFemaleDetail, PublicGeneralAnimalDetail };
