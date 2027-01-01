import { serverMessage } from '../../utils/serverMessage';
import { getDateLocale } from '../../utils/dateLocale';
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import i18n from '../../i18n';
import apiClient from '../../utils/apiClient';
import { compressImageToMaxSize as compressImageToMaxSizeShared } from '../../utils/imageCompression';
import { NavLink, useLocation } from 'react-router-dom';
import {
    AlertTriangle, ArrowLeft, Check, CheckCircle, ChevronDown, ChevronUp,
    Download, Eye, EyeOff, FileText, Flame, Gem, Globe, Loader2, Mail, Pencil, Plus, Save,
    Search, Settings, Star, TableOfContents, Trash2, Upload, User, X
} from 'lucide-react';
import { BreederDirectorySettings } from '../PublicProfile/BreederDirectory';
import InfoButton from '../shared/InfoButton';
import { isPushSupported, getPushPermission, subscribeToPush, unsubscribeFromPush, isSubscribedOnThisDevice } from '../../utils/pushNotifications';
import { Capacitor } from '@capacitor/core';
import { registerNativePush, isNativePushGranted } from '../../utils/nativePush';
import { breedingLineTextStyle, breedingLineGlyph } from '../../utils/breedingLineColor';
import { API_BASE_URL } from '../../utils/apiConfig';
import { getCountryName, US_STATES, getStateName } from '../../utils/locationUtils';
import { downloadBlob } from '../../utils/nativeDownload';
import MedicationReminderSettings from './MedicationReminderSettings';
import TableImport from './TableImport';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';

// Lesson ids for the Settings page-header info button, keyed by tab id. The visible hint text lives in the
// profile.edit.tabInfo.<tabId> keys and is rendered inside the component, so it follows the language.
const SETTINGS_TAB_INFO = {
    'profile': { lessonId: 'settings-profile' },
    'info-adoption': { lessonId: 'settings-info-adoption' },
    'directory': { lessonId: 'settings-directory' },
    'ratings': { lessonId: 'settings-ratings' },
    'breeding-lines': { lessonId: 'settings-breeding-lines' },
    'appearance-options': { lessonId: 'settings-appearance-options' },
    'data': { lessonId: 'settings-data-portability' },
    'account': { lessonId: 'settings-account' },
};

const COUNTRY_CODES = ['US','CA','GB','AU','NZ','DE','FR','IT','HU','ES','NL','SE','NO','DK','CH','BE','AT','PL','CZ','IE','PT','GR','RU','JP','KR','CN','IN','BR','MX','ZA','SG','HK','MY','TH'];
const STATUS_OPTIONS = ['Pet', 'Growout', 'Breeder', 'Available', 'Booked', 'Retired', 'Deceased', 'Culled', 'Rehomed', 'Unknown']; 
const DEFAULT_SPECIES_OPTIONS = ['Fancy Mouse', 'Fancy Rat', 'Russian Dwarf Hamster', 'Campbells Dwarf Hamster', 'Chinese Dwarf Hamster', 'Syrian Hamster', 'Guinea Pig'];

// Helper function to get flag class from country code (for flag-icons library)
const getCountryFlag = (countryCode) => {
    if (!countryCode || countryCode.length !== 2) return '';
    return `fi fi-${countryCode.toLowerCase()}`;
};

const getCurrencySymbol = (currencyCode) => {
    const currencySymbols = {
        'USD': '$', 'EUR': '€', 'GBP': '£', 'JPY': '¥', 'CNY': '¥', 'KRW': '₩',
        'CAD': 'C$', 'AUD': 'A$', 'CHF': 'CHF', 'SEK': 'kr', 'NOK': 'kr', 'DKK': 'kr',
        'PLN': 'zł', 'CZK': 'Kč', 'HUF': 'Ft', 'RON': 'lei', 'BGN': 'лв', 'HRK': 'kn',
        'RUB': '₽', 'UAH': '₴', 'TRY': '₺', 'ILS': '₪', 'AED': 'د.إ', 'SAR': '﷼',
        'INR': '₹', 'PKR': '₨', 'BDT': '৳', 'LKR': 'Rs', 'THB': '฿', 'VND': '₫',
        'IDR': 'Rp', 'MYR': 'RM', 'SGD': 'S$', 'PHP': '₱', 'HKD': 'HK$', 'TWD': 'NT$',
        'NZD': 'NZ$', 'ZAR': 'R', 'EGP': 'E£', 'NGN': '₦', 'KES': 'Sh', 'GHS': '₵',
        'BRL': 'R$', 'ARS': '$', 'CLP': '$', 'COP': '$', 'PEN': 'S/', 'MXN': '$'
    };
    return currencySymbols[currencyCode] || currencyCode || '';
};

// Helper function to get donation badge for a user
const getDonationBadge = (user) => {
    if (!user) return null;
    
    const now = new Date();
    
    // Check for monthly subscription (diamond badge)
    if (user.monthlyDonationActive) {
        return {
            type: 'diamond',
            icon: <Gem size={16} />,
            title: i18n.t('profile.edit.monthlySupporter'),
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
                title: i18n.t('profile.edit.recentSupporter'),
                className: 'bg-gradient-to-r from-green-400 to-blue-500 text-white'
            };
        }
    }
    
    return null;
};

