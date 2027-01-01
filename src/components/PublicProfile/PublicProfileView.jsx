import { getDateLocale } from '../../utils/dateLocale';
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { formatAgeParts } from '../../utils/ageLabel';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
import apiClient from '../../utils/apiClient';
import DeceasedBanner, { DeceasedCornerBadge } from '../shared/DeceasedBanner';
import { isDeadStatus } from '../../utils/constants';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import {
    ArrowLeft, ArrowDown, ArrowLeftRight, ArrowUp, Calendar, Cat, CheckCircle, ChevronDown, ChevronUp, Circle,
    DollarSign, Flame, Gem, Globe, Heart, Hourglass, Link, Loader2,
    Lock, Mail, Mars, MessageSquare, Moon, QrCode, ScanHeart, Search, Share2, Sparkles,
    Star, User, Venus, VenusAndMars, X, Settings
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { formatDate, formatAnimalAge } from '../../utils/dateFormatter';
import { userShareUrl } from '../../utils/publicUrl';
import { getSpeciesCategory } from '../../utils/speciesFieldTemplates';
import { getSpeciesDisplayName, getLocalizedSpeciesName } from '../../utils/speciesUtils';
import { getCountryName, getStateName, getCurrencySymbol } from '../../utils/locationUtils';
import { AnimalNameWithFlag, formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { getSalePlacementTypeLabel } from '../../utils/placementUtils';
import ReportButton from '../ReportButton';
import InfoButton from '../shared/InfoButton';
import { valueLabel } from '../../utils/valueLabel';
import { BetaMemberLabel, MemberIcon } from '../shared/MemberBadge';

const STATUS_OPTIONS = ['Pet', 'Growout', 'Breeder', 'Available', 'Booked', 'Retired', 'Deceased', 'Culled', 'Rehomed', 'Unknown'];
const GENDER_OPTIONS = ['Male', 'Female', 'Intersex', 'Mixed', 'Unknown'];
// "Born, birth date unknown" entries are Born, but carry no birth date (no age, no nursing, no weaning).
const isBornLitter = (l) => !!(l && (l.birthDate || l.birthDateUnknown));

const getCountryFlag = (countryCode) => {
    if (!countryCode || countryCode.length !== 2) return '';
    return `fi fi-${countryCode.toLowerCase()}`;
};

const getDonationBadge = (user) => {
    if (!user) return null;
    
    const now = new Date();
    
    // Check for monthly subscription (diamond badge)
    if (user.monthlyDonationActive) {
        return {
            type: 'diamond',
            icon: <Gem size={16} />,
            title: i18n.t('profile.public.monthlySupporter'),
            className: 'bg-gradient-to-r from-blue-400 to-pink-500 text-white'
        };
    }
    
    // Check for one-time donation within last 31 days (gift badge)
    if (user.lastDonationDate) {
        const lastDonation = new Date(user.lastDonationDate);
        const daysSince = Math.floor((now - lastDonation) / (1000 * 60 * 60 * 24));
        
        if (daysSince <= 31) {
            return {
                type: 'gift',
                icon: <Flame size={16} />,
                title: i18n.t('profile.public.recentSupporter'),
                className: 'bg-gradient-to-r from-green-400 to-blue-500 text-white'
            };
        }
    }
    
    return null;
};

// Donation Badge Component
const DonationBadge = ({ user, badge: badgeProp, size = 'sm' }) => {
    const { t } = useTranslation();
    const badge = badgeProp ?? getDonationBadge(user);
    if (!badge) return null;
    
    const sizeClasses = {
        xs: 'text-sm',
        sm: 'text-base',
        md: 'text-lg',
        lg: 'text-xl'
    };
    
    return (
        <span className={`inline-flex items-center ${sizeClasses[size]}`} title={badge.title}>
            {badge.icon}
        </span>
    );
};


const litterAge = (birthDate) => {
    if (!birthDate) return null;
    const born = new Date(birthDate);
    const now = new Date();
    if (isNaN(born.getTime()) || born > now) return null;
    let years = now.getFullYear() - born.getFullYear();
    let months = now.getMonth() - born.getMonth();
    let days = now.getDate() - born.getDate();
    if (days < 0) {
        months--;
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
    }
    if (months < 0) {
        years--;
        months += 12;
    }
    return formatAgeParts({ years, months, days });
};

// Formats a date/ISO string as a relative time phrase (e.g. "2 hours ago")

const LoadingSpinner = () => {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-center p-8">
      <Loader2 className="animate-spin text-primary-dark mr-2" size={24} />
      <span className="text-gray-600 dark:text-dark-text-secondary">{t('profile.public.loading')}</span>
    </div>
  );
};

const AnimalImage = ({ src, alt, className = "w-full h-full object-cover", iconSize = 24 }) => {
    const { t } = useTranslation();
    const finalAlt = alt || t('profile.public.animalAlt');
    const [imageError, setImageError] = useState(false);
    const [imageSrc, setImageSrc] = useState(src);

    useEffect(() => {
        setImageSrc(src);
        setImageError(false);
    }, [src]);

    const handleError = () => {
        console.warn('Image failed to load:', imageSrc);
        setImageError(true);
    };

    if (!imageSrc || imageError) {
        return <Cat size={iconSize} className="text-gray-400 dark:text-dark-text-muted" />;
    }

    return (
        <img 
            src={imageSrc} 
            alt={finalAlt} 
            className={className}
            onError={handleError}
            loading="lazy"
        />
    );
};

// Conflict Resolution Modal Component

const QRModal = ({ url, title, onClose }) => {
    const { t } = useTranslation();
    const [copied, setCopied] = React.useState(false);
    const handleCopy = () => navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60" onClick={onClose}>
            <div className="bg-white dark:bg-dark-card-bg rounded-2xl shadow-2xl p-6 flex flex-col items-center gap-4 w-72" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between w-full">
                    <h3 className="font-semibold text-gray-800 dark:text-dark-text text-sm truncate pr-2">{title || t('animalDetail.share')}</h3>
                    <button onClick={onClose} className="text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text"><X size={18} /></button>
                </div>
                <div className="p-3 bg-white border border-gray-200 rounded-xl">
                    <QRCodeSVG value={url} size={196} bgColor="#ffffff" fgColor="#111827" level="M" />
                </div>
                <p className="text-xs text-gray-400 dark:text-dark-text-muted break-all text-center leading-relaxed">{url}</p>
                <button
                    onClick={handleCopy}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black font-semibold rounded-lg text-sm transition"
                >
                    {copied ? <><CheckCircle size={14} /> {t('profile.public.copied')}</> : <><Link size={14} /> {t('profile.public.copyLink')}</>}
                </button>
            </div>
        </div>
    );
};

// Safely renders bold/italic markdown in breeder info text.
// HTML entities are escaped first to prevent XSS, then markdown syntax is applied.

const renderBreederInfoMarkdown = (text) => {
    if (!text) return '';
    const escaped = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    return escaped
        .replace(/\*\*(.+?)\*\*/gs, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/gs, '<em>$1</em>')
        .replace(/\n/g, '<br>');
};

// Reusable star row defined at module level so React never unmounts/remounts it between renders

const RatingStarRow = ({ score, interactive, onSelect }) => (
    <div className="flex gap-1">
        {[1,2,3,4,5].map(n => (
            <button
                key={n}
                type="button"
                onClick={() => interactive && onSelect && onSelect(n)}
                className={`text-2xl leading-none transition ${interactive ? 'hover:scale-110 cursor-pointer' : 'cursor-default'} ${n <= score ? 'text-amber-400' : 'text-gray-200 dark:text-dark-border'}`}
                aria-label={i18n.t('audit.publicProfile.star', { count: n })}
                disabled={!interactive}
            ><Star size={20} className="inline-block align-middle fill-current" /></button>
        ))}
    </div>
);

// Public Profile View Component - Shows a breeder's public animals