// Donation Badge Component
const DonationBadge = ({ user, badge: badgeProp, size = 'sm' }) => {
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

const ProfileImagePlaceholder = ({ url, onFileChange, disabled }) => {
    const { t } = useTranslation();
    return (
    <div className="flex flex-col items-center space-y-3">
        <div 
            className="w-24 h-24 bg-gray-200 dark:bg-dark-surface rounded-lg flex items-center justify-center text-gray-500 dark:text-dark-text-muted overflow-hidden shadow-inner cursor-pointer" 
            onClick={() => !disabled && document.getElementById('profileImageInput').click()}
        >
            {url ? (
                <img src={url} alt={t('profile.edit.profile')} className="w-full h-full object-cover" />
            ) : (
                <User size={50} />
            )}
        </div>
        <input 
            id="profileImageInput" 
            type="file" 
            accept="image/*" 
            hidden 
            onChange={onFileChange} 
            disabled={disabled}
        />
        <button 
            type="button" 
            onClick={() => !disabled && document.getElementById('profileImageInput').click()}
            disabled={disabled}
            className="text-sm text-primary hover:text-primary-dark transition duration-150 disabled:opacity-50"
        >
            {url ? t('profile.edit.changeImage') : t('profile.edit.uploadImage')}
        </button>
    </div>
    );
};

const FormattedTextarea = ({ value, onChange, rows, maxLength, placeholder, disabled, className }) => {
    const { t } = useTranslation();
    const taRef = useRef(null);
    const applyFormat = (prefix, suffix) => {
        const ta = taRef.current;
        if (!ta) return;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const selected = value.slice(start, end);
        const newValue = value.slice(0, start) + prefix + selected + suffix + value.slice(end);
        onChange({ target: { value: newValue } });
        requestAnimationFrame(() => {
            if (!taRef.current) return;
            taRef.current.focus();
            taRef.current.setSelectionRange(start + prefix.length, end + prefix.length);
        });
    };
    return (
        <div>
            <div className="flex gap-1 mb-1.5">
                <button type="button" disabled={disabled}
                    onMouseDown={(e) => { e.preventDefault(); applyFormat('**', '**'); }}
                    className="px-2 py-0.5 text-xs font-bold border border-gray-300 dark:border-dark-text rounded bg-white dark:bg-dark-card-bg hover:bg-gray-100 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text disabled:opacity-40 transition leading-5"
                    title={t('profile.edit.boldText')}
                >B</button>
                <button type="button" disabled={disabled}
                    onMouseDown={(e) => { e.preventDefault(); applyFormat('*', '*'); }}
                    className="px-2 py-0.5 text-xs italic border border-gray-300 dark:border-dark-text rounded bg-white dark:bg-dark-card-bg hover:bg-gray-100 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text disabled:opacity-40 transition leading-5"
                    title={t('profile.edit.italicText')}
                >I</button>
            </div>
            <textarea ref={taRef} value={value} onChange={onChange} rows={rows} maxLength={maxLength}
                placeholder={placeholder} disabled={disabled} className={className} />
        </div>
    );
};

const ProfileEditForm = ({ userProfile, showModalMessage, onSaveSuccess, onCancel, onLogout, authToken, breedingLineDefs = [], animalBreedingLines = {}, setAnimalBreedingLines, saveBreedingLineDefs, toggleAnimalBreedingLine, BL_PRESETS_APP = [] }) => {
    const { t } = useTranslation();
    
    const [personalName, setPersonalName] = useState(userProfile.personalName);
    const [breederName, setBreederName] = useState(userProfile.breederName || '');
    const [showPersonalName, setShowPersonalName] = useState(userProfile.showPersonalName ?? true); 
    const [showBreederName, setShowBreederName] = useState(userProfile.showBreederName ?? false); 
    const [websiteURL, setWebsiteURL] = useState(userProfile.websiteURL || '');
    const [showWebsiteURL, setShowWebsiteURL] = useState(userProfile.showWebsiteURL ?? false);
    const [socialMediaURL, setSocialMediaURL] = useState(userProfile.socialMediaURL || '');
    const [showSocialMediaURL, setShowSocialMediaURL] = useState(userProfile.showSocialMediaURL ?? false);
    const [showEmailPublic, setShowEmailPublic] = useState(userProfile.showEmailPublic ?? false); 
    const [showGeneticCodePublic, setShowGeneticCodePublic] = useState(userProfile.showGeneticCodePublic ?? false);
    const [showRemarksPublic, setShowRemarksPublic] = useState(userProfile.showRemarksPublic ?? false);
    const [bio, setBio] = useState(userProfile.bio || '');
    const [showBio, setShowBio] = useState(userProfile.showBio ?? true);
    const [showStatsTab, setShowStatsTab] = useState(userProfile.showStatsTab ?? true);
    const [profilePublic, setProfilePublic] = useState(userProfile.profilePublic ?? true);
    const [allowMessages, setAllowMessages] = useState(userProfile.allowMessages === undefined ? true : !!userProfile.allowMessages);
    const [emailDigest, setEmailDigest] = useState(userProfile.emailDigest || 'none');
    const [showReadReceipts, setShowReadReceipts] = useState(userProfile.showReadReceipts !== false);
    const [emailNotificationPreference, setEmailNotificationPreference] = useState(userProfile.emailNotificationPreference || 'none');
    const [isNativePlatform] = useState(() => Capacitor.isNativePlatform());
    const [pushSupported] = useState(() => isNativePlatform || isPushSupported());
    const [pushSubscribed, setPushSubscribed] = useState(false);
    const [pushBusy, setPushBusy] = useState(false);
    const [pushCategories, setPushCategories] = useState([]);
    const [pushPreferences, setPushPreferences] = useState(userProfile.pushCategoryPreferences || {});
    const [country, setCountry] = useState(userProfile.country || '');
    const [usState, setUsState] = useState(userProfile.state || '');
    const [breederInfoOpen, setBreederInfoOpen] = useState(false);
    const [breederInfoLoading, setBreederInfoLoading] = useState(false);
    const resolveBreederInfoFromProfile = (profile) => ({
        aboutProgram:       profile?.breederInfo?.aboutProgram       || '',
        adoptionRules:      profile?.breederInfo?.adoptionRules      || '',
        enclosureCare:      profile?.breederInfo?.enclosureCare      || '',
        routineCare:        profile?.breederInfo?.routineCare        || '',
        healthGuarantee:    profile?.breederInfo?.healthGuarantee    || '',
        waitlistInfo:       profile?.breederInfo?.waitlistInfo       || '',
        pricingNotes:       profile?.breederInfo?.pricingNotes       || '',
        contactPreferences: profile?.breederInfo?.contactPreferences || '',
        customFields:       Array.isArray(profile?.breederInfo?.customFields) ? profile.breederInfo.customFields : [],
    });

    const [breederInfo, setBreederInfo] = useState(resolveBreederInfoFromProfile(userProfile));
    const breederInfoProfileRef = useRef(resolveBreederInfoFromProfile(userProfile));

    // Keep allowMessages in sync if userProfile updates (e.g., after save or refetch)
    useEffect(() => {
        const next = userProfile.allowMessages === undefined ? true : !!userProfile.allowMessages;
        setAllowMessages(next);
        // Also sync email notification preference and country
        setEmailNotificationPreference(userProfile.emailNotificationPreference || 'none');
        setCountry(userProfile.country || '');
        setUsState(userProfile.country === 'US' ? (userProfile.state || '') : '');
    }, [userProfile.allowMessages, userProfile.emailNotificationPreference, userProfile.country, userProfile.state]);

    useEffect(() => {
        const nextBreederInfo = resolveBreederInfoFromProfile(userProfile);
        const prevBreederInfo = breederInfoProfileRef.current;
        const nextCustomFields = JSON.stringify(nextBreederInfo.customFields || []);
        const prevCustomFields = JSON.stringify(prevBreederInfo.customFields || []);
        const hasProfileChanged =
            nextBreederInfo.aboutProgram !== prevBreederInfo.aboutProgram ||
            nextBreederInfo.adoptionRules !== prevBreederInfo.adoptionRules ||
            nextBreederInfo.enclosureCare !== prevBreederInfo.enclosureCare ||
            nextBreederInfo.routineCare !== prevBreederInfo.routineCare ||
            nextBreederInfo.healthGuarantee !== prevBreederInfo.healthGuarantee ||
            nextBreederInfo.waitlistInfo !== prevBreederInfo.waitlistInfo ||
            nextBreederInfo.pricingNotes !== prevBreederInfo.pricingNotes ||
            nextBreederInfo.contactPreferences !== prevBreederInfo.contactPreferences ||
            nextCustomFields !== prevCustomFields;

        if (hasProfileChanged) {
            breederInfoProfileRef.current = nextBreederInfo;
            setBreederInfo(nextBreederInfo);
        }
    }, [userProfile]);
    

    const [profileImageFile, setProfileImageFile] = useState(null); 
    const [profileImageURL, setProfileImageURL] = useState(
        userProfile.profileImage || userProfile.profileImageUrl || userProfile.imageUrl || userProfile.avatarUrl || userProfile.avatar || userProfile.profile_image || null
    ); 
    const [profileLoading, setProfileLoading] = useState(false);

    // Keep local preview in sync when parent `userProfile` updates (e.g., after save)
    useEffect(() => {
        const img = userProfile.profileImage || userProfile.profileImageUrl || userProfile.imageUrl || userProfile.avatarUrl || userProfile.avatar || userProfile.profile_image || null;
        setProfileImageURL(img);
    }, [userProfile]);

    const [email, setEmail] = useState(userProfile.email);
    const [recoveryEmail, setRecoveryEmail] = useState(userProfile.recoveryEmail || '');
    const [recoveryEmailVerified, setRecoveryEmailVerified] = useState(!!userProfile.recoveryEmailVerified);
    const [recoveryEmailCode, setRecoveryEmailCode] = useState('');
    const [recoveryEmailPending, setRecoveryEmailPending] = useState(false);
    const [recoveryEmailPassword, setRecoveryEmailPassword] = useState('');
    const [recoveryEmailLoading, setRecoveryEmailLoading] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [securityLoading, setSecurityLoading] = useState(false);
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [myReceivedRatings, setMyReceivedRatings] = useState(null);
    const [myReceivedRatingsLoading, setMyReceivedRatingsLoading] = useState(false);

    // Appearance dropdown options (e.g. Color) user-added values, viewable/removable here
    const [appearanceOptions, setAppearanceOptions] = useState([]);
    const [appearanceOptionsLoading, setAppearanceOptionsLoading] = useState(false);
    const [appearanceOptionDeletingId, setAppearanceOptionDeletingId] = useState(null);
    const [appearanceOptionSavingId, setAppearanceOptionSavingId] = useState(null);
    const [aoSpecies, setAoSpecies] = useState('');
    const [aoField, setAoField] = useState('');
    const [aoSearch, setAoSearch] = useState('');
    const [editingOptionId, setEditingOptionId] = useState(null);
    const [editingValue, setEditingValue] = useState('');

    // Breeding lines local draft state (not saved until user clicks Save)
    const [localBLDefs, setLocalBLDefs] = useState(breedingLineDefs);
    const [blSaving, setBlSaving] = useState(false);
    const [blSaved, setBlSaved] = useState(false);
    const [blDeletingId, setBlDeletingId] = useState(null);
    useEffect(() => { setLocalBLDefs(breedingLineDefs); }, [breedingLineDefs]);

    const handleDeleteBreedingLine = async (lineId, idx) => {
        const line = localBLDefs.find(l => l.id === lineId);
        if (!line || !line.name) return;
        if (!window.confirm(t('profile.edit.deleteLineConfirm', { name: line.name }))) {
            return;
        }
        setBlDeletingId(lineId);
        try {
            const resetDefs = localBLDefs.map((l, i) => i === idx ? { id: lineId, name: '', color: BL_PRESETS_APP[idx] || l.color, enabled: true } : l);
            const cleanedAssignments = Object.fromEntries(
                Object.entries(animalBreedingLines).map(([animalId, lineIds]) => [animalId, (Array.isArray(lineIds) ? lineIds : []).filter(id => id !== lineId)])
            );
            await saveBreedingLineDefs(resetDefs, cleanedAssignments);
            setAnimalBreedingLines?.(cleanedAssignments);
            setLocalBLDefs(resetDefs);
            showModalMessage?.(t('profile.edit.success'), `Breeding line "${line.name}" has been deleted and unassigned from all animals.`);
        } catch (error) {
            console.error('Error deleting breeding line:', error);
            showModalMessage?.(t('profile.edit.error'), t('profile.edit.failedToDeleteBreedingLine'));
        } finally {
            setBlDeletingId(null);
        }
    };

    const handleDeleteAppearanceOption = async (option) => {
        if (!window.confirm(t('profile.edit.removeOptionConfirm', { value: option.value, species: option.species, field: option.field }))) {
            return;
        }
        setAppearanceOptionDeletingId(option._id);
        try {
            await apiClient.delete(`/appearance-options/${option._id}`);
            setAppearanceOptions(prev => prev.filter(o => o._id !== option._id));
        } catch (error) {
            showModalMessage(t('profile.edit.error'), error.response?.data?.message || t('profile.edit.failedToRemoveOption'));
        } finally {
            setAppearanceOptionDeletingId(null);
        }
    };

    const location = useLocation();
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const activeTab = pathSegments[pathSegments.length - 1] === 'settings' ? 'profile' : pathSegments[pathSegments.length - 1];
    const [dangerZoneOpen, setDangerZoneOpen] = useState(false);

    useEffect(() => {
        if (activeTab !== 'ratings' || !userProfile?.id_public) return;
        setMyReceivedRatingsLoading(true);
        apiClient.get(`/public/ratings/${userProfile.id_public}`)
            .then(r => setMyReceivedRatings(r.data))
            .catch(() => setMyReceivedRatings({ ratings: [], average: 0, count: 0 }))
            .finally(() => setMyReceivedRatingsLoading(false));
    }, [activeTab, userProfile?.id_public]);

    useEffect(() => {
        if (activeTab !== 'appearance-options') return;
        setAppearanceOptionsLoading(true);
        apiClient.get('/appearance-options')
            .then(r => setAppearanceOptions(r.data || []))
            .catch(() => setAppearanceOptions([]))
            .finally(() => setAppearanceOptionsLoading(false));
    }, [activeTab]);

    useEffect(() => {
        if (activeTab !== 'data') return;
        apiClient.get('/species')
            .then(r => setZeSpeciesList(Array.isArray(r.data) ? r.data : []))
            .catch(() => {});
    }, [activeTab]);

    useEffect(() => {
        if (activeTab !== 'profile' || !pushSupported) return;
        (isNativePlatform ? isNativePushGranted() : isSubscribedOnThisDevice()).then(setPushSubscribed).catch(() => {});
        apiClient.get('/push/preferences')
            .then(r => {
                setPushCategories(r.data.categories || []);
                setPushPreferences(r.data.preferences || {});
            })
            .catch(() => {});
    }, [activeTab, pushSupported, isNativePlatform, API_BASE_URL, authToken]);

    const handleTogglePushEnabled = async () => {
        setPushBusy(true);
        try {
            if (isNativePlatform) {
                // OS permission can't be revoked in-app once granted only offer the enable path here.
                if (!pushSubscribed) {
                    await registerNativePush();
                    setPushSubscribed(await isNativePushGranted());
                }
            } else if (pushSubscribed) {
                await unsubscribeFromPush(authToken, API_BASE_URL);
                setPushSubscribed(false);
            } else {
                await subscribeToPush(authToken, API_BASE_URL);
                setPushSubscribed(true);
            }
        } catch (err) {
            showModalMessage(t('profile.edit.error'), err.message || t('profile.edit.failedToUpdatePushNotification'));
        } finally {
            setPushBusy(false);
        }
    };

    const handleTogglePushCategory = async (categoryId, value) => {
        setPushPreferences(prev => ({ ...prev, [categoryId]: value }));
        try {
            await apiClient.put('/push/preferences', { [categoryId]: value });
        } catch (err) {
            setPushPreferences(prev => ({ ...prev, [categoryId]: !value }));
            showModalMessage(t('profile.edit.error'), t('profile.edit.failedToSaveThatPreference'));
        }
    };

    // Data Portability Export
    const [exportSections, setExportSections] = useState({ animals: true, litters: true, enclosures: true, supplies: true, budget: true, shows: true });
    const [exportFormat, setExportFormat] = useState('json');
    const [exportIncludeArchived, setExportIncludeArchived] = useState(false);
    const [exportIncludeSold, setExportIncludeSold] = useState(false);
    const [exportEmbedImages, setExportEmbedImages] = useState(false);
    const [exportLoading, setExportLoading] = useState(false);

    // Data Portability Import
    const [importFile, setImportFile] = useState(null);

    // ZooEasy Import
    const [zeAnimalsFile, setZeAnimalsFile] = useState(null);
    const [zePairsFile, setZePairsFile] = useState(null);
    const [zeSpecies, setZeSpecies] = useState('');
    const [zeNewSpeciesName, setZeNewSpeciesName] = useState('');
    const [zeAddingSpecies, setZeAddingSpecies] = useState(false);
    const [zePreview, setZePreview] = useState(null);
    const [zeConflictResolutions, setZeConflictResolutions] = useState({});
    const [zeLoading, setZeLoading] = useState(false);
    const [zeConfirmLoading, setZeConfirmLoading] = useState(false);
    const [zeResult, setZeResult] = useState(null);
    const [zeSelectedAnimals, setZeSelectedAnimals] = useState(() => new Set());
    const [zeSelectedLitters, setZeSelectedLitters] = useState(() => new Set());
    const [zeManualMappings, setZeManualMappings] = useState({});
    const [zeMappingSearch, setZeMappingSearch] = useState({ regNum: null, query: '', results: [], loading: false });
    const [zeSpeciesList, setZeSpeciesList] = useState([]);

    // Kintraks Import
    const [ktkAnimalsFile, setKtkAnimalsFile] = useState(null);
    const [ktkBreedingFile, setKtkBreedingFile] = useState(null);
    const [ktkSpecies, setKtkSpecies] = useState('');
    const [ktkNewSpeciesName, setKtkNewSpeciesName] = useState('');
    const [ktkAddingSpecies, setKtkAddingSpecies] = useState(false);
    const [ktkPreview, setKtkPreview] = useState(null);
    const [ktkConflictResolutions, setKtkConflictResolutions] = useState({});
    const [ktkLoading, setKtkLoading] = useState(false);
    const [ktkConfirmLoading, setKtkConfirmLoading] = useState(false);
    const [ktkResult, setKtkResult] = useState(null);
    const [ktkSelectedAnimals, setKtkSelectedAnimals] = useState(() => new Set());
    const [ktkSelectedLitters, setKtkSelectedLitters] = useState(() => new Set());
    const [ktkManualMappings, setKtkManualMappings] = useState({});
    const [ktkMappingSearch, setKtkMappingSearch] = useState({ registration: null, query: '', results: [], loading: false });
    const [ktkLitterMappings, setKtkLitterMappings] = useState({});
    const [ktkLitterMappingSearch, setKtkLitterMappingSearch] = useState({ litterIndex: null, side: null, query: '', results: [], loading: false });

    const [importPreview, setImportPreview] = useState(null);
    const [importConflictResolutions, setImportConflictResolutions] = useState({});
    const [importLoading, setImportLoading] = useState(false);
    const [importConfirmLoading, setImportConfirmLoading] = useState(false);
    const [importResult, setImportResult] = useState(null);
    const [importSectionActions, setImportSectionActions] = useState({});
    const [importConflictsExpanded, setImportConflictsExpanded] = useState({});

    // SimpleBreed Import
    const [sbUrl, setSbUrl] = useState('');
    const [sbPreviewLoading, setSbPreviewLoading] = useState(false);
    const [sbPreview, setSbPreview] = useState(null); // { animals: [...], profileUrl }
    const [sbSelectedIds, setSbSelectedIds] = useState(() => new Set());
    const [sbConflictResolutions, setSbConflictResolutions] = useState({}); // { sbId: 'skip'|'import_anyway' }
    const [sbManualMappings, setSbManualMappings] = useState({}); // { sbId: { id_public, name } }
    const [sbMappingSearch, setSbMappingSearch] = useState({ sbId: null, query: '', results: [], loading: false });
    const [sbSpeciesOverrides, setSbSpeciesOverrides] = useState({}); // { sbId: 'species' } for animals where SB couldn't determine species
    const [sbFavoriteSpecies, setSbFavoriteSpecies] = useState(() => {
        try { return JSON.parse(localStorage.getItem('speciesFavorites') || '[]'); } catch { return []; }
    });
    useEffect(() => {
        const onFavChange = (e) => setSbFavoriteSpecies(e.detail || []);
        window.addEventListener('speciesFavoritesChanged', onFavChange);
        return () => window.removeEventListener('speciesFavoritesChanged', onFavChange);
    }, []);
    const [sbImportLoading, setSbImportLoading] = useState(false);
    const [sbResult, setSbResult] = useState(null);

    const handleImageChange = async (e) => {
        if (e.target.files && e.target.files[0]) {
            const original = e.target.files[0];
            try {
                const compressedBlob = await compressImageToMaxSizeShared(original, 200 * 1024, { maxWidth: 1200, maxHeight: 1200, startQuality: 0.85 });
                const mime = compressedBlob.type || original.type;
                const baseName = original.name.replace(/\.[^/.]+$/, '');
                const ext = mime === 'image/png' ? '.png' : '.jpg';
                const compressedFile = new File([compressedBlob], `${baseName}${ext}`, { type: mime });
                if (compressedBlob.size > 200 * 1024) {
                    showModalMessage(t('profile.edit.imageCompression'), t('profile.edit.imageWasCompressedButRemains'));
                }
                setProfileImageFile(compressedFile);
                setProfileImageURL(URL.createObjectURL(compressedFile));
            } catch (err) {
                console.warn('Profile image compression failed, using original file', err);
                setProfileImageFile(original);
                setProfileImageURL(URL.createObjectURL(original));
            }
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setProfileLoading(true);
        
        const payload = {
            personalName: personalName,
            breederName: breederName || null,
            showPersonalName: showPersonalName,
            showBreederName: showBreederName,
            websiteURL: websiteURL || null,
            showWebsiteURL: websiteURL ? showWebsiteURL : false,
            socialMediaURL: socialMediaURL || null,
            showSocialMediaURL: socialMediaURL ? showSocialMediaURL : false,
            showEmailPublic: showEmailPublic,
            showGeneticCodePublic: showGeneticCodePublic,
            showRemarksPublic: showRemarksPublic,
            bio: bio || null,
            showBio: bio ? showBio : true,
            showStatsTab: showStatsTab,
            profilePublic,
            allowMessages: allowMessages,
            showReadReceipts: showReadReceipts,
            emailNotificationPreference: emailNotificationPreference,
            emailDigest,
            country: country || null,
            state: country === 'US' ? (usState || null) : null,
        };
        


        try {
            let uploadSucceeded = false;
            let uploadData = null;

            if (profileImageFile) {
                try {
                    const fd = new FormData();
                    fd.append('file', profileImageFile);
                    fd.append('type', 'profile');
                    const uploadResp = await apiClient.post('/upload', fd);
                    if (uploadResp?.data) {
                        uploadData = uploadResp.data;
                        const returnedUrl = uploadResp.data.url || uploadResp.data.path || (uploadResp.data.data && (uploadResp.data.data.url || uploadResp.data.data.path));
                        if (returnedUrl) {
                            payload.profileImage = returnedUrl;
                            payload.profileImageUrl = returnedUrl;
                            payload.imageUrl = returnedUrl;
                            payload.avatarUrl = returnedUrl;
                            payload.profile_image = returnedUrl;
                            uploadSucceeded = true;
                        }
                    }
                } catch (uploadErr) {
                    console.error('Profile image upload failed:', uploadErr?.response?.data || uploadErr.message);
                    showModalMessage(t('profile.edit.imageUpload'), t('profile.edit.uploadFallback'));
                }
            }

            if (uploadSucceeded) {
                const resp = await apiClient.put('/users/profile', payload);
                // Try to obtain updated user object from response
                const updatedUser = resp?.data?.user || resp?.data || null;
                if (onSaveSuccess) await onSaveSuccess(updatedUser);
            } else if (profileImageFile) {
                try {
                    const form = new FormData();
                    form.append('profileImage', profileImageFile);
                    form.append('avatar', profileImageFile);
                    form.append('file', profileImageFile);
                    Object.keys(payload).forEach(k => {
                        if (payload[k] !== undefined && payload[k] !== null) form.append(k, payload[k]);
                    });
                    const profileResp = await apiClient.put('/users/profile', form);
                    const updatedUser = profileResp?.data?.user || profileResp?.data || null;
                    if (onSaveSuccess) await onSaveSuccess(updatedUser);
                } catch (fmErr) {
                    console.error('Profile multipart PUT failed:', fmErr?.response?.data || fmErr.message);
                    showModalMessage(t('profile.edit.error'), t('profile.edit.failedToSaveProfileWith'));
                    throw fmErr;
                }
            } else {
                const resp = await apiClient.put('/users/profile', payload);
                const updatedUser = resp?.data?.user || resp?.data || null;
                if (onSaveSuccess) await onSaveSuccess(updatedUser);
            }
            showModalMessage(t('profile.edit.success'), t('profile.edit.profileInformationUpdatedSuccessfully'));
            // If onSaveSuccess wasn't called with an updatedUser above, call it now without args
            if (onSaveSuccess) await onSaveSuccess(); 
        } catch (error) {
            console.error('Profile Update Error:', error.response?.data || error.message);
            showModalMessage(t('profile.edit.error'), error.response?.data?.message || t('profile.edit.failedToUpdateProfileInformation'));
        } finally {
            setProfileLoading(false);
        }
    };

    const handleBreederInfoSave = async (e) => {
        e.preventDefault();
        setBreederInfoLoading(true);
        try {
            await apiClient.put('/users/profile', { breederInfo });
            showModalMessage(t('profile.edit.success'), t('profile.edit.infoAdoptionPageSavedSuccessfully'));
            if (onSaveSuccess) await onSaveSuccess();
        } catch (error) {
            showModalMessage(t('profile.edit.error'), error.response?.data?.message || t('profile.edit.failedToSaveInfoAdoption'));
        } finally {
            setBreederInfoLoading(false);
        }
    };

    const handleEmailUpdate = async (e) => {
        e.preventDefault();
        if (email === userProfile.email) {
            showModalMessage(t('profile.edit.info'), t('profile.edit.emailIsAlreadySetTo'));
            return;
        }
        setSecurityLoading(true);
        try {
            await apiClient.put('/auth/change-email', { newEmail: email });
            showModalMessage(t('profile.edit.emailChanged'), t('profile.edit.yourEmailHasBeenUpdated'));
            setRecoveryEmailPending(false);
            setRecoveryEmailCode('');
            if (email.trim().toLowerCase() === recoveryEmail.trim().toLowerCase()) {
                setRecoveryEmail('');
                setRecoveryEmailVerified(false);
            }
            await onSaveSuccess(); 
        } catch (error) {
            console.error('Email Update Error:', error.response?.data || error.message);
            showModalMessage(t('profile.edit.error'), error.response?.data?.message || t('profile.edit.failedToUpdateEmailAddress'));
            setEmail(userProfile.email); 
        } finally {
            setSecurityLoading(false);
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (!currentPassword || !newPassword || !confirmNewPassword) {
            showModalMessage(t('profile.edit.warning'), t('profile.edit.allPasswordFieldsAreRequired'));
            return;
        }
        if (newPassword !== confirmNewPassword) {
            showModalMessage(t('profile.edit.warning'), t('profile.edit.newPasswordAndConfirmationDo'));
            return;
        }
        setPasswordLoading(true);
        try {
            await apiClient.put('/auth/change-password', { currentPassword, newPassword });
            showModalMessage(t('profile.edit.success'), t('profile.edit.yourPasswordHasBeenChanged'));
            setCurrentPassword('');
            setNewPassword('');
            setConfirmNewPassword('');
        } catch (error) {
            console.error('Password Update Error:', error.response?.data || error.message);
            showModalMessage(t('profile.edit.error'), error.response?.data?.message || t('profile.edit.failedToChangePasswordCheck'));
        } finally {
            setPasswordLoading(false);
        }
    };

    const handleRecoveryEmailRequest = async (e) => {
        e.preventDefault();
        setRecoveryEmailLoading(true);
        try {
            const response = await apiClient.post('/auth/recovery-email/request', {
                recoveryEmail,
                currentPassword: recoveryEmailPassword
            });
            setRecoveryEmailPending(true);
            setRecoveryEmailCode('');
            setRecoveryEmailPassword('');
            showModalMessage(t('profile.edit.verificationSent'), serverMessage(response.data?.message) || t('profile.edit.checkTheRecoveryEmailAddress'));
        } catch (error) {
            console.error('Recovery email request error:', error.response?.data || error.message);
            showModalMessage(t('profile.edit.error'), error.response?.data?.message || t('profile.edit.failedToSendARecovery'));
        } finally {
            setRecoveryEmailLoading(false);
        }
    };

    const handleRecoveryEmailVerify = async (e) => {
        e.preventDefault();
        setRecoveryEmailLoading(true);
        try {
            const response = await apiClient.post('/auth/recovery-email/verify', { code: recoveryEmailCode });
            const verifiedEmail = response.data?.recoveryEmail || recoveryEmail;
            setRecoveryEmail(verifiedEmail);
            setRecoveryEmailVerified(true);
            setRecoveryEmailPending(false);
            setRecoveryEmailPassword('');
            setRecoveryEmailCode('');
            showModalMessage(t('profile.edit.recoveryEmailVerified'), t('profile.edit.yourRecoveryEmailIsReady'));
            if (onSaveSuccess) await onSaveSuccess({ recoveryEmail: verifiedEmail, recoveryEmailVerified: true });
        } catch (error) {
            console.error('Recovery email verification error:', error.response?.data || error.message);
            showModalMessage(t('profile.edit.error'), error.response?.data?.message || t('profile.edit.failedToVerifyTheRecovery'));
        } finally {
            setRecoveryEmailLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!showDeleteConfirm) {
            setShowDeleteConfirm(true);
            return;
        }
        
        setDeleteLoading(true);
        try {
            // A POST, because a DELETE made without a connection is kept and sent later on.
            const { data } = await apiClient.post('/users/account/deletion');
            onLogout();
            showModalMessage(t('profile.edit.deletionScheduled'), t('profile.edit.deletionScheduledBody', {
                date: new Date(data.deletionScheduledFor).toLocaleString(getDateLocale(), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }),
            }));
        } catch (error) {
            console.error('Account Deletion Error:', error.response?.data || error.message);
            showModalMessage(t('profile.edit.error'), error.response?.data?.message || t('profile.edit.failedToDeleteAccount'));
            setShowDeleteConfirm(false);
        } finally {
            setDeleteLoading(false);
        }
    };

    // -- Data Portability handlers ---------------------------------------------

    const handleExport = async () => {
        const selectedSections = Object.entries(exportSections)
            .filter(([, v]) => v)
            .map(([k]) => k)
            .join(',');
        if (!selectedSections) return;
        setExportLoading(true);
        try {
            const params = new URLSearchParams({
                sections: selectedSections,
                format: exportFormat,
                includeArchived: String(exportIncludeArchived),
                includeSold: String(exportIncludeSold),
                embedImages: String(exportEmbedImages),
            });
            const response = await fetch(`${API_BASE_URL}/export?${params}`, {
                headers: { Authorization: `Bearer ${authToken}` },
            });
            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(serverMessage(err.message) || t('audit.profile.exportFailed', { status: response.status }));
            }
            const blob = await response.blob();
            const ts = new Date().toISOString().slice(0, 10);
            const filename = exportFormat === 'csv' ? `crittertrack_export_${ts}.zip` : exportFormat === 'xlsx' ? `crittertrack_export_${ts}.xlsx` : `crittertrack_export_${ts}.json`;
            await downloadBlob(blob, filename);
        } catch (err) {
            showModalMessage(t('profile.edit.exportFailed'), err.message);
        } finally {
            setExportLoading(false);
        }
    };

    const handleDownloadTemplate = async () => {
        setExportLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/export/template`, {
                headers: { Authorization: `Bearer ${authToken}` },
            });
            if (!response.ok) throw new Error(t('audit.profile.templateFailed', { status: response.status }));
            const blob = await response.blob();
            await downloadBlob(blob, 'crittertrack_template.xlsx');
        } catch (err) {
            showModalMessage(t('profile.edit.templateDownloadFailed'), err.message);
        } finally {
            setExportLoading(false);
        }
    };
    const handleImportPreview = async () => {

        if (!importFile) return;
        setImportLoading(true);
        setImportPreview(null);
        setImportResult(null);
        setImportConflictResolutions({});
        try {
            const formData = new FormData();
            formData.append('file', importFile);
            const resp = await apiClient.post('/import', formData);
            const preview = resp.data.preview || {};
            setImportPreview(preview);
            // Default all conflicts to 'skip'
            const defaults = {};
            for (const [section, info] of Object.entries(preview)) {
                if (info.conflicts?.length) {
                    defaults[section] = {};
                    for (const conflict of info.conflicts) {
                        const key = conflict.id_public || conflict.litter_id_public || conflict.name || '';
                        defaults[section][key] = 'skip';
                    }
                }
            }
            setImportConflictResolutions(defaults);
            // Default bulk section action to 'skip' for all conflicting sections
            const sectionDefaults = {};
            for (const [section, info] of Object.entries(preview)) {
                if (info.conflicts?.length) sectionDefaults[section] = 'skip';
            }
            setImportSectionActions(sectionDefaults);
            setImportConflictsExpanded({});
        } catch (err) {
            showModalMessage(t('profile.edit.parseFailed'), err.response?.data?.message || err.message);
        } finally {
            setImportLoading(false);
        }
    };

    const handleImportConfirm = async () => {
        if (!importFile || !importPreview) return;
        setImportConfirmLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', importFile);
            formData.append('confirm', 'true');
            formData.append('conflictResolutions', JSON.stringify(importConflictResolutions));
            const resp = await apiClient.post('/import', formData);
            setImportResult(resp.data);
            setImportPreview(null);
            setImportFile(null);
            window.dispatchEvent(new Event('animals-changed'));
        } catch (err) {
            showModalMessage(t('profile.edit.importFailed'), err.response?.data?.message || err.message);
        } finally {
            setImportConfirmLoading(false);
        }
    };

    const setConflictResolution = (section, key, action) => {
        setImportConflictResolutions(prev => ({
            ...prev,
            [section]: { ...(prev[section] || {}), [key]: action },
        }));
    };

    const handleSectionBulkAction = (section, action, conflicts) => {
        setImportSectionActions(prev => ({ ...prev, [section]: action }));
        setImportConflictResolutions(prev => {
            const updated = {};
            for (const conflict of conflicts) {
                const key = conflict.id_public || conflict.litter_id_public || conflict.name || '';
                updated[key] = action;
            }
            return { ...prev, [section]: updated };
        });
    };

    // Derived filters for the "Dropdown Lists" management tab keeps the list to one
    // species/field at a time (plus optional text search) instead of showing everything at once.
    const aoSpeciesList = [...new Set(appearanceOptions.map(o => o.species))].sort();
    const aoFieldList = [...new Set(appearanceOptions.filter(o => !aoSpecies || o.species === aoSpecies).map(o => o.field))].sort();
    const aoSearchLower = aoSearch.trim().toLowerCase();
    const filteredAppearanceOptions = appearanceOptions.filter(o =>
        (!aoSpecies || o.species === aoSpecies) &&
        (!aoField || o.field === aoField) &&
        (!aoSearchLower || o.value.toLowerCase().includes(aoSearchLower))
    );

    const handleRenameAppearanceOption = async (option) => {
        const newValue = editingValue.trim();
        if (!newValue) return;
        setAppearanceOptionSavingId(option._id);
        try {
            const res = await apiClient.patch(`/appearance-options/${option._id}`, { value: newValue });
            setAppearanceOptions(prev => prev.map(o => o._id === option._id ? { ...o, value: res.data.value } : o));
            setEditingOptionId(null);
        } catch (error) {
            showModalMessage(t('profile.edit.error'), error.response?.data?.message || t('profile.edit.failedToRenameOption'));
        } finally {
            setAppearanceOptionSavingId(null);
        }
    };

    return (
        <div className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-6 border-b dark:border-dark-text pb-4">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-dark-text flex items-center">
                    <Settings size={24} className="mr-3 text-primary-dark" />
                    {t('profile.edit.editProfile')}
                    {SETTINGS_TAB_INFO[activeTab] && (
                        <InfoButton title={t('profile.edit.settings')} lessonId={SETTINGS_TAB_INFO[activeTab].lessonId} className="ml-2">
                            {activeTab === 'profile' ? <p>{t('profile.edit.tabInfo.profileBefore')} <strong>{t('profile.edit.tabInfo.profilePush')}</strong> {t('profile.edit.tabInfo.profileAfter')}</p> : <p>{t(`profile.edit.tabInfo.${activeTab}`)}</p>}
                        </InfoButton>
                    )}
                </h2>
                <button 
                    onClick={onCancel} 
                    className="flex items-center text-gray-600 dark:text-dark-text-muted hover:text-gray-800 dark:hover:text-dark-text transition" 
                    disabled={profileLoading || securityLoading || passwordLoading}
                >
                    <ArrowLeft size={18} className="mr-1" />{t('profile.edit.backToProfile')}
                </button>
            </div>
            
            {/* Settings Tabs */}
            <div className="flex flex-wrap border-b border-gray-200 dark:border-dark-border mb-6">
                {[
                    { id: 'profile',         label: t('profile.edit.profile') },
                    { id: 'info-adoption',   label: t('profile.edit.infoAdoption') },
                    { id: 'directory',       label: t('profile.edit.breederSettings') },
                    { id: 'ratings',         label: t('profile.edit.ratings') },
                    { id: 'breeding-lines',  label: t('profile.edit.breedingLines') },
                    { id: 'appearance-options', label: t('profile.edit.dropdownLists') },
                    { id: 'data',            label: t('profile.edit.dataPortability') },
                    { id: 'account',         label: t('profile.edit.account') },
                ].map(tab => (
                    <NavLink 
                        key={tab.id} 
                        to={tab.id === 'profile' ? '/settings' : `/settings/${tab.id}`}
                        end={tab.id === 'profile'}
                        className={({ isActive }) => `px-4 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${isActive ? 'border-accent text-accent' : 'border-transparent text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:border-gray-300 dark:hover:border-dark-border'}`}
                    >
                        {tab.label}
                    </NavLink>
                ))}
            </div>

            {activeTab === 'profile' && <>
            <form id="profile-info-form" onSubmit={handleProfileUpdate} className="space-y-6 mb-4 p-4 sm:p-6 border dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface overflow-x-hidden">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-dark-text border-b dark:border-dark-border pb-2">{t('profile.edit.publicProfileInformation')}</h3>
                
                <div data-tutorial-target="profile-image-upload">
                    <ProfileImagePlaceholder 
                        url={profileImageURL} 
                        onFileChange={handleImageChange} 
                        disabled={profileLoading} 
                    />
                </div>

                <div className="space-y-4 min-w-0">
                    <div data-tutorial-target="name-fields" className="space-y-4">
                        <input type="text" name="personalName" placeholder={t('profile.edit.personalName')} value={personalName} onChange={(e) => setPersonalName(e.target.value)} required 
                            className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary transition box-border" disabled={profileLoading} />
                        <input type="text" name="breederName" placeholder={t('profile.edit.breederNameOptional')} value={breederName} onChange={(e) => setBreederName(e.target.value)}
                            className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary transition box-border" disabled={profileLoading} />
                    </div>
                    <div data-tutorial-target="website-country-fields" className="space-y-4">
                        <input type="url" name="websiteURL" placeholder={t('profile.edit.websiteUrlOptionalEG')} value={websiteURL} onChange={(e) => setWebsiteURL(e.target.value)}
                            className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary transition box-border" disabled={profileLoading} />
                        <input type="url" name="socialMediaURL" placeholder={t('profile.edit.socialMediaLinkOptionalE')} value={socialMediaURL} onChange={(e) => setSocialMediaURL(e.target.value)}
                            className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary transition box-border" disabled={profileLoading} />
                    
                        <textarea 
                            name="bio" 
                            placeholder={t('profile.edit.bioOptionalTellOtherBreeders')} 
                            value={bio} 
                            onChange={(e) => {
                                const val = e.target.value;
                                if (val.split('\n').length > 15) return;
                                if (val.length > 1000) return;
                                setBio(val);
                            }}
                            rows="4"
                            className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary transition box-border resize-none" 
                            disabled={profileLoading}
                        />
                        {bio && <p className="text-xs text-gray-500 dark:text-dark-text-muted mt-1">{bio.length} {t('profile.edit.bioCharacters')} · {bio.split('\n').length}{t('profile.edit.bioLines')}</p>}

                        <select value={country} onChange={(e) => { setCountry(e.target.value); if (e.target.value !== 'US') setUsState(''); }}
                        className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg focus:ring-primary focus:border-primary transition box-border" disabled={profileLoading}>
                        <option value="">{t('profile.edit.selectCountryOptional')}</option>
                        {COUNTRY_CODES.map(code => <option key={code} value={code}>{getCountryName(code)}</option>)}
                        </select>

                        {country === 'US' && (
                            <select value={usState} onChange={(e) => setUsState(e.target.value)}
                            className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg focus:ring-primary focus:border-primary transition box-border mt-2" disabled={profileLoading}>
                                <option value="">{t('profile.edit.selectStateOptional')}</option>
                                {US_STATES.map(s => (
                                    <option key={s.code} value={s.code}>{s.name}</option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div data-tutorial-target="public-visibility-checkboxes" className="pt-2 space-y-2">
                        <h4 className="text-base font-medium text-gray-800 dark:text-dark-text pt-2 border-t border-gray-200 dark:border-dark-border">{t('profile.edit.publicProfileVisibility')}</h4>

                        <label className="flex items-start space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                            <input type="checkbox" checked={profilePublic} onChange={(e) => setProfilePublic(e.target.checked)}
                                className="mt-0.5 rounded text-primary-dark focus:ring-primary-dark" disabled={profileLoading} />
                            <span>
                                <strong>{t('profile.edit.profilePublic')}</strong>
                                <span className="block text-xs text-gray-500 dark:text-dark-text-muted">{t('profile.edit.profilePublicHint')}</span>
                            </span>
                        </label>
                        
                        <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                            <input type="checkbox" checked={showPersonalName} onChange={(e) => setShowPersonalName(e.target.checked)} 
                                className="rounded text-primary-dark focus:ring-primary-dark" disabled={profileLoading} />
                            <span><Trans i18nKey="profile.edit.rich212" components={{ b: <strong /> }} /></span>
                        </label>
                        
                        {breederName && (
                            <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                                <input type="checkbox" checked={showBreederName} onChange={(e) => setShowBreederName(e.target.checked)} 
                                    className="rounded text-primary-dark focus:ring-primary-dark" disabled={profileLoading} />
                                <span><Trans i18nKey="profile.edit.rich213" components={{ b: <strong /> }} /></span>
                            </label>
                        )}
                        
                        <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                            <input type="checkbox" checked={showEmailPublic} onChange={(e) => setShowEmailPublic(e.target.checked)} 
                                className="rounded text-primary-dark focus:ring-primary-dark" disabled={profileLoading} />
                            <span><Trans i18nKey="profile.edit.rich214" components={{ b: <strong /> }} /></span>
                        </label>
                        
                        {websiteURL && (
                            <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                                <input type="checkbox" checked={showWebsiteURL} onChange={(e) => setShowWebsiteURL(e.target.checked)} 
                                    className="rounded text-primary-dark focus:ring-primary-dark" disabled={profileLoading} />
                                <span><Trans i18nKey="profile.edit.rich215" components={{ b: <strong /> }} /></span>
                            </label>
                        )}
                        {socialMediaURL && (
                            <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                                <input type="checkbox" checked={showSocialMediaURL} onChange={(e) => setShowSocialMediaURL(e.target.checked)} 
                                    className="rounded text-primary-dark focus:ring-primary-dark" disabled={profileLoading} />
                                <span><Trans i18nKey="profile.edit.rich216" components={{ b: <strong /> }} /></span>
                            </label>
                        )}
                        
                        {bio && (
                            <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                                <input type="checkbox" checked={showBio} onChange={(e) => setShowBio(e.target.checked)} 
                                    className="rounded text-primary-dark focus:ring-primary-dark" disabled={profileLoading} />
                                <span><Trans i18nKey="profile.edit.rich217" components={{ b: <strong /> }} /></span>
                            </label>
                        )}
                        <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                            <input type="checkbox" checked={showStatsTab} onChange={(e) => setShowStatsTab(e.target.checked)} 
                                className="rounded text-primary-dark focus:ring-primary-dark" disabled={profileLoading} />
                            <span><Trans i18nKey="profile.edit.rich218" components={{ b: <strong /> }} /></span>
                        </label>
                    </div>

                    <div data-tutorial-target="messaging-preferences" className="pt-4 space-y-2 border-t border-gray-200 dark:border-dark-border">
                        <h4 className="text-base font-medium text-gray-800 dark:text-dark-text">{t('profile.edit.messagingPreferences')}</h4>
                        
                        <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                            <input type="checkbox" checked={allowMessages} onChange={(e) => setAllowMessages(e.target.checked)} 
                                className="rounded text-primary-dark focus:ring-primary-dark" disabled={profileLoading} />
                            <span>{t('profile.edit.allowOtherBreedersToMessage')}</span>
                        </label>
                        <label className="flex items-start space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                            <input type="checkbox" checked={showReadReceipts} onChange={(e) => setShowReadReceipts(e.target.checked)} 
                                className="mt-0.5 rounded text-primary-dark focus:ring-primary-dark" disabled={profileLoading} />
                            <span>{t('profile.edit.showReadReceipts')}</span>
                        </label>
                    </div>

                    <div data-tutorial-target="push-notifications" className="pt-4 space-y-3 border-t border-gray-200 dark:border-dark-border">
                        <h4 className="text-base font-medium text-gray-800 dark:text-dark-text">{t('profile.edit.pushNotifications')}</h4>
                        {!pushSupported ? (
                            <p className="text-sm text-gray-500 dark:text-dark-text-muted">{t('profile.edit.notSupportedInThisBrowser')}</p>
                        ) : (
                            <>
                                {isNativePlatform && pushSubscribed ? (
                                    <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.pushNotificationsAreEnabledOn')}</p>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleTogglePushEnabled}
                                        disabled={pushBusy}
                                        className={`text-sm font-medium px-3 py-1.5 rounded-md ${pushSubscribed ? 'bg-gray-200 dark:bg-dark-surface text-gray-800 dark:text-dark-text hover:bg-gray-300' : 'bg-primary-dark text-white hover:bg-primary-darker'}`}
                                    >
                                        {pushBusy ? t('profile.edit.pleaseWait') : pushSubscribed ? t('profile.edit.disablePush') : t('profile.edit.enablePush')}
                                    </button>
                                )}
                                {pushSubscribed && (
                                    <div className="space-y-2 pl-2">
                                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.chooseWhatYouWantTo')}</p>
                                        {pushCategories.map((cat) => (
                                            <label key={cat.id} className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                                                <input type="checkbox" checked={pushPreferences[cat.id] !== false}
                                                    onChange={(e) => handleTogglePushCategory(cat.id, e.target.checked)}
                                                    className="rounded text-primary-dark focus:ring-primary-dark" />
                                                <span>{t(`pushCategories.${cat.id}`, { defaultValue: cat.label })}</span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                                {pushSubscribed && <MedicationReminderSettings />}
                            </>
                        )}
                    </div>

                    <div data-tutorial-target="email-notifications" className="pt-4 space-y-3 border-t border-gray-200 dark:border-dark-border">
                        <h4 className="text-base font-medium text-gray-800 dark:text-dark-text">{t('profile.edit.emailNotifications')}</h4>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.chooseWhatTypesOfNotifications')}</p>
                        
                        <div className="space-y-2 pl-2">
                            <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                                <input 
                                    type="radio" 
                                    name="emailNotificationPreference" 
                                    value="none"
                                    checked={emailNotificationPreference === 'none'}
                                    onChange={(e) => setEmailNotificationPreference(e.target.value)}
                                    className="text-primary-dark focus:ring-primary-dark" 
                                    disabled={profileLoading} 
                                />
                                <span><Trans i18nKey="profile.edit.rich219" components={{ b: <strong /> }} /></span>
                            </label>
                            
                            <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                                <input 
                                    type="radio" 
                                    name="emailNotificationPreference" 
                                    value="requestsOnly"
                                    checked={emailNotificationPreference === 'requestsOnly'}
                                    onChange={(e) => setEmailNotificationPreference(e.target.value)}
                                    className="text-primary-dark focus:ring-primary-dark" 
                                    disabled={profileLoading} 
                                />
                                <span><Trans i18nKey="profile.edit.rich220" components={{ b: <strong /> }} /></span>
                            </label>
                            
                            <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary">
                                <input 
                                    type="radio" 
                                    name="emailNotificationPreference" 
                                    value="messagesOnly"
                                    checked={emailNotificationPreference === 'messagesOnly'}
                                    onChange={(e) => setEmailNotificationPreference(e.target.value)}
                                    className="text-primary-dark focus:ring-primary-dark" 
                                    disabled={profileLoading} 
                                />
                                <span><Trans i18nKey="profile.edit.rich221" components={{ b: <strong /> }} /></span>
                            </label>
                            
                            <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-text-secondary dark:text-dark-text-secondary">
                                <input 
                                    type="radio" 
                                    name="emailNotificationPreference" 
                                    value="all"
                                    checked={emailNotificationPreference === 'all'}
                                    onChange={(e) => setEmailNotificationPreference(e.target.value)}
                                    className="text-primary-dark focus:ring-primary-dark" 
                                    disabled={profileLoading} 
                                />
                                <span><Trans i18nKey="profile.edit.rich222" components={{ b: <strong /> }} /></span>
                            </label>
                        </div>

                        <div className="pt-2">
                            <label htmlFor="email-digest" className="block text-sm font-medium text-gray-800 dark:text-dark-text">{t('emailDigest.label')}</label>
                            <p className="text-sm text-gray-600 dark:text-dark-text-secondary mb-2">{t('emailDigest.explanation')}</p>
                            <select id="email-digest" value={emailDigest} onChange={(e) => setEmailDigest(e.target.value)} disabled={profileLoading}
                                className="p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-800 dark:text-dark-text">
                                {['none', 'daily', 'weekly'].map((choice) => <option key={choice} value={choice}>{t(`emailDigest.${choice}`)}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

            </form>
            <div className="flex justify-end mb-2">
                <button type="submit" form="profile-info-form" disabled={profileLoading}
                    className="bg-accent hover:bg-accent/90 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-150 flex items-center justify-center disabled:opacity-50"
                >
                    {profileLoading ? <Loader2 className="animate-spin mr-2" size={20} /> : <Save size={20} className="mr-2" />}
                    {t('profile.edit.saveProfileInfo')}
                </button>
            </div>
            </>}

            {activeTab === 'info-adoption' && <>
            <form onSubmit={handleBreederInfoSave} className="space-y-4 p-4 sm:p-6 border dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-dark-text border-b dark:border-dark-border pb-2">{t('profile.edit.infoAdoption')}</h3>
                <p className="text-sm text-gray-500 dark:text-dark-text-muted"><Trans i18nKey="profile.edit.shownOnProfile" components={{ b: <strong /> }} /></p>
                {[
                    { key: 'aboutProgram',       label: t('profile.edit.info_aboutProgram') },
                    { key: 'adoptionRules',      label: t('profile.edit.info_adoptionRules') },
                    { key: 'enclosureCare',      label: t('profile.edit.info_enclosureCare') },
                    { key: 'routineCare',        label: t('profile.edit.info_routineCare') },
                    { key: 'healthGuarantee',    label: t('profile.edit.info_healthGuarantee') },
                    { key: 'waitlistInfo',       label: t('profile.edit.info_waitlistInfo') },
                    { key: 'pricingNotes',       label: t('profile.edit.info_pricingNotes') },
                    { key: 'contactPreferences', label: t('profile.edit.info_contactPreferences') },
                ].map(({ key, label }) => (
                    <div key={key}>
                        <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{label}</label>
                        <FormattedTextarea
                            value={breederInfo[key]}
                            onChange={(e) => setBreederInfo(v => ({ ...v, [key]: e.target.value }))}
                            rows={3}
                            maxLength={2000}
                            placeholder={t('audit.profile.enterField', { field: label })}
                            className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg focus:ring-primary focus:border-primary transition box-border resize-none"
                            disabled={breederInfoLoading}
                        />
                        {breederInfo[key] && <p className="text-xs text-gray-400 dark:text-dark-text-muted mt-0.5 text-right">{breederInfo[key].length}/2000</p>}
                    </div>
                ))}

                {/* Custom Fields */}
                <div className="border-t border-gray-200 dark:border-dark-border pt-4">
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('profile.edit.customFields')}</h4>
                            <p className="text-xs text-gray-400 dark:text-dark-text-muted mt-0.5">{t('profile.edit.addYourOwnSectionsWith')}</p>
                        </div>
                        {breederInfo.customFields.length < 10 && (
                            <button
                                type="button"
                                disabled={breederInfoLoading}
                                onClick={() => setBreederInfo(v => ({ ...v, customFields: [...v.customFields, { title: '', value: '' }] }))}
                                className="flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/80 disabled:opacity-50 transition"
                            >
                                <Plus size={15} />{t('profile.edit.addField')}
                            </button>
                        )}
                    </div>
                    {breederInfo.customFields.length === 0 && (
                        <p className="text-sm text-gray-400 dark:text-dark-text-muted italic">{t('profile.edit.noCustomFields')}</p>
                    )}
                    <div className="space-y-4">
                        {breederInfo.customFields.map((cf, idx) => (
                            <div key={idx} className="border border-gray-200 dark:border-dark-border rounded-lg p-3 bg-white dark:bg-dark-card-bg">
                                <div className="flex items-center gap-2 mb-2">
                                    <input
                                        type="text"
                                        value={cf.title}
                                        onChange={(e) => {
                                            const updated = breederInfo.customFields.map((f, i) => i === idx ? { ...f, title: e.target.value } : f);
                                            setBreederInfo(v => ({ ...v, customFields: updated }));
                                        }}
                                        maxLength="100"
                                        placeholder={t('profile.edit.sectionTitleEGTransport')}
                                        className="flex-1 p-2 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg focus:ring-primary focus:border-primary transition box-border"
                                        disabled={breederInfoLoading}
                                    />
                                    <button
                                        type="button"
                                        disabled={breederInfoLoading}
                                        onClick={() => {
                                            const updated = breederInfo.customFields.filter((_, i) => i !== idx);
                                            setBreederInfo(v => ({ ...v, customFields: updated }));
                                        }}
                                        className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-red-500 transition rounded"
                                        title={t('profile.edit.removeField')}
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                                <FormattedTextarea
                                    value={cf.value}
                                    onChange={(e) => {
                                        const updated = breederInfo.customFields.map((f, i) => i === idx ? { ...f, value: e.target.value } : f);
                                        setBreederInfo(v => ({ ...v, customFields: updated }));
                                    }}
                                    rows={3}
                                    maxLength={2000}
                                    placeholder={t('profile.edit.enterContent')}
                                    className="w-full p-2 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg focus:ring-primary focus:border-primary transition box-border resize-none"
                                    disabled={breederInfoLoading}
                                />
                                {cf.value && <p className="text-xs text-gray-400 dark:text-dark-text-muted mt-0.5 text-right">{cf.value.length}/2000</p>}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end pt-2">
                    <button type="submit" disabled={breederInfoLoading}
                        className="bg-accent hover:bg-accent/90 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-150 flex items-center justify-center disabled:opacity-50"
                    >
                        {breederInfoLoading ? <Loader2 className="animate-spin mr-2" size={20} /> : <Save size={20} className="mr-2" />}
                        {t('profile.edit.saveInfoAndAdoption')}
                    </button>
                </div>
            </form>
            </>}

            {activeTab === 'directory' && <>
            <BreederDirectorySettings
                authToken={authToken}
                API_BASE_URL={API_BASE_URL}
                showModalMessage={showModalMessage}
                userProfile={userProfile}
            />
            </>}

            {activeTab === 'ratings' && <>
            <div className="p-4 sm:p-6 border dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-dark-text border-b dark:border-dark-border pb-2 mb-4">{t('profile.edit.ratingsReceived')}</h3>
                {myReceivedRatingsLoading ? (
                    <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={28} /></div>
                ) : !myReceivedRatings || myReceivedRatings.count === 0 ? (
                    <p className="text-gray-500 dark:text-dark-text-muted text-sm py-4 text-center">{t('profile.edit.noRatingsYet')}</p>
                ) : (
                    <>
                        <div className="flex items-center gap-4 mb-6 p-4 bg-white dark:bg-dark-card-bg rounded-lg border dark:border-dark-text">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-gray-800 dark:text-dark-text">{myReceivedRatings.average.toFixed(1)}</div>
                                <div className="text-yellow-400 text-xl">
                                    {[1,2,3,4,5].map(n => <span key={n}>{n <= Math.round(myReceivedRatings.average) ? <Star size={16} className="inline-block align-middle fill-current text-amber-400" /> : <Star size={16} className="inline-block align-middle text-gray-200 dark:text-dark-border" />}</span>)}
                                </div>
                                <div className="text-xs text-gray-500 dark:text-dark-text-muted">{t('audit.profile.ratingCount', { count: myReceivedRatings.count })}</div>
                            </div>
                            <div className="flex-1 space-y-1">
                                {[5,4,3,2,1].map(star => (
                                    <div key={star} className="flex items-center gap-2 text-xs">
                                        <span className="w-4 text-right text-gray-500 dark:text-dark-text-muted">{star}</span>
                                        <Star size={14} className="inline-block align-middle fill-current text-yellow-400" />
                                        <div className="flex-1 bg-gray-200 dark:bg-dark-surface rounded-full h-2">
                                            <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${myReceivedRatings.count > 0 ? ((myReceivedRatings.distribution?.[star] || 0) / myReceivedRatings.count) * 100 : 0}%` }} />
                                        </div>
                                        <span className="w-4 text-gray-500 dark:text-dark-text-muted">{myReceivedRatings.distribution?.[star] || 0}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-3">
                            {myReceivedRatings.ratings.map(r => (
                                <div key={r._id} className="bg-white dark:bg-dark-card-bg rounded-lg border dark:border-dark-text p-4">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-semibold text-gray-800 dark:text-dark-text text-sm">{r.raterName || r.raterId_public}</span>
                                        <span className="text-yellow-400 text-sm">
                                            {[1,2,3,4,5].map(n => <span key={n}>{n <= r.score ? <Star size={14} className="inline-block align-middle fill-current text-amber-400" /> : <Star size={14} className="inline-block align-middle text-gray-200 dark:text-dark-border" />}</span>)}
                                        </span>
                                    </div>
                                    {r.comment && <p className="text-gray-600 dark:text-dark-text-secondary text-sm mt-1">{r.comment}</p>}
                                    <p className="text-xs text-gray-400 dark:text-dark-text-muted mt-2">{new Date(r.createdAt).toLocaleDateString(getDateLocale())}</p>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
            </>}

            {activeTab === 'breeding-lines' && (
                <div className="p-4 sm:p-6 border dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface space-y-5">
                    <h3 className="text-xl font-semibold text-gray-800 dark:text-dark-text border-b dark:border-dark-border pb-2 flex items-center gap-1.5"><TableOfContents size={16} className="flex-shrink-0 text-gray-400 dark:text-dark-text-muted" /> {t('profile.edit.breedingLines')}</h3>
                    <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.breedingLinesDescription')}</p>
                    <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('profile.edit.toggleALineOffTo')}</p>
                    <div className="space-y-3">
                        {localBLDefs.map((line, idx) => {
                            const isEnabled = line.enabled !== false;
                            return (
                            <div key={line.id} className={`flex items-center gap-3 flex-wrap ${(!isEnabled && line.name) ? 'opacity-50' : ''}`}>
                                <span className="text-sm text-gray-400 dark:text-dark-text-muted w-4 text-right">{idx + 1}</span>
                                <div className="flex gap-1">
                                    {BL_PRESETS_APP.map(color => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() => setLocalBLDefs(localBLDefs.map((l, i) => i === idx ? { ...l, color } : l))}
                                            style={{ backgroundColor: color, outline: line.color === color ? '3px solid #374151' : 'none', outlineOffset: '2px' }}
                                            className="w-5 h-5 rounded-full transition hover:scale-110 flex-shrink-0"
                                            title={color}
                                        />
                                    ))}
                                </div>
                                <input
                                    type="text"
                                    placeholder={t('profile.edit.lineName', { n: idx + 1 })}
                                    value={line.name}
                                    maxLength={30}
                                    onChange={(e) => setLocalBLDefs(localBLDefs.map((l, i) => i === idx ? { ...l, name: e.target.value } : l))}
                                    className="flex-1 min-w-[120px] p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg text-sm focus:ring-primary focus:border-primary"
                                />
                                <span style={breedingLineTextStyle(line.color)} className="text-xl leading-none" title={line.name || t('profile.edit.lineName', { n: idx + 1 })}>{breedingLineGlyph(line.color)}</span>
                                {line.name && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setLocalBLDefs(localBLDefs.map((l, i) => i === idx ? { ...l, enabled: !isEnabled } : l))}
                                            className={`p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover flex-shrink-0 ${isEnabled ? 'text-gray-500 dark:text-dark-text-muted' : 'text-gray-400 dark:text-dark-text-muted'}`}
                                            title={isEnabled ? t('profile.edit.lineActiveTitle') : t('profile.edit.lineHiddenTitle')}
                                        >
                                            {isEnabled ? <Eye size={16} /> : <EyeOff size={16} />}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={blDeletingId === line.id}
                                            onClick={() => handleDeleteBreedingLine(line.id, idx)}
                                            className="p-1.5 rounded-full text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 flex-shrink-0 disabled:opacity-50"
                                            title={t('profile.edit.deleteLineAndUnassignFrom')}
                                        >
                                            {blDeletingId === line.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                                        </button>
                                    </>
                                )}
                            </div>
                            );
                        })}
                    </div>
                    <div className="flex items-center gap-3 pt-1">
                        <button
                            type="button"
                            disabled={blSaving}
                            onClick={async () => {
                                setBlSaving(true);
                                setBlSaved(false);
                                try {
                                    await saveBreedingLineDefs(localBLDefs, animalBreedingLines || {});
                                    setBlSaving(false);
                                    setBlSaved(true);
                                    setTimeout(() => setBlSaved(false), 3000);
                                } catch (err) {
                                    setBlSaving(false);
                                    showModalMessage?.(t('profile.edit.error'), err?.response?.data?.message || t('profile.edit.failedToSaveBreedingLines'));
                                }
                            }}
                            className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-bold py-2 px-5 rounded-lg shadow-md transition duration-150 flex items-center gap-2 disabled:opacity-50"
                        >
                            {blSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                            {blSaving ? t('profile.edit.savingBreedingLines') : t('profile.edit.saveBreedingLines')}
                        </button>
                        {blSaved && <span className="text-sm text-green-600 font-medium">{t('profile.edit.savedToAccount')}</span>}
                    </div>
                </div>
            )}

            {activeTab === 'appearance-options' && (
                <div className="p-4 sm:p-6 border dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface space-y-4">
                    <h3 className="text-xl font-semibold text-gray-800 dark:text-dark-text border-b dark:border-dark-border pb-2">{t('profile.edit.dropdownLists')}</h3>
                    <p className="text-sm text-gray-600 dark:text-dark-text-secondary">
                        {t('profile.edit.valuesYouVeTypedInto')}
                    </p>

                    {appearanceOptionsLoading ? (
                        <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={28} /></div>
                    ) : appearanceOptions.length === 0 ? (
                        <p className="text-gray-500 dark:text-dark-text-muted text-sm py-4 text-center">{t('profile.edit.noSavedDropdownValuesYet')}</p>
                    ) : (
                        <>
                            {/* Species/field pickers keep this to one small list at a time instead of dumping everything at once */}
                            <div className="flex flex-wrap gap-3">
                                <select
                                    value={aoSpecies}
                                    onChange={(e) => { setAoSpecies(e.target.value); setAoField(''); }}
                                    className="p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg text-sm focus:ring-primary focus:border-primary"
                                >
                                    <option value="">{t('audit.profile.allSpecies', { count: appearanceOptions.length })}</option>
                                    {aoSpeciesList.map(sp => (
                                        <option key={sp} value={sp}>{sp} ({appearanceOptions.filter(o => o.species === sp).length})</option>
                                    ))}
                                </select>
                                <select
                                    value={aoField}
                                    onChange={(e) => setAoField(e.target.value)}
                                    className="p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg text-sm focus:ring-primary focus:border-primary"
                                >
                                    <option value="">{t('profile.edit.allFields')}</option>
                                    {aoFieldList.map(f => (
                                        <option key={f} value={f} className="capitalize">{f}</option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    value={aoSearch}
                                    onChange={(e) => setAoSearch(e.target.value)}
                                    placeholder={t('profile.edit.searchValues')}
                                    className="flex-1 min-w-[160px] p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg text-sm focus:ring-primary focus:border-primary"
                                />
                            </div>

                            {filteredAppearanceOptions.length === 0 ? (
                                <p className="text-gray-500 dark:text-dark-text-muted text-sm py-4 text-center">{t('profile.edit.noValuesMatchYourFilters')}</p>
                            ) : (
                                <div className="border dark:border-dark-border rounded-lg divide-y dark:divide-dark-border max-h-[28rem] overflow-y-auto">
                                    {filteredAppearanceOptions.map(opt => (
                                        <div key={opt._id} className="flex items-center gap-3 px-3 py-2 bg-white dark:bg-dark-card-bg text-sm">
                                            <div className="min-w-0 shrink-0 w-40 text-xs text-gray-500 dark:text-dark-text-muted truncate">
                                                {getLocalizedSpeciesName(opt.species)} <span className="mx-1">·</span> <span className="capitalize">{opt.field}</span>
                                            </div>
                                            {editingOptionId === opt._id ? (
                                                <input
                                                    type="text"
                                                    autoFocus
                                                    value={editingValue}
                                                    onChange={(e) => setEditingValue(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') handleRenameAppearanceOption(opt);
                                                        if (e.key === 'Escape') setEditingOptionId(null);
                                                    }}
                                                    className="flex-1 p-1.5 border border-primary rounded-lg dark:bg-dark-surface dark:text-dark-text text-sm"
                                                />
                                            ) : (
                                                <span className="flex-1 text-gray-800 dark:text-dark-text truncate">{opt.value}</span>
                                            )}
                                            <div className="flex items-center gap-1 shrink-0">
                                                {editingOptionId === opt._id ? (
                                                    <>
                                                        <button type="button" disabled={appearanceOptionSavingId === opt._id}
                                                            onClick={() => handleRenameAppearanceOption(opt)}
                                                            className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-green-600 transition disabled:opacity-50" title={t('profile.edit.save')}>
                                                            {appearanceOptionSavingId === opt._id ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />}
                                                        </button>
                                                        <button type="button" onClick={() => setEditingOptionId(null)}
                                                            className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-600 transition" title={t('profile.edit.cancel')}>
                                                            <X size={14} />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button type="button" onClick={() => { setEditingOptionId(opt._id); setEditingValue(opt.value); }}
                                                            className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-primary transition" title={t('profile.edit.rename')}>
                                                            <Pencil size={14} />
                                                        </button>
                                                        <button type="button" disabled={appearanceOptionDeletingId === opt._id}
                                                            onClick={() => handleDeleteAppearanceOption(opt)}
                                                            className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-red-500 transition disabled:opacity-50" title={t('profile.edit.remove')}>
                                                            {appearanceOptionDeletingId === opt._id ? <Loader2 className="animate-spin" size={14} /> : <Trash2 size={14} />}
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

            {activeTab === 'account' && <>
            <form onSubmit={handleEmailUpdate} className="space-y-4 mb-8 p-4 sm:p-6 border dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface overflow-x-hidden">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-dark-text border-b dark:border-dark-border pb-2">{t('profile.edit.changeEmailAddress')}</h3>
                <input type="email" placeholder={t('profile.edit.newEmailAddress')} value={email} onChange={(e) => setEmail(e.target.value)} required 
                    className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary transition box-border" disabled={securityLoading} />
                <div className="flex justify-end pt-2">
                    <button type="submit" disabled={securityLoading} 
                        className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-bold py-2 px-4 rounded-lg shadow-md transition duration-150 flex items-center justify-center disabled:opacity-50"
                    >
                        {securityLoading ? <Loader2 className="animate-spin mr-2" size={20} /> : <Mail size={20} className="mr-2" />}
                        {t('profile.edit.updateEmail')}
                    </button>
                </div>
            </form>

            <section className="space-y-4 mb-8 p-4 sm:p-6 border dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface overflow-x-hidden">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-dark-text border-b dark:border-dark-border pb-2">{t('profile.edit.recoveryEmail')}</h3>
                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">
                    {t('profile.edit.addASeparateVerifiedEmail')}
                </p>
                {recoveryEmailVerified && !recoveryEmailPending && (
                    <p className="text-sm text-green-700 dark:text-green-400">{t('profile.edit.verifiedRecoveryEmail', { email: recoveryEmail })}</p>
                )}
                {recoveryEmailPending ? (
                    <form onSubmit={handleRecoveryEmailVerify} className="space-y-4">
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary">
                            {t('profile.edit.enterVerificationCode', { email: recoveryEmail })}
                        </p>
                        <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            pattern="[0-9]{6}"
                            maxLength={6}
                            placeholder={t('profile.edit.t6DigitVerificationCode')}
                            value={recoveryEmailCode}
                            onChange={(e) => setRecoveryEmailCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            required
                            className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg"
                        />
                        <button type="submit" disabled={recoveryEmailLoading || recoveryEmailCode.length !== 6}
                            className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-bold py-2 px-4 rounded-lg disabled:opacity-50">
                            {recoveryEmailLoading ? t('audit.profile.verifying') : t('profile.edit.verifyRecoveryEmail')}
                        </button>
                        <button type="button" disabled={recoveryEmailLoading}
                            onClick={() => { setRecoveryEmailPending(false); setRecoveryEmailCode(''); }}
                            className="ml-3 text-sm text-accent dark:text-dark-accent disabled:opacity-50">
                            {t('profile.edit.changeAddressOrRequestA')}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleRecoveryEmailRequest} className="space-y-4">
                        <input
                            type="email"
                            placeholder={t('profile.edit.recoveryEmailAddress')}
                            value={recoveryEmail}
                            onChange={(e) => setRecoveryEmail(e.target.value)}
                            required
                            autoComplete="email"
                            className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg"
                        />
                        <input
                            type="password"
                            placeholder={t('profile.edit.currentPassword')}
                            value={recoveryEmailPassword}
                            onChange={(e) => setRecoveryEmailPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                            className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg"
                        />
                        <button type="submit" disabled={recoveryEmailLoading}
                            className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-bold py-2 px-4 rounded-lg disabled:opacity-50">
                            {recoveryEmailLoading ? t('profile.edit.sending') : recoveryEmailVerified ? t('profile.edit.changeRecoveryEmail') : t('profile.edit.verifyRecoveryEmail')}
                        </button>
                    </form>
                )}
            </section>

            <form onSubmit={handlePasswordUpdate} className="space-y-4 p-4 sm:p-6 border dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface overflow-x-hidden">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-dark-text border-b dark:border-dark-border pb-2">{t('profile.edit.changePassword')}</h3>
                <input type="password" placeholder={t('profile.edit.currentPassword')} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required 
                    className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary transition box-border" disabled={passwordLoading} />
                <input type="password" placeholder={t('profile.edit.newPassword')} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required 
                    className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary transition box-border" disabled={passwordLoading} />
                <input type="password" placeholder={t('profile.edit.confirmNewPassword')} value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} required 
                    className="w-full p-3 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary transition box-border" disabled={passwordLoading} />
                <div className="flex justify-end pt-2">
                    <button type="submit" disabled={passwordLoading}
                        className="bg-primary-dark hover:bg-primary text-black font-bold py-2 px-4 rounded-lg shadow-md transition duration-150 flex items-center justify-center disabled:opacity-50"
                    >
                        {passwordLoading ? <Loader2 className="animate-spin mr-2" size={20} /> : <Save size={20} className="mr-2" />}
                        {t('profile.edit.setNewPassword')}
                    </button>
                </div>
            </form>
            </>}

            {activeTab === 'data' && <>
            <div className="p-4 sm:p-6 border dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-surface overflow-x-hidden space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-dark-text border-b dark:border-dark-border pb-2">{t('profile.edit.dataPortability')}</h3>
                <p className="text-sm text-gray-500 dark:text-dark-text-muted -mt-2">{t('profile.edit.exportYourRecordsAsA')}</p>

                {/* -- Export -------------------------------------------------- */}
                <div>
                    <h4 className="font-semibold text-gray-700 dark:text-dark-text-secondary mb-3 flex items-center gap-2"><Download size={16} /> {t('profile.edit.export')}</h4>

                    <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-3">{t('profile.edit.selectWhichSectionsToInclude')}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 mb-4">
                        {['animals','litters','enclosures','supplies','budget','shows'].map(s => (
                            <label key={s} className="flex items-center gap-1.5 text-sm text-gray-700 dark:text-dark-text-secondary cursor-pointer">
                                <input type="checkbox" checked={exportSections[s]} onChange={() => setExportSections(prev => ({ ...prev, [s]: !prev[s] }))}
                                    className="rounded" />
                                <span>{t(`nav.${s}`)}</span>
                            </label>
                        ))}
                    </div>

                    <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2">{t('profile.edit.format')}</p>
                    <div className="flex gap-5 mb-4">
                        {[['json', t('profile.edit.formatJSON')],['csv', t('profile.edit.formatCSV')],['xlsx', t('profile.edit.formatExcel')]].map(([val, label]) => (
                            <label key={val} className="flex items-center gap-1.5 text-sm text-gray-700 dark:text-dark-text-secondary cursor-pointer">
                                <input type="radio" name="exportFmt" value={val} checked={exportFormat === val} onChange={() => setExportFormat(val)} />
                                {label}
                            </label>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 mb-4 text-sm text-gray-700 dark:text-dark-text-secondary">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                            <input type="checkbox" checked={exportIncludeArchived} onChange={e => setExportIncludeArchived(e.target.checked)} className="rounded" />
                            {t('profile.edit.includeArchived')}
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                            <input type="checkbox" checked={exportIncludeSold} onChange={e => setExportIncludeSold(e.target.checked)} className="rounded" />
                            {t('profile.edit.includeSoldAnimals')}
                        </label>
                        {exportFormat === 'json' && (
                            <label className="flex items-center gap-1.5 cursor-pointer">
                                <input type="checkbox" checked={exportEmbedImages} onChange={e => setExportEmbedImages(e.target.checked)} className="rounded" />
                                {t('profile.edit.embedImagesBase64')}
                            </label>
                        )}
                    </div>

                    <button
                        onClick={handleExport}
                        disabled={exportLoading || !Object.values(exportSections).some(Boolean)}
                        className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-bold py-2 px-4 rounded-lg shadow-sm transition flex items-center gap-2 disabled:opacity-50"
                    >
                        {exportLoading ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />}
                        {t('profile.edit.exportData')}
                    </button>
                    <button
                        onClick={handleDownloadTemplate}
                        disabled={exportLoading}
                        className="ml-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text font-bold py-2 px-4 rounded-lg shadow-sm transition flex items-center gap-2 disabled:opacity-50"
                    >
                        <Download size={16} />{t('profile.edit.downloadTemplate')}
                    </button>
                </div>

                {/* -- Import -------------------------------------------------- */}
                <div className="border-t dark:border-dark-border pt-5">
                    <h4 className="font-semibold text-gray-700 dark:text-dark-text-secondary mb-3 flex items-center gap-2"><Upload size={16} /> {t('profile.edit.import')}</h4>
                    <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-3"><Trans i18nKey="profile.edit.uploadFileHelp" components={{ c: <code /> }} /></p>

                    {/* File picker */}
                    <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 dark:border-dark-border rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover transition mb-4 relative">
                        <input type="file" accept=".json,.zip,.xlsx,.xls" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                            onChange={e => { setImportFile(e.target.files?.[0] || null); setImportPreview(null); setImportResult(null); }} />
                        {importFile
                            ? <p className="text-sm font-medium text-gray-700 dark:text-dark-text-secondary flex items-center gap-1.5"><FileText size={16} />{importFile.name}</p>
                            : <>
                                <Upload size={22} className="text-gray-400 dark:text-dark-text-muted mb-1" />
                                <p className="text-sm text-gray-500 dark:text-dark-text-muted">{t('profile.edit.clickOrDragToUpload')}</p>
                              </>
                        }
                    </label>

                    {importFile && !importPreview && !importResult && (
                        <button onClick={handleImportPreview} disabled={importLoading}
                            className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-bold py-2 px-4 rounded-lg shadow-sm transition flex items-center gap-2 disabled:opacity-50"
                        >
                            {importLoading ? <Loader2 className="animate-spin" size={16} /> : <FileText size={16} />}
                            {t('profile.edit.previewImport')}
                        </button>
                    )}

                    {/* Import preview */}
                    {importPreview && (
                        <div className="space-y-4 mt-2">
                            <h5 className="font-semibold text-gray-700 dark:text-dark-text-secondary">{t('profile.edit.preview')}</h5>
                            <div className="overflow-x-auto rounded border dark:border-dark-border">
                                <table className="min-w-full text-sm">
                                    <thead className="bg-gray-100 dark:bg-dark-surface">
                                        <tr>
                                            <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.section')}</th>
                                            <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.records')}</th>
                                            <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.new')}</th>
                                            <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.conflicts')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y dark:divide-dark-border">
                                        {Object.entries(importPreview).map(([section, info]) => (
                                            <tr key={section} className="hover:bg-gray-50 dark:hover:bg-dark-surface-hover dark:text-dark-text">
                                                <td className="px-3 py-2 capitalize font-medium">{section}</td>
                                                <td className="px-3 py-2">{info.total}</td>
                                                <td className="px-3 py-2 text-green-700 dark:text-green-400">{info.new}</td>
                                                <td className="px-3 py-2 text-amber-600 dark:text-amber-400">{info.conflicts?.length || 0}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Conflict resolution */}
                            {Object.entries(importPreview).some(([_s, info]) => info.conflicts?.length > 0) && (
                                <div className="space-y-3">
                                    <p className="text-sm font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                                        <AlertTriangle size={15} />{t('profile.edit.duplicateRecordsFound')}
                                    </p>
                                    {Object.entries(importPreview).map(([section, info]) => {
                                        if (!info.conflicts?.length) return null;
                                        const bulkAction = importSectionActions[section] || 'skip';
                                        const expanded = importConflictsExpanded[section] || false;
                                        return (
                                            <div key={section} className="rounded border dark:border-amber-700/60 bg-amber-50 dark:bg-amber-900/20 overflow-hidden">
                                                {/* Section header: bulk action */}
                                                <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
                                                    <span className="text-xs font-semibold text-gray-700 dark:text-dark-text-secondary uppercase capitalize flex-1">{section}</span>
                                                    <span className="text-xs text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/30 rounded-full px-2 py-0.5 font-medium">
                                                        {t('audit.profile.duplicateCount', { count: info.conflicts.length })}
                                                    </span>
                                                    <select
                                                        value={bulkAction}
                                                        onChange={e => handleSectionBulkAction(section, e.target.value, info.conflicts)}
                                                        className="text-xs border dark:border-dark-text rounded px-2 py-1 bg-white dark:bg-dark-card-bg dark:text-dark-text font-medium"
                                                    >
                                                        <option value="skip">{t('profile.edit.skipAll')}</option>
                                                        <option value="overwrite">{t('profile.edit.overwriteAll')}</option>
                                                        <option value="createNew">{t('profile.edit.createAllAsNew')}</option>
                                                    </select>
                                                    <button
                                                        type="button"
                                                        onClick={() => setImportConflictsExpanded(prev => ({ ...prev, [section]: !prev[section] }))}
                                                        className="text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text flex items-center gap-0.5 whitespace-nowrap"
                                                    >
                                                        {expanded ? t('profile.edit.hide') : t('profile.edit.overrideIndividually')}
                                                        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                                    </button>
                                                </div>
                                                {/* Per-item overrides (collapsed by default) */}
                                                {expanded && (
                                                    <div className="border-t dark:border-amber-700/60 bg-white dark:bg-dark-card-bg px-3 pb-3 pt-2 space-y-1 max-h-52 overflow-y-auto">
                                                        {info.conflicts.map(conflict => {
                                                            const key = conflict.id_public || conflict.litter_id_public || conflict.name || '';
                                                            const displayName = conflict.name || conflict.litter_id_public || conflict.id_public || key;
                                                            const currentAction = importConflictResolutions[section]?.[key] || bulkAction;
                                                            const isOverridden = currentAction !== bulkAction;
                                                            return (
                                                                <div key={key} className="flex flex-wrap items-center gap-2 text-xs py-0.5">
                                                                    <span className="font-mono bg-gray-100 dark:bg-dark-surface border dark:border-dark-border rounded px-1.5 py-0.5 dark:text-dark-text">{key}</span>
                                                                    <span className="text-gray-500 dark:text-dark-text-muted flex-1 min-w-0 truncate">{displayName !== key ? displayName : ''}</span>
                                                                    <select
                                                                        value={currentAction}
                                                                        onChange={e => setConflictResolution(section, key, e.target.value)}
                                                                        className={`text-xs border rounded px-2 py-0.5 ${isOverridden ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700/60 font-semibold dark:text-dark-text' : 'bg-white dark:bg-dark-card-bg dark:border-dark-text dark:text-dark-text'}`}
                                                                    >
                                                                        <option value="skip">{t('profile.edit.skip')}</option>
                                                                        <option value="overwrite">{t('profile.edit.overwrite')}</option>
                                                                        <option value="createNew">{t('profile.edit.createAsNew')}</option>
                                                                    </select>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            <div className="flex gap-3 pt-1">
                                <button onClick={handleImportConfirm} disabled={importConfirmLoading}
                                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition flex items-center gap-2 disabled:opacity-50"
                                >
                                    {importConfirmLoading ? <Loader2 className="animate-spin" size={16} /> : <CheckCircle size={16} />}
                                    {t('profile.edit.confirmImport')}
                                </button>
                                <button onClick={() => { setImportPreview(null); setImportFile(null); }}
                                    className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text font-medium rounded-lg transition"
                                >
                                    {t('profile.edit.cancel')}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Import result */}
                    {importResult && (
                        <div className="mt-3 p-4 rounded-lg border bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700/60">
                            <p className="font-semibold text-green-800 dark:text-green-300 flex items-center gap-1.5 mb-2"><CheckCircle size={16} /> {t('profile.edit.importComplete')}</p>
                            {importResult.written && (
                                <div className="text-sm text-gray-700 dark:text-dark-text-secondary space-y-0.5 mb-2">
                                    {Object.entries(importResult.written).map(([s, n]) => (
                                        <p key={s}><span className="capitalize font-medium">{s}</span>: {t('audit.profile.writtenCount', { count: n })}{importResult.skipped?.[s] ? `, ${t('audit.profile.skippedCount', { count: importResult.skipped[s] })}` : ''}</p>
                                    ))}
                                </div>
                            )}
                            {importResult.errors?.length > 0 && (
                                <div className="mt-2">
                                    <p className="text-sm font-semibold text-red-700 dark:text-red-400 flex items-center gap-1"><AlertTriangle size={13} /> {t('audit.profile.errorCount', { count: importResult.errors.length })}:</p>
                                    <ul className="text-xs text-red-600 dark:text-red-300 list-disc list-inside mt-1 space-y-0.5 max-h-32 overflow-y-auto">
                                        {importResult.errors.map((e, i) => (
                                            <li key={i}>[{e.section}] {e.id}: {e.error}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            <button onClick={() => setImportResult(null)} className="mt-3 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text underline">{t('profile.edit.dismiss')}</button>
                        </div>
                    )}
                </div>

                <TableImport speciesList={zeSpeciesList} showModalMessage={showModalMessage} />

                {/* -- Third-party import disclaimer ---------------------------- */}
                <div className="border-t dark:border-dark-border pt-5">
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/60 rounded-lg p-3 mb-5 flex gap-2.5">
                        <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                        <div className="text-xs text-amber-800 dark:text-amber-300 space-y-1">
                            <p className="font-semibold">{t('profile.edit.importantPleaseReadBeforeImporting')}</p>
                            <ul className="list-disc list-inside space-y-0.5">
                                <li><Trans i18nKey="profile.edit.rich223" components={{ b: <strong /> }} /></li>
                                <li><Trans i18nKey="profile.edit.rich224" components={{ b: <strong /> }} /></li>
                                <li><Trans i18nKey="profile.edit.rich225" components={{ b: <strong /> }} /></li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* -- ZooEasy Import ------------------------------------------- */}
                <div className="border-t dark:border-dark-border pt-5">
                    <h4 className="font-semibold text-gray-700 dark:text-dark-text-secondary mb-1 flex items-center gap-2"><Upload size={16} /> {t('profile.edit.importFromZooeasy')}</h4>
                    <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-4">{t('profile.edit.exportYourAnimalsAndOr')}</p>

                    {/* Species */}
                    <div className="mb-4">
                        <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('profile.edit.species')} <span className="text-red-500">*</span> {t('profile.edit.requiredWhenImporting')}</label>
                        <div className="flex items-center gap-2 max-w-xs">
                            <select
                                value={zeSpecies}
                                onChange={e => setZeSpecies(e.target.value)}
                                className="flex-1 p-2 border border-gray-300 dark:border-dark-text rounded-lg text-sm focus:ring-primary focus:border-primary bg-white dark:bg-dark-card-bg dark:text-dark-text"
                            >
                                <option value="">{t('uiLeftovers.selectSpecies')}</option>
                                {(zeSpeciesList || []).map(s => (
                                    <option key={s.name} value={s.name}>{getLocalizedSpeciesName(s.name)}</option>
                                ))}
                            </select>
                            <button
                                type="button"
                                title={t('profile.edit.addNewSpecies')}
                                onClick={() => { setZeAddingSpecies(v => !v); setZeNewSpeciesName(''); }}
                                className="p-2 rounded-lg border border-gray-300 dark:border-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover text-gray-600 dark:text-dark-text-secondary transition"
                            >
                                <Plus size={15} />
                            </button>
                        </div>
                        {zeAddingSpecies && (
                            <div className="flex items-center gap-2 mt-2 max-w-xs">
                                <input
                                    type="text"
                                    placeholder={t('profile.edit.newSpeciesName')}
                                    value={zeNewSpeciesName}
                                    onChange={e => setZeNewSpeciesName(e.target.value)}
                                    className="flex-1 p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg text-sm focus:ring-primary focus:border-primary"
                                    onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
                                />
                                <button
                                    type="button"
                                    disabled={!zeNewSpeciesName.trim()}
                                    onClick={async () => {
                                        const name = zeNewSpeciesName.trim();
                                        if (!name) return;
                                        try {
                                            const resp = await apiClient.post('/species',
                                                { name, category: 'Mammal' }
                                            );
                                            const added = resp.data.species;
                                            setZeSpeciesList(prev => [...prev, added]);
                                            setZeSpecies(added.name);
                                            setZeAddingSpecies(false);
                                            setZeNewSpeciesName('');
                                        } catch (err) {
                                            if (err.response?.status === 409) {
                                                // Already exists just select it
                                                const existing = err.response.data.existing?.name || name;
                                                setZeSpecies(existing);
                                                setZeAddingSpecies(false);
                                            } else {
                                                showModalMessage(t('profile.edit.error'), err.response?.data?.message || t('profile.edit.failedToAddSpecies'));
                                            }
                                        }
                                    }}
                                    className="px-3 py-2 bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black text-xs font-bold rounded-lg transition disabled:opacity-40"
                                >
                                    {t('profile.edit.add')}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setZeAddingSpecies(false)}
                                    className="p-2 text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text transition"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* File pickers */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        {[['animals', zeAnimalsFile, setZeAnimalsFile, t('audit.profile.animalsCsv', { file: 'animals.csv' })],
                          ['breedingpairs', zePairsFile, setZePairsFile, t('audit.profile.pairsCsv')]].map(
                            ([key, file, setter, label]) => (
                                <label key={key} className="flex flex-col items-center justify-center h-20 border-2 border-dashed border-gray-300 dark:border-dark-border rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover transition relative">
                                    <input type="file" accept=".csv" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                        onChange={e => { setter(e.target.files?.[0] || null); setZePreview(null); setZeResult(null); }} />
                                    {file
                                        ? <p className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary flex items-center gap-1"><FileText size={13} />{file.name}</p>
                                        : <>
                                            <Upload size={16} className="text-gray-400 dark:text-dark-text-muted mb-1" />
                                            <p className="text-xs text-gray-500 dark:text-dark-text-muted text-center px-2">{label}</p>
                                          </>
                                    }
                                </label>
                            )
                        )}
                    </div>

                    {(zeAnimalsFile || zePairsFile) && !zePreview && !zeResult && (
                        <button
                            onClick={async () => {
                                if (zeAnimalsFile && !zeSpecies.trim()) {
                                    showModalMessage(t('profile.edit.speciesRequired'), t('profile.edit.pleaseEnterASpeciesName'));
                                    return;
                                }
                                setZeLoading(true);
                                setZePreview(null);
                                setZeResult(null);
                                setZeConflictResolutions({});
                                try {
                                    const fd = new FormData();
                                    if (zeAnimalsFile) fd.append('animals', zeAnimalsFile);
                                    if (zePairsFile) fd.append('breedingpairs', zePairsFile);
                                    fd.append('species', zeSpecies.trim());
                                    const resp = await apiClient.post('/import/zooeasy', fd);
                                    const preview = resp.data.preview || {};
                                    setZePreview(preview);
                                    // Select all animals by default
                                    setZeSelectedAnimals(new Set((preview.animals?.items || []).map(a => a.zeRegNum).filter(Boolean)));
                                    // Select non-duplicate litters by default
                                    setZeSelectedLitters(new Set((preview.litters?.items || []).filter(l => !l.isDuplicate).map(l => l.litterIndex)));
                                    setZeManualMappings({});
                                    setZeMappingSearch({ regNum: null, query: '', results: [], loading: false });
                                    // Default conflicts to 'use_existing' (keep CT ID for lineage, don't re-import)
                                    const defaults = {};
                                    for (const c of (preview.animals?.conflicts || [])) {
                                        defaults[c.zeRegNum] = 'use_existing';
                                    }
                                    setZeConflictResolutions(defaults);
                                } catch (err) {
                                    showModalMessage(t('profile.edit.zooeasyPreviewFailed'), err.response?.data?.message || err.message);
                                } finally {
                                    setZeLoading(false);
                                }
                            }}
                            disabled={zeLoading}
                            className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-bold py-2 px-4 rounded-lg shadow-sm transition flex items-center gap-2 disabled:opacity-50"
                        >
                            {zeLoading ? <Loader2 className="animate-spin" size={16} /> : <FileText size={16} />}
                            {t('profile.edit.previewImport')}
                        </button>
                    )}

                    {/* Preview */}
                    {zePreview && (
                        <div className="space-y-5 mt-3">

                            {/* Animals table */}
                            {zePreview.animals && (
                                <div>
                                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                                        <h5 className="font-semibold text-gray-700 dark:text-dark-text-secondary">
                                            {t('audit.profile.animalsTotal', { count: zePreview.animals.total })}
                                            {zePreview.animals.conflicts?.length > 0 && (() => {
                                                const high = zePreview.animals.conflicts.filter(c => c.confidence !== 'possible').length;
                                                const possible = zePreview.animals.conflicts.filter(c => c.confidence === 'possible').length;
                                                return (
                                                    <span className="ml-2 text-xs font-normal">
                                                        {high > 0 && <span className="text-amber-600 dark:text-amber-400">{t('audit.profile.duplicateCount', { count: high })}</span>}
                                                        {high > 0 && possible > 0 && <span className="text-gray-400 dark:text-dark-text-muted"> · </span>}
                                                        {possible > 0 && <span className="text-orange-500">{t('audit.profile.possibleMatchCount', { count: possible })}</span>}
                                                    </span>
                                                );
                                            })()}
                                        </h5>
                                        <div className="flex gap-2 text-xs flex-wrap">
                                            <button type="button"
                                                onClick={() => setZeSelectedAnimals(new Set((zePreview.animals.items || []).map(a => a.zeRegNum).filter(Boolean)))}
                                                className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.selectAll')}</button>
                                            <button type="button"
                                                onClick={() => setZeSelectedAnimals(new Set())}
                                                className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.deselectAll')}</button>
                                            <span className="border-l dark:border-dark-border mx-1"></span>
                                            <button type="button"
                                                onClick={() => { const conflictRegs = new Set((zePreview.animals.conflicts || []).map(c => c.zeRegNum)); setZeSelectedAnimals(new Set((zePreview.animals.items || []).filter(a => !conflictRegs.has(a.zeRegNum)).map(a => a.zeRegNum).filter(Boolean))); }}
                                                className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-green-700 dark:text-green-400">{t('profile.edit.newOnly')}</button>
                                            <button type="button"
                                                onClick={() => { const dupRegs = new Set((zePreview.animals.conflicts || []).filter(c => c.confidence !== 'possible').map(c => c.zeRegNum)); setZeSelectedAnimals(new Set((zePreview.animals.items || []).filter(a => dupRegs.has(a.zeRegNum)).map(a => a.zeRegNum).filter(Boolean))); }}
                                                className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-amber-700 dark:text-amber-400">{t('profile.edit.duplicatesOnly')}</button>
                                            <button type="button"
                                                onClick={() => { const possRegs = new Set((zePreview.animals.conflicts || []).filter(c => c.confidence === 'possible').map(c => c.zeRegNum)); setZeSelectedAnimals(new Set((zePreview.animals.items || []).filter(a => possRegs.has(a.zeRegNum)).map(a => a.zeRegNum).filter(Boolean))); }}
                                                className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-orange-700 dark:text-orange-400">{t('profile.edit.possibleOnly')}</button>
                                        </div>
                                    </div>
                                    <div className="border dark:border-dark-border rounded-lg overflow-hidden">
                                        <div className="overflow-x-auto max-h-96 overflow-y-auto">
                                            <table className="min-w-full text-xs">
                                                <thead className="bg-gray-100 dark:bg-dark-surface sticky top-0 z-10">
                                                    <tr>
                                                        <th className="px-2 py-2 w-8"></th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.name')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.gender')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.born')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('uiLeftovers.regNo')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('uiLeftovers.sireNo')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('uiLeftovers.damNo')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.color')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.coat')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.status')}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y dark:divide-dark-border bg-white dark:bg-dark-card-bg">
                                                    {(zePreview.animals.items || []).map(a => {
                                                        const isSelected = zeSelectedAnimals.has(a.zeRegNum);
                                                        const conflict = zePreview.animals.conflicts?.find(c => c.zeRegNum === a.zeRegNum);
                                                        const resolution = zeConflictResolutions[a.zeRegNum] || 'use_existing';
                                                        return (
                                                            <React.Fragment key={a.zeRegNum || a.name}>
                                                                <tr className={`transition dark:text-dark-text ${!isSelected ? 'opacity-40 bg-gray-50 dark:bg-dark-surface' : conflict ? 'bg-amber-50 dark:bg-amber-900/20' : ''}`}>
                                                                    <td className="px-2 py-1.5 text-center">
                                                                        <input type="checkbox" checked={isSelected}
                                                                            onChange={e => setZeSelectedAnimals(prev => {
                                                                                const next = new Set(prev);
                                                                                if (e.target.checked) next.add(a.zeRegNum); else next.delete(a.zeRegNum);
                                                                                return next;
                                                                            })}
                                                                            className="rounded" />
                                                                    </td>
                                                                    <td className="px-2 py-1.5 font-medium text-gray-800 dark:text-dark-text whitespace-nowrap">{[a.prefix, a.name, a.suffix].filter(Boolean).join(' ')}</td>
                                                                    <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{a.gender || '?'}</td>
                                                                    <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary whitespace-nowrap">{a.birthDate || '?'}</td>
                                                                    <td className="px-2 py-1.5 font-mono text-gray-500 dark:text-dark-text-muted">{a.zeRegNum || '?'}</td>
                                                                    <td className="px-2 py-1.5 font-mono text-gray-400 dark:text-dark-text-muted">{a.sireRegNum || '?'}</td>
                                                                    <td className="px-2 py-1.5 font-mono text-gray-400 dark:text-dark-text-muted">{a.damRegNum || '?'}</td>
                                                                    <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{a.color || '?'}</td>
                                                                    <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{a.coat || '?'}</td>
                                                                    <td className="px-2 py-1.5">
                                                                        {conflict
                                                                            ? conflict.confidence === 'possible'
                                                                                ? <span className="px-1.5 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded text-xs font-medium">{t('profile.edit.possibleMatch')}</span>
                                                                                : <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium">{t('profile.edit.duplicate')}</span>
                                                                            : zeManualMappings[a.zeRegNum]
                                                                                ? <span className="px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs font-medium">{t('profile.edit.mapped')}</span>
                                                                                : <span className="px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded text-xs font-medium">{t('profile.edit.new')}</span>}
                                                                    </td>
                                                                </tr>
                                                                {/* Manual mapping sub-row for New/Mapped rows */}
                                                                {!conflict && isSelected && (
                                                                    <tr className={zeManualMappings[a.zeRegNum] ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-gray-50 dark:bg-dark-surface'}>
                                                                        <td></td>
                                                                        <td colSpan="9" className="px-3 pb-2 pt-0">
                                                                            {zeManualMappings[a.zeRegNum] ? (
                                                                                <div className="flex items-center gap-2 text-xs pt-1">
                                                                                    <span className="text-blue-700 dark:text-blue-400">&#x21AA; {t('audit.profile.mappedTo')} <span className="font-mono font-semibold">{zeManualMappings[a.zeRegNum].id_public}</span> &mdash; {zeManualMappings[a.zeRegNum].name}</span>
                                                                                    <button type="button" onClick={() => setZeManualMappings(prev => { const n = { ...prev }; delete n[a.zeRegNum]; return n; })}
                                                                                        className="text-gray-400 dark:text-dark-text-muted hover:text-red-500 transition ml-1" title={t('profile.edit.removeMapping')}><X size={11} /></button>
                                                                                </div>
                                                                            ) : (
                                                                                <div className="pt-1">
                                                                                    {zeMappingSearch.regNum === a.zeRegNum ? (
                                                                                        <div className="flex flex-col gap-1.5">
                                                                                            <div className="flex items-center gap-1.5">
                                                                                                <input autoFocus type="text" placeholder={t('profile.edit.searchCtAnimalByName')}
                                                                                                    value={zeMappingSearch.query}
                                                                                                    onChange={async e => {
                                                                                                        const q = e.target.value;
                                                                                                        setZeMappingSearch(prev => ({ ...prev, query: q, loading: true, results: [] }));
                                                                                                        if (!q.trim()) { setZeMappingSearch(prev => ({ ...prev, loading: false })); return; }
                                                                                                        try {
                                                                                                            const [privateRes, publicRes] = await Promise.allSettled([
                                                                                                                apiClient.get('/animals', { params: { name: q } }),
                                                                                                                apiClient.get('/public/global/animals', { params: { name: q, limit: 10 } }),
                                                                                                            ]);
                                                                                                            const own = privateRes.status === 'fulfilled' ? privateRes.value.data : [];
                                                                                                            const pub = publicRes.status === 'fulfilled' ? publicRes.value.data : [];
                                                                                                            const seen = new Set(own.map(a => a.id_public));
                                                                                                            const merged = [...own, ...pub.filter(a => !seen.has(a.id_public))];
                                                                                                            setZeMappingSearch(prev => ({ ...prev, results: merged.slice(0, 10), loading: false }));
                                                                                                        } catch { setZeMappingSearch(prev => ({ ...prev, loading: false })); }
                                                                                                    }}
                                                                                                    className="flex-1 max-w-xs text-xs border dark:border-dark-border dark:bg-dark-card-bg dark:text-dark-text rounded px-2 py-1 focus:ring-primary focus:border-primary"
                                                                                                />
                                                                                                {zeMappingSearch.loading && <Loader2 size={11} className="animate-spin text-gray-400 dark:text-dark-text-muted" />}
                                                                                                <button type="button" onClick={() => setZeMappingSearch({ regNum: null, query: '', results: [], loading: false })}
                                                                                                    className="text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text"><X size={11} /></button>
                                                                                            </div>
                                                                                            {zeMappingSearch.results.length > 0 && (
                                                                                                <div className="border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg shadow-sm divide-y dark:divide-dark-border max-w-sm max-h-40 overflow-y-auto">
                                                                                                    {zeMappingSearch.results.map(r => (
                                                                                                        <button key={r.id_public} type="button"
                                                                                                            onClick={() => {
                                                                                                                setZeManualMappings(prev => ({ ...prev, [a.zeRegNum]: { id_public: r.id_public, name: [r.prefix, r.name, r.suffix].filter(Boolean).join(' ') } }));
                                                                                                                setZeMappingSearch({ regNum: null, query: '', results: [], loading: false });
                                                                                                            }}
                                                                                                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-dark-surface-hover transition text-xs"
                                                                                                        >
                                                                                                            <span className="font-medium text-gray-800 dark:text-dark-text">{[r.prefix, r.name, r.suffix].filter(Boolean).join(' ')}</span>
                                                                                                            <span className="text-gray-400 dark:text-dark-text-muted ml-2 font-mono">{r.id_public}</span>
                                                                                                            {r.birthDate && <span className="text-gray-400 dark:text-dark-text-muted ml-1">&middot; {String(r.birthDate).slice(0,10)}</span>}
                                                                                                            {r.gender && <span className="text-gray-400 dark:text-dark-text-muted ml-1">&middot; {r.gender}</span>}
                                                                                                            {r.breederName && <span className="text-gray-300 dark:text-dark-text-muted ml-1">&middot; {r.breederName}</span>}
                                                                                                        </button>
                                                                                                    ))}
                                                                                                </div>
                                                                                            )}
                                                                                        </div>
                                                                                    ) : (
                                                                                        <button type="button"
                                                                                            onClick={() => setZeMappingSearch({ regNum: a.zeRegNum, query: '', results: [], loading: false })}
                                                                                            className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline"
                                                                                        >
                                                                                            {t('audit.profile.mapToExistingAnimalForParents')}
                                                                                        </button>
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                                {conflict && isSelected && (
                                                                    <tr className={`${conflict.confidence === 'possible' ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
                                                                        <td></td>
                                                                        <td colSpan="9" className="px-3 pb-2 pt-0">
                                                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-amber-800 dark:text-amber-300 pt-1">
                                                                                <AlertTriangle size={11} className="shrink-0 text-amber-500" />
                                                                                <span>
                                                                                    {conflict.confidence === 'possible' ? t('audit.profile.possibleMatch') : t('audit.profile.matches')}{' '}
                                                                                    <span className="font-mono">{conflict.existingId}</span>
                                                                                    {conflict.existingName && conflict.existingName !== conflict.name && <span> &ldquo;{conflict.existingName}&rdquo;</span>}
                                                                                    {conflict.existingBirthDate && <span> &middot; {conflict.existingBirthDate}</span>}
                                                                                    {' '}({conflict.isOwnedByImporter ? t('audit.profile.yourAnimal') : t('audit.profile.ownedBy', { owner: conflict.existingOwner })})
                                                                                    {` • ${t('audit.profile.matchedBy')} `}{conflict.matchType === 'id' ? t('audit.profile.byRegistration') : conflict.matchType === 'name+birthDate' ? t('audit.profile.byNameBirth') : t('audit.profile.byName')}
                                                                                </span>
                                                                                <select
                                                                                    value={resolution}
                                                                                    onChange={e => setZeConflictResolutions(prev => ({ ...prev, [a.zeRegNum]: e.target.value }))}
                                                                                    className="border dark:border-dark-border rounded px-2 py-0.5 bg-white dark:bg-dark-card-bg text-gray-700 dark:text-dark-text font-medium text-xs"
                                                                                >
                                                                                    <option value="use_existing">{t('profile.edit.useExistingCtAnimalFor')}</option>
                                                                                    <option value="import_anyway">{t('profile.edit.importAnywayAsNewEntry')}</option>
                                                                                </select>
                                                                            </div>
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                            </React.Fragment>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-400 dark:text-dark-text-muted mt-1">
                                        {t('audit.profile.selectedOfTotal', { selected: zeSelectedAnimals.size, total: zePreview.animals.total })}
                                        {(() => {
                                            const dupeLinks = [...zeSelectedAnimals].filter(r => {
                                                const c = zePreview.animals.conflicts?.find(x => x.zeRegNum === r);
                                                return c && (zeConflictResolutions[r] || 'use_existing') === 'use_existing';
                                            }).length;
                                            return dupeLinks > 0 ? ` \u00b7 ${dupeLinks} duplicate${dupeLinks !== 1 ? 's' : ''} will link to existing CT animals` : '';
                                        })()}
                                    </p>
                                </div>
                            )}

                            {/* Litters table */}
                            {zePreview.litters?.items?.length > 0 && (
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <h5 className="font-semibold text-gray-700 dark:text-dark-text-secondary">{t('audit.profile.littersTotal', { count: zePreview.litters.total })}</h5>
                                        <div className="flex gap-2 text-xs">
                                            <button type="button" onClick={() => setZeSelectedLitters(new Set(zePreview.litters.items.map(l => l.litterIndex)))} className="text-primary hover:underline">{t('profile.edit.selectAll')}</button>
                                            <button type="button" onClick={() => setZeSelectedLitters(new Set())} className="text-gray-400 dark:text-dark-text-muted hover:underline">{t('profile.edit.deselectAll')}</button>
                                        </div>
                                    </div>
                                    <div className="border dark:border-dark-border rounded-lg overflow-hidden">
                                        <div className="overflow-x-auto max-h-48 overflow-y-auto">
                                            <table className="min-w-full text-xs">
                                                <thead className="bg-gray-100 dark:bg-dark-surface sticky top-0">
                                                    <tr>
                                                        <th className="px-2 py-2"></th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.nestLetter')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.matingDate')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.birthDate')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.sire')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.dam')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.bornCount')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.status')}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y dark:divide-dark-border bg-white dark:bg-dark-card-bg">
                                                    {zePreview.litters.items.map((l, i) => {
                                                        const isSelected = zeSelectedLitters.has(l.litterIndex);
                                                        return (
                                                            <tr key={i} className={`transition dark:text-dark-text ${!isSelected ? 'opacity-40 bg-gray-50 dark:bg-dark-surface' : l.isDuplicate ? 'bg-amber-50 dark:bg-amber-900/20' : ''}`}>
                                                                <td className="px-2 py-1.5 text-center">
                                                                    <input type="checkbox" checked={isSelected}
                                                                        onChange={e => setZeSelectedLitters(prev => {
                                                                            const next = new Set(prev);
                                                                            if (e.target.checked) next.add(l.litterIndex); else next.delete(l.litterIndex);
                                                                            return next;
                                                                        })}
                                                                        className="rounded" />
                                                                </td>
                                                                <td className="px-2 py-1.5 font-medium text-gray-700 dark:text-dark-text-secondary">{l.nestLetter || '?'}</td>
                                                                <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{l.matingDate ? String(l.matingDate).slice(0,10) : '?'}</td>
                                                                <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{l.birthDate ? String(l.birthDate).slice(0,10) : '?'}</td>
                                                                <td className="px-2 py-1.5 text-gray-700 dark:text-dark-text-secondary" title={l.maleRegNum || ''}>
                                                                    {l.maleName || l.maleRegNum || '?'}
                                                                    {l.maleCtId && <span className="ml-1.5 px-1 py-0.5 text-xs font-mono bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">{l.maleCtId}</span>}
                                                                    {!l.maleCtId && l.maleRegNum && <span className="ml-1.5 px-1 py-0.5 text-xs bg-gray-100 dark:bg-dark-surface text-gray-400 dark:text-dark-text-muted rounded">{t('uiLeftovers.noCtMatch')}</span>}
                                                                </td>
                                                                <td className="px-2 py-1.5 text-gray-700 dark:text-dark-text-secondary" title={l.femaleRegNum || ''}>
                                                                    {l.femaleName || l.femaleRegNum || '?'}
                                                                    {l.femaleCtId && <span className="ml-1.5 px-1 py-0.5 text-xs font-mono bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">{l.femaleCtId}</span>}
                                                                    {!l.femaleCtId && l.femaleRegNum && <span className="ml-1.5 px-1 py-0.5 text-xs bg-gray-100 dark:bg-dark-surface text-gray-400 dark:text-dark-text-muted rounded">{t('uiLeftovers.noCtMatch')}</span>}
                                                                </td>
                                                                <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{l.litterSizeBorn != null ? l.litterSizeBorn : '?'}</td>
                                                                <td className="px-2 py-1.5">
                                                                    {l.isDuplicate
                                                                        ? <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium" title={l.existingLitterId || ''}>{t('profile.edit.duplicate')}</span>
                                                                        : <span className="px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded text-xs font-medium">{t('profile.edit.new')}</span>}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 pt-1">
                                <button
                                    onClick={async () => {
                                        setZeConfirmLoading(true);
                                        try {
                                            const fd = new FormData();
                                            if (zeAnimalsFile) fd.append('animals', zeAnimalsFile);
                                            if (zePairsFile) fd.append('breedingpairs', zePairsFile);
                                            fd.append('species', zeSpecies.trim());
                                            fd.append('confirm', 'true');
                                            fd.append('selectedAnimals', JSON.stringify([...zeSelectedAnimals]));
                                            fd.append('selectedLitters', JSON.stringify([...zeSelectedLitters]));
                                            // Merge manual mappings into conflictResolutions as map_to:<id>
                                            const finalResolutions = { ...zeConflictResolutions };
                                            for (const [regNum, mapping] of Object.entries(zeManualMappings)) {
                                                finalResolutions[regNum] = `map_to:${mapping.id_public}`;
                                            }
                                            fd.append('conflictResolutions', JSON.stringify(finalResolutions));
                                            const resp = await apiClient.post('/import/zooeasy', fd);
                                            setZeResult(resp.data);
                                            setZePreview(null);
                                            setZeAnimalsFile(null);
                                            setZePairsFile(null);
                                            window.dispatchEvent(new Event('animals-changed'));
                                        } catch (err) {
                                            showModalMessage(t('profile.edit.zooeasyImportFailed'), err.response?.data?.message || err.message);
                                        } finally {
                                            setZeConfirmLoading(false);
                                        }
                                    }}
                                    disabled={zeConfirmLoading}
                                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition flex items-center gap-2 disabled:opacity-50"
                                >
                                    {zeConfirmLoading ? <Loader2 className="animate-spin" size={16} /> : <CheckCircle size={16} />}
                                    {t('profile.edit.confirmImport')}
                                </button>
                                <button
                                    onClick={() => { setZePreview(null); setZeAnimalsFile(null); setZePairsFile(null); setZeManualMappings({}); setZeMappingSearch({ regNum: null, query: '', results: [], loading: false }); setZeSelectedLitters(new Set()); }}
                                    className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text font-medium rounded-lg transition"
                                >
                                    {t('profile.edit.cancel')}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Result */}
                    {zeResult && (
                        <div className="mt-3 p-4 rounded-lg border bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700/60">
                            <p className="font-semibold text-green-800 dark:text-green-300 flex items-center gap-1.5 mb-2"><CheckCircle size={16} /> {t('profile.edit.zooeasyImportComplete')}</p>
                            <div className="text-sm text-gray-700 dark:text-dark-text-secondary space-y-0.5 mb-2">
                                {zeResult.written && Object.entries(zeResult.written).map(([s, n]) => (
                                    <p key={s}><span className="capitalize font-medium">{s}</span>: {t('audit.profile.importedCount', { count: n })}{zeResult.skipped?.[s] ? `, ${t('audit.profile.skippedDuplicatesCount', { count: zeResult.skipped[s] })}` : ''}</p>
                                ))}
                            </div>
                            {zeResult.errors?.length > 0 && (
                                <div className="mt-2">
                                    <p className="text-sm font-semibold text-red-700 dark:text-red-400 flex items-center gap-1"><AlertTriangle size={13} /> {t('audit.profile.errorCount', { count: zeResult.errors.length })}:</p>
                                    <ul className="text-xs text-red-600 dark:text-red-300 list-disc list-inside mt-1 space-y-0.5 max-h-32 overflow-y-auto">
                                        {zeResult.errors.map((e, i) => (
                                            <li key={i}>[{e.section}] {e.id}: {e.error}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            <button onClick={() => setZeResult(null)} className="mt-3 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text underline">{t('profile.edit.dismiss')}</button>
                        </div>
                    )}
                </div>

                {/* -- Kintraks Import --------------------------------------- */}
                <div className="border-t dark:border-dark-border pt-5">
                    <h4 className="font-semibold text-gray-700 dark:text-dark-text-secondary mb-1 flex items-center gap-2"><Upload size={16} /> {t('profile.edit.importFromKintraks')}</h4>
                    <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-4">{t('profile.edit.exportYourAnimalsExportAnd')}</p>

                    {/* Species */}
                    <div className="mb-4">
                        <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('profile.edit.species')} <span className="text-red-500">*</span> {t('profile.edit.requiredWhenImporting')}</label>
                        <div className="flex items-center gap-2 max-w-xs">
                            <select
                                value={ktkSpecies}
                                onChange={e => setKtkSpecies(e.target.value)}
                                className="flex-1 p-2 border border-gray-300 dark:border-dark-text rounded-lg text-sm focus:ring-primary focus:border-primary bg-white dark:bg-dark-card-bg dark:text-dark-text"
                            >
                                <option value="">{t('uiLeftovers.selectSpecies')}</option>
                                {(zeSpeciesList || []).map(s => (
                                    <option key={s.name} value={s.name}>{getLocalizedSpeciesName(s.name)}</option>
                                ))}
                            </select>
                            <button
                                type="button"
                                title={t('profile.edit.addNewSpecies')}
                                onClick={() => { setKtkAddingSpecies(v => !v); setKtkNewSpeciesName(''); }}
                                className="p-2 rounded-lg border border-gray-300 dark:border-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover text-gray-600 dark:text-dark-text-secondary transition"
                            >
                                <Plus size={15} />
                            </button>
                        </div>
                        {ktkAddingSpecies && (
                            <div className="flex items-center gap-2 mt-2 max-w-xs">
                                <input
                                    type="text"
                                    placeholder={t('profile.edit.newSpeciesName')}
                                    value={ktkNewSpeciesName}
                                    onChange={e => setKtkNewSpeciesName(e.target.value)}
                                    className="flex-1 p-2 border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg text-sm focus:ring-primary focus:border-primary"
                                    onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
                                />
                                <button
                                    type="button"
                                    disabled={!ktkNewSpeciesName.trim()}
                                    onClick={async () => {
                                        const name = ktkNewSpeciesName.trim();
                                        if (!name) return;
                                        try {
                                            const resp = await apiClient.post('/species',
                                                { name, category: 'Mammal' }
                                            );
                                            const added = resp.data.species;
                                            setZeSpeciesList(prev => [...prev, added]);
                                            setKtkSpecies(added.name);
                                            setKtkAddingSpecies(false);
                                            setKtkNewSpeciesName('');
                                        } catch (err) {
                                            if (err.response?.status === 409) {
                                                const existing = err.response.data.existing?.name || name;
                                                setKtkSpecies(existing);
                                                setKtkAddingSpecies(false);
                                            } else {
                                                showModalMessage(t('profile.edit.error'), err.response?.data?.message || t('profile.edit.failedToAddSpecies'));
                                            }
                                        }
                                    }}
                                    className="px-3 py-2 bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black text-xs font-bold rounded-lg transition disabled:opacity-40"
                                >
                                    {t('profile.edit.add')}
                                </button>
                                <button type="button" onClick={() => setKtkAddingSpecies(false)} className="p-2 text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text transition">
                                    <X size={14} />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* File pickers */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        {[['animals', ktkAnimalsFile, setKtkAnimalsFile, t('audit.profile.animalsCsv', { file: 'Export_*.csv' })],
                          ['breedingrecords', ktkBreedingFile, setKtkBreedingFile, t('audit.profile.recordsCsv')]].map(
                            ([key, file, setter, label]) => (
                                <label key={key} className="flex flex-col items-center justify-center h-20 border-2 border-dashed border-gray-300 dark:border-dark-border rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover transition relative">
                                    <input type="file" accept=".csv" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                        onChange={e => { setter(e.target.files?.[0] || null); setKtkPreview(null); setKtkResult(null); }} />
                                    {file
                                        ? <p className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary flex items-center gap-1"><FileText size={13} />{file.name}</p>
                                        : <><Upload size={16} className="text-gray-400 dark:text-dark-text-muted mb-1" /><p className="text-xs text-gray-500 dark:text-dark-text-muted text-center px-2">{label}</p></>
                                    }
                                </label>
                            )
                        )}
                    </div>

                    {(ktkAnimalsFile || ktkBreedingFile) && !ktkPreview && !ktkResult && (
                        <button
                            onClick={async () => {
                                if (ktkAnimalsFile && !ktkSpecies.trim()) {
                                    showModalMessage(t('profile.edit.speciesRequired'), t('profile.edit.pleaseSelectASpeciesBefore'));
                                    return;
                                }
                                setKtkLoading(true);
                                setKtkPreview(null);
                                setKtkResult(null);
                                setKtkConflictResolutions({});
                                try {
                                    const fd = new FormData();
                                    if (ktkAnimalsFile) fd.append('animals', ktkAnimalsFile);
                                    if (ktkBreedingFile) fd.append('breedingrecords', ktkBreedingFile);
                                    fd.append('species', ktkSpecies.trim());
                                    const resp = await apiClient.post('/import/kintraks', fd);
                                    const preview = resp.data.preview || {};
                                    setKtkPreview(preview);
                                    setKtkSelectedAnimals(new Set((preview.animals?.items || []).map(a => a.registration || a.kintrakId).filter(Boolean)));
                                    setKtkSelectedLitters(new Set((preview.litters?.items || []).map(l => l.litterIndex)));
                                    setKtkManualMappings({});
                                    setKtkMappingSearch({ registration: null, query: '', results: [], loading: false });
                                    const defaults = {};
                                    for (const c of (preview.animals?.conflicts || [])) {
                                        defaults[c.registration || c.kintrakId] = 'use_existing';
                                    }
                                    setKtkConflictResolutions(defaults);
                                } catch (err) {
                                    showModalMessage(t('profile.edit.kintraksPreviewFailed'), err.response?.data?.message || err.message);
                                } finally {
                                    setKtkLoading(false);
                                }
                            }}
                            disabled={ktkLoading}
                            className="bg-primary dark:bg-dark-primary hover:bg-primary-dark text-black font-bold py-2 px-4 rounded-lg shadow-sm transition flex items-center gap-2 disabled:opacity-50"
                        >
                            {ktkLoading ? <Loader2 className="animate-spin" size={16} /> : <FileText size={16} />}
                            {t('profile.edit.previewImport')}
                        </button>
                    )}

                    {/* Preview */}
                    {ktkPreview && (
                        <div className="space-y-5 mt-3">

                            {/* Animals table */}
                            {ktkPreview.animals && (
                                <div>
                                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                                        <h5 className="font-semibold text-gray-700 dark:text-dark-text-secondary">
                                            {t('audit.profile.animalsTotal', { count: ktkPreview.animals.total })}
                                            {ktkPreview.animals.conflicts?.length > 0 && (() => {
                                                const high     = ktkPreview.animals.conflicts.filter(c => c.confidence !== 'possible').length;
                                                const possible = ktkPreview.animals.conflicts.filter(c => c.confidence === 'possible').length;
                                                return (
                                                    <span className="ml-2 text-xs font-normal">
                                                        {high > 0 && <span className="text-amber-600 dark:text-amber-400">{t('audit.profile.duplicateCount', { count: high })}</span>}
                                                        {high > 0 && possible > 0 && <span className="text-gray-400 dark:text-dark-text-muted"> · </span>}
                                                        {possible > 0 && <span className="text-orange-500">{t('audit.profile.possibleMatchCount', { count: possible })}</span>}
                                                    </span>
                                                );
                                            })()}
                                        </h5>
                                        <div className="flex gap-2 text-xs flex-wrap">
                                            <button type="button"
                                                onClick={() => setKtkSelectedAnimals(new Set((ktkPreview.animals.items || []).map(a => a.registration || a.kintrakId).filter(Boolean)))}
                                                className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.selectAll')}</button>
                                            <button type="button"
                                                onClick={() => setKtkSelectedAnimals(new Set())}
                                                className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.deselectAll')}</button>
                                            <span className="border-l dark:border-dark-border mx-1"></span>
                                            <button type="button"
                                                onClick={() => { const conflictKtIds = new Set((ktkPreview.animals.conflicts || []).map(c => c.kintrakId)); setKtkSelectedAnimals(new Set((ktkPreview.animals.items || []).filter(a => !conflictKtIds.has(a.kintrakId)).map(a => a.registration || a.kintrakId).filter(Boolean))); }}
                                                className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-green-700 dark:text-green-400">{t('profile.edit.newOnly')}</button>
                                            <button type="button"
                                                onClick={() => { const dupKtIds = new Set((ktkPreview.animals.conflicts || []).filter(c => c.confidence !== 'possible').map(c => c.kintrakId)); setKtkSelectedAnimals(new Set((ktkPreview.animals.items || []).filter(a => dupKtIds.has(a.kintrakId)).map(a => a.registration || a.kintrakId).filter(Boolean))); }}
                                                className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-amber-700 dark:text-amber-400">{t('profile.edit.duplicatesOnly')}</button>
                                            <button type="button"
                                                onClick={() => { const possKtIds = new Set((ktkPreview.animals.conflicts || []).filter(c => c.confidence === 'possible').map(c => c.kintrakId)); setKtkSelectedAnimals(new Set((ktkPreview.animals.items || []).filter(a => possKtIds.has(a.kintrakId)).map(a => a.registration || a.kintrakId).filter(Boolean))); }}
                                                className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-orange-700 dark:text-orange-400">{t('profile.edit.possibleOnly')}</button>
                                        </div>
                                    </div>
                                    <div className="border dark:border-dark-border rounded-lg overflow-hidden">
                                        <div className="overflow-x-auto max-h-96 overflow-y-auto">
                                            <table className="min-w-full text-xs">
                                                <thead className="bg-gray-100 dark:bg-dark-surface sticky top-0 z-10">
                                                    <tr>
                                                        <th className="px-2 py-2 w-8"></th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.name')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.gender')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.born')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('uiLeftovers.regNo')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.color')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.coat')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.status')}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y dark:divide-dark-border bg-white dark:bg-dark-card-bg">
                                                    {(ktkPreview.animals.items || []).map(a => {
                                                        const aKey = a.registration || a.kintrakId;
                                                        const isSelected = ktkSelectedAnimals.has(aKey);
                                                        const conflict   = ktkPreview.animals.conflicts?.find(c => c.kintrakId === a.kintrakId);
                                                        const resolution = ktkConflictResolutions[aKey] || 'use_existing';
                                                        return (
                                                            <React.Fragment key={aKey}>
                                                                <tr className={`transition dark:text-dark-text ${!isSelected ? 'opacity-40 bg-gray-50 dark:bg-dark-surface' : conflict ? (conflict.confidence === 'possible' ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-amber-50 dark:bg-amber-900/20') : ''}`}>
                                                                    <td className="px-2 py-1.5 text-center">
                                                                        <input type="checkbox" checked={isSelected}
                                                                            onChange={e => setKtkSelectedAnimals(prev => {
                                                                                const next = new Set(prev);
                                                                                if (e.target.checked) next.add(aKey); else next.delete(aKey);
                                                                                return next;
                                                                            })}
                                                                            className="rounded" />
                                                                    </td>
                                                                    <td className="px-2 py-1.5 font-medium text-gray-800 dark:text-dark-text whitespace-nowrap">{[a.prefix, a.name, a.suffix].filter(Boolean).join(' ')}</td>
                                                                    <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{a.gender || '?'}</td>
                                                                    <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary whitespace-nowrap">{a.birthDate ? String(a.birthDate).slice(0,10) : '?'}</td>
                                                                    <td className="px-2 py-1.5 font-mono text-gray-500 dark:text-dark-text-muted">{a.registration || '?'}</td>
                                                                    <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{a.color || '?'}</td>
                                                                    <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{a.coat || '?'}</td>
                                                                    <td className="px-2 py-1.5">
                                                                        {conflict
                                                                            ? conflict.confidence === 'possible'
                                                                                ? <span className="px-1.5 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded text-xs font-medium">{t('profile.edit.possibleMatch')}</span>
                                                                                : <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium">{t('profile.edit.duplicate')}</span>
                                                                            : ktkManualMappings[aKey]
                                                                                ? <span className="px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs font-medium">{t('profile.edit.mapped')}</span>
                                                                                : <span className="px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded text-xs font-medium">{t('profile.edit.new')}</span>}
                                                                    </td>
                                                                </tr>
                                                                {/* Manual mapping sub-row for New/Mapped rows */}
                                                                {!conflict && isSelected && (
                                                                    <tr className={ktkManualMappings[aKey] ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-gray-50 dark:bg-dark-surface'}>
                                                                        <td></td>
                                                                        <td colSpan="7" className="px-3 pb-2 pt-0">
                                                                            {ktkManualMappings[aKey] ? (
                                                                                <div className="flex items-center gap-2 text-xs pt-1">
                                                                                    <span className="text-blue-700 dark:text-blue-400">&#x21AA; {t('audit.profile.mappedTo')} <span className="font-mono font-semibold">{ktkManualMappings[aKey].id_public}</span> &mdash; {ktkManualMappings[aKey].name}</span>
                                                                                    <button type="button" onClick={() => setKtkManualMappings(prev => { const n = { ...prev }; delete n[aKey]; return n; })}
                                                                                        className="text-gray-400 dark:text-dark-text-muted hover:text-red-500 transition ml-1" title={t('profile.edit.removeMapping')}><X size={11} /></button>
                                                                                </div>
                                                                            ) : (
                                                                                <div className="pt-1">
                                                                                    {ktkMappingSearch.registration === aKey ? (
                                                                                        <div className="flex flex-col gap-1.5">
                                                                                            <div className="flex items-center gap-1.5">
                                                                                                <input autoFocus type="text" placeholder={t('profile.edit.searchCtAnimalByName')}
                                                                                                    value={ktkMappingSearch.query}
                                                                                                    onChange={async e => {
                                                                                                        const q = e.target.value;
                                                                                                        setKtkMappingSearch(prev => ({ ...prev, query: q, loading: true, results: [] }));
                                                                                                        if (!q.trim()) { setKtkMappingSearch(prev => ({ ...prev, loading: false })); return; }
                                                                                                        try {
                                                                                                            const [privateRes, publicRes] = await Promise.allSettled([
                                                                                                                apiClient.get('/animals', { params: { name: q } }),
                                                                                                                apiClient.get('/public/global/animals', { params: { name: q, limit: 10 } }),
                                                                                                            ]);
                                                                                                            const own = privateRes.status === 'fulfilled' ? privateRes.value.data : [];
                                                                                                            const pub = publicRes.status === 'fulfilled' ? publicRes.value.data : [];
                                                                                                            const seen = new Set(own.map(x => x.id_public));
                                                                                                            const merged = [...own, ...pub.filter(x => !seen.has(x.id_public))];
                                                                                                            setKtkMappingSearch(prev => ({ ...prev, results: merged.slice(0, 10), loading: false }));
                                                                                                        } catch { setKtkMappingSearch(prev => ({ ...prev, loading: false })); }
                                                                                                    }}
                                                                                                    className="flex-1 max-w-xs text-xs border dark:border-dark-border dark:bg-dark-card-bg dark:text-dark-text rounded px-2 py-1 focus:ring-primary focus:border-primary"
                                                                                                />
                                                                                                {ktkMappingSearch.loading && <Loader2 size={11} className="animate-spin text-gray-400 dark:text-dark-text-muted" />}
                                                                                                <button type="button" onClick={() => setKtkMappingSearch({ registration: null, query: '', results: [], loading: false })}
                                                                                                    className="text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text"><X size={11} /></button>
                                                                                            </div>
                                                                                            {ktkMappingSearch.results.length > 0 && (
                                                                                                <div className="border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg shadow-sm divide-y dark:divide-dark-border max-w-sm max-h-40 overflow-y-auto">
                                                                                                    {ktkMappingSearch.results.map(r => (
                                                                                                        <button key={r.id_public} type="button"
                                                                                                            onClick={() => {
                                                                                                                setKtkManualMappings(prev => ({ ...prev, [aKey]: { id_public: r.id_public, name: [r.prefix, r.name, r.suffix].filter(Boolean).join(' ') } }));
                                                                                                                setKtkMappingSearch({ registration: null, query: '', results: [], loading: false });
                                                                                                            }}
                                                                                                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-dark-surface-hover transition text-xs"
                                                                                                        >
                                                                                                            <span className="font-medium text-gray-800 dark:text-dark-text">{[r.prefix, r.name, r.suffix].filter(Boolean).join(' ')}</span>
                                                                                                            <span className="text-gray-400 dark:text-dark-text-muted ml-2 font-mono">{r.id_public}</span>
                                                                                                            {r.birthDate && <span className="text-gray-400 dark:text-dark-text-muted ml-1">&middot; {String(r.birthDate).slice(0,10)}</span>}
                                                                                                            {r.gender && <span className="text-gray-400 dark:text-dark-text-muted ml-1">&middot; {r.gender}</span>}
                                                                                                            {r.breederName && <span className="text-gray-300 dark:text-dark-text-muted ml-1">&middot; {r.breederName}</span>}
                                                                                                        </button>
                                                                                                    ))}
                                                                                                </div>
                                                                                            )}
                                                                                        </div>
                                                                                    ) : (
                                                                                        <button type="button"
                                                                                            onClick={() => setKtkMappingSearch({ registration: aKey, query: '', results: [], loading: false })}
                                                                                            className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline"
                                                                                        >
                                                                                            {t('audit.profile.mapToExistingAnimalForParents')}
                                                                                        </button>
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                                {conflict && isSelected && (
                                                                    <tr className={`${conflict.confidence === 'possible' ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
                                                                        <td></td>
                                                                        <td colSpan="7" className="px-3 pb-2 pt-0">
                                                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-amber-800 dark:text-amber-300 pt-1">
                                                                                <AlertTriangle size={11} className="shrink-0 text-amber-500" />
                                                                                <span>
                                                                                    {conflict.confidence === 'possible' ? t('audit.profile.possibleMatch') : t('audit.profile.matches')}{' '}
                                                                                    <span className="font-mono">{conflict.existingId}</span>
                                                                                    {conflict.existingName && conflict.existingName !== conflict.name && <span> &ldquo;{conflict.existingName}&rdquo;</span>}
                                                                                    {conflict.existingBirthDate && <span> &middot; {conflict.existingBirthDate}</span>}
                                                                                    {' '}({conflict.isOwnedByImporter ? t('audit.profile.yourAnimal') : t('audit.profile.ownedBy', { owner: conflict.existingOwner })})
                                                                                    {` • ${t('audit.profile.matchedBy')} `}{conflict.matchType === 'id' ? t('audit.profile.byRegistration') : conflict.matchType === 'name+birthDate' ? t('audit.profile.byNameBirth') : t('audit.profile.byName')}
                                                                                </span>
                                                                                <select
                                                                                    value={resolution}
                                                                                    onChange={e => setKtkConflictResolutions(prev => ({ ...prev, [aKey]: e.target.value }))}
                                                                                    className="border dark:border-dark-border rounded px-2 py-0.5 bg-white dark:bg-dark-card-bg text-gray-700 dark:text-dark-text font-medium text-xs"
                                                                                >
                                                                                    <option value="use_existing">{t('profile.edit.useExistingCtAnimalFor')}</option>
                                                                                    <option value="import_anyway">{t('profile.edit.importAnywayAsNewEntry')}</option>
                                                                                </select>
                                                                            </div>
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                            </React.Fragment>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-400 dark:text-dark-text-muted mt-1">
                                        {t('audit.profile.selectedOfTotal', { selected: ktkSelectedAnimals.size, total: ktkPreview.animals.total })}
                                        {(() => {
                                            const dupeLinks = [...ktkSelectedAnimals].filter(r => {
                                                const c = ktkPreview.animals.conflicts?.find(x => (x.registration || x.kintrakId) === r);
                                                return c && (ktkConflictResolutions[r] || 'use_existing') === 'use_existing';
                                            }).length;
                                            return dupeLinks > 0 ? ` · ${dupeLinks} duplicate${dupeLinks !== 1 ? 's' : ''} will link to existing CT animals` : '';
                                        })()}
                                    </p>
                                </div>
                            )}

                            {/* Litters table */}
                            {ktkPreview.litters?.items?.length > 0 && (
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <h5 className="font-semibold text-gray-700 dark:text-dark-text-secondary">{t('audit.profile.breedingRecordsTotal', { count: ktkPreview.litters.total })}</h5>
                                        <div className="flex gap-2 text-xs">
                                            <button type="button" onClick={() => setKtkSelectedLitters(new Set(ktkPreview.litters.items.map(l => l.litterIndex)))} className="text-primary hover:underline">{t('profile.edit.selectAll')}</button>
                                            <button type="button" onClick={() => setKtkSelectedLitters(new Set())} className="text-gray-400 dark:text-dark-text-muted hover:underline">{t('profile.edit.deselectAll')}</button>
                                        </div>
                                    </div>
                                    <div className="border dark:border-dark-border rounded-lg overflow-hidden">
                                        <div className="overflow-x-auto max-h-48 overflow-y-auto">
                                            <table className="min-w-full text-xs">
                                                <thead className="bg-gray-100 dark:bg-dark-surface sticky top-0">
                                                    <tr>
                                                        <th className="px-2 py-2"></th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.nestLetter')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.matingDate')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.birthDate')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.weaningDate')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.sire')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.dam')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.bornCount')}</th>
                                                        <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.status')}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y dark:divide-dark-border bg-white dark:bg-dark-card-bg">
                                                    {ktkPreview.litters.items.map((l, i) => {
                                                        const isSelected = ktkSelectedLitters.has(l.litterIndex);
                                                        const lm = ktkLitterMappings[l.litterIndex] || {};
                                                        const effectiveSireId = lm.sire?.id_public || l.maleCtId;
                                                        const effectiveDamId  = lm.dam?.id_public  || l.femaleCtId;
                                                        const showSubRow = isSelected && ((!l.maleCtId && !l.sireInThisImport && l.sireName) || (!l.femaleCtId && !l.damInThisImport && l.damName) || lm.sire || lm.dam);
                                                        return (
                                                            <React.Fragment key={i}>
                                                            <tr className={`transition dark:text-dark-text ${!isSelected ? 'opacity-40 bg-gray-50 dark:bg-dark-surface' : l.isDuplicate ? 'bg-amber-50 dark:bg-amber-900/20' : ''}`}>
                                                                <td className="px-2 py-1.5 text-center">
                                                                    <input type="checkbox" checked={isSelected}
                                                                        onChange={e => setKtkSelectedLitters(prev => {
                                                                            const next = new Set(prev);
                                                                            if (e.target.checked) next.add(l.litterIndex); else next.delete(l.litterIndex);
                                                                            return next;
                                                                        })}
                                                                        className="rounded" />
                                                                </td>
                                                                <td className="px-2 py-1.5 font-medium text-gray-700 dark:text-dark-text-secondary">{l.nestLetter || '?'}</td>
                                                                <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{l.matingDate ? String(l.matingDate).slice(0,10) : '?'}</td>
                                                                <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{l.birthDate ? String(l.birthDate).slice(0,10) : '?'}</td>
                                                                <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{l.weaningDate ? String(l.weaningDate).slice(0,10) : '?'}</td>
                                                                <td className="px-2 py-1.5 text-gray-700 dark:text-dark-text-secondary">
                                                                    {l.sirePrefix && <span className="text-gray-400 dark:text-dark-text-muted mr-0.5">({l.sirePrefix})</span>}{l.sireName || '?'}
                                                                    {effectiveSireId && <span className="ml-1.5 px-1 py-0.5 text-xs font-mono bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">{effectiveSireId}</span>}
                                                                    {!effectiveSireId && l.sireInThisImport && <span className="ml-1.5 px-1 py-0.5 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded" title={t('profile.edit.willBeLinkedAfterImport')}>{t('uiLeftovers.inThisImport')}</span>}
                                                                    {!effectiveSireId && !l.sireInThisImport && l.sireName && <span className="ml-1.5 px-1 py-0.5 text-xs bg-gray-100 dark:bg-dark-surface text-gray-400 dark:text-dark-text-muted rounded">{t('uiLeftovers.noCtMatch')}</span>}
                                                                </td>
                                                                <td className="px-2 py-1.5 text-gray-700 dark:text-dark-text-secondary">
                                                                    {l.damPrefix && <span className="text-gray-400 dark:text-dark-text-muted mr-0.5">({l.damPrefix})</span>}{l.damName || '?'}
                                                                    {effectiveDamId && <span className="ml-1.5 px-1 py-0.5 text-xs font-mono bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">{effectiveDamId}</span>}
                                                                    {!effectiveDamId && l.damInThisImport && <span className="ml-1.5 px-1 py-0.5 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded" title={t('profile.edit.willBeLinkedAfterImport')}>{t('uiLeftovers.inThisImport')}</span>}
                                                                    {!effectiveDamId && !l.damInThisImport && l.damName && <span className="ml-1.5 px-1 py-0.5 text-xs bg-gray-100 dark:bg-dark-surface text-gray-400 dark:text-dark-text-muted rounded">{t('uiLeftovers.noCtMatch')}</span>}
                                                                </td>
                                                                <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary">{l.litterSizeBorn != null ? l.litterSizeBorn : '?'}</td>
                                                                <td className="px-2 py-1.5">
                                                                    {l.isDuplicate
                                                                        ? <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium" title={l.existingLitterId || ''}>{t('profile.edit.duplicate')}</span>
                                                                        : <span className="px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded text-xs font-medium">{t('profile.edit.new')}</span>}
                                                                </td>
                                                            </tr>
                                                            {showSubRow && (
                                                                <tr className="bg-blue-50 dark:bg-blue-900/20 border-b dark:border-dark-border">
                                                                    <td colSpan="9" className="px-4 pb-2 pt-1">
                                                                        <div className="flex flex-wrap gap-4">
                                                                            {/* Sire mapping */}
                                                                            {((!l.maleCtId && !l.sireInThisImport && l.sireName) || lm.sire) && (
                                                                                <div className="flex items-center gap-1.5 text-xs">
                                                                                    <span className="font-medium text-gray-500 dark:text-dark-text-muted min-w-[28px]">{t('profile.edit.sire2')}</span>
                                                                                    {lm.sire ? (
                                                                                        <>
                                                                                            <span className="text-blue-700 dark:text-blue-400">&#x21AA; <span className="font-mono font-semibold">{lm.sire.id_public}</span> &mdash; {lm.sire.name}</span>
                                                                                            <button type="button" onClick={() => setKtkLitterMappings(prev => { const n = { ...prev }; const e = { ...n[l.litterIndex] }; delete e.sire; n[l.litterIndex] = e; return n; })} className="text-gray-400 dark:text-dark-text-muted hover:text-red-500 transition" title={t('profile.edit.removeMapping')}><X size={11} /></button>
                                                                                        </>
                                                                                    ) : ktkLitterMappingSearch.litterIndex === l.litterIndex && ktkLitterMappingSearch.side === 'sire' ? (
                                                                                        <div className="flex flex-col gap-1">
                                                                                            <div className="flex items-center gap-1">
                                                                                                <input autoFocus type="text" placeholder={t('profile.edit.searchCtAnimal')}
                                                                                                    value={ktkLitterMappingSearch.query}
                                                                                                    onChange={async e => {
                                                                                                        const q = e.target.value;
                                                                                                        setKtkLitterMappingSearch(prev => ({ ...prev, query: q, loading: true, results: [] }));
                                                                                                        if (!q.trim()) { setKtkLitterMappingSearch(prev => ({ ...prev, loading: false })); return; }
                                                                                                        try {
                                                                                                            const [pr, pub] = await Promise.allSettled([
                                                                                                                apiClient.get('/animals', { params: { name: q } }),
                                                                                                                apiClient.get('/public/global/animals', { params: { name: q, limit: 10 } }),
                                                                                                            ]);
                                                                                                            const own = pr.status === 'fulfilled' ? pr.value.data : [];
                                                                                                            const pub2 = pub.status === 'fulfilled' ? pub.value.data : [];
                                                                                                            const seen = new Set(own.map(x => x.id_public));
                                                                                                            setKtkLitterMappingSearch(prev => ({ ...prev, results: [...own, ...pub2.filter(x => !seen.has(x.id_public))].slice(0, 10), loading: false }));
                                                                                                        } catch { setKtkLitterMappingSearch(prev => ({ ...prev, loading: false })); }
                                                                                                    }}
                                                                                                    className="text-xs border dark:border-dark-border dark:bg-dark-card-bg dark:text-dark-text rounded px-2 py-1 focus:ring-primary focus:border-primary w-48"
                                                                                                />
                                                                                                {ktkLitterMappingSearch.loading && <Loader2 size={11} className="animate-spin text-gray-400 dark:text-dark-text-muted" />}
                                                                                                <button type="button" onClick={() => setKtkLitterMappingSearch({ litterIndex: null, side: null, query: '', results: [], loading: false })} className="text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text"><X size={11} /></button>
                                                                                            </div>
                                                                                            {ktkLitterMappingSearch.results.length > 0 && (
                                                                                                <div className="border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg shadow-sm divide-y dark:divide-dark-border max-w-xs max-h-36 overflow-y-auto">
                                                                                                    {ktkLitterMappingSearch.results.map(r => (
                                                                                                        <button key={r.id_public} type="button"
                                                                                                            onClick={() => {
                                                                                                                setKtkLitterMappings(prev => ({ ...prev, [l.litterIndex]: { ...prev[l.litterIndex], sire: { id_public: r.id_public, name: [r.prefix, r.name, r.suffix].filter(Boolean).join(' ') } } }));
                                                                                                                setKtkLitterMappingSearch({ litterIndex: null, side: null, query: '', results: [], loading: false });
                                                                                                            }}
                                                                                                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-dark-surface-hover text-xs"
                                                                                                        >
                                                                                                            <span className="font-medium text-gray-800 dark:text-dark-text">{[r.prefix, r.name, r.suffix].filter(Boolean).join(' ')}</span>
                                                                                                            <span className="text-gray-400 dark:text-dark-text-muted ml-2 font-mono">{r.id_public}</span>
                                                                                                            {r.birthDate && <span className="text-gray-400 dark:text-dark-text-muted ml-1">&middot; {String(r.birthDate).slice(0,10)}</span>}
                                                                                                            {r.gender && <span className="text-gray-400 dark:text-dark-text-muted ml-1">&middot; {r.gender}</span>}
                                                                                                        </button>
                                                                                                    ))}
                                                                                                </div>
                                                                                            )}
                                                                                        </div>
                                                                                    ) : (
                                                                                        <button type="button" onClick={() => setKtkLitterMappingSearch({ litterIndex: l.litterIndex, side: 'sire', query: '', results: [], loading: false })} className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline">{t('uiLeftovers.mapToCtAnimal')}</button>
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                            {/* Dam mapping */}
                                                                            {((!l.femaleCtId && !l.damInThisImport && l.damName) || lm.dam) && (
                                                                                <div className="flex items-center gap-1.5 text-xs">
                                                                                    <span className="font-medium text-gray-500 dark:text-dark-text-muted min-w-[28px]">{t('profile.edit.dam2')}</span>
                                                                                    {lm.dam ? (
                                                                                        <>
                                                                                            <span className="text-blue-700 dark:text-blue-400">&#x21AA; <span className="font-mono font-semibold">{lm.dam.id_public}</span> &mdash; {lm.dam.name}</span>
                                                                                            <button type="button" onClick={() => setKtkLitterMappings(prev => { const n = { ...prev }; const e = { ...n[l.litterIndex] }; delete e.dam; n[l.litterIndex] = e; return n; })} className="text-gray-400 dark:text-dark-text-muted hover:text-red-500 transition" title={t('profile.edit.removeMapping')}><X size={11} /></button>
                                                                                        </>
                                                                                    ) : ktkLitterMappingSearch.litterIndex === l.litterIndex && ktkLitterMappingSearch.side === 'dam' ? (
                                                                                        <div className="flex flex-col gap-1">
                                                                                            <div className="flex items-center gap-1">
                                                                                                <input autoFocus type="text" placeholder={t('profile.edit.searchCtAnimal')}
                                                                                                    value={ktkLitterMappingSearch.query}
                                                                                                    onChange={async e => {
                                                                                                        const q = e.target.value;
                                                                                                        setKtkLitterMappingSearch(prev => ({ ...prev, query: q, loading: true, results: [] }));
                                                                                                        if (!q.trim()) { setKtkLitterMappingSearch(prev => ({ ...prev, loading: false })); return; }
                                                                                                        try {
                                                                                                            const [pr, pub] = await Promise.allSettled([
                                                                                                                apiClient.get('/animals', { params: { name: q } }),
                                                                                                                apiClient.get('/public/global/animals', { params: { name: q, limit: 10 } }),
                                                                                                            ]);
                                                                                                            const own = pr.status === 'fulfilled' ? pr.value.data : [];
                                                                                                            const pub2 = pub.status === 'fulfilled' ? pub.value.data : [];
                                                                                                            const seen = new Set(own.map(x => x.id_public));
                                                                                                            setKtkLitterMappingSearch(prev => ({ ...prev, results: [...own, ...pub2.filter(x => !seen.has(x.id_public))].slice(0, 10), loading: false }));
                                                                                                        } catch { setKtkLitterMappingSearch(prev => ({ ...prev, loading: false })); }
                                                                                                    }}
                                                                                                    className="text-xs border dark:border-dark-border dark:bg-dark-card-bg dark:text-dark-text rounded px-2 py-1 focus:ring-primary focus:border-primary w-48"
                                                                                                />
                                                                                                {ktkLitterMappingSearch.loading && <Loader2 size={11} className="animate-spin text-gray-400 dark:text-dark-text-muted" />}
                                                                                                <button type="button" onClick={() => setKtkLitterMappingSearch({ litterIndex: null, side: null, query: '', results: [], loading: false })} className="text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text"><X size={11} /></button>
                                                                                            </div>
                                                                                            {ktkLitterMappingSearch.results.length > 0 && (
                                                                                                <div className="border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg shadow-sm divide-y dark:divide-dark-border max-w-xs max-h-36 overflow-y-auto">
                                                                                                    {ktkLitterMappingSearch.results.map(r => (
                                                                                                        <button key={r.id_public} type="button"
                                                                                                            onClick={() => {
                                                                                                                setKtkLitterMappings(prev => ({ ...prev, [l.litterIndex]: { ...prev[l.litterIndex], dam: { id_public: r.id_public, name: [r.prefix, r.name, r.suffix].filter(Boolean).join(' ') } } }));
                                                                                                                setKtkLitterMappingSearch({ litterIndex: null, side: null, query: '', results: [], loading: false });
                                                                                                            }}
                                                                                                            className="w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-dark-surface-hover text-xs"
                                                                                                        >
                                                                                                            <span className="font-medium text-gray-800 dark:text-dark-text">{[r.prefix, r.name, r.suffix].filter(Boolean).join(' ')}</span>
                                                                                                            <span className="text-gray-400 dark:text-dark-text-muted ml-2 font-mono">{r.id_public}</span>
                                                                                                            {r.birthDate && <span className="text-gray-400 dark:text-dark-text-muted ml-1">&middot; {String(r.birthDate).slice(0,10)}</span>}
                                                                                                            {r.gender && <span className="text-gray-400 dark:text-dark-text-muted ml-1">&middot; {r.gender}</span>}
                                                                                                        </button>
                                                                                                    ))}
                                                                                                </div>
                                                                                            )}
                                                                                        </div>
                                                                                    ) : (
                                                                                        <button type="button" onClick={() => setKtkLitterMappingSearch({ litterIndex: l.litterIndex, side: 'dam', query: '', results: [], loading: false })} className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline">{t('uiLeftovers.mapToCtAnimal')}</button>
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            )}
                                                            </React.Fragment>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 pt-1">
                                <button
                                    onClick={async () => {
                                        setKtkConfirmLoading(true);
                                        try {
                                            const fd = new FormData();
                                            if (ktkAnimalsFile) fd.append('animals', ktkAnimalsFile);
                                            if (ktkBreedingFile) fd.append('breedingrecords', ktkBreedingFile);
                                            fd.append('species', ktkSpecies.trim());
                                            fd.append('confirm', 'true');
                                            fd.append('selectedAnimals', JSON.stringify([...ktkSelectedAnimals]));
                                            fd.append('selectedLitters', JSON.stringify([...ktkSelectedLitters]));
                                            fd.append('litterMappings', JSON.stringify(ktkLitterMappings));
                                            const finalResolutions = { ...ktkConflictResolutions };
                                            for (const [reg, mapping] of Object.entries(ktkManualMappings)) {
                                                finalResolutions[reg] = `map_to:${mapping.id_public}`;
                                            }
                                            fd.append('conflictResolutions', JSON.stringify(finalResolutions));
                                            const resp = await apiClient.post('/import/kintraks', fd);
                                            setKtkResult(resp.data);
                                            setKtkPreview(null);
                                            setKtkAnimalsFile(null);
                                            setKtkBreedingFile(null);
                                            window.dispatchEvent(new Event('animals-changed'));
                                        } catch (err) {
                                            showModalMessage(t('profile.edit.kintraksImportFailed'), err.response?.data?.message || err.message);
                                        } finally {
                                            setKtkConfirmLoading(false);
                                        }
                                    }}
                                    disabled={ktkConfirmLoading}
                                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition flex items-center gap-2 disabled:opacity-50"
                                >
                                    {ktkConfirmLoading ? <Loader2 className="animate-spin" size={16} /> : <CheckCircle size={16} />}
                                    {t('profile.edit.confirmImport')}
                                </button>
                                <button
                                    onClick={() => { setKtkPreview(null); setKtkAnimalsFile(null); setKtkBreedingFile(null); setKtkManualMappings({}); setKtkMappingSearch({ registration: null, query: '', results: [], loading: false }); setKtkLitterMappings({}); setKtkLitterMappingSearch({ litterIndex: null, side: null, query: '', results: [], loading: false }); setKtkSelectedLitters(new Set()); }}
                                    className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text font-medium rounded-lg transition"
                                >
                                    {t('profile.edit.cancel')}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Result */}
                    {ktkResult && (
                        <div className="mt-3 p-4 rounded-lg border bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700/60">
                            <p className="font-semibold text-green-800 dark:text-green-300 flex items-center gap-1.5 mb-2"><CheckCircle size={16} /> {t('profile.edit.kintraksImportComplete')}</p>
                            <div className="text-sm text-gray-700 dark:text-dark-text-secondary space-y-0.5 mb-2">
                                {ktkResult.written && Object.entries(ktkResult.written).map(([s, n]) => (
                                    <p key={s}><span className="capitalize font-medium">{s}</span>: {t('audit.profile.importedCount', { count: n })}{ktkResult.skipped?.[s] ? `, ${t('audit.profile.skippedDuplicatesCount', { count: ktkResult.skipped[s] })}` : ''}</p>
                                ))}
                            </div>
                            {ktkResult.errors?.length > 0 && (
                                <div className="mt-2">
                                    <p className="text-sm font-semibold text-red-700 dark:text-red-400 flex items-center gap-1"><AlertTriangle size={13} /> {t('audit.profile.errorCount', { count: ktkResult.errors.length })}:</p>
                                    <ul className="text-xs text-red-600 dark:text-red-300 list-disc list-inside mt-1 space-y-0.5 max-h-32 overflow-y-auto">
                                        {ktkResult.errors.map((e, i) => (
                                            <li key={i}>[{e.section}] {e.id}: {e.error}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            <button onClick={() => setKtkResult(null)} className="mt-3 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text underline">{t('profile.edit.dismiss')}</button>
                        </div>
                    )}
                </div>
            </div>

            {/* -- SimpleBreed Import --------------------------------------- */}
            <div className="mt-4 border border-sky-200 dark:border-sky-700/60 rounded-xl bg-white dark:bg-dark-card-bg overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3 bg-sky-50 dark:bg-sky-900/20 border-b border-sky-200 dark:border-sky-700/60">
                    <Globe size={18} className="text-sky-600 dark:text-sky-400 flex-shrink-0" />
                    <div>
                        <h3 className="font-semibold text-sky-800 dark:text-sky-300 text-sm">{t('profile.edit.importFromSimplebreed')}</h3>
                        <p className="text-xs text-sky-600 dark:text-sky-400"><Trans i18nKey="profile.edit.pasteASimplebreedProfileUrl" components={{ b: <span className="font-medium" /> }} /></p>
                    </div>
                </div>
                <div className="p-4 space-y-3">
                    {/* URL input */}
                    {!sbPreview && !sbResult && (
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.simplebreedProfileUrlOrUsername')}</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={sbUrl}
                                    onChange={e => setSbUrl(e.target.value)}
                                    placeholder={t('profile.edit.httpsWwwSimplebreedComMorningstardb')}
                                    className="flex-1 text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-card-bg dark:text-dark-text rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-400"
                                    onKeyDown={async e => {
                                        if (e.key !== 'Enter' || sbPreviewLoading || !sbUrl.trim()) return;
                                        setSbPreviewLoading(true); setSbResult(null); setSbPreview(null); setSbSelectedIds(new Set()); setSbConflictResolutions({}); setSbManualMappings({}); setSbMappingSearch({ sbId: null, query: '', results: [], loading: false }); setSbSpeciesOverrides({});
                                        try {
                                            const r = await apiClient.post('/import/simplebreed/preview', { profileUrl: sbUrl.trim() });
                                            setSbPreview(r.data);
                                            setSbSelectedIds(new Set((r.data.items || []).map(a => a.sbId)));
                                            const defaults = {};
                                            for (const c of (r.data.conflicts || [])) defaults[c.sbId] = 'use_existing';
                                            setSbConflictResolutions(defaults);
                                        } catch (err) { showModalMessage(t('profile.edit.simplebreedPreviewFailed'), err.response?.data?.message || err.message); }
                                        finally { setSbPreviewLoading(false); }
                                    }}
                                />
                                <button
                                    onClick={async () => {
                                        if (!sbUrl.trim() || sbPreviewLoading) return;
                                        setSbPreviewLoading(true); setSbResult(null); setSbPreview(null); setSbSelectedIds(new Set()); setSbConflictResolutions({}); setSbManualMappings({}); setSbMappingSearch({ sbId: null, query: '', results: [], loading: false }); setSbSpeciesOverrides({});
                                        try {
                                            const r = await apiClient.post('/import/simplebreed/preview', { profileUrl: sbUrl.trim() });
                                            setSbPreview(r.data);
                                            setSbSelectedIds(new Set((r.data.items || []).map(a => a.sbId)));
                                            const defaults = {};
                                            for (const c of (r.data.conflicts || [])) defaults[c.sbId] = 'use_existing';
                                            setSbConflictResolutions(defaults);
                                        } catch (err) { showModalMessage(t('profile.edit.simplebreedPreviewFailed'), err.response?.data?.message || err.message); }
                                        finally { setSbPreviewLoading(false); }
                                    }}
                                    disabled={!sbUrl.trim() || sbPreviewLoading}
                                    className="px-4 py-2 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white text-sm font-medium rounded-lg flex items-center gap-1.5"
                                >
                                    {sbPreviewLoading ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                                    {sbPreviewLoading ? t('audit.profile.fetching') : t('audit.profile.fetchAnimals')}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Preview table */}
                    {sbPreview && !sbResult && (() => {
                        const sbItems = sbPreview.items || [];
                        const sbConflicts = sbPreview.conflicts || [];
                        const conflictIds = new Set(sbConflicts.map(c => c.sbId));
                        // Treat mapped animals as duplicates for selection/counting
                        const isDuplicateOrMapped = a => conflictIds.has(a.sbId) || !!sbManualMappings[a.sbId];
                        const isNewAnimal = a => !conflictIds.has(a.sbId) && !sbManualMappings[a.sbId];
                        const highConflictCount = sbConflicts.filter(c => c.confidence !== 'possible').length;
                        const possibleConflictCount = sbConflicts.filter(c => c.confidence === 'possible').length;
                        // Selectable: new animals + conflicts with "import anyway" chosen
                        const isSelectableAnimal = a => isNewAnimal(a) || (conflictIds.has(a.sbId) && (sbConflictResolutions[a.sbId] || 'use_existing') === 'import_anyway');
                        const selectableIds = new Set(sbItems.filter(isSelectableAnimal).map(a => a.sbId));
                        // Only count selected selectable animals for import
                        const selectedNewCount = [...sbSelectedIds].filter(id => selectableIds.has(id)).length;
                        return (
                            <div className="space-y-3">
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                    <h5 className="font-semibold text-gray-700 dark:text-dark-text-secondary">
                                        {t('audit.profile.animalsFoundCount', { count: sbPreview.total })}
                                        {(highConflictCount > 0 || possibleConflictCount > 0) && (
                                            <span className="ml-2 text-xs font-normal">
                                                {highConflictCount > 0 && <span className="text-amber-600 dark:text-amber-400">{t('audit.profile.duplicateCount', { count: highConflictCount })}</span>}
                                                {highConflictCount > 0 && possibleConflictCount > 0 && <span className="text-gray-400 dark:text-dark-text-muted"> • </span>}
                                                {possibleConflictCount > 0 && <span className="text-orange-500">{t('audit.profile.possibleMatchCount', { count: possibleConflictCount })}</span>}
                                            </span>
                                        )}
                                    </h5>
                                    <div className="flex gap-2 text-xs flex-wrap">
                                        <button type="button"
                                            onClick={() => setSbSelectedIds(new Set(sbItems.filter(isNewAnimal).map(a => a.sbId)))}
                                            className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.selectAllNew')}</button>
                                        <button type="button"
                                            onClick={() => setSbSelectedIds(new Set())}
                                            className="px-2 py-1 border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.deselectAll')}</button>
                                    </div>
                                </div>

                                {/* Bulk species assign ? shown when any animal has no detected species */}
                                {sbItems.some(a => !a.species || a.species === 'Unknown') && (
                                    <div className="flex items-center gap-2 text-xs bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700/60 rounded-lg px-3 py-2">
                                        <span className="text-orange-700 dark:text-orange-300 font-medium shrink-0">{t('profile.edit.speciesNotDetectedForSome')}</span>
                                        <span className="text-orange-600 dark:text-orange-400 shrink-0">{t('profile.edit.setAllTo')}</span>
                                        <select
                                            defaultValue=""
                                            onChange={e => {
                                                if (!e.target.value) return;
                                                const overrides = {};
                                                for (const a of sbItems) {
                                                    if (!a.species || a.species === 'Unknown') overrides[a.sbId] = e.target.value;
                                                }
                                                setSbSpeciesOverrides(prev => ({ ...prev, ...overrides }));
                                            }}
                                            className="border border-orange-300 dark:border-orange-700/60 rounded px-2 py-0.5 bg-white dark:bg-dark-card-bg text-gray-700 dark:text-dark-text font-medium"
                                        >
                                            <option value="">{t('uiLeftovers.pickSpecies')}</option>
                                            {(sbFavoriteSpecies.length > 0 ? sbFavoriteSpecies : DEFAULT_SPECIES_OPTIONS).map(s => <option key={s} value={s}>{getLocalizedSpeciesName(s)}</option>)}
                                        </select>
                                        {Object.keys(sbSpeciesOverrides).length > 0 && (
                                            <button type="button" onClick={() => setSbSpeciesOverrides({})} className="text-orange-400 hover:text-red-500 underline ml-1">{t('profile.edit.clear')}</button>
                                        )}
                                    </div>
                                )}

                                <div className="border dark:border-dark-border rounded-lg overflow-hidden">
                                    <div className="overflow-x-auto max-h-96 overflow-y-auto">
                                        <table className="min-w-full text-xs">
                                            <thead className="bg-gray-100 dark:bg-dark-surface sticky top-0 z-10">
                                                <tr>
                                                    <th className="px-2 py-2 w-8"></th>
                                                    <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.name')}</th>
                                                    <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.born')}</th>
                                                    <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.sbId')}</th>
                                                    <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.species')}</th>
                                                    <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-dark-text-secondary">{t('profile.edit.status')}</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y dark:divide-dark-border bg-white dark:bg-dark-card-bg">
                                                {sbItems.map(a => {
                                                    const conflict = sbConflicts.find(c => c.sbId === a.sbId);
                                                    const resolution = sbConflictResolutions[a.sbId] || 'use_existing';
                                                    // Selectable if new, or if user chose "import anyway" on a conflict
                                                    const isSelectable = isNewAnimal(a) || (!!conflict && resolution === 'import_anyway');
                                                    const isSelected = isSelectable && (sbSelectedIds.has(a.sbId) || (!!conflict && resolution === 'import_anyway'));
                                                    return (
                                                        <React.Fragment key={a.sbId}>
                                                            <tr className={`transition dark:text-dark-text ${!isSelected ? 'opacity-40 bg-gray-50 dark:bg-dark-surface' : conflict ? (conflict.confidence === 'possible' ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-amber-50 dark:bg-amber-900/20') : ''}`}>
                                                                <td className="px-2 py-1.5 text-center">
                                                                    <input type="checkbox" checked={isSelected}
                                                                        disabled={!isSelectable}
                                                                        onChange={e => {
                                                                            if (!isSelectable) return;
                                                                            setSbSelectedIds(prev => {
                                                                                const next = new Set(prev);
                                                                                if (e.target.checked) next.add(a.sbId); else next.delete(a.sbId);
                                                                                return next;
                                                                            });
                                                                        }}
                                                                        className="rounded" />
                                                                </td>
                                                                <td className="px-2 py-1.5 font-medium text-gray-800 dark:text-dark-text whitespace-nowrap">{a.name}</td>
                                                                <td className="px-2 py-1.5 text-gray-600 dark:text-dark-text-secondary whitespace-nowrap">{a.birthDate || '?'}</td>
                                                                <td className="px-2 py-1.5 font-mono text-gray-500 dark:text-dark-text-muted">{a.sbIdKey || a.sbId}</td>
                                                                <td className="px-2 py-1.5">
                                                                    {(!a.species || a.species === 'Unknown')
                                                                        ? <select
                                                                            value={sbSpeciesOverrides[a.sbId] || ''}
                                                                            onChange={e => setSbSpeciesOverrides(prev => ({ ...prev, [a.sbId]: e.target.value }))}
                                                                            className={`border rounded px-1 py-0.5 text-xs font-medium ${sbSpeciesOverrides[a.sbId] ? 'bg-white dark:bg-dark-card-bg text-gray-700 dark:text-dark-text border-gray-300 dark:border-dark-text' : 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 border-orange-300 dark:border-orange-700/60'}`}
                                                                          >
                                                                            <option value="">{t('uiLeftovers.pick')}</option>
                                                                            {(sbFavoriteSpecies.length > 0 ? sbFavoriteSpecies : DEFAULT_SPECIES_OPTIONS).map(s => <option key={s} value={s}>{getLocalizedSpeciesName(s)}</option>)}
                                                                          </select>
                                                                        : <span className="text-gray-500 dark:text-dark-text-muted">{getLocalizedSpeciesName(a.species)}</span>}
                                                                </td>
                                                                <td className="px-2 py-1.5">
                                                                    {conflict
                                                                        ? conflict.confidence === 'possible'
                                                                            ? <span className="px-1.5 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded text-xs font-medium">{t('profile.edit.possibleMatch')}</span>
                                                                            : <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium">{t('profile.edit.duplicate')}</span>
                                                                        : sbManualMappings[a.sbId]
                                                                            ? <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium">{t('profile.edit.duplicate')}</span>
                                                                            : <span className="px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded text-xs font-medium">{t('profile.edit.new')}</span>}
                                                                </td>
                                                            </tr>
                                                            {conflict && (
                                                                <tr className={conflict.confidence === 'possible' ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}>
                                                                    <td></td>
                                                                    <td colSpan="5" className="px-3 pb-2 pt-0">
                                                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-amber-800 dark:text-amber-300 pt-1">
                                                                            <AlertTriangle size={11} className="shrink-0 text-amber-500" />
                                                                            <span>
                                                                                {conflict.confidence === 'possible' ? t('audit.profile.possibleMatch') : t('audit.profile.matches')}{' '}
                                                                                <span className="font-mono">{conflict.existingId}</span>
                                                                                {conflict.existingName && conflict.existingName !== a.name && <span> &ldquo;{conflict.existingName}&rdquo;</span>}
                                                                                {conflict.existingBirthDate && <span> &middot; {conflict.existingBirthDate}</span>}
                                                                                {' '}({conflict.isOwnedByImporter ? t('audit.profile.yourAnimal') : t('audit.profile.ownedBy', { owner: conflict.existingOwner })})
                                                                                {` • ${t('audit.profile.matchedBy')} `}
                                                                                <span className="font-semibold">{conflict.matchType === 'id' ? 'SB ID' : conflict.matchType === 'name+birthDate' ? t('audit.profile.byNameBirth') : t('audit.profile.byName')}</span>
                                                                            </span>
                                                                            <select
                                                                                value={resolution}
                                                                                onChange={e => {
                                                                                    const val = e.target.value;
                                                                                    setSbConflictResolutions(prev => ({ ...prev, [a.sbId]: val }));
                                                                                    setSbSelectedIds(prev => {
                                                                                        const next = new Set(prev);
                                                                                        if (val === 'import_anyway') next.add(a.sbId); else next.delete(a.sbId);
                                                                                        return next;
                                                                                    });
                                                                                }}
                                                                                className="border dark:border-dark-border rounded px-2 py-0.5 bg-white dark:bg-dark-card-bg text-gray-700 dark:text-dark-text font-medium text-xs"
                                                                            >
                                                                                <option value="use_existing">{t('profile.edit.useExistingCtAnimalFor')}</option>
                                                                                <option value="import_anyway">{t('profile.edit.importAnywayAsNewEntry')}</option>
                                                                            </select>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            )}
                                                            {/* Manual mapping sub-row for New/Mapped rows */}
                                                            {!conflict && (isSelected || sbManualMappings[a.sbId]) && (
                                                                <tr className={sbManualMappings[a.sbId] ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-gray-50 dark:bg-dark-surface'}>
                                                                    <td></td>
                                                                    <td colSpan="5" className="px-3 pb-2 pt-0">
                                                                        {sbManualMappings[a.sbId] ? (
                                                                            <div className="flex items-center gap-2 text-xs pt-1">
                                                                                <span className="text-blue-700 dark:text-blue-400">&#x21AA; {t('audit.profile.mappedTo')} <span className="font-mono font-semibold">{sbManualMappings[a.sbId].id_public}</span> &mdash; {sbManualMappings[a.sbId].name}</span>
                                                                                <button type="button" onClick={() => setSbMappingSearch({ sbId: a.sbId, query: '', results: [], loading: false })}
                                                                                    className="text-xs text-blue-500 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline ml-1">{t('profile.edit.change')}</button>
                                                                                <button type="button" onClick={() => { setSbManualMappings(prev => { const n = { ...prev }; delete n[a.sbId]; return n; }); setSbMappingSearch({ sbId: null, query: '', results: [], loading: false }); }}
                                                                                    className="text-gray-400 dark:text-dark-text-muted hover:text-red-500 transition ml-1" title={t('profile.edit.removeMapping')}><X size={11} /></button>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="pt-1">
                                                                                {sbMappingSearch.sbId === a.sbId ? (
                                                                                    <div className="flex flex-col gap-1.5">
                                                                                        <div className="flex items-center gap-1.5">
                                                                                            <input autoFocus type="text" placeholder={t('profile.edit.searchByNameOrCt')}
                                                                                                value={sbMappingSearch.query}
                                                                                                onChange={async e => {
                                                                                                    const q = e.target.value;
                                                                                                    setSbMappingSearch(prev => ({ ...prev, query: q, loading: q.length >= 2, results: [] }));
                                                                                                    if (q.length < 2) { setSbMappingSearch(prev => ({ ...prev, loading: false })); return; }
                                                                                                    try {
                                                                                                        const [privateRes, publicRes] = await Promise.allSettled([
                                                                                                            apiClient.get('/animals', { params: { name: q } }),
                                                                                                            apiClient.get('/public/global/animals', { params: { name: q, limit: 10 } }),
                                                                                                        ]);
                                                                                                        const own = privateRes.status === 'fulfilled' ? privateRes.value.data : [];
                                                                                                        const pub = publicRes.status === 'fulfilled' ? publicRes.value.data : [];
                                                                                                        const seen = new Set(own.map(r => r.id_public));
                                                                                                        const merged = [...own, ...pub.filter(r => !seen.has(r.id_public))];
                                                                                                        // Discard stale results if query changed while this request was in-flight
                                                                                                        setSbMappingSearch(prev => prev.query !== q ? prev : { ...prev, results: merged.slice(0, 10), loading: false });
                                                                                                    } catch { setSbMappingSearch(prev => ({ ...prev, loading: false })); }
                                                                                                }}
                                                                                                className="flex-1 max-w-xs text-xs border dark:border-dark-border dark:bg-dark-card-bg dark:text-dark-text rounded px-2 py-1 focus:ring-primary focus:border-primary"
                                                                                            />
                                                                                            {sbMappingSearch.loading && <Loader2 size={11} className="animate-spin text-gray-400 dark:text-dark-text-muted" />}
                                                                                            <button type="button" onClick={() => setSbMappingSearch({ sbId: null, query: '', results: [], loading: false })}
                                                                                                className="text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text"><X size={11} /></button>
                                                                                        </div>
                                                                                        {sbMappingSearch.results.length > 0 && (
                                                                                            <div className="border dark:border-dark-border rounded bg-white dark:bg-dark-card-bg shadow-sm divide-y dark:divide-dark-border max-w-sm max-h-40 overflow-y-auto">
                                                                                                {sbMappingSearch.results.map(r => (
                                                                                                    <button key={r.id_public} type="button"
                                                                                                        onClick={() => {
                                                                                                            setSbManualMappings(prev => ({ ...prev, [a.sbId]: { id_public: r.id_public, name: [r.prefix, r.name, r.suffix].filter(Boolean).join(' ') } }));
                                                                                                            setSbMappingSearch({ sbId: null, query: '', results: [], loading: false });
                                                                                                        }}
                                                                                                        className="w-full text-left px-2 py-1.5 hover:bg-blue-50 dark:hover:bg-dark-surface-hover transition text-xs"
                                                                                                    >
                                                                                                        <span className="font-medium text-gray-800 dark:text-dark-text">{[r.prefix, r.name, r.suffix].filter(Boolean).join(' ')}</span>
                                                                                                        <span className="text-gray-400 dark:text-dark-text-muted ml-2 font-mono">{r.id_public}</span>
                                                                                                        {r.birthDate && <span className="text-gray-400 dark:text-dark-text-muted ml-1">&middot; {String(r.birthDate).slice(0,10)}</span>}
                                                                                                        {r.gender && <span className="text-gray-400 dark:text-dark-text-muted ml-1">&middot; {r.gender}</span>}
                                                                                                        {r.breederName && <span className="text-gray-300 dark:text-dark-text-muted ml-1">&middot; {r.breederName}</span>}
                                                                                                    </button>
                                                                                                ))}
                                                                                            </div>
                                                                                        )}
                                                                                    </div>
                                                                                ) : (
                                                                                    <button type="button"
                                                                                        onClick={() => setSbMappingSearch({ sbId: a.sbId, query: '', results: [], loading: false })}
                                                                                        className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
                                                                                    >
                                                                                        {t('audit.profile.mapToExistingAnimalForParents')}
                                                                                    </button>
                                                                                )}
                                                                            </div>
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            )}
                                                        </React.Fragment>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <p className="text-xs text-gray-400 dark:text-dark-text-muted">
                                    {t('audit.profile.newAnimalsSelected', { selected: selectedNewCount, total: sbItems.filter(isNewAnimal).length })}
                                    {(() => {
                                        const dupeLinks = [...sbSelectedIds].filter(id => {
                                            const c = sbConflicts.find(x => x.sbId === id);
                                            return c && (sbConflictResolutions[id] || 'use_existing') === 'use_existing';
                                        }).length;
                                        const mappedLinks = [...sbSelectedIds].filter(id => !!sbManualMappings[id]).length;
                                        let msg = '';
                                        if (dupeLinks > 0) msg += ` · ${dupeLinks} duplicate${dupeLinks !== 1 ? 's' : ''} will link to existing CT animals`;
                                        if (mappedLinks > 0) msg += ` · ${mappedLinks} mapped animal${mappedLinks !== 1 ? 's' : ''} will link to existing CT animals`;
                                        return msg;
                                    })()}
                                </p>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={async () => {
                                            const finalResolutions = { ...sbConflictResolutions };
                                            // Convert auto-detected use_existing conflicts → map_to:<existingId>
                                            // so the backend knows exactly which CT animal to tag with the SB ID
                                            for (const conflict of sbConflicts) {
                                                if (!finalResolutions[conflict.sbId] || finalResolutions[conflict.sbId] === 'use_existing') {
                                                    if (conflict.existingId) finalResolutions[conflict.sbId] = `map_to:${conflict.existingId}`;
                                                }
                                            }
                                            for (const [sbId, mapping] of Object.entries(sbManualMappings)) {
                                                finalResolutions[sbId] = `map_to:${mapping.id_public}`;
                                            }
                                            const confirmCount = Object.values(finalResolutions).filter(v => typeof v === 'string' && v.startsWith('map_to:')).length;
                                            if ((!selectedNewCount && !confirmCount) || sbImportLoading) return;
                                            setSbImportLoading(true);
                                            try {
                                                const speciesMap = {
                                                    ...Object.fromEntries(
                                                        (sbPreview.items || []).map(a => [a.sbId, a.species]).filter(([, s]) => s && s !== 'Unknown')
                                                    ),
                                                    ...sbSpeciesOverrides,
                                                };
                                                const selectedNewIds = [...sbSelectedIds].filter(id => selectableIds.has(id));
                                                const r = await apiClient.post('/import/simplebreed/import', {
                                                    selectedIds: selectedNewIds,
                                                    conflictResolutions: finalResolutions,
                                                    speciesMap,
                                                    confirm: true,
                                                });
                                                setSbResult(r.data);
                                                setSbPreview(null);
                                                window.dispatchEvent(new Event('animals-changed'));
                                            } catch (err) {
                                                showModalMessage(t('profile.edit.importFailed'), err.response?.data?.message || err.message);
                                            } finally {
                                                setSbImportLoading(false);
                                            }
                                        }}
                                        disabled={(() => {
                                            const finalRes = { ...sbConflictResolutions };
                                            for (const c of sbConflicts) { if (!finalRes[c.sbId] || finalRes[c.sbId] === 'use_existing') { if (c.existingId) finalRes[c.sbId] = `map_to:${c.existingId}`; } }
                                            for (const [sbId, m] of Object.entries(sbManualMappings)) finalRes[sbId] = `map_to:${m.id_public}`;
                                            const confirmCount = Object.values(finalRes).filter(v => typeof v === 'string' && v.startsWith('map_to:')).length;
                                            return (!selectedNewCount && !confirmCount) || sbImportLoading;
                                        })()}
                                        className="px-4 py-2 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white text-sm font-medium rounded-lg flex items-center gap-1.5"
                                    >
                                        {sbImportLoading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                                        {sbImportLoading ? t('audit.profile.importing') : selectedNewCount > 0 ? t('audit.profile.importAnimals', { count: selectedNewCount }) : t('audit.profile.confirmStubs')}
                                    </button>
                                    <button onClick={() => { setSbPreview(null); setSbSelectedIds(new Set()); setSbConflictResolutions({}); setSbManualMappings({}); setSbMappingSearch({ sbId: null, query: '', results: [], loading: false }); setSbSpeciesOverrides({}); }} className="text-xs text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text underline">{t('profile.edit.cancel')}</button>
                                </div>
                            </div>
                        );
                    })()}

                    {/* Result */}
                    {sbResult && (
                        <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700/60 rounded-lg text-sm space-y-1">
                            <p className="font-semibold text-green-800 dark:text-green-300 flex items-center gap-1"><CheckCircle size={14} /> {t('profile.edit.importComplete2')}</p>
                            <p className="text-green-700 dark:text-green-400">{t('audit.profile.importSummary', { imported: sbResult.written?.animals ?? 0, skipped: sbResult.skipped?.animals ?? 0, parentLinks: sbResult.parentLinked ?? 0 })}{sbResult.stubsLinked > 0 ? ` · ${t('audit.profile.stubsLinked', { count: sbResult.stubsLinked })}` : ''}{sbResult.imagesUploaded > 0 ? ` · ${t('audit.profile.imagesUploaded', { count: sbResult.imagesUploaded })}` : ''}</p>
                            {sbResult.errors?.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold text-red-600 dark:text-red-400">{t('audit.profile.errorCount', { count: sbResult.errors.length })}:</p>
                                    <ul className="text-xs text-red-500 dark:text-red-300 list-disc list-inside max-h-24 overflow-y-auto">
                                        {sbResult.errors.map((e, i) => <li key={i}>#{e.sbId}: {e.error}</li>)}
                                    </ul>
                                </div>
                            )}
                            <button onClick={() => { setSbResult(null); setSbUrl(''); }} className="mt-2 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text underline">{t('profile.edit.dismiss')}</button>
                        </div>
                    )}
                </div>
            </div>
            </>}

            {activeTab === 'account' && <>
            <div className="mt-2 border-2 border-red-300 dark:border-red-700/60 rounded-lg bg-red-50 dark:bg-red-900/20 overflow-x-hidden">
                <button type="button" onClick={() => setDangerZoneOpen(v => !v)}
                    className="w-full flex items-center justify-between p-4 sm:p-6 text-left hover:bg-red-100 dark:hover:bg-red-900/40 transition"
                >
                    <h3 className="text-xl font-semibold text-red-800 dark:text-red-300">{t('profile.edit.dangerZone')}</h3>
                    {dangerZoneOpen ? <ChevronUp size={20} className="text-red-400" /> : <ChevronDown size={20} className="text-red-400" />}
                </button>
                {dangerZoneOpen && <div className="px-4 sm:px-6 pb-6">
                <p className="text-sm text-gray-700 dark:text-dark-text-secondary mb-4">
                    {t('profile.edit.deletingYourAccountIsPermanent')}
                </p>
                {!showDeleteConfirm ? (
                    <button
                        onClick={handleDeleteAccount}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition flex items-center gap-2"
                    >
                        <Trash2 size={18} />
                        {t('profile.edit.deleteAccount')}
                    </button>
                ) : (
                    <div className="space-y-3">
                        <p className="text-red-700 dark:text-red-400 font-semibold">{t('profile.edit.areYouAbsolutelySureThis')}</p>
                        <div className="flex gap-3">
                            <button
                                onClick={handleDeleteAccount}
                                disabled={deleteLoading}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition flex items-center gap-2 disabled:opacity-50"
                            >
                                {deleteLoading ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
                                {t('profile.edit.yesDeleteEverything')}
                            </button>
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                disabled={deleteLoading}
                                className="px-4 py-2 bg-gray-300 dark:bg-dark-surface hover:bg-gray-400 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text font-semibold rounded-lg transition"
                            >
                                {t('profile.edit.cancel')}
                            </button>
                        </div>
                    </div>
                )}
                </div>}
            </div>
            </>}
        </div>
    );
};

export default ProfileEditForm;