const PublicProfileView = ({ profile, onBack, onViewAnimal, API_BASE_URL, onStartMessage, authToken, setModCurrentContext, currentUserIdPublic = null, currentUserRole = 'user' }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const [animals, setAnimals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [copySuccess, setCopySuccess] = useState(false);
    const [showQR, setShowQR] = useState(false);
    const [animalSearch, setAnimalSearch] = useState('');
    const [bioExpanded, setBioExpanded] = useState(false);
    const [speciesFilter, setSpeciesFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [genderFilter, setGenderFilter] = useState('');
    // Filtering state for For Sale / Stud tab
    const [forSaleSpeciesFilter, setForSaleSpeciesFilter] = useState('');
    const [forSaleGenderFilter, setForSaleGenderFilter] = useState('');
    const [forSaleStatusFilter, setForSaleStatusFilter] = useState('');
    const [placementFilter, setPlacementFilter] = useState('all');
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });
    const requestSort = (key) => {
        setSortConfig(prev => {
            if (prev.key === key) {
                return { key, direction: prev.direction === 'ascending' ? 'descending' : 'ascending' };
            }
            return { key, direction: key === 'birthdate' ? 'descending' : 'ascending' };
        });
    };
    const [freshProfile, setFreshProfile] = useState(profile);
    const [expandedInfoFields, setExpandedInfoFields] = useState(new Set());
    const [publicLitters, setPublicLitters] = useState([]);
    const [litterYearFilter, setLitterYearFilter] = useState(''); // filter pairings by year
    const [litterStatusFilter, setLitterStatusFilter] = useState(''); // '' | planned | mated | pregnant | born
    // The owner's custom species order the same list "My Animals" uses (PublicProfile.speciesOrder).
    const [speciesOrder, setSpeciesOrder] = useState(Array.isArray(profile?.speciesOrder) ? profile.speciesOrder : []);
    const [ratingData, setRatingData] = useState({ average: 0, count: 0, distribution: {1:0,2:0,3:0,4:0,5:0}, ratings: [] });
    const [myRating, setMyRating] = useState(null);         // own existing rating object or null
    const [ratingForm, setRatingForm] = useState({ score: 0, comment: '' });
    const [submittingRating, setSubmittingRating] = useState(false);
    const [canRate, setCanRate] = useState(false);           // auth + not own profile
    const [reportingRating, setReportingRating] = useState(null);   // rating object being reported
    const [reportRatingReason, setReportRatingReason] = useState('');
    const [reportRatingLoading, setReportRatingLoading] = useState(false);
    const [reportRatingSuccess, setReportRatingSuccess] = useState(null); // _id of successfully reported rating
    const [removingRatingId, setRemovingRatingId] = useState(null);
    const [ratingError, setRatingError] = useState('');
    const [isFavorited, setIsFavorited] = useState(false);
    const [favoritePending, setFavoritePending] = useState(false);
    const [showReturnConfirmation, setShowReturnConfirmation] = useState(false);
    const returnTimerRef = useRef(null);
    const toggleInfoField = (key) => setExpandedInfoFields(prev => {
        const next = new Set(prev);
        next.has(key) ? next.delete(key) : next.add(key);
        return next;
    });

    const activeTab = useMemo(() => {
        const pathSegments = location.pathname.split('/').filter(Boolean);
        if (pathSegments.length > 2) return pathSegments[2];
        return 'animals';
    }, [location.pathname]);

    const isOwnProfile = currentUserIdPublic === profile.id_public;
    const isModOrAdmin = ['moderator', 'admin'].includes(currentUserRole);

    // Check if this user is favorited
    useEffect(() => {
        const checkFavorited = async () => {
            if (!authToken || !profile.id_public) return;
            
            // Don't allow favoriting yourself
            if (currentUserIdPublic === profile.id_public) return;
            
            try {
                const res = await apiClient.get(`/favorites/users`);
                const favorited = (res.data || []).some(u => u.id_public === profile.id_public);
                setIsFavorited(favorited);
            } catch (error) {
                console.error('Error checking favorite status:', error);
            }
        };
        
        checkFavorited();
    }, [authToken, profile.id_public, currentUserIdPublic, API_BASE_URL]);

    const toggleFavorite = async () => {
        if (!authToken || favoritePending) return;
        
        setFavoritePending(true);
        try {
            if (isFavorited) {
                await apiClient.delete(`/favorites/users/${profile.id_public}`);
                setIsFavorited(false);
            } else {
                await apiClient.post(`/favorites/users/${profile.id_public}`, {});
                setIsFavorited(true);
            }
        } catch (error) {
            console.error('Error toggling favorite:', error);
        } finally {
            setFavoritePending(false);
        }
    };

    const handleSubmitRating = async () => {
        if (!ratingForm.score || ratingForm.score < 1) return;
        setSubmittingRating(true);
        setRatingError('');
        try {
            const resp = await apiClient.post(
                `/ratings/${freshProfile?.id_public || profile.id_public}`,
                { score: ratingForm.score, comment: ratingForm.comment }
            );
            setMyRating(resp.data?.rating || { score: ratingForm.score, comment: ratingForm.comment });
            const pub = await apiClient.get(`/public/ratings/${freshProfile?.id_public || profile.id_public}`);
            setRatingData({
                average: pub.data?.average ?? 0,
                count: pub.data?.count ?? 0,
                distribution: pub.data?.distribution ?? {1:0,2:0,3:0,4:0,5:0},
                ratings: pub.data?.ratings ?? [],
            });
        } catch (err) {
            console.error('Failed to submit rating', err);
            setRatingError(err.response?.data?.message || t('audit.publicProfile.ratingFailed'));
        } finally {
            setSubmittingRating(false);
        }
    };

    const handleDeleteRating = async () => {
        setSubmittingRating(true);
        setRatingError('');
        try {
            await apiClient.delete(
                `/ratings/${freshProfile?.id_public || profile.id_public}`
            );
            setMyRating(null);
            setRatingForm({ score: 0, comment: '' });
            const pub = await apiClient.get(`/public/ratings/${freshProfile?.id_public || profile.id_public}`);
            setRatingData({
                average: pub.data?.average ?? 0,
                count: pub.data?.count ?? 0,
                distribution: pub.data?.distribution ?? {1:0,2:0,3:0,4:0,5:0},
                ratings: pub.data?.ratings ?? [],
            });
        } catch (err) {
            console.error('Failed to delete rating', err);
            setRatingError(err.response?.data?.message || t('audit.publicProfile.ratingRemoveFailed'));
        } finally {
            setSubmittingRating(false);
        }
    };

    const handleReportRating = async (ratingId) => {
        if (!reportRatingReason.trim()) return;
        setReportRatingLoading(true);
        try {
            await apiClient.post(`/reports/rating`, {
                ratingId,
                targetId_public: freshProfile?.id_public || profile.id_public,
                reason: reportRatingReason.trim()
            });
            setReportingRating(null);
            setReportRatingReason('');
            setReportRatingSuccess(ratingId);
            setTimeout(() => setReportRatingSuccess(null), 3000);
        } catch (err) {
            console.error('Failed to submit rating report', err);
        } finally {
            setReportRatingLoading(false);
        }
    };

    const handleModRemoveRating = async (ratingId) => {
        if (!window.confirm(t('profile.public.removeThisRatingThisCannot'))) return;
        setRemovingRatingId(ratingId);
        try {
            await apiClient.delete(`/moderation/ratings/${ratingId}`);
            const pub = await apiClient.get(`/public/ratings/${profile.id_public}`);
            setRatingData({
                average: pub.data?.average ?? 0,
                count: pub.data?.count ?? 0,
                distribution: pub.data?.distribution ?? {1:0,2:0,3:0,4:0,5:0},
                ratings: pub.data?.ratings ?? [],
            });
        } catch (err) {
            console.error('Failed to remove rating', err);
        } finally {
            setRemovingRatingId(null);
        }
    };
    
    // Set moderator context when viewing this profile
    useEffect(() => {
        if (setModCurrentContext && profile) {
            setModCurrentContext({
                type: 'profile',
                id: profile.id_public,
                name: profile.personalName || profile.breederName,
                userId: profile.userId_backend
            });
        }
        return () => {
            if (setModCurrentContext) {
                setModCurrentContext(null);
            }
        };
    }, [profile, setModCurrentContext]);
    
    // Force-refetch latest public profile to ensure flags like allowMessages are current
    useEffect(() => {
        const fetchProfile = async () => {
            if (!profile?.id_public) return;
            try {
                const resp = await apiClient.get(`/public/profile/${profile.id_public}`);
                setFreshProfile(resp.data || profile);
            } catch (err) {
                console.warn('Failed to refresh public profile, using provided profile', err);
                setFreshProfile(profile);
            }
        };
        fetchProfile();
    }, [profile?.id_public, profile, API_BASE_URL]);
    
    // Keep the order in sync once the fresh profile arrives (it carries the saved speciesOrder).
    useEffect(() => {
        if (Array.isArray(freshProfile?.speciesOrder)) setSpeciesOrder(freshProfile.speciesOrder);
    }, [freshProfile]);

    const handleShare = () => {
        const url = userShareUrl(freshProfile?.id_public || profile.id_public);
        navigator.clipboard.writeText(url).then(() => {
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        });
    };

    useEffect(() => {
        const fetchPublicAnimals = async () => {
            try {
                setLoading(true);
                const response = await apiClient.get(`/public/animals/${profile.id_public}`);
                setAnimals(response.data || []);
            } catch (error) {
                console.error('Error fetching public animals:', error);
                setAnimals([]);
            } finally {
                setLoading(false);
            }
        };

        if (profile) {
            fetchPublicAnimals();
        }
    }, [profile, API_BASE_URL]);

    useEffect(() => {
        const fetchPublicLitters = async () => {
            if (!profile?.id_public) return;
            try {
                const resp = await apiClient.get(`/public/litters/user/${profile.id_public}`);
                setPublicLitters(resp.data || []);
            } catch {
                setPublicLitters([]);
            }
        };
        fetchPublicLitters();
    }, [profile?.id_public, API_BASE_URL]);

    useEffect(() => {
        const fetchRatings = async () => {
            if (!profile?.id_public) return;
            try {
                const resp = await apiClient.get(`/public/ratings/${profile.id_public}`);
                const data = resp.data || {};
                setRatingData({
                    average: data.average ?? 0,
                    count: data.count ?? 0,
                    distribution: data.distribution ?? {1:0,2:0,3:0,4:0,5:0},
                    ratings: data.ratings ?? [],
                });
            } catch {
                setRatingData({ average: 0, count: 0, distribution: {1:0,2:0,3:0,4:0,5:0}, ratings: [] });
            }
            // canRate: logged in + not viewing own profile
            const canRateNow = !!authToken && !!profile?.id_public && profile.id_public !== currentUserIdPublic;
            setCanRate(canRateNow);

            // If authenticated, fetch own existing rating for this breeder
            if (authToken) {
                try {
                    const resp = await apiClient.get(`/ratings/${profile.id_public}/mine`);
                    if (resp.data?.score) {
                        setMyRating(resp.data);
                        setRatingForm({ score: resp.data.score, comment: resp.data.comment || '' });
                    }
                } catch (err) {
                    // 401/403/network ignore, canRate already set above
                }
            }
        };
        fetchRatings();
    }, [profile?.id_public, API_BASE_URL, authToken, currentUserIdPublic]);

    const memberSince = (freshProfile?.createdAt || profile.createdAt)
        ? new Intl.DateTimeFormat(getDateLocale(), { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(freshProfile?.createdAt || profile.createdAt))
        : ((freshProfile?.updatedAt || profile.updatedAt) ? new Intl.DateTimeFormat(getDateLocale(), { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(freshProfile?.updatedAt || profile.updatedAt)) : t('animalList.unknown'));

    // Determine display name(s) - respect privacy settings
    const showPersonalName = (freshProfile?.showPersonalName ?? profile.showPersonalName ?? false);
    const showBreederName = (freshProfile?.showBreederName ?? profile.showBreederName ?? false);
    
    const showBothNames = showPersonalName && showBreederName && profile.personalName && profile.breederName;
    const displayName = showBothNames 
        ? `${(freshProfile?.personalName || profile.personalName)} (${(freshProfile?.breederName || profile.breederName)})`
        : (showBreederName && (freshProfile?.breederName || profile.breederName) 
            ? (freshProfile?.breederName || profile.breederName)
            : (showPersonalName && (freshProfile?.personalName || profile.personalName) 
                ? (freshProfile?.personalName || profile.personalName)
                : t('profile.public.anonymousBreeder')));

    // Apply filters
    const filteredAnimals = animals.filter(animal => {
        if (animal.isOwned === false) return false;
        if (categoryFilter && getSpeciesCategory(animal.species) !== categoryFilter) return false;
        if (speciesFilter && animal.species !== speciesFilter) return false;
        if (genderFilter && animal.gender !== genderFilter) return false;
        if (animalSearch) {
            const q = animalSearch.toLowerCase();
            const name = formatAnimalDisplayName(animal).toLowerCase();
            if (!name.includes(q) && !(animal.id_public || '').toLowerCase().includes(q)) return false;
        }
        return true;
    });

    const animalCategories = useMemo(() => {
        const cats = new Set(animals.filter(a => a.isOwned !== false).map(a => getSpeciesCategory(a.species)));
        return Array.from(cats).sort();
    }, [animals]);

    const hasBreederInfo = !!(freshProfile?.breederInfo &&
        (Object.entries(freshProfile.breederInfo)
            .some(([k, v]) => k !== 'customFields' && typeof v === 'string' && v.trim()) ||
         (Array.isArray(freshProfile.breederInfo.customFields) &&
          freshProfile.breederInfo.customFields.some(cf => cf.title?.trim() && cf.value?.trim()))));

    const sortedFilteredAnimals = [...filteredAnimals].sort((a, b) => {
        const dir = sortConfig.direction === 'ascending' ? 1 : -1;
        let valA, valB;
        if (sortConfig.key === 'birthdate') {
            const dateA = a.birthDate ? new Date(a.birthDate) : null;
            const dateB = b.birthDate ? new Date(b.birthDate) : null;
            if (!dateA && !dateB) return 0;
            if (!dateA) return 1; // nulls/invalid dates last
            if (!dateB) return -1;
            valA = dateA.getTime();
            valB = dateB.getTime();
        } else {
            valA = (a.name || '').toLowerCase();
            valB = (b.name || '').toLowerCase();
        }
        if (valA < valB) return -1 * dir;
        if (valA > valB) return 1 * dir;
        return 0;
    });

    const groupedAnimals = sortedFilteredAnimals.reduce((groups, animal) => {
        const species = animal.species || 'Unspecified';
        if (!groups[species]) groups[species] = [];
        groups[species].push(animal);
        return groups;
    }, {});

    const sortedSpecies = Object.keys(groupedAnimals).sort((a, b) => {
        // The breeder's own order wins (same rules as My Animals): listed species first in that
        // order, then any unlisted ones alphabetically.
        if (speciesOrder.length > 0) {
            const ai = speciesOrder.indexOf(a);
            const bi = speciesOrder.indexOf(b);
            if (ai !== -1 && bi !== -1) return ai - bi;
            if (ai !== -1) return -1;
            if (bi !== -1) return 1;
            return a.localeCompare(b);
        }
        const order = ['Mouse', 'Rat', 'Hamster'];
        const aIndex = order.indexOf(a);
        const bIndex = order.indexOf(b);
        
        // If both are in the base order, sort by their position
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
        // If only a is in base order, it comes first
        if (aIndex !== -1) return -1;
        // If only b is in base order, it comes first
        if (bIndex !== -1) return 1;
        // Otherwise, alphabetical sort
        return a.localeCompare(b);
    });

    // Owner-only: move a species up/down. Only the species shown here are swapped; species this
    // profile doesn't display keep their place in the saved list (it's shared with My Animals).
    const moveSpecies = (species, direction) => {
        const idx = sortedSpecies.indexOf(species);
        const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (idx === -1 || swapIdx < 0 || swapIdx >= sortedSpecies.length) return;

        const newShown = [...sortedSpecies];
        [newShown[idx], newShown[swapIdx]] = [newShown[swapIdx], newShown[idx]];

        const shownSet = new Set(sortedSpecies);
        const full = [...speciesOrder, ...sortedSpecies.filter(s => !speciesOrder.includes(s))];
        let next = 0;
        const newOrder = full.map(s => (shownSet.has(s) ? newShown[next++] : s));

        const previous = speciesOrder;
        setSpeciesOrder(newOrder);
        apiClient.post('/users/species-order', { speciesOrder: newOrder })
            .catch(err => {
                console.error('[SPECIES ORDER] Error saving:', err);
                setSpeciesOrder(previous); // roll back
            });
    };

    const handleBackClick = () => {
        if (showReturnConfirmation) return;
        setShowReturnConfirmation(true);
        returnTimerRef.current = setTimeout(() => {
            onBack?.();
        }, 220);
    };

    useEffect(() => {
        return () => {
            if (returnTimerRef.current) {
                clearTimeout(returnTimerRef.current);
            }
        };
    }, []);

    if ((freshProfile ?? profile).profilePublic === false) {
        return (
            <div className="w-full max-w-md bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8 mt-6 text-center">
                <Lock size={48} className="text-gray-500 dark:text-dark-text-muted mx-auto mb-4" />
                <h1 className="text-xl font-bold text-gray-800 dark:text-dark-text mb-2">{t('publicPages.profilePrivateTitle')}</h1>
                <p className="text-gray-600 dark:text-dark-text-secondary mb-6">
                    {t(currentUserIdPublic === profile.id_public ? 'publicPages.profilePrivateOwn' : 'publicPages.profilePrivateDesc')}
                </p>
                <button onClick={onBack} className="w-full px-4 py-2 bg-primary dark:bg-dark-primary text-black font-semibold rounded-lg hover:bg-primary/90 transition">
                    {t('publicPages.goBack')}
                </button>
            </div>
        );
    }

    return (
        <>
        {showReturnConfirmation && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[220] px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold shadow-xl">
                {t('profile.public.returningToPreviousScreen')}
            </div>
        )}
        <div className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-start gap-3 mb-6">
                <button 
                    onClick={handleBackClick}
                    className="flex items-center text-gray-600 dark:text-dark-text-secondary hover:text-gray-800 dark:hover:text-dark-text transition flex-shrink-0"
                >
                    <ArrowLeft size={18} className="mr-1" /> {t('profile.public.back')}
                </button>
                <InfoButton title={t('profile.public.viewingAProfile')} lessonId="profile-view">
                    <p>{t('profile.public.theTabsShownHereAnimals')}</p>
                </InfoButton>
                <div className="flex gap-2 flex-wrap justify-end">
                    {isOwnProfile ? (
                        <button
                            onClick={() => navigate('/settings')}
                            className="px-3 py-1.5 bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black font-semibold rounded-lg transition flex items-center gap-2"
                        >
                            <Settings size={16} />
                            {t('profile.public.profileSettings')}
                        </button>
                    ) : (
                        <>
                            {onStartMessage && freshProfile?.allowMessages === true && (
                                <button
                                    onClick={onStartMessage}
                                    data-tutorial-target="profile-message-btn"
                                    className="px-3 py-1.5 bg-accent hover:bg-accent/80 text-white font-semibold rounded-lg transition flex items-center gap-2"
                                >
                                    <MessageSquare size={16} />
                                    {t('profile.public.message')}
                                </button>
                            )}
                            {authToken && (
                                <button
                                    onClick={toggleFavorite}
                                    disabled={favoritePending}
                                    className={`px-3 py-1.5 font-semibold rounded-lg transition flex items-center gap-2 ${
                                        isFavorited 
                                            ? 'bg-purple-100 dark:bg-dark-accent-purple-bg hover:bg-purple-200 dark:hover:bg-dark-accent-purple/40 text-purple-700 dark:text-dark-accent-purple'
                                            : 'bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text-secondary'
                                    } ${favoritePending ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    title={isFavorited ? t('profile.public.removeFavorite') : t('profile.public.addFavorite')}
                                >
                                    <Star size={16} fill={isFavorited ? 'currentColor' : 'none'} />
                                    {isFavorited ? t('profile.public.favorited') : t('profile.public.favorite')}
                                </button>
                            )}
                            <button
                                onClick={() => setShowQR(true)}
                                className="px-3 py-1.5 bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black font-semibold rounded-lg transition flex items-center gap-2"
                            >
                                <QrCode size={16} />
                                {t('profile.public.shareProfile')}
                            </button>
                            {showQR && <QRModal url={userShareUrl(freshProfile?.id_public || profile.id_public)} title={freshProfile?.breederName || freshProfile?.personalName || t('profile.public.shareProfile')} onClose={() => setShowQR(false)} />}
                            <ReportButton
                                contentType="profile"
                                contentId={profile.id_public}
                                contentcreatorId={profile.userId_backend}
                                authToken={authToken}
                                API_BASE_URL={API_BASE_URL}
                                tooltipText={t('profile.public.reportProfile')}
                            />
                        </>
                    )}
                </div>
            </div>

            {/* Profile Header • two equal columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4 pb-4 border-b dark:border-dark-text">
                {/* Left column: name • avatar • ctu • member since • country • centered */}
                <div className="flex flex-col items-center gap-1.5 text-center">
                    <div className="flex items-center justify-center flex-wrap">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-dark-text leading-tight inline"><MemberIcon user={freshProfile || profile} size={18} />{displayName}</h2>
                        <span className="ml-1 inline-block"><DonationBadge user={freshProfile || profile} size="sm" /></span>
                    </div>
                    {profile.profileImage ? (
                        <img src={profile.profileImage} alt={displayName} className="w-24 h-24 rounded-lg object-cover shadow-md" />
                    ) : (
                        <div className="w-24 h-24 bg-gray-200 dark:bg-dark-surface rounded-lg flex items-center justify-center shadow-md">
                            <User size={40} className="text-gray-400 dark:text-dark-text-muted" />
                        </div>
                    )}
                    <span className="font-mono text-accent font-semibold text-sm">
                        {freshProfile?.id_public || profile.id_public}
                    </span>
                    {ratingData.count > 0 && (
                        <NavLink to={`/user/${profile.id_public}/ratings`} className="flex items-center gap-1 text-xs text-amber-500 font-semibold hover:text-amber-600 transition" title={t('profile.public.seeRatings')}>
                            <Star size={12} className="inline-block align-middle fill-current" />
                            <span>{ratingData.average.toFixed(1)}</span>
                            <span className="text-gray-400 dark:text-dark-text-muted font-normal">({ratingData.count})</span>
                        </NavLink>
                    )}
                    <span className="text-xs text-gray-500 dark:text-dark-text-muted">{t('profile.memberSince', { date: memberSince })}</span>
                    <BetaMemberLabel user={freshProfile || profile} />
                    {(freshProfile?.country || profile.country) && (
                        <span className="flex items-center justify-center gap-1 text-xs text-gray-500 dark:text-dark-text-muted">
                            <span className={`${getCountryFlag(freshProfile?.country || profile.country)} inline-block h-3.5 w-5 flex-shrink-0`}></span>
                            <span>{getCountryName(freshProfile?.country || profile.country)}{(freshProfile?.country || profile.country) === 'US' && (freshProfile?.state || profile.state) ? `, ${getStateName(freshProfile?.state || profile.state)}` : ''}</span>
                        </span>
                    )}
                    {/* Breeding status pills */}
                    {(() => {
                        const bs = freshProfile?.breedingStatus || profile.breedingStatus;
                        if (!bs) return null;
                        const active = Object.entries(bs).filter(([, v]) => v === 'breeder' || v === 'retired');
                        if (!active.length) return null;
                        return (
                            <div className="flex flex-wrap justify-center gap-2 mt-1">
                                {active.map(([species, status]) => (
                                    <div key={species} className="flex items-center gap-1.5 px-2.5 py-1 bg-gray-50 dark:bg-dark-surface rounded-full border border-gray-200 dark:border-dark-border">
                                        {status === 'breeder'
                                            ? <Star size={12} className="text-primary" />
                                            : <Moon size={12} className="text-gray-500 dark:text-dark-text-muted" />}
                                        <span className="text-xs font-medium text-gray-800 dark:text-dark-text">{getSpeciesDisplayName(species)}</span>
                                        <span className="text-xs text-gray-400 dark:text-dark-text-muted">({status === 'breeder' ? t('profile.public.active') : t('profile.public.retired')})</span>
                                    </div>
                                ))}
                            </div>
                        );
                    })()}
                </div>

                {/* Right column: bio only */}
                <div className="flex flex-col items-center gap-1.5">
                    {(freshProfile?.showBio ?? profile.showBio ?? true) && (freshProfile?.bio || profile.bio) && (
                        <>
                            <p className={`w-full text-sm text-gray-700 dark:text-dark-text-secondary text-left whitespace-pre-wrap break-words${!bioExpanded ? ' line-clamp-[15]' : ''}`}>
                                {freshProfile?.bio || profile.bio}
                            </p>
                            {(freshProfile?.bio || profile.bio || '').split('\n').length > 15 || (freshProfile?.bio || profile.bio || '').length > 600 ? (
                                <button onClick={() => setBioExpanded(v => !v)} className="text-xs text-accent hover:underline mt-0.5">
                                    {bioExpanded ? t('profile.public.showLess') : t('profile.public.readMore')}
                                </button>
                            ) : null}
                        </>
                    )}
                </div>
            </div>

            {/* Email + website + social • full width under both columns */}
            {((freshProfile?.showEmailPublic ?? profile.showEmailPublic) && (freshProfile?.email || profile.email)) ||
             ((freshProfile?.showWebsiteURL ?? profile.showWebsiteURL) && (freshProfile?.websiteURL || profile.websiteURL)) ||
             ((freshProfile?.showSocialMediaURL ?? profile.showSocialMediaURL) && (freshProfile?.socialMediaURL || profile.socialMediaURL)) ? (
                <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 mb-4 pb-4 border-b dark:border-dark-text">
                    {(freshProfile?.showEmailPublic ?? profile.showEmailPublic) && (freshProfile?.email || profile.email) && (
                        <a href={`mailto:${freshProfile?.email || profile.email}`} className="text-sm text-gray-600 dark:text-dark-text-secondary flex items-center gap-1.5 hover:text-accent transition break-all">
                            <Mail size={14} className="text-accent flex-shrink-0" />
                            {freshProfile?.email || profile.email}
                        </a>
                    )}
                    {(freshProfile?.showWebsiteURL ?? profile.showWebsiteURL) && (freshProfile?.websiteURL || profile.websiteURL) && (
                        <a href={freshProfile?.websiteURL || profile.websiteURL} target="_blank" rel="noopener noreferrer" className="text-sm text-gray-600 dark:text-dark-text-secondary flex items-center gap-1.5 hover:text-accent transition break-all">
                            <Globe size={14} className="text-accent flex-shrink-0" />
                            {freshProfile?.websiteURL || profile.websiteURL}
                        </a>
                    )}
                    {(freshProfile?.showSocialMediaURL ?? profile.showSocialMediaURL) && (freshProfile?.socialMediaURL || profile.socialMediaURL) && (
                        <a href={freshProfile?.socialMediaURL || profile.socialMediaURL} target="_blank" rel="noopener noreferrer" className="text-sm text-gray-600 dark:text-dark-text-secondary flex items-center gap-1.5 hover:text-accent transition break-all">
                            <Share2 size={14} className="text-accent flex-shrink-0" />
                            {freshProfile?.socialMediaURL || profile.socialMediaURL}
                        </a>
                    )}
                </div>
            ) : null}

            {/* Tab Bar */}
            <div className="flex flex-wrap border-b border-gray-200 dark:border-dark-border mb-6">
                <NavLink
                    to={`/user/${profile.id_public}`}
                    end
                    className={({ isActive }) => `flex-shrink-0 whitespace-nowrap text-center px-3 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${isActive ? 'border-primary text-primary dark:text-dark-primary' : 'border-transparent text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:border-gray-300 dark:hover:border-dark-border'}`}
                >
                    {t('audit.publicProfile.animalsTab', { count: animals.filter(a => a.isOwned !== false).length })}
                </NavLink>
                {hasBreederInfo && (
                    <NavLink
                        to={`/user/${profile.id_public}/info-adoption`}
                        className={({ isActive }) => `flex-shrink-0 whitespace-nowrap text-center px-3 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${isActive ? 'border-primary text-primary dark:text-dark-primary' : 'border-transparent text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:border-gray-300 dark:hover:border-dark-border'}`}
                    >
                        {t('audit.publicProfile.infoAndAdoption')}
                    </NavLink>
                )}
                {publicLitters.length > 0 && (
                    <NavLink
                        to={`/user/${profile.id_public}/litters`}
                        className={({ isActive }) => `flex-shrink-0 whitespace-nowrap text-center px-3 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${isActive ? 'border-primary text-primary dark:text-dark-primary' : 'border-transparent text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:border-gray-300 dark:hover:border-dark-border'}`}
                    >
                        {t('audit.publicProfile.pairingsCount', { count: publicLitters.length })}
                    </NavLink>
                )}
                {animals.some(a => a.isForSale || a.availableForBreeding) && (
                    <NavLink
                        to={`/user/${profile.id_public}/for-sale-stud`}
                        className={({ isActive }) => `flex-shrink-0 whitespace-nowrap text-center px-3 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${isActive ? 'border-primary text-primary dark:text-dark-primary' : 'border-transparent text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:border-gray-300 dark:hover:border-dark-border'}`}
                    >
                        {t('profile.public.forSaleStud')} ({animals.filter(a => a.isForSale || a.availableForBreeding).length})
                    </NavLink>
                )}
                {(freshProfile?.showStatsTab ?? true) && (
                    <NavLink
                        to={`/user/${profile.id_public}/stats`}
                        className={({ isActive }) => `flex-shrink-0 whitespace-nowrap text-center px-3 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${isActive ? 'border-primary text-primary dark:text-dark-primary' : 'border-transparent text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:border-gray-300 dark:hover:border-dark-border'}`}
                    >
                        {t('profile.public.stats')}
                    </NavLink>
                )}
                <NavLink
                    to={`/user/${profile.id_public}/ratings`}
                    className={({ isActive }) => `flex-shrink-0 whitespace-nowrap text-center px-3 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${isActive ? 'border-primary text-primary dark:text-dark-primary' : 'border-transparent text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:border-gray-300 dark:hover:border-dark-border'}`}
                >
                    {t('audit.publicProfile.ratings')}{ratingData.count > 0 && ` (${ratingData.count})`}
                </NavLink>
            </div>

            {/* Animals Tab */}
            {activeTab === 'animals' && (<>
            {/* Filters */}
            <div className="mb-6 p-3 border dark:border-dark-text rounded-lg bg-gray-50 dark:bg-dark-surface">
                    {/* Search, Category/Species/Gender/Status dropdowns, and A-Z/Age sort */}
                    <div className="flex flex-wrap xl:flex-nowrap items-center gap-2">
                        {/* Name / ID search */}
                        <div className="flex gap-1.5 items-center flex-1 min-w-[160px]">
                            <Search size={15} className="text-gray-400 dark:text-dark-text-muted flex-shrink-0" />
                            <input
                                type="text"
                                value={animalSearch}
                                onChange={(e) => setAnimalSearch(e.target.value)}
                                placeholder={t('profile.public.searchNameOrId')}
                                className="p-1.5 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg shadow-sm focus:ring-primary focus:border-primary transition w-full"
                            />
                        </div>
                        {/* Category dropdown */}
                        <select
                            value={categoryFilter}
                            onChange={(e) => { setCategoryFilter(e.target.value); setSpeciesFilter(''); }}
                            data-tutorial-target="category-filter"
                            className="p-1.5 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg shadow-sm focus:ring-primary focus:border-primary transition"
                        >
                            <option value="">{t('profile.public.allCategories')}</option>
                            {animalCategories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        {/* Species dropdown */}
                        <select 
                            value={speciesFilter}
                            onChange={(e) => setSpeciesFilter(e.target.value)}
                            data-tutorial-target="species-filter"
                            className="p-1.5 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg shadow-sm focus:ring-primary focus:border-primary transition"
                        >
                            <option value="">{t('profile.public.allSpecies')}</option>
                            {sortedSpecies.map(species => (
                                <option key={species} value={species}>{getSpeciesDisplayName(species)}</option>
                            ))}
                        </select>
                        {/* Gender dropdown */}
                        <select
                            value={genderFilter}
                            onChange={(e) => setGenderFilter(e.target.value)}
                            data-tutorial-target="gender-filter"
                            className="p-1.5 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg shadow-sm focus:ring-primary focus:border-primary transition"
                        >
                            <option value="">{t('profile.public.allGenders')}</option>
                            {GENDER_OPTIONS.map(gender => (
                                <option key={gender} value={gender}>{gender}</option>
                            ))}
                        </select>
                        {/* Sort buttons */}
                        <div className="flex gap-1.5 items-center ml-auto" data-tutorial-target="sort-buttons">
                            <button
                                onClick={() => requestSort('name')}
                                className={`flex items-center gap-1 text-sm px-2 py-1.5 rounded-lg shadow-sm transition ${sortConfig.key === 'name' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}
                            >
                                A-Z {sortConfig.key === 'name' && (sortConfig.direction === 'ascending' ? <ArrowUp size={14} /> : <ArrowDown size={14} />)}
                            </button>
                            <button
                                onClick={() => requestSort('birthdate')}
                                className={`flex items-center gap-1 text-sm px-2 py-1.5 rounded-lg shadow-sm transition ${sortConfig.key === 'birthdate' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}
                            >
                                {t('audit.publicProfile.age')} {sortConfig.key === 'birthdate' && (sortConfig.direction === 'ascending' ? <ArrowUp size={14} /> : <ArrowDown size={14} />)}
                            </button>
                        </div>
                    </div>
                </div>
            
            {loading ? (
                <LoadingSpinner />
            ) : filteredAnimals.length === 0 && animals.length > 0 ? (
                <div className="text-center py-12 text-gray-500 dark:text-dark-text-muted">
                    <Cat size={48} className="mx-auto mb-4 text-gray-300 dark:text-dark-border" />
                    <p>{t('profile.public.noAnimalsMatchTheSelected')}</p>
                </div>
            ) : animals.length === 0 ? (
                <div className="text-center py-12 text-gray-500 dark:text-dark-text-muted">
                    <Cat size={48} className="mx-auto mb-4 text-gray-300 dark:text-dark-border" />
                    <p>{t('profile.public.thisBreederHasNoPublic')}</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {sortedSpecies.map(species => (
                        <div key={species} className="bg-gray-50 dark:bg-dark-surface p-4 rounded-lg">
                            <h4 className="text-xl font-semibold text-gray-700 dark:text-dark-text-secondary mb-3 flex items-center">
                                {isOwnProfile && authToken && sortedSpecies.length > 1 && (
                                    <span className="flex items-center border border-gray-300 dark:border-dark-text-muted rounded-lg overflow-hidden mr-2">
                                        <button
                                            type="button"
                                            onClick={() => moveSpecies(species, 'up')}
                                            disabled={sortedSpecies.indexOf(species) === 0}
                                            className="p-1 hover:bg-gray-200 dark:hover:bg-dark-surface-hover transition disabled:opacity-30 disabled:cursor-not-allowed border-r border-gray-300 dark:border-dark-text-muted"
                                            title={t('profile.public.moveUp')}
                                            aria-label={t('audit.publicProfile.moveUp', { name: getSpeciesDisplayName(species) })}
                                        >
                                            <ChevronUp className="w-4 h-4 text-gray-600 dark:text-dark-text-secondary" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => moveSpecies(species, 'down')}
                                            disabled={sortedSpecies.indexOf(species) === sortedSpecies.length - 1}
                                            className="p-1 hover:bg-gray-200 dark:hover:bg-dark-surface-hover transition disabled:opacity-30 disabled:cursor-not-allowed"
                                            title={t('profile.public.moveDown')}
                                            aria-label={t('audit.publicProfile.moveDown', { name: getSpeciesDisplayName(species) })}
                                        >
                                            <ChevronDown className="w-4 h-4 text-gray-600 dark:text-dark-text-secondary" />
                                        </button>
                                    </span>
                                )}
                                <Cat size={20} className="mr-2" /> {getSpeciesDisplayName(species)}
                            </h4>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                {groupedAnimals[species].map(animal => {
                                    const birth = animal.birthDate ? formatDate(animal.birthDate) : '';
                                    const imgSrc = animal.imageUrl || animal.photoUrl || null;
                                    
                                    return (
                                        <div key={animal.id_public} className="w-full flex justify-center">
                                            {/* Height tracks the photo band: h-60 below md, md:h-64 at md
                                                and up, so the space left for the name is the same on
                                                both. A single fixed height left mobile ~16px more
                                                slack than desktop, which the flex-grow name block
                                                absorbed as dead white space. Stays 24px shorter than
                                                the private card at every breakpoint - that is the
                                                height of the h-6 reproductive pill row it lacks. */}
                                            <div
                                                onClick={() => onViewAnimal(animal)}
                                                className="relative bg-white dark:bg-dark-card-bg rounded-xl shadow-sm w-full max-w-[165px] sm:max-w-[140px] md:max-w-[176px] h-60 md:h-64 flex flex-col items-center overflow-hidden cursor-pointer hover:shadow-md transition border-2 border-gray-300 dark:border-dark-text pt-3"
                                            >
                                                {/* Birthdate, absolute and centred at the top of the card -
                                                    identical to the private card. It is out of flow,
                                                    so the h-5 spacer below is what reserves its row. */}
                                                {birth && (
                                                    <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 z-10 text-xs text-gray-600 dark:text-dark-text-secondary">
                                                        {birth}
                                                    </div>
                                                )}

                                                {/* Spacer reserving the birthdate's row, as on the private card. */}
                                                <div className="w-full h-5 shrink-0" />

                                                {/* Gender icon, absolute top-right. */}
                                                {animal.gender && (
                                                    <div className="absolute top-2 right-2" title={animal.gender}>
                                                        {animal.gender === 'Male' ? <Mars size={16} strokeWidth={2.5} className="text-primary" /> : animal.gender === 'Female' ? <Venus size={16} strokeWidth={2.5} className="text-accent" /> : animal.gender === 'Intersex' ? <VenusAndMars size={16} strokeWidth={2.5} className="text-purple-500" /> : <Circle size={16} strokeWidth={2.5} className="text-gray-500 dark:text-dark-text-muted" />}
                                                    </div>
                                                )}

                                                {/* Photo. Same band, tile and image caps as the private
                                                    card (mt-0.5/mb-0.5, h-24 md:h-28, w-24 sm:w-28
                                                    md:w-32) so both cards lay out identically. The grey
                                                    tile is only the no-photo placeholder backdrop. */}
                                                <div className="flex items-center justify-center w-full px-2 mt-0.5 mb-0.5 h-24 md:h-28">
                                                    <div className={`relative w-24 sm:w-28 md:w-32 h-24 md:h-28 rounded-md flex items-center justify-center text-gray-400 dark:text-dark-text-muted ${imgSrc ? '' : 'bg-gray-100 dark:bg-dark-surface'}`}>
                                                        {imgSrc ? (
                                                            // Shrink-wrapped to the rendered (letterboxed) image size, not the tile, so the corner badge anchors to the actual photo edge instead of empty tile space.
                                                            <div className="relative inline-block max-w-24 sm:max-w-28 md:max-w-32 max-h-24 md:max-h-28">
                                                                <img src={imgSrc} alt={animal.name} className="block max-w-24 sm:max-w-28 md:max-w-32 max-h-24 md:max-h-28 w-auto h-auto object-contain rounded-md" />
                                                                {isDeadStatus(animal.status) && <DeceasedCornerBadge iconClassName="w-8 h-8" positionClassName="bottom-0 right-0" />}
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <Cat size={36} />
                                                                {isDeadStatus(animal.status) && <DeceasedCornerBadge iconClassName="w-8 h-8" positionClassName="bottom-3 right-0" />}
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                                
                                                {/* Name, in the same flex-grow info block and two-line-safe
                                                    name row as the private card. The public card has no
                                                    pill row, so this block absorbs the ~24px the
                                                    private card gives to the h-6 reproductive-status
                                                    row - which is what keeps both cards the same h-56.
                                                    text-center alone is not enough: AnimalNameWithFlag
                                                    renders an inline-flex box, so it aligns to the
                                                    start of its line box. */}
                                                <div className="w-full flex-grow min-h-0 flex flex-col justify-center">
                                                    <div className="w-full px-1 sm:px-2 pb-1 flex-1 min-h-0 flex items-center justify-center text-center overflow-hidden">
                                                        <div className="w-full min-w-0 max-h-full overflow-hidden text-xs sm:text-sm md:text-sm font-semibold text-gray-800 dark:text-dark-text leading-tight">
                                                            <AnimalNameWithFlag
                                                                animal={animal}
                                                                wrapperClassName="inline-flex max-w-full items-start justify-center gap-1"
                                                                textClassName="break-words leading-tight text-center"
                                                                flagClassName="inline-block h-4 w-6 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* The private card's toggles row is a no-op here (the
                                                    public card has no owned/privacy toggles), but the
                                                    row and its fixed h-5 ID are kept so the ID sits at
                                                    the same height and the total height matches. */}
                                                <div className="w-full px-2 pb-2 flex justify-between items-center shrink-0">
                                                    <div></div>
                                                    <div className="h-5 flex items-center text-xs text-gray-500 dark:text-dark-text-muted">{animal.id_public}</div>
                                                </div>

                                                {/* Status bar at bottom, identical to the private card
                                                    including the transfer icon on the left. */}
                                                {isDeadStatus(animal.status) ? (
                                                    <DeceasedBanner status={valueLabel(animal.status)} />
                                                ) : (
                                                    <div className="w-full bg-gray-100 dark:bg-dark-surface py-1 text-center border-t border-gray-300 dark:border-dark-border mt-auto relative">
                                                        {/* The public animal payload exposes
                                                            originalCreatorId_public, not the private
                                                            card's originalCreatorId - see
                                                            syncPublicAnimals.js. Using the private
                                                            name here would silently never render. */}
                                                        {animal.originalCreatorId_public && (
                                                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-600 dark:text-dark-text-secondary" title={t('profile.public.receivedAnimal')}>
                                                                <ArrowLeftRight size={12} strokeWidth={2.5} />
                                                            </span>
                                                        )}
                                                        <div className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary">
                                                            {valueLabel(animal.status || 'Unknown')}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}
            </>)}

            {/* For Sale / Stud Tab */}
            {activeTab === 'for-sale-stud' && (() => {
                const forSaleFiltered = animals.filter(animal => {
                    if (forSaleSpeciesFilter && animal.species !== forSaleSpeciesFilter) return false;
                    if (forSaleGenderFilter && animal.gender !== forSaleGenderFilter) return false;
                    if (forSaleStatusFilter && animal.status !== forSaleStatusFilter) return false;
                    if (placementFilter !== 'all' && animal.isForSale && animal.salePlacementType !== placementFilter) return false;
                    return !!animal.isForSale;
                });
                const forStudFiltered = animals.filter(animal => {
                    if (forSaleSpeciesFilter && animal.species !== forSaleSpeciesFilter) return false;
                    if (forSaleGenderFilter && animal.gender !== forSaleGenderFilter) return false;
                    if (forSaleStatusFilter && animal.status !== forSaleStatusFilter) return false;
                    return !!animal.availableForBreeding;
                });
                const forSale = forSaleFiltered;
                const forStud = forStudFiltered;
                const AnimalSaleCard = ({ animal }) => {
                    const imgSrc = animal.imageUrl || animal.photoUrl || null;
                    const isSale = animal.isForSale;
                    const isStud = animal.availableForBreeding;
                    const placementTypeLabel = animal.salePlacementType
                        ? getSalePlacementTypeLabel(animal.salePlacementType)
                        : null;
                    const priceLabel = isSale
                        ? `${placementTypeLabel ? `${placementTypeLabel} – ` : ''}${animal.salePriceCurrency === 'Negotiable' || !animal.salePriceAmount
                            ? t('animalForm.negotiable')
                            : `${getCurrencySymbol(animal.salePriceCurrency)}${animal.salePriceAmount}`}`
                        : null;
                    const studLabel = isStud
                        ? (animal.studFeeCurrency === 'Negotiable' || !animal.studFeeAmount
                            ? t('animalForm.negotiable')
                            : `${getCurrencySymbol(animal.studFeeCurrency)}${animal.studFeeAmount}`)
                        : null;
                    const age = animal.birthDate && !isDeadStatus(animal.status) ? formatAnimalAge(animal.birthDate) : null;
                    const ageStr = age ? age.label : null;
                    return (
                        <div onClick={() => onViewAnimal(animal)}
                            className="bg-white dark:bg-dark-card-bg rounded-xl border-2 border-gray-200 dark:border-dark-text hover:border-primary hover:shadow-md transition cursor-pointer overflow-hidden flex flex-col"
                        >
                            <div className="relative h-36 bg-gray-50 dark:bg-dark-surface flex items-center justify-center">
                                {imgSrc
                                    ? <img src={imgSrc} alt={animal.name} className="max-h-32 max-w-full object-contain" />
                                    : <Cat size={40} className="text-gray-300 dark:text-dark-border" />}
                                {animal.gender && (
                                    <span className="absolute top-2 right-2">
                                        {animal.gender === 'Male' ? <Mars size={16} strokeWidth={2.5} className="text-primary" /> : animal.gender === 'Female' ? <Venus size={16} strokeWidth={2.5} className="text-accent" /> : animal.gender === 'Intersex' ? <VenusAndMars size={16} strokeWidth={2.5} className="text-purple-500" /> : null}
                                    </span>
                                )}
                            </div>
                            <div className="p-3 flex flex-col gap-1.5 flex-1">
                                <p className="text-sm font-semibold text-gray-800 dark:text-dark-text text-center">
                                    <AnimalNameWithFlag animal={animal} wrapperClassName="inline-flex max-w-full items-start justify-center gap-1 text-center" textClassName="break-words leading-snug text-center" flagClassName="inline-block h-4 w-6 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden" />
                                </p>
                                <p className="text-xs text-gray-500 dark:text-dark-text-muted">{getLocalizedSpeciesName(animal.species)}{ageStr ? ` · ${ageStr}` : ''}</p>
                                {isSale && priceLabel && (
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700/60 rounded-full px-2 py-0.5 w-fit">
                                        {priceLabel}
                                    </span>
                                )}
                                {isStud && studLabel && (
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 dark:text-dark-accent-purple bg-purple-50 dark:bg-dark-accent-purple-bg border border-purple-200 dark:border-dark-accent-purple/60 rounded-full px-2 py-0.5 w-fit">
                                        <Heart size={11} /> {t('audit.publicProfile.studLabel', { label: studLabel })}
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                };
                return (
                    <div className="space-y-8">
                        {/* Filters for For Sale / Stud tab */}
                        <div className="mb-6 p-3 border dark:border-dark-text rounded-lg bg-gray-50 dark:bg-dark-surface">
                            <div className="flex flex-wrap xl:flex-nowrap items-center gap-2">
                                {/* Species dropdown */}
                                <select
                                    value={forSaleSpeciesFilter}
                                    onChange={(e) => setForSaleSpeciesFilter(e.target.value)}
                                    data-tutorial-target="for-sale-species-filter"
                                    className="p-1.5 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg shadow-sm focus:ring-primary focus:border-primary transition"
                                >
                                    <option value="">{t('profile.public.allSpecies')}</option>
                                    {Array.from(new Set(animals.filter(a => a.isForSale || a.availableForBreeding).map(a => a.species).filter(Boolean))).sort().map(species => (
                                        <option key={species} value={species}>{getSpeciesDisplayName(species)}</option>
                                    ))}
                                </select>
                                {/* Gender dropdown */}
                                <select
                                    value={forSaleGenderFilter}
                                    onChange={(e) => setForSaleGenderFilter(e.target.value)}
                                    data-tutorial-target="for-sale-gender-filter"
                                    className="p-1.5 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg shadow-sm focus:ring-primary focus:border-primary transition"
                                >
                                    <option value="">{t('profile.public.allGenders')}</option>
                                    {GENDER_OPTIONS.map(gender => (
                                        <option key={gender} value={gender}>{gender}</option>
                                    ))}
                                </select>
                                {/* Pet / Breeder placement filter */}
<select
    value={placementFilter}
    onChange={(e) => setPlacementFilter(e.target.value)}
    data-tutorial-target="for-sale-placement-filter"
    aria-label={t('audit.publicProfile.salePlacementType')}
    className="p-1.5 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg shadow-sm focus:ring-primary focus:border-primary transition"
>
    <option value="all">{t('marketplace.allPlacementTypes', { defaultValue: 'All placements' })}</option>
    <option value="pet">{t('marketplace.pet', { defaultValue: 'Pet only' })}</option>
    <option value="breeder">{t('marketplace.breeder', { defaultValue: 'Breeder only' })}</option>
    <option value="petBreeder">{t('marketplace.petBreeder', { defaultValue: 'Pet & Breeder' })}</option>
</select>
                            </div>
                        </div>

                        {(forSale.length === 0 && forStud.length === 0) ? (
                            <div className="text-center py-12 text-gray-500 dark:text-dark-text-muted">
                                <Cat size={48} className="mx-auto mb-4 text-gray-300 dark:text-dark-border" />
                                <p>{t('profile.public.noAnimalsMatchTheSelected')}</p>
                            </div>
                        ) : (
                            <>
                                {forSale.length > 0 && (
                                    <div>
                                        <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary mb-3 flex items-center gap-2">
                                            <DollarSign size={16} className="text-green-600 dark:text-green-400" /> {t('profile.public.forSale')} <span className="text-sm font-normal text-gray-400 dark:text-dark-text-muted">({forSale.length})</span>
                                        </h3>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                            {forSale.map(a => <AnimalSaleCard key={a.id_public} animal={a} />)}
                                        </div>
                                    </div>
                                )}
                                {forStud.length > 0 && (
                                    <div>
                                        <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary mb-3 flex items-center gap-2">
                                            <Heart size={16} className="text-purple-500" /> {t('profile.public.availableForStud')} <span className="text-sm font-normal text-gray-400 dark:text-dark-text-muted">({forStud.length})</span>
                                        </h3>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                            {forStud.map(a => <AnimalSaleCard key={a.id_public} animal={a} />)}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                );
            })()}

            {/* {t('audit.publicProfile.infoAndAdoption')} Tab */}
            {activeTab === 'info-adoption' && hasBreederInfo && (
                <div className="space-y-2">
                    {[
                        { key: 'aboutProgram',       label: t('profile.public.info_aboutProgram') },
                        { key: 'adoptionRules',      label: t('profile.public.info_adoptionRules') },
                        { key: 'careRequirements',   label: t('profile.public.info_careRequirements') }, // legacy field
                        { key: 'enclosureCare',      label: t('profile.public.info_enclosureCare') },
                        { key: 'routineCare',        label: t('audit.publicProfile.routineCare') },
                        { key: 'healthGuarantee',    label: t('profile.public.info_healthGuarantee') },
                        { key: 'waitlistInfo',       label: t('profile.public.info_waitlistInfo') },
                        { key: 'pricingNotes',       label: t('profile.public.info_pricingNotes') },
                        { key: 'contactPreferences', label: t('profile.public.info_contactPreferences') },
                    ].filter(f => (freshProfile?.breederInfo?.[f.key] || '').trim()).map(f => {
                        const isOpen = expandedInfoFields.has(f.key);
                        return (
                            <div key={f.key} className="bg-gray-50 dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border overflow-hidden">
                                <button
                                    type="button"
                                    onClick={() => toggleInfoField(f.key)}
                                    className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-dark-surface-hover transition"
                                >
                                    <span className="text-xs font-semibold text-gray-700 dark:text-dark-text-secondary uppercase tracking-wide">{f.label}</span>
                                    {isOpen ? <ChevronUp size={15} className="text-gray-400 dark:text-dark-text-muted shrink-0" /> : <ChevronDown size={15} className="text-gray-400 dark:text-dark-text-muted shrink-0" />}
                                </button>
                                {isOpen && (
                                    <div className="px-4 pb-4 text-gray-800 dark:text-dark-text text-sm leading-relaxed border-t border-gray-200 dark:border-dark-border pt-3"
                                        dangerouslySetInnerHTML={{ __html: renderBreederInfoMarkdown(freshProfile.breederInfo[f.key]) }} />
                                )}
                            </div>
                        );
                    })}
                    {(freshProfile?.breederInfo?.customFields || [])
                        .filter(cf => cf.title?.trim() && cf.value?.trim())
                        .map((cf, idx) => {
                            const key = `custom-${idx}`;
                            const isOpen = expandedInfoFields.has(key);
                            return (
                                <div key={key} className="bg-gray-50 dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => toggleInfoField(key)}
                                        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-dark-surface-hover transition"
                                    >
                                        <span className="text-xs font-semibold text-gray-700 dark:text-dark-text-secondary uppercase tracking-wide">{cf.title}</span>
                                        {isOpen ? <ChevronUp size={15} className="text-gray-400 dark:text-dark-text-muted shrink-0" /> : <ChevronDown size={15} className="text-gray-400 dark:text-dark-text-muted shrink-0" />}
                                    </button>
                                    {isOpen && (
                                        <div className="px-4 pb-4 text-gray-800 dark:text-dark-text text-sm leading-relaxed border-t border-gray-200 dark:border-dark-border pt-3"
                                            dangerouslySetInnerHTML={{ __html: renderBreederInfoMarkdown(cf.value) }} />
                                    )}
                                </div>
                            );
                        })
                    }
                </div>
            )}

            {/* Litters Tab */}
            {activeTab === 'litters' && publicLitters.length > 0 && (() => {
                const formatLitterDate = (d) => d ? new Intl.DateTimeFormat(getDateLocale(), { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(d)) : null;
                // isPlanned flips to false as soon as a litter is marked mated (not only once born),
                // so state must be derived from birthDate/pregnancyDate/matingDate, not isPlanned alone.
                // A pairing's year = the year of its most relevant date (born, else pregnant, else
                // mated, else expected due). Taken from the ISO string so timezones can't shift it.
                const litterYear = (l) => {
                    const d = l.birthDate || l.pregnancyDate || l.matingDate || l.expectedDueDate;
                    const y = d ? String(d).substring(0, 4) : '';
                    return /^\d{4}$/.test(y) ? y : null;
                };
                const inYear = (l) => !litterYearFilter || litterYear(l) === litterYearFilter;
                const showStatus = (key) => !litterStatusFilter || litterStatusFilter === key;
                const plannedOnly = showStatus('planned') ? publicLitters.filter(l => l.isPlanned && !l.pregnancyDate && !isBornLitter(l) && inYear(l)) : [];
                const mated = showStatus('mated') ? publicLitters.filter(l => !l.isPlanned && !!l.matingDate && !l.pregnancyDate && !isBornLitter(l) && inYear(l)) : [];
                const pregnant = showStatus('pregnant') ? publicLitters.filter(l => !!l.pregnancyDate && !isBornLitter(l) && inYear(l)) : [];
                let born = showStatus('born') ? publicLitters.filter(l => isBornLitter(l) && inYear(l)) : [];
                const hasAnyMatch = plannedOnly.length + mated.length + pregnant.length + born.length > 0;
                
                // Years and statuses that actually exist, so the filter menus only offer real options
                const allYears = [...new Set(publicLitters.map(litterYear).filter(Boolean))].sort((a, b) => b - a); // newest first
                const statusOptions = [
                    { key: 'planned', label: t('profile.public.stage_planned'), count: publicLitters.filter(l => l.isPlanned && !l.pregnancyDate && !isBornLitter(l)).length },
                    { key: 'mated', label: t('profile.public.stage_mated'), count: publicLitters.filter(l => !l.isPlanned && !!l.matingDate && !l.pregnancyDate && !isBornLitter(l)).length },
                    { key: 'pregnant', label: t('profile.public.stage_pregnant'), count: publicLitters.filter(l => !!l.pregnancyDate && !isBornLitter(l)).length },
                    { key: 'born', label: t('profile.public.stage_born'), count: publicLitters.filter(l => isBornLitter(l)).length },
                ].filter(o => o.count > 0);
                
                // Filter born litters by selected year
                // (status + year filtering is applied above, to every section)
                // Sort by birthDate newest first
                born = born.sort((a, b) => {
                    if (!a.birthDate && !b.birthDate) return 0;
                    if (!a.birthDate) return 1;
                    if (!b.birthDate) return -1;
                    return new Date(b.birthDate) - new Date(a.birthDate);
                });
                const ParentMiniCard = ({ role, animal }) => {
                    if (!animal) return null;
                    const imgUrl = animal.imageUrl || animal.photoUrl || null;
                    const fullName = formatAnimalDisplayName(animal);
                    const isSire = role === 'Sire';
                    return (
                        <div className="flex-1 flex items-center gap-2 bg-gray-50 dark:bg-dark-surface rounded-lg p-2 border border-gray-100 dark:border-dark-border min-w-0">
                            {imgUrl
                                ? <img src={imgUrl} alt={fullName} className="w-10 h-10 rounded-full object-cover flex-shrink-0 border border-gray-200 dark:border-dark-border" />
                                : <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm font-bold ${isSire ? 'bg-blue-300' : 'bg-pink-300'}`}>{isSire ? <Mars size={16} /> : <Venus size={16} />}</div>
                            }
                            <div className="min-w-0">
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-600 dark:text-dark-text-secondary">{role}</p>
                                <p className="text-xs font-semibold text-gray-800 dark:text-dark-text truncate">{fullName || animal.id_public}</p>
                                {animal.variety && <p className="text-[10px] text-gray-500 dark:text-dark-text-muted truncate">{animal.variety}</p>}
                                <p className="text-[10px] font-mono text-gray-400 dark:text-dark-text-muted">{animal.id_public}</p>
                            </div>
                        </div>
                    );
                };
                const LitterPublicCard = ({ l, isMated, isPregnant }) => (
                    <div className={`bg-white dark:bg-dark-card-bg rounded-xl border p-4 pb-6 space-y-2.5 relative ${isMated ? 'border-sky-300' : isPregnant ? 'border-pink-300' : l.isPlanned ? 'border-indigo-300' : 'border-gray-300 dark:border-dark-text'}`}>
                        {/* First line: centered breeding pair name */}
                        <div className="text-center min-h-[1.25rem] flex items-center justify-center">
                            {l.breedingPairCodeName && (
                                <span className="text-sm font-semibold text-gray-800 dark:text-dark-text">{l.breedingPairCodeName}</span>
                            )}
                        </div>
                        
                        {/* Second line: Sire • Dam mini-cards */}
                        {(l.sireAnimal || l.damAnimal) && (
                            <div className="flex items-center gap-2">
                                <ParentMiniCard role="Sire" animal={l.sireAnimal} />
                                <div className="w-px h-12 bg-gray-200 dark:bg-dark-border flex-shrink-0"></div>
                                <ParentMiniCard role="Dam" animal={l.damAnimal} />
                            </div>
                        )}
                        
                        {/* Visual divider */}
                        <div className="border-t border-gray-200 dark:border-dark-border my-2"></div>
                        
                        {/* Born stats - full width */}
                        {isBornLitter(l) && l.litterSizeBorn != null && (
                            <div className="flex items-center justify-center text-xs">
                                <span className="font-semibold text-gray-700 dark:text-dark-text-secondary">{t('audit.publicProfile.bornCount', { count: l.litterSizeBorn })}</span>
                                {(l.maleCount != null || l.femaleCount != null || l.unknownCount != null) && (
                                    <>
                                        <span className="text-gray-400 dark:text-dark-text-muted mx-2">·</span>
                                        <span>
                                            <span className="text-blue-500 font-semibold">{l.maleCount ?? 0}M</span>
                                            <span className="text-gray-400 dark:text-dark-text-muted mx-0.5">/</span>
                                            <span className="text-pink-500 font-semibold">{l.femaleCount ?? 0}F</span>
                                            <span className="text-gray-400 dark:text-dark-text-muted mx-0.5">/</span>
                                            <span className="text-purple-500 font-semibold">{l.unknownCount ?? 0}U</span>
                                        </span>
                                    </>
                                )}
                            </div>
                        )}
                        
                        {/* Dates - full width centered */}
                        <div className="flex flex-wrap justify-center gap-3 text-xs text-gray-500 dark:text-dark-text-muted">
                            {l.matingDate && <span><span className="font-medium">{l.isPlanned ? t('audit.publicProfile.plannedMating') : t('audit.publicProfile.mated')}</span> {formatLitterDate(l.matingDate)}</span>}
                            {l.expectedDueDate && !isBornLitter(l) && <span><span className="font-medium">{t('profile.public.due')}</span> {formatLitterDate(l.expectedDueDate)}</span>}
                            {l.birthDateUnknown && !l.birthDate && <span><span className="font-medium">{t('profile.public.born')}</span> {t('profile.public.dateUnknown')}</span>}
                            {l.birthDate && <span><span className="font-medium">{t('profile.public.born')}</span> {formatLitterDate(l.birthDate)}{litterAge(l.birthDate) && <span className="ml-1 font-semibold text-blue-600 dark:text-blue-400">~ {litterAge(l.birthDate)}</span>}</span>}
                        </div>

                        {/* Breeder notes on this pairing/litter */}
                        {l.notes && (
                            <p className="text-xs text-gray-600 dark:text-dark-text-secondary italic text-center border-t border-gray-100 dark:border-dark-border pt-2 whitespace-pre-wrap">
                                {l.notes}
                            </p>
                        )}
                        
                        {/* CTL ID - bottom right corner */}
                        {l.litter_id_public && (
                            <div className="absolute bottom-2 right-3 text-[10px] font-mono text-gray-400 dark:text-dark-text-muted">
                                {l.litter_id_public}
                            </div>
                        )}
                    </div>
                );
                return (
                    <div className="space-y-8">
                        {(statusOptions.length > 1 || allYears.length > 1) && (
                            <div className="flex flex-wrap items-center gap-2">
                                {statusOptions.length > 1 && (
                                    <select
                                        value={litterStatusFilter}
                                        onChange={(e) => setLitterStatusFilter(e.target.value)}
                                        aria-label={t('profile.public.filterPairingsByStatus')}
                                        className="px-3 py-1.5 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg shadow-sm focus:ring-primary focus:border-primary transition"
                                    >
                                        <option value="">{t('profile.public.allStatuses')}</option>
                                        {statusOptions.map(o => (
                                            <option key={o.key} value={o.key}>{o.label} ({o.count})</option>
                                        ))}
                                    </select>
                                )}
                                {allYears.length > 1 && (
                                    <select
                                        value={litterYearFilter}
                                        onChange={(e) => setLitterYearFilter(e.target.value)}
                                        aria-label={t('profile.public.filterPairingsByYear')}
                                        className="px-3 py-1.5 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg shadow-sm focus:ring-primary focus:border-primary transition"
                                    >
                                        <option value="">{t('profile.public.allYears')}</option>
                                        {allYears.map(year => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                )}
                                {(litterStatusFilter || litterYearFilter) && (
                                    <button
                                        type="button"
                                        onClick={() => { setLitterStatusFilter(''); setLitterYearFilter(''); }}
                                        className="px-2 py-1.5 text-xs font-medium text-gray-500 dark:text-dark-text-muted hover:text-gray-800 dark:hover:text-dark-text underline"
                                    >
                                        {t('profile.public.clearFilters')}
                                    </button>
                                )}
                            </div>
                        )}
                        {!hasAnyMatch && (
                            <p className="text-center text-sm text-gray-500 dark:text-dark-text-muted py-8">{t('profile.public.noPairingsMatchTheseFilters')}</p>
                        )}
                        {mated.length > 0 && (
                            <div>
                                <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary mb-3 flex items-center gap-2">
                                    <Hourglass size={16} className="text-sky-500" /> {t('profile.public.matedPairings')} <span className="text-sm font-normal text-gray-400 dark:text-dark-text-muted">({mated.length})</span>
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {mated.map(l => <LitterPublicCard key={l._id} l={l} isMated={true} />)}
                                </div>
                            </div>
                        )}
                        {plannedOnly.length > 0 && (
                            <div>
                                <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary mb-3 flex items-center gap-2">
                                    <Calendar size={16} className="text-indigo-500" /> {t('profile.public.plannedPairings')} <span className="text-sm font-normal text-gray-400 dark:text-dark-text-muted">({plannedOnly.length})</span>
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {plannedOnly.map(l => <LitterPublicCard key={l._id} l={l} />)}
                                </div>
                            </div>
                        )}
                        {pregnant.length > 0 && (
                            <div>
                                <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary mb-3 flex items-center gap-2">
                                    <ScanHeart size={16} className="text-pink-500" /> {t('profile.public.pregnantPairings')} <span className="text-sm font-normal text-gray-400 dark:text-dark-text-muted">({pregnant.length})</span>
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {pregnant.map(l => <LitterPublicCard key={l._id} l={l} isPregnant={true} />)}
                                </div>
                            </div>
                        )}
                        {born.length > 0 && (
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary flex items-center gap-2">
                                        <Sparkles size={16} className="text-violet-500" /> {t('profile.public.pastPairings')} <span className="text-sm font-normal text-gray-400 dark:text-dark-text-muted">({born.length})</span>
                                    </h3>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {born.map(l => <LitterPublicCard key={l._id} l={l} />)}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })()}

            {/* Stats Tab */}
            {activeTab === 'stats' && (freshProfile?.showStatsTab ?? true) && (() => {
                // ---- compute stats from existing state ----
                const animalsBySpecies = animals.reduce((acc, a) => {
                    const s = a.species || 'Unspecified';
                    acc[s] = (acc[s] || 0) + 1;
                    return acc;
                }, {});

                const bornLitters = publicLitters.filter(l => isBornLitter(l));
                const plannedLitters = publicLitters.filter(l => l.isPlanned && !l.pregnancyDate && !isBornLitter(l));

                const totalOffspring = bornLitters.reduce((sum, l) => sum + (l.litterSizeBorn ?? 0), 0);

                const littersBySpecies = {};
                const offspringBySpecies = {};
                bornLitters.forEach(l => {
                    const s = l.sireAnimal?.species || l.damAnimal?.species || 'Unspecified';
                    littersBySpecies[s] = (littersBySpecies[s] || 0) + 1;
                    offspringBySpecies[s] = (offspringBySpecies[s] || 0) + (l.litterSizeBorn ?? 0);
                });

                const littersByYear = {};
                const offspringByYear = {};
                bornLitters.forEach(l => {
                    if (!l.birthDate) return;
                    const yr = new Date(l.birthDate).getFullYear().toString();
                    littersByYear[yr] = (littersByYear[yr] || 0) + 1;
                    offspringByYear[yr] = (offspringByYear[yr] || 0) + (l.litterSizeBorn ?? 0);
                });

                const availableForSale = animals.filter(a => a.isForSale).length;
                const availableForStud = animals.filter(a => a.availableForBreeding).length;
                const forSaleOrStud = animals.filter(a => a.isForSale || a.availableForBreeding).length;
                const withBreederStatus = animals.filter(a => a.status === 'Breeder').length;
                const withPetStatus = animals.filter(a => a.status === 'Pet').length;
                const matedLitters = publicLitters.filter(l => !l.isPlanned && !!l.matingDate && !l.pregnancyDate && !isBornLitter(l)).length;
                const pregnantLitters = publicLitters.filter(l => !!l.pregnancyDate && !isBornLitter(l)).length;

                const StatCard = ({ label, value, sub }) => (
                    <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text rounded-xl p-4 flex flex-col gap-1">
                        <span className="text-2xl font-bold text-gray-900 dark:text-dark-text">{value}</span>
                        <span className="text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{label}</span>
                        {sub && <span className="text-xs text-gray-400 dark:text-dark-text-muted">{sub}</span>}
                    </div>
                );

                const BreakdownTable = ({ title, data, sortByValue = true }) => {
                    const entries = sortByValue
                        ? Object.entries(data).sort((a, b) => b[1] - a[1])
                        : Object.entries(data).sort((a, b) => b[0].localeCompare(a[0]));
                    if (!entries.length) return null;
                    const max = Math.max(...entries.map(([, v]) => v));
                    return (
                        <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text rounded-xl p-4">
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-3">{title}</h4>
                            <div className="space-y-2">
                                {entries.map(([key, val]) => (
                                    <div key={key} className="flex items-center gap-3">
                                        <span className="text-xs text-gray-600 dark:text-dark-text-secondary w-28 shrink-0 truncate">{key}</span>
                                        <div className="flex-1 bg-gray-100 dark:bg-dark-surface rounded-full h-2">
                                            <div className="bg-primary h-2 rounded-full" style={{ width: `${max > 0 ? Math.round((val / max) * 100) : 0}%` }} />
                                        </div>
                                        <span className="text-xs font-semibold text-gray-700 dark:text-dark-text-secondary w-6 text-right shrink-0">{val}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                };

                return (
                    <div className="space-y-6">
                        {/* Summary cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <StatCard label={t('profile.public.totalAnimals')} value={animals.length} />
                            <StatCard label={t('profile.public.breederStatus')} value={withBreederStatus} />
                            <StatCard label={t('profile.public.petStatus')} value={withPetStatus} />
                            <StatCard label={t('profile.public.forSaleStud')} value={forSaleOrStud} />
                            <StatCard label={t('profile.public.totalLitters')} value={publicLitters.length} />
                            <StatCard label={t('profile.public.matedPairings')} value={matedLitters} />
                            <StatCard label={t('profile.public.pregnantPairings')} value={pregnantLitters} />
                            <StatCard label={t('profile.public.plannedPairings')} value={plannedLitters.length} />
                            <StatCard label={t('profile.public.totalOffspring')} value={totalOffspring} />
                        </div>

                        {/* Breakdowns */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {Object.keys(animalsBySpecies).length > 1 && (
                                <BreakdownTable title={t('profile.public.animalsBySpecies')} data={animalsBySpecies} />
                            )}
                            {Object.keys(littersBySpecies).length > 1 && (
                                <BreakdownTable title={t('profile.public.pairingsBySpecies')} data={littersBySpecies} />
                            )}
                            {Object.keys(littersByYear).length > 0 && (
                                <BreakdownTable title={t('profile.public.pairingsByYear')} sortByValue={false} data={littersByYear} />
                            )}
                            {Object.keys(offspringByYear).length > 0 && (
                                <BreakdownTable title={t('profile.public.offspringByYear')} sortByValue={false} data={offspringByYear} />
                            )}
                            {Object.keys(offspringBySpecies).length > 1 && (
                                <BreakdownTable title={t('profile.public.offspringBySpecies')} data={offspringBySpecies} />
                            )}
                        </div>

                        {animals.length === 0 && publicLitters.length === 0 && (
                            <div className="text-center py-12 text-gray-400 dark:text-dark-text-muted">
                                <p className="text-sm">{t('profile.public.noPublicDataAvailableYet')}</p>
                            </div>
                        )}
                    </div>
                );
            })()}

            {/* Ratings Tab */}
            {activeTab === 'ratings' && (() => {
                const maxDist = Math.max(...Object.values(ratingData.distribution), 1);

                return (
                    <div className="space-y-6">
                        {/* Aggregate */}
                        {ratingData.count > 0 ? (
                            <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text rounded-xl p-5 flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                                {/* Big average */}
                                <div className="flex flex-col items-center gap-1 shrink-0">
                                    <span className="text-5xl font-bold text-gray-900 dark:text-dark-text">{ratingData.average.toFixed(1)}</span>
                                    <div className="flex gap-0.5">
                                        {[1,2,3,4,5].map(n => (
                                            <Star key={n} size={20} className={`inline-block align-middle ${n <= Math.round(ratingData.average) ? 'fill-current text-amber-400' : 'text-gray-200 dark:text-dark-border'}`} />
                                        ))}
                                    </div>
                                    <span className="text-xs text-gray-400 dark:text-dark-text-muted">{t('audit.publicProfile.ratingCount', { count: ratingData.count })}</span>
                                </div>
                                {/* Distribution bars */}
                                <div className="flex-1 space-y-1.5 w-full">
                                    {[5,4,3,2,1].map(n => (
                                        <div key={n} className="flex items-center gap-2">
                                            <span className="text-xs text-gray-500 dark:text-dark-text-muted w-3 shrink-0">{n}</span>
                                            <Star size={12} className="inline-block align-middle fill-current text-amber-400 flex-shrink-0" />
                                            <div className="flex-1 bg-gray-100 dark:bg-dark-surface rounded-full h-2">
                                                <div
                                                    className="bg-amber-400 h-2 rounded-full transition-all"
                                                    style={{ width: `${Math.round(((ratingData.distribution[n] || 0) / maxDist) * 100)}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-gray-400 dark:text-dark-text-muted w-4 text-right shrink-0">{ratingData.distribution[n] || 0}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-400 dark:text-dark-text-muted">
                                <p className="mb-2 flex justify-center"><Star size={32} className="text-gray-200 dark:text-dark-border" /></p>
                                <p className="text-sm">{t('profile.public.noRatingsYet')}</p>
                            </div>
                        )}

                        {/* Rate / Edit form */}
                        {canRate && (
                            <div className="bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl p-4 space-y-3">
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">
                                    {myRating ? t('profile.public.editYourRating') : t('profile.public.rateThisUser')}
                                </h4>
                                <RatingStarRow
                                    score={ratingForm.score}
                                    interactive
                                    onSelect={(n) => setRatingForm(prev => ({ ...prev, score: n }))}
                                />
                                <textarea
                                    value={ratingForm.comment}
                                    onChange={(e) => setRatingForm(prev => ({ ...prev, comment: e.target.value.slice(0, 500) }))}
                                    placeholder={t('profile.public.optionalCommentMax500Characters')}
                                    rows={3}
                                    className="w-full p-2.5 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg text-sm resize-none focus:ring-primary focus:border-primary transition"
                                />
                                {ratingError && (
                                    <p className="text-xs text-red-500 dark:text-red-400 font-medium">{ratingError}</p>
                                )}
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={handleSubmitRating}
                                        disabled={!ratingForm.score || submittingRating}
                                        className="px-4 py-2 bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black text-sm font-semibold rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        {submittingRating ? t('profile.public.saving') : (myRating ? t('profile.public.updateRating') : t('profile.public.submitRating'))}
                                    </button>
                                    {myRating && (
                                        <button
                                            type="button"
                                            onClick={handleDeleteRating}
                                            disabled={submittingRating}
                                            className="px-4 py-2 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-300 text-sm font-semibold rounded-lg border border-red-200 dark:border-red-700/60 transition disabled:opacity-40"
                                        >
                                            {t('profile.public.remove')}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                        {!authToken && (
                            <p className="text-center text-sm text-gray-400 dark:text-dark-text-muted">{t('profile.public.signInToLeaveA')}</p>
                        )}

                        {/* Reviews list */}
                        {ratingData.ratings.length > 0 && (
                            <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('profile.public.recentReviews')}</h4>
                                {ratingData.ratings.map((r, i) => (
                                    <div key={i} className="bg-white dark:bg-dark-card-bg border border-gray-100 dark:border-dark-border rounded-xl p-4 space-y-1.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <div className="flex gap-0.5">
                                                    {[1,2,3,4,5].map(n => (
                                                        <Star key={n} size={14} className={`inline-block align-middle ${n <= r.score ? 'fill-current text-amber-400' : 'text-gray-200 dark:text-dark-border'}`} />
                                                    ))}
                                                </div>
                                                <span className="text-xs font-semibold text-gray-700 dark:text-dark-text-secondary">{r.raterName || r.raterId_public}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-400 dark:text-dark-text-muted shrink-0">
                                                    {new Intl.DateTimeFormat(getDateLocale(), { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(r.createdAt))}
                                                </span>
                                                {isModOrAdmin && (
                                                    <button
                                                        onClick={() => handleModRemoveRating(r._id)}
                                                        disabled={removingRatingId === r._id}
                                                        className="text-xs px-2 py-0.5 rounded bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-700/60 hover:bg-red-100 dark:hover:bg-red-900/40 transition disabled:opacity-40"
                                                        title={t('profile.public.removeThisRatingModerator')}
                                                    >
                                                        {removingRatingId === r._id ? 'X' : t('animals.ui.remove')}
                                                    </button>
                                                )}
                                                {authToken && r.raterId_public !== currentUserIdPublic && !isModOrAdmin && (
                                                    <button
                                                        onClick={() => { setReportingRating(r); setReportRatingReason(''); }}
                                                        className="text-xs px-2 py-0.5 rounded bg-gray-50 dark:bg-dark-surface text-gray-500 dark:text-dark-text-muted border border-gray-200 dark:border-dark-border hover:bg-gray-100 dark:hover:bg-dark-surface-hover transition"
                                                        title={t('profile.public.reportThisRating')}
                                                    >
                                                        {t('profile.public.report')}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        {r.comment?.trim() && (
                                            <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">{r.comment}</p>
                                        )}
                                        {reportRatingSuccess === r._id && (
                                            <p className="text-xs text-green-600 dark:text-green-400 font-medium">{t('profile.public.reportSubmittedThankYou')}</p>
                                        )}
                                        {reportingRating?._id === r._id && (
                                            <div className="mt-2 space-y-2 border-t border-gray-100 dark:border-dark-border pt-2">
                                                <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary">{t('profile.public.whyAreYouReportingThis')}</p>
                                                <textarea
                                                    value={reportRatingReason}
                                                    onChange={(e) => setReportRatingReason(e.target.value.slice(0, 500))}
                                                    placeholder={t('profile.public.describeTheIssueRequired')}
                                                    rows={2}
                                                    className="w-full p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg text-xs resize-none focus:ring-primary focus:border-primary"
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleReportRating(r._id)}
                                                        disabled={!reportRatingReason.trim() || reportRatingLoading}
                                                        className="px-3 py-1 bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black text-xs font-semibold rounded-lg transition disabled:opacity-40"
                                                    >
                                                        {reportRatingLoading ? t('audit.publicProfile.submitting') : t('reports.ui.submitReport')}
                                                    </button>
                                                    <button
                                                        onClick={() => { setReportingRating(null); setReportRatingReason(''); }}
                                                        className="px-3 py-1 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-600 dark:text-dark-text-secondary text-xs font-semibold rounded-lg transition"
                                                    >
                                                        {t('profile.public.cancel')}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            })()}
        </div>
        </>
    );
};

// ==================== DETAIL VIEW TEMPLATE HOOK ====================
// Custom hook for template-aware labels in all detail views

export { QRModal };
export default PublicProfileView;
