import React, { useState, useEffect, useRef, useCallback } from 'react';
import ManagerOnly from './ManagerOnly';
import { getDateLocale } from '../../utils/dateLocale';
import { withCategory } from '../../utils/healthCategories';
import HealthCategorySelect from '../shared/HealthCategorySelect';
import i18n from '../../i18n';
import { useTranslation } from 'react-i18next';
import apiClient from '../../utils/apiClient';
import {
    ArrowLeft, ClipboardList, Dna, FileText, Home, Hospital, Images, Clock, Shield, Pill, Microscope, Stethoscope, Scissors, MessageSquare, AlertTriangle, Activity, Cat,
    Lock, Palette, PlusCircle, Save, Tag, Trash2, TreeDeciduous, Egg, Brain, Trophy, FileCheck, Scale, X, User, Heart, Eye, EyeOff, Edit, Users, HeartPulse,
    Hash, Sparkles, Ruler, Sprout, Key, FolderOpen, Globe, Leaf, UtensilsCrossed, Droplets, CheckSquare,
    Thermometer, Feather, Medal, Target, Ban, Package, ScrollText, Link, Unlink, Baby, Bell, Plus, RotateCcw, Camera, Upload, Search, Star, ArrowRight,
    Loader2, ChevronDown, ChevronUp, ChevronRight, Info, AlertCircle, DollarSign, Settings, Check,
} from 'lucide-react';
import { uploadIfOnline } from '../../utils/offlineRecords';
import DatePicker from '../DatePicker';
import MedicationReminderFields from './MedicationReminderFields';
import ApplyCareTemplateButton from './ApplyCareTemplateButton';
import themeColors from '../../utils/themeColors';
import { formatDate, formatDateShort, parseLocalDate, isStatusPeriodActive } from '../../utils/dateFormatter';
import { computeIsInTreatment, calculateHealthStatus as calculateHealthStatusShared, remapLegacyHealthStatus } from '../../utils/medicalStatus';
import { getCurrencySymbol } from '../../utils/locationUtils';
import AnimalImageUpload from '../AnimalImageUpload';
import GeneticCodeBuilder from '../GeneticCodeBuilder';
import { CommunityGeneticsModal } from '../Modals/CommunityGeneticsModal';
import EnclosureModal from '../EnclosureModal';
import LocationManagerModal from '../AnimalList/LocationManagerModal';
import { getLocalizedSpeciesName, getSpeciesLatinName } from '../../utils/speciesUtils';
import { ENCLOSURE_PURPOSE_OPTIONS, normalizeEnclosurePurpose } from '../../utils/enclosurePurpose';
import { MANUAL_PEDIGREE_ENABLED } from '../../utils/pedigreeFlags';
import { isFieldHiddenForSpecies, getFieldLabel, SPECIES_CATEGORY_MAP } from '../../utils/speciesFieldTemplates';
import { buildChangedSaveFields } from '../../utils/saveDiff';
import { isDeadStatus } from '../../utils/constants';
import { formatAnimalDisplayName } from '../../utils/animalDisplayName';
import InfoButton from '../shared/InfoButton';
import ComboBoxField from '../shared/ComboBoxField';
import { ANIMAL_FORM_TAB_INFO } from '../../data/animalTabInfo';
import { decodeImageFile, releaseDecodedImage, decodeErrorMessage } from '../../utils/imageDecode';
import ContactAssignModal, { getContactDisplayName, getContactInfoString } from '../Contacts/ContactAssignModal';
import { readFilesIntoMemory } from '../../utils/pickedFiles';
import { valueLabel } from '../../utils/valueLabel';
import { changeLogLabel } from '../../utils/changeLogLabel';
import { getCountryName } from '../../utils/locationUtils';

// Appearance fields that use the per-user/per-species dropdown-with-custom-entry pattern
// (see appearanceOptionsMap / ComboBoxField below).
const APPEARANCE_DROPDOWN_FIELDS = ['color', 'markings', 'coat', 'earset', 'eyeColor', 'body'];

// Behavioral temperament and related fields that use dropdown-with-custom-entry pattern
const BEHAVIOR_DROPDOWN_FIELDS = ['behavioralTemperament', 'confidence', 'handling'];

// Options for the confidence field
const CONFIDENCE_OPTIONS = [
    { value: '', label: '' },
    { value: 'Very confident', label: 'animalFormOptions.veryConfident' },
    { value: 'Somewhat confident', label: 'animalFormOptions.somewhatConfident' },
    { value: 'Average', label: 'animalFormOptions.average' },
    { value: 'Somewhat timid', label: 'animalFormOptions.somewhatTimid' },
    { value: 'Very timid', label: 'animalFormOptions.veryTimid' },
];

// Options for the handling field
const HANDLING_OPTIONS = [
    { value: '', label: '' },
    { value: 'Easy to handle', label: 'animalFormOptions.easyToHandle' },
    { value: 'Requires patience', label: 'animalFormOptions.requiresPatience' },
    { value: 'Needs gloves', label: 'animalFormOptions.needsGloves' },
    { value: 'Not for beginners', label: 'animalFormOptions.notForBeginners' },
    { value: 'Very interactive', label: 'animalFormOptions.veryInteractive' },
];

// Options for the behavioralTemperament field
const BEHAVIORAL_TEMPERAMENT_OPTIONS = [
    { value: '', label: '' },
    { value: 'Friendly', label: 'animalFormOptions.friendly' },
    { value: 'Playful', label: 'animalFormOptions.playful' },
    { value: 'Docile', label: 'animalFormOptions.docile' },
    { value: 'Aggressive', label: 'animalFormOptions.aggressive' },
    { value: 'Skittish', label: 'animalFormOptions.skittish' },
    { value: 'Bold', label: 'animalFormOptions.bold' },
    { value: 'Shy', label: 'animalFormOptions.shy' },
];

// Options for the activity level field
const ACTIVITY_LEVEL_OPTIONS = [
    { value: '', label: '' },
    { value: 'Very active', label: 'animalFormOptions.veryActive' },
    { value: 'High activity', label: 'animalFormOptions.highActivity' },
    { value: 'Moderate activity', label: 'animalFormOptions.moderateActivity' },
    { value: 'Low activity', label: 'animalFormOptions.lowActivity' },
    { value: 'Very playful', label: 'animalFormOptions.veryPlayful' },
    { value: 'Calm and relaxed', label: 'animalFormOptions.calmAndRelaxed' },
];

// Tabs that are always shown and can never be hidden via the Customize tab.
const MANDATORY_TABS = ['dashboard', 'pedigree', 'gallery'];

// Registry of hideable tabs and their independently-toggleable sections, used by the Customize
// tab to declutter the form per-species (persisted as uiPreferences.hiddenFormSections).
const HIDEABLE_TAB_SECTIONS = {
    identification: [
        { id: 'identificationNumbers', label: 'Identification Numbers' },
        { id: 'classification', label: 'Classification' },
        { id: 'origin', label: 'Origin' },
        { id: 'tags', label: 'Tags' },
    ],
    appearance: [
        { id: 'appearance', label: 'Appearance' },
        { id: 'geneticInfo', label: 'Genetic Info' },
        { id: 'lifeStage', label: 'Life Stage' },
        { id: 'measurements', label: 'Measurements & Growth Tracking' },
    ],
    health: [
        { id: 'activeMedicalRecords', label: 'Active Medical Records' },
        { id: 'preventiveCare', label: 'Preventive Care' },
        { id: 'healthClearances', label: 'Health Clearances & Screening' },
        { id: 'proceduresDiagnostics', label: 'Procedures & Diagnostics' },
        { id: 'veterinaryCare', label: 'Veterinary Care' },
        { id: 'endOfLife', label: 'End of Life' },
    ],
    care: [
        { id: 'nutrition', label: 'Nutrition' },
        { id: 'enclosure', label: 'Enclosure' },
        { id: 'environmentNeeds', label: 'Environment Needs' },
        { id: 'groomingCoatCare', label: 'Grooming & Coat Care' },
        { id: 'specialRequirements', label: 'Special Requirements & Preferences' },
        { id: 'animalCareTasks', label: 'Animal Care Tasks' },
    ],
    behavior: [
        { id: 'quickAssessment', label: 'Quick Assessment' },
        { id: 'behaviorTemperament', label: 'Behavior & Temperament' },
        { id: 'activityTraining', label: 'Activity & Training' },
        { id: 'workingRoleCertifications', label: 'Working Role & Certifications' },
        { id: 'knownIssuesSafety', label: 'Known Issues & Safety Concerns' },
        { id: 'trainingSchedules', label: 'Training Schedules' },
        { id: 'temperamentAssessment', label: 'Temperament Assessment' },
        { id: 'specializedTraits', label: 'Specialized Behavioral Traits' },
    ],
    breeding: [
        { id: 'currentReproductiveState', label: 'Current Reproductive State' },
        { id: 'fertilityStatus', label: 'Fertility Status' },
        { id: 'reproductiveCycle', label: 'Reproductive Cycle' },
        { id: 'conceptionMatingHistory', label: 'Conception & Mating History' },
        { id: 'pregnancyDevelopmentDetails', label: 'Pregnancy/Development Details' },
        { id: 'reproductiveOutcomes', label: 'Reproductive Outcomes & Nursing' },
        { id: 'reproductiveHealthProcedures', label: 'Reproductive Health & Procedures' },
        { id: 'deliveryBreedingHealth', label: 'Delivery & Breeding Health' },
        { id: 'addBreedingRecord', label: 'Add Breeding Record (Manual Log)' },
    ],
    timeline: [
        { id: 'eventFilters', label: 'Event Filters' },
        { id: 'milestones', label: 'Milestones' },
        { id: 'timelineEvents', label: 'Timeline Events' },
        { id: 'eventAnnotations', label: 'Event Annotations' },
    ],
    records: [
        { id: 'ownershipHistory', label: 'Ownership History' },
        { id: 'showPerformance', label: 'Show & Performance' },
        { id: 'salePurchase', label: 'Sale & Purchase' },
        { id: 'legalDocumentation', label: 'Legal & Documentation' },
    ],
};

const HIDEABLE_TAB_IDS = Object.keys(HIDEABLE_TAB_SECTIONS);

const getSpeciesCategory = (species) => {
    if (!species) return 'Other';
    if (SPECIES_CATEGORY_MAP[species]) return SPECIES_CATEGORY_MAP[species];
    // Fallback keyword match for custom/user-added species not in the catalogued map
    const s = species.toLowerCase();
    if (s.includes('mouse') || s.includes('rat') || s.includes('hamster') || s.includes('guinea pig')) {
        return 'Mammal';
    }
    if (s.includes('snake') || s.includes('lizard') || s.includes('gecko') || s.includes('turtle')) {
        return 'Reptile';
    }
    if (s.includes('parrot') || s.includes('finch') || s.includes('bird')) {
        return 'Bird';
    }
    if (s.includes('frog') || s.includes('salamander') || s.includes('axolotl')) {
        return 'Amphibian';
    }
    if (s.includes('fish')) {
        return 'Fish';
    }
    if (s.includes('tarantula') || s.includes('scorpion') || s.includes('spider') || s.includes('invertebrate')) {
        return 'Invertebrate';
    }
    return 'Other';
};

const LoadingSpinner = ({ message = i18n.t('common.loading') }) => (
    <div className="flex items-center justify-center p-8">
        <Loader2 className="animate-spin text-primary-dark mr-2" size={24} />
        <span className="text-gray-600 dark:text-dark-text-secondary">{message}</span>
    </div>
);

// Utility functions
const getCountryFlag = (countryCode) => {
    if (!countryCode || countryCode.length !== 2) return '';
    return 'fi fi-' + countryCode.toLowerCase();
};


const AnimalImage = ({ src, alt = "Animal", className = "w-full h-full object-cover", iconSize = 24 }) => {
    const [imageError, setImageError] = useState(false);
    const [imageSrc, setImageSrc] = useState(src);

    useEffect(() => {
        setImageSrc(src);
        setImageError(false);
    }, [src]);

    const handleError = () => {
        setImageError(true);
    };

    if (!imageSrc || imageError) {
        return <Cat size={iconSize} className="text-gray-400 dark:text-dark-text-muted" />;
    }

    return (
        <img
            src={imageSrc}
            alt={alt}
            className={className}
            onError={handleError}
            loading="lazy"
        />
    );
};

const parseJsonArrayField = (data) => {
    if (!data) return [];
    if (typeof data === 'string') {
        try {
            const parsed = JSON.parse(data);
            return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
        } catch (e) {
            return [];
        }
    }
    return Array.isArray(data) ? data.filter(Boolean) : [];
};

// Turns a raw AnimalLog value into readable text for timeline descriptions.
const formatLogValue = (value) => {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'boolean') return value ? i18n.t('animals.form.logYes') : i18n.t('animals.form.logNo');
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(T|$)/.test(value)) return formatDate(value) || value;
    if (typeof value === 'object') return null;
    return String(value);
};

// Renders **marker**-wrapped segments (e.g. "Fed: **Completed**") as bold text.
const renderBoldText = (text) => text.split(/(\*\*[^*]+\*\*)/g).map((segment, i) => (
    segment.startsWith('**') && segment.endsWith('**')
        ? <strong key={i}>{segment.slice(2, -2)}</strong>
        : <React.Fragment key={i}>{segment}</React.Fragment>
));

const AssignContactModal = ContactAssignModal;

const ContactDisplayField = ({ label, placeholder, value, onEdit, locked = false }) => (
    <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-dark-text-secondary">{label}</label>
        <div
            onClick={locked ? undefined : onEdit}
            className="mt-1 flex justify-between items-center p-2.5 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg cursor-pointer hover:border-primary"
        >
            <span className={`text-sm ${value ? "text-gray-900 dark:text-dark-text" : "text-gray-400 dark:text-dark-text-muted"}`}>{value || placeholder}</span>
            <Edit size={16} className="text-gray-400 dark:text-dark-text-muted" />
        </div>
    </div>
);

const ParentSearchModal = ({
    title,
    currentId,
    onSelect,
    onClose,
    authToken,
    showModalMessage,
    API_BASE_URL,
    requiredGender,
    species
}) => {
    const { t } = useTranslation();
    // Project selection: two independent options that can be selected one or both

    const [searchTerm, setSearchTerm] = useState('');
    const [hasSearched, setHasSearched] = useState(false);
    const [localAnimals, setLocalAnimals] = useState([]);
    const [globalAnimals, setGlobalAnimals] = useState([]);
    const [loadingLocal, setLoadingLocal] = useState(false);
    const [loadingGlobal, setLoadingGlobal] = useState(false);

const [scope, setScope] = useState('both');

// ============================================================
    const SearchResultItem = ({ animal, isGlobal }) => {
        const imgSrc = animal.imageUrl || animal.photoUrl || null;

        return (
            <div
                className="flex items-center space-x-3 p-3 border-b hover:bg-gray-50 dark:hover:bg-dark-surface-hover cursor-pointer"
                onClick={() => onSelect(animal)}
            >
                <div className="w-16 h-16 bg-gray-100 dark:bg-dark-surface rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center">
                    <AnimalImage src={imgSrc} alt={animal.name} className="w-full h-full object-cover" iconSize={24} />
                </div>
                <div className="flex-grow">
                    <p className="font-semibold text-gray-800 dark:text-dark-text">
                        {formatAnimalDisplayName(animal)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-dark-text-muted">{animal.id_public}</p>
                    <p className="text-sm text-gray-600 dark:text-dark-text-secondary">
                        {getLocalizedSpeciesName(animal.species)} &bull; {valueLabel(animal.gender)} &bull; {valueLabel(animal.status || 'Unknown')}
                    </p>
                </div>
                {isGlobal && <span className="text-xs text-black bg-primary px-2 py-1 rounded-full flex-shrink-0">{t('animals.form.global')}</span>}
            </div>
        );
    };

    const handleSearch = async () => {
        setHasSearched(true);
        const trimmedSearchTerm = searchTerm.trim();
        if (!trimmedSearchTerm) return;

        const idMatch = trimmedSearchTerm.match(/^\s*(?:CTC?[- ]?)?(\d+)\s*$/i);
        const isIdSearch = !!idMatch;
        const idValue = isIdSearch ? `CTC${idMatch[1]}` : null;

        const genderQuery = requiredGender ? (Array.isArray(requiredGender) ? `&gender=${requiredGender.map(g => encodeURIComponent(g)).join('&gender=')}` : `&gender=${requiredGender}`) : '';
        const speciesQuery = species ? `&species=${encodeURIComponent(species)}` : '';

        setLoadingLocal(scope === 'local' || scope === 'both');
        setLoadingGlobal(scope === 'global' || scope === 'both');

        if (scope === 'local' || scope === 'both') {
            try {
                const localUrl = isIdSearch
                    ? `/animals?id_public=${encodeURIComponent(idValue)}`
                    : `/animals?name=${encodeURIComponent(trimmedSearchTerm)}${genderQuery}${speciesQuery}`;
                const localResponse = await apiClient.get(localUrl);
                setLocalAnimals(localResponse.data.filter(a => a.id_public !== currentId));
            } catch (error) {
                showModalMessage(t('common.searchError'), t('common.failedToSearchYourAnimals'));
                setLocalAnimals([]);
            } finally {
                setLoadingLocal(false);
            }
        }

        if (scope === 'global' || scope === 'both') {
            try {
                const globalUrl = isIdSearch
                    ? `/public/global/animals?id_public=${encodeURIComponent(idValue)}`
                    : `/public/global/animals?name=${encodeURIComponent(trimmedSearchTerm)}${genderQuery}${speciesQuery}`;
                const globalResponse = await apiClient.get(globalUrl);
                setGlobalAnimals(globalResponse.data.filter(a => a.id_public !== currentId));
            } catch (error) {
                setGlobalAnimals([]);
            } finally {
                setLoadingGlobal(false);
            }
        }
    };

    
return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-[100]">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl p-6 w-full max-w-xl max-h-[90vh] flex flex-col">

            {/* Header */}
            <div className="flex justify-between items-center border-b pb-3 mb-4">
                <h3 className="text-xl font-bold text-gray-800 dark:text-dark-text">
  {t('common.selector', { title })}
</h3>
                <button
                    type="button"
                    onClick={onClose}
                    className="text-gray-500 dark:text-dark-text-muted hover:text-gray-800 dark:hover:text-dark-text"
                >
                    <X size={24} />
                </button>
            </div>

            {/* Search controls */}
            <div className="mb-3">

                {/* Search scope */}
                <div className="flex items-center space-x-2 mb-2 flex-wrap">
                    <span className="text-sm font-medium text-gray-600 dark:text-dark-text-secondary">
                        {t('animals.form.searchScope')}
                    </span>

                    {['local', 'global', 'both'].map(s => (
                        <button
                            key={s}
                            type="button"
                            onClick={() => setScope(s)}
                            className={`px-3 py-1.5 text-sm font-semibold rounded-lg transition duration-150 ${
                                scope === s
                                    ? 'bg-primary dark:bg-dark-primary text-black'
                                    : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'
                            }`}
                        >
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Search input and button */}
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder={t('animals.form.searchByNameOrId')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSearch();
                        }}
                        className="flex-grow min-w-0 p-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                    />

                    <button
                        type="button"
                        onClick={handleSearch}
                        disabled={loadingLocal || loadingGlobal || !searchTerm.trim()}
                        className="shrink-0 bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center disabled:opacity-50"
                    >
                        {loadingLocal || loadingGlobal
                            ? <Loader2 className="animate-spin" size={20} />
                            : <Search size={20} />
                        }
                    </button>
                </div>
            </div>

            {/* Search results */}
            <div className="flex-grow overflow-y-auto space-y-4">

                {loadingLocal ? (
                    <LoadingSpinner message={t('searchModals.searchingYours')} />
                ) : localAnimals.length > 0 && (
                    <div className="border p-3 rounded-lg bg-white dark:bg-dark-card-bg shadow-sm">
                        <h4 className="font-bold text-gray-700 dark:text-dark-text-secondary mb-2 border-b pb-1">
                            {t("animals.form.yourAnimals")} ({localAnimals.length})
                        </h4>

                        {localAnimals.map(animal => (
                            <SearchResultItem
                                key={animal.id_public}
                                animal={animal}
                                isGlobal={false}
                            />
                        ))}
                    </div>
                )}

                {loadingGlobal ? (
                    <LoadingSpinner message={t('searchModals.searchingGlobal')} />
                ) : globalAnimals.length > 0 && (
                    <div className="border p-3 rounded-lg bg-white dark:bg-dark-card-bg shadow-sm">
                        <h4 className="font-bold text-gray-700 dark:text-dark-text-secondary mb-2 border-b pb-1">
                            {t("animals.form.globalAnimals")} ({globalAnimals.length})
                        </h4>

                        {globalAnimals.map(animal => (
                            <SearchResultItem
                                key={animal.id_public}
                                animal={animal}
                                isGlobal={true}
                            />
                        ))}
                    </div>
                )}

                {/* No results */}
                {hasSearched &&
                    !loadingLocal &&
                    !loadingGlobal &&
                    localAnimals.length === 0 &&
                    globalAnimals.length === 0 && (
                        <p className="text-center text-gray-500 dark:text-dark-text-muted py-4">
                            {t('animals.form.noAnimalsFound')}
                        </p>
                    )}
            </div>

            {/* Footer */}
            <div className="mt-4 pt-4 border-t">
                <button
                    type="button"
                    onClick={() => onSelect(null)}
                    className="w-full text-sm text-gray-500 dark:text-dark-text-muted hover:text-red-500 transition"
                >
                    {t('animals.form.clearSelection')}
                </button>
            </div>

        </div>
    </div>
);
};


// Image Editor Modal with Rotate, Crop, Compress, Validate
const ImageEditorModal = ({ files, onComplete, onCancel }) => {
    const { t } = useTranslation();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [processedImages, setProcessedImages] = useState([]);
    const [rotation, setRotation] = useState(0);
    const [cropMode, setCropMode] = useState(false);
    const [cropBox, setCropBox] = useState({ x: 0, y: 0, width: 100, height: 100 });
    const [processing, setProcessing] = useState(false);
    const [fileSizeWarning, setFileSizeWarning] = useState('');
    const [previewError, setPreviewError] = useState(false);
    const [imageBox, setImageBox] = useState(null); // rendered image position/size relative to preview container
    const imgRef = useRef(null);
    const previewContainerRef = useRef(null);
    const dragStateRef = useRef(null);

    const MAX_FILE_SIZE = 200 * 1024; // 200KB

    useEffect(() => {
        // Reset per-image state unconditionally. previewError used to be cleared inside the
        // guard below, but a preview error swapped the <img> out for the error message, so
        // imgRef.current was null, the guard failed forever, and every remaining image in the
        // batch showed the same "couldn't load preview" error without ever being tried. The
        // <img> is now always mounted (hidden on error) and keyed by index, so the ref is
        // always attached when this effect runs.
        setPreviewError(false);
        if (files.length > currentIndex && imgRef.current) {
            // createObjectURL avoids base64-encoding the whole file (readAsDataURL adds ~33%
            // overhead) matters a lot for the large multi-MB photos modern phone cameras produce.
            const objectUrl = URL.createObjectURL(files[currentIndex]);
            imgRef.current.src = objectUrl;
            setRotation(0);
            setCropMode(false);
            setCropBox({ x: 0, y: 0, width: 100, height: 100 });
            setFileSizeWarning('');
            return () => URL.revokeObjectURL(objectUrl);
        }
    }, [currentIndex, files]);

    const rotateImage = () => {
        setRotation((rot) => (rot + 90) % 360);
    };

    const getRotationStyle = () => ({
        transform: `rotate(${rotation}deg)`,
        transformOrigin: 'center',
        transition: 'transform 0.3s ease'
    });

    // Recompute the rendered image's box relative to the preview container so the
    // crop overlay can be positioned/sized correctly (accounts for object-contain
    // scaling and CSS rotation transforms).
    const updateImageBox = useCallback(() => {
        if (!imgRef.current || !previewContainerRef.current) return;
        const imgRect = imgRef.current.getBoundingClientRect();
        const containerRect = previewContainerRef.current.getBoundingClientRect();
        if (imgRect.width === 0 || imgRect.height === 0) return;
        setImageBox({
            left: imgRect.left - containerRect.left,
            top: imgRect.top - containerRect.top,
            width: imgRect.width,
            height: imgRect.height,
        });
    }, []);

    useEffect(() => {
        // Rotation changes the visual bounding box (getBoundingClientRect reflects
        // the CSS transform), so recompute after the rotation transition settles.
        updateImageBox();
        const timeout = setTimeout(updateImageBox, 320);
        window.addEventListener('resize', updateImageBox);
        return () => {
            clearTimeout(timeout);
            window.removeEventListener('resize', updateImageBox);
        };
    }, [rotation, currentIndex, updateImageBox]);

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    const handleCropDragStart = (e, mode) => {
        e.preventDefault();
        e.stopPropagation();
        if (!imgRef.current) return;
        const imageRect = imgRef.current.getBoundingClientRect();
        dragStateRef.current = {
            mode,
            startCropBox: { ...cropBox },
            imageRect,
            startClientX: e.clientX,
            startClientY: e.clientY,
        };
        window.addEventListener('mousemove', handleCropDragMove);
        window.addEventListener('mouseup', handleCropDragEnd);
    };

    const handleCropDragMove = (e) => {
        const drag = dragStateRef.current;
        if (!drag || !drag.imageRect.width || !drag.imageRect.height) return;
        const { mode, startCropBox, imageRect, startClientX, startClientY } = drag;
        const dxPct = ((e.clientX - startClientX) / imageRect.width) * 100;
        const dyPct = ((e.clientY - startClientY) / imageRect.height) * 100;
        const MIN_SIZE = 5;

        if (mode === 'move') {
            const x = clamp(startCropBox.x + dxPct, 0, 100 - startCropBox.width);
            const y = clamp(startCropBox.y + dyPct, 0, 100 - startCropBox.height);
            setCropBox((prev) => ({ ...prev, x: Math.round(x), y: Math.round(y) }));
            return;
        }

        let left = startCropBox.x;
        let top = startCropBox.y;
        let right = startCropBox.x + startCropBox.width;
        let bottom = startCropBox.y + startCropBox.height;

        if (mode.includes('l')) left = clamp(startCropBox.x + dxPct, 0, right - MIN_SIZE);
        if (mode.includes('r')) right = clamp(right + dxPct, left + MIN_SIZE, 100);
        if (mode.includes('t')) top = clamp(startCropBox.y + dyPct, 0, bottom - MIN_SIZE);
        if (mode.includes('b')) bottom = clamp(bottom + dyPct, top + MIN_SIZE, 100);

        setCropBox({
            x: Math.round(left),
            y: Math.round(top),
            width: Math.round(right - left),
            height: Math.round(bottom - top),
        });
    };

    const handleCropDragEnd = () => {
        dragStateRef.current = null;
        window.removeEventListener('mousemove', handleCropDragMove);
        window.removeEventListener('mouseup', handleCropDragEnd);
    };

    useEffect(() => () => {
        window.removeEventListener('mousemove', handleCropDragMove);
        window.removeEventListener('mouseup', handleCropDragEnd);
    }, []);

    const processCurrentImage = async () => {
        const file = files[currentIndex];
        try {
            setProcessing(true);

            // Step 1: Rotate if needed
            let processedFile = file;
            if (rotation !== 0) {
                const rotatedBlob = await rotateImageFile(file, rotation);
                processedFile = new File([rotatedBlob], file.name, { type: file.type });
            }

            // Step 2: Crop if enabled
            if (cropMode) {
                const croppedBlob = await cropImageFile(processedFile, cropBox);
                processedFile = new File([croppedBlob], file.name, { type: 'image/jpeg' });
            }

            // Step 3: Compress
            const compressed = await compressImageFile(processedFile);
            const finalSize = compressed.size;

            // Step 4: Validate
            let warning = '';
            if (finalSize > MAX_FILE_SIZE) {
                warning = t('audit.animalForm.imageTooBig', { size: (finalSize / 1024).toFixed(1) });
            }

            setProcessedImages((prev) => [
                ...prev,
                {
                    id: `processed-${Date.now()}-${Math.random()}`,
                    file: compressed,
                    url: URL.createObjectURL(compressed),
                    originalSize: file.size,
                    finalSize: finalSize,
                    warning: warning,
                }
            ]);

            // Move to next image or complete
            if (currentIndex < files.length - 1) {
                setCurrentIndex((i) => i + 1);
            } else {
                setProcessedImages((prev) => {
                    onComplete(prev);
                    return prev;
                });
            }
        } catch (error) {
            console.error('Image processing error:', error);
            setFileSizeWarning(t('audit.animalForm.photoFailed'));
        } finally {
            setProcessing(false);
        }
    };

    // Drops the current (unprocessable) image and moves on, instead of leaving the whole
    // batch stuck behind one bad photo.
    const skipCurrentImage = () => {
        setFileSizeWarning('');
        setPreviewError(false);
        if (currentIndex < files.length - 1) {
            setCurrentIndex((i) => i + 1);
        } else {
            setProcessedImages((prev) => {
                onComplete(prev);
                return prev;
            });
        }
    };

    const rotateImageFile = async (file, degrees) => {
        const img = await decodeImageFile(file);
        const canvas = document.createElement('canvas');
        const radians = (degrees * Math.PI) / 180;
        const sin = Math.abs(Math.sin(radians));
        const cos = Math.abs(Math.cos(radians));
        canvas.width = img.height * sin + img.width * cos;
        canvas.height = img.height * cos + img.width * sin;

        const ctx = canvas.getContext('2d');
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(radians);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.85));
        releaseDecodedImage(img);
        return blob;
    };

    const cropImageFile = async (file, cropBox) => {
        const img = await decodeImageFile(file);
        const canvas = document.createElement('canvas');
        const scaleX = img.width / 100;
        const scaleY = img.height / 100;
        canvas.width = cropBox.width * scaleX;
        canvas.height = cropBox.height * scaleY;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(
            img,
            cropBox.x * scaleX,
            cropBox.y * scaleY,
            cropBox.width * scaleX,
            cropBox.height * scaleY,
            0,
            0,
            cropBox.width * scaleX,
            cropBox.height * scaleY
        );

        const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.85));
        releaseDecodedImage(img);
        return blob;
    };

    // Decode via the shared robust decoder - see utils/imageDecode.js. The previous inline
    // <img> + objectURL decode threw 'Failed to decode image' on very large phone photos
    // (e.g. 200 MP from an S24 Ultra), because a full-resolution decode can exceed the
    // Android WebView's bitmap limits. createImageBitmap handles those far more gracefully.
    const compressImageFile = async (file) => {
        const img = await decodeImageFile(file);
        const renderAt = async (maxDim, quality) => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            if (width > height) {
                if (width > maxDim) {
                    height = Math.round((height * maxDim) / width);
                    width = maxDim;
                }
            } else {
                if (height > maxDim) {
                    width = Math.round((width * maxDim) / height);
                    height = maxDim;
                }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            return new Promise((res, rej) => {
                canvas.toBlob((b) => {
                    if (!b) { rej(new Error('Failed to encode compressed image')); return; }
                    res(b);
                }, 'image/jpeg', quality);
            });
        };

        // Progressively shrink dimensions/quality until under MAX_FILE_SIZE instead of
        // giving up after one fixed-quality pass (which left large photos over the limit).
        const attempts = [
            [1200, 0.8], [1200, 0.6], [1000, 0.5], [800, 0.4], [600, 0.35], [500, 0.3],
        ];
        let bestBlob = null;
        for (const [maxDim, quality] of attempts) {
            const blob = await renderAt(maxDim, quality);
            if (!bestBlob || blob.size < bestBlob.size) bestBlob = blob;
            if (blob.size <= MAX_FILE_SIZE) break;
        }
        releaseDecodedImage(img);
        return new File([bestBlob], file.name, { type: 'image/jpeg' });
    };

    const current = files[currentIndex];
    const progress = `${currentIndex + 1} / ${files.length}`;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-gray-50 dark:bg-dark-surface border-b border-gray-200 dark:border-dark-border px-6 py-4 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{t('animalFormUI.editImageProgress', { progress })}</h2>
                    <button type="button" onClick={onCancel} className="text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text-secondary">
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    {/* Preview */}
                    <div ref={previewContainerRef} className="relative bg-gray-100 dark:bg-dark-surface rounded-lg p-4 flex items-center justify-center h-96 overflow-hidden">
                        {/* Keyed by index so each image gets a fresh element/ref; hidden (not
                            unmounted) on error so one failed preview can't break the next ones. */}
                        <img
                            key={currentIndex}
                            ref={imgRef}
                            style={getRotationStyle()}
                            className={`max-w-full max-h-full object-contain ${previewError ? 'hidden' : ''}`}
                            alt={t('animals.form.preview')}
                            onLoad={updateImageBox}
                            onError={() => setPreviewError(true)}
                        />
                        {previewError && (
                            <div className="text-center px-4">
                                <AlertTriangle size={28} className="mx-auto text-amber-500 mb-2" />
                                <p className="text-sm text-gray-600 dark:text-dark-text-secondary">
  {t('common.photoPreviewUnavailable')}
</p>
                            </div>
                        )}
                        {!previewError && cropMode && imageBox && (
                            <div
                                onMouseDown={(e) => handleCropDragStart(e, 'move')}
                                className="absolute border-2 border-primary bg-primary/10 cursor-move"
                                style={{
                                    left: imageBox.left + (cropBox.x / 100) * imageBox.width,
                                    top: imageBox.top + (cropBox.y / 100) * imageBox.height,
                                    width: (cropBox.width / 100) * imageBox.width,
                                    height: (cropBox.height / 100) * imageBox.height,
                                }}
                            >
                                <div
                                    onMouseDown={(e) => handleCropDragStart(e, 'tl')}
                                    className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 bg-primary border-2 border-white rounded-full shadow cursor-nwse-resize"
                                />
                                <div
                                    onMouseDown={(e) => handleCropDragStart(e, 'tr')}
                                    className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-primary border-2 border-white rounded-full shadow cursor-nesw-resize"
                                />
                                <div
                                    onMouseDown={(e) => handleCropDragStart(e, 'bl')}
                                    className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 bg-primary border-2 border-white rounded-full shadow cursor-nesw-resize"
                                />
                                <div
                                    onMouseDown={(e) => handleCropDragStart(e, 'br')}
                                    className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-primary border-2 border-white rounded-full shadow cursor-nwse-resize"
                                />
                            </div>
                        )}
                    </div>

                    {/* Controls */}
                    <div className="space-y-3 bg-gray-50 dark:bg-dark-surface p-4 rounded-lg">
                        {/* Rotate */}
                        <div>
                            <label className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary block mb-2">
  {t('common.rotation')}: {rotation}°
</label>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={rotateImage}
                                    disabled={processing}
                                    className="flex-1 px-3 py-2 bg-primary dark:bg-dark-primary text-black rounded-md text-sm font-medium hover:bg-primary-dark disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    <RotateCcw size={16} />
{t('common.rotate90')}
</button>
                                <select
                                    value={rotation}
                                    onChange={(e) => setRotation(parseInt(e.target.value))}
                                    className="px-3 py-2 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-sm"
                                >
                                    <option value={0}>0°</option>
                                    <option value={90}>90°</option>
                                    <option value={180}>180°</option>
                                    <option value={270}>270°</option>
                                </select>
                            </div>
                        </div>

                        {/* Crop Toggle */}
                        <div>
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={cropMode}
                                    onChange={(e) => setCropMode(e.target.checked)}
                                    disabled={processing}
                                    className="form-checkbox h-4 w-4 text-primary rounded"
                                />
                                <span className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.enableCrop')}</span>
                            </label>
                        </div>

                        {/* Crop Controls */}
                        {cropMode && (
                            <div className="bg-white dark:bg-dark-card-bg p-3 rounded border border-gray-200 dark:border-dark-border space-y-2">
                                <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animals.form.dragTheCornersOrAdjust')}</p>
                                <div className="grid grid-cols-4 gap-2">
                                    <div>
                                        <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary">X</label>
                                        <input
                                            type="number"
                                            value={cropBox.x}
                                            onChange={(e) => setCropBox({ ...cropBox, x: Math.max(0, parseInt(e.target.value)) })}
                                            min="0"
                                            max="100"
                                            className="w-full px-2 py-1 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary">Y</label>
                                        <input
                                            type="number"
                                            value={cropBox.y}
                                            onChange={(e) => setCropBox({ ...cropBox, y: Math.max(0, parseInt(e.target.value)) })}
                                            min="0"
                                            max="100"
                                            className="w-full px-2 py-1 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary">{t('animals.form.width')}</label>
                                        <input
                                            type="number"
                                            value={cropBox.width}
                                            onChange={(e) => setCropBox({ ...cropBox, width: Math.min(100, parseInt(e.target.value)) })}
                                            min="10"
                                            max="100"
                                            className="w-full px-2 py-1 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary">{t('animals.form.height')}</label>
                                        <input
                                            type="number"
                                            value={cropBox.height}
                                            onChange={(e) => setCropBox({ ...cropBox, height: Math.min(100, parseInt(e.target.value)) })}
                                            min="10"
                                            max="100"
                                            className="w-full px-2 py-1 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* File Size Info */}
                    {current && (
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded-lg p-3">
                            <p className="text-xs text-blue-800 dark:text-blue-300">
                                <strong>{t('animals.form.original')}</strong> {(current.size / 1024).toFixed(1)}KB →{' '}
                                <strong>{t('animals.form.afterCompression')}</strong>{' '}
~100–150KB ({t('common.estimated')})
                            </p>
                            {fileSizeWarning && (
                                <p className="text-xs text-amber-700 dark:text-amber-300 mt-2 flex items-center gap-1">
                                    <AlertTriangle size={14} />
                                    {fileSizeWarning}
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-gray-50 dark:bg-dark-surface border-t border-gray-200 dark:border-dark-border px-6 py-4 flex gap-2 justify-end">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 border border-gray-300 dark:border-dark-border text-gray-700 dark:text-dark-text-secondary rounded-md text-sm font-medium hover:bg-gray-50 dark:hover:bg-dark-surface-hover"
                    >
                        {t('animals.form.cancel')}
                    </button>
                    {(previewError || fileSizeWarning) && (
                        <button
                            type="button"
                            onClick={skipCurrentImage}
                            className="px-4 py-2 border border-amber-400 text-amber-700 dark:text-amber-300 rounded-md text-sm font-medium hover:bg-amber-50 dark:hover:bg-amber-900/20"
                        >
                            {t('animals.form.skipThisPhoto')}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={processCurrentImage}
                        disabled={processing || previewError}
                        className="px-4 py-2 bg-primary dark:bg-dark-primary text-black rounded-md text-sm font-medium hover:bg-primary-dark disabled:opacity-50 flex items-center gap-2"
                    >
                        {processing ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                {t('animals.form.processing')}
                            </>
                        ) : (
                            <>
                                {currentIndex === files.length - 1 ? t('animalFormUI.finishAndAddToGallery') : t('animalFormUI.nextImage')}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

const AssignEnclosureModal = ({ isOpen, onClose, onSelect, availableEnclosures, loadingEnclosures, API_BASE_URL, authToken, showModalMessage, locations = [], supplies = [], speciesOptions = [], onManageLocations }) => {
    const { t } = useTranslation();
    const getEnclosureLocationName = useCallback((enclosure) => {
        // Resolve enclosure location display name from buildingId/roomId references
        if (!locations || locations.length === 0) {
            return enclosure.location || null;
        }
        const building = enclosure.buildingId
            ? locations.find(l => l._id === enclosure.buildingId || l._id?.toString() === enclosure.buildingId?.toString())
            : null;
        const room = enclosure.roomId
            ? locations.find(l => l._id === enclosure.roomId || l._id?.toString() === enclosure.roomId?.toString())
            : null;
        const parts = [];
        if (building) parts.push(building.name);
        if (room) parts.push(room.name);
        if (parts.length > 0) return parts.join(' > ');
        return enclosure.location || null;
    }, [locations]);

    const [mode, setMode] = useState('search'); // 'search' | 'create'
    const [searchTerm, setSearchTerm] = useState('');
    const [newEnclosureData, setNewEnclosureData] = useState({
        name: '',
        enclosureType: '',
        location: '',
        capacity: '',
        dimensions: { length: '', width: '', height: '', unit: 'cm' },
        temperatureRange: { min: '', max: '', unit: 'C' },
        humidityRange: { min: '', max: '' },
        description: '',
        buildingId: '',
        roomId: '',
        purpose: 'general',
        purposeDescription: '',
        lightingType: '',
        bedding: '',
        enrichment: '',
        lightsOnTime: '',
        lightsOffTime: '',
        lightTimeFormat: '24h',
    });
    const [creatingEnclosure, setCreatingEnclosure] = useState(false);

    const handleCreateEnclosure = async () => {
        if (!newEnclosureData.name.trim()) {
            showModalMessage(t('enclosures.form.validationError'), t('enclosures.form.enclosureNameRequired'));
            return;
        }

        setCreatingEnclosure(true);
        try {
            const payload = {
                name: newEnclosureData.name,
                enclosureType: newEnclosureData.enclosureType,
                location: newEnclosureData.location,
                buildingId: newEnclosureData.buildingId,
                roomId: newEnclosureData.roomId,
                purpose: newEnclosureData.purpose,
                purposeDescription: newEnclosureData.purposeDescription,
                dimensions: {
                    length: newEnclosureData.dimensions.length ? Number(newEnclosureData.dimensions.length) : null,
                    width: newEnclosureData.dimensions.width ? Number(newEnclosureData.dimensions.width) : null,
                    height: newEnclosureData.dimensions.height ? Number(newEnclosureData.dimensions.height) : null,
                    unit: newEnclosureData.dimensions.unit || 'in'
                },
                capacity: newEnclosureData.capacity ? Number(newEnclosureData.capacity) : undefined,
                tempMin: newEnclosureData.temperatureRange.min ? Number(newEnclosureData.temperatureRange.min) : null,
                tempMax: newEnclosureData.temperatureRange.max ? Number(newEnclosureData.temperatureRange.max) : null,
                temperatureUnit: newEnclosureData.temperatureRange.unit || 'C',
                humidityMin: newEnclosureData.humidityRange.min ? Number(newEnclosureData.humidityRange.min) : null,
                humidityMax: newEnclosureData.humidityRange.max ? Number(newEnclosureData.humidityRange.max) : null,
                notes: newEnclosureData.description,
                lightsOnTime: newEnclosureData.lightsOnTime,
                lightsOffTime: newEnclosureData.lightsOffTime,
                lightTimeFormat: newEnclosureData.lightTimeFormat,
                lightingType: newEnclosureData.lightingType,
                bedding: newEnclosureData.bedding,
                enrichment: newEnclosureData.enrichment,
            };

            const response = await apiClient.post(`/enclosures`, payload);
            if (response.data) {
                onSelect(response.data);
                onClose();
            }
        } catch (err) {
            console.error('Failed to create enclosure:', err);
            showModalMessage(t('enclosures.form.validationError'), t('enclosures.form.createFailed'));
        } finally {
            setCreatingEnclosure(false);
        }
    };

    const filteredEnclosures = availableEnclosures.filter(e =>
        e.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.location?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-[95] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b flex justify-between items-center">
                    <h3 className="text-lg font-semibold">{t('enclosures.form.assignEnclosure')}</h3>
                    <button type="button" onClick={onClose} className="text-gray-500 dark:text-dark-text-muted hover:text-gray-700"><X size={20} /></button>
                </div>

                <div className="flex gap-2 p-4 border-b">
                    <button type="button" onClick={() => { setMode('search'); setSearchTerm(''); }}
                        className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors ${mode === 'search' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}>
                        {t('enclosures.form.searchExisting')}
                    </button><button type="button" onClick={() => { setMode('create'); setNewEnclosureData({ name: '', enclosureType: '', location: '', capacity: '', dimensions: { length: '', width: '', height: '', unit: 'cm' }, temperatureRange: { min: '', max: '', unit: 'C' }, humidityRange: { min: '', max: '' }, description: '', buildingId: '', roomId: '', purpose: 'general', purposeDescription: '', lightingType: '', bedding: '', enrichment: '', lightsOnTime: '', lightsOffTime: '', lightTimeFormat: '24h' }); }}
                        className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors ${mode === 'create' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}>
                        {t('enclosures.form.addTitle')}
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {mode === 'search' && (
                        <> 
                            <input type="text" placeholder={t('enclosures.form.searchPlaceholder')} value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full py-2 px-3 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                            {loadingEnclosures && <p className="text-center text-gray-500 dark:text-dark-text-muted py-4">{t('enclosures.form.loadingEnclosures')}</p>}
                            {!loadingEnclosures && filteredEnclosures.length === 0 && <p className="text-center text-gray-500 dark:text-dark-text-muted py-4">{t('enclosures.form.noEnclosuresFound')}</p>}
                            <div className="space-y-2">
                                {filteredEnclosures.map(enclosure => (
                                    <div key={enclosure._id}
                                        className="p-3 border border-gray-200 dark:border-dark-border rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover cursor-pointer transition-colors"
                                        onClick={() => { onSelect(enclosure); onClose(); }}>
                                        <div className="flex items-start gap-4">
                                            <div className="w-20 h-20 bg-gray-100 dark:bg-dark-surface rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center">
                                                <AnimalImage src={enclosure.imageUrl} alt={enclosure.name} className="w-full h-full object-cover" iconSize={32} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-gray-800 dark:text-dark-text truncate">{enclosure.name}</p>
                                                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600 dark:text-dark-text-secondary">
                                                    <div className="flex items-center gap-1">
                                                        <Users size={12} />
                                                        <span>{enclosure.currentAnimals || 0} / {enclosure.capacity || '?'}</span>
                                                    </div>
                                                    {enclosure.dimensions && (enclosure.dimensions.length || enclosure.dimensions.width) && (
                                                        <div className="flex items-center gap-1">
                                                            <Ruler size={12} />
                                                            <span>{`${enclosure.dimensions.length || '?'} x ${enclosure.dimensions.width || '?'} ${enclosure.dimensions.unit}`}</span>
                                                        </div>
                                                    )}
                                                    {enclosure.speciesLabels && enclosure.speciesLabels.length > 0 && (
                                                        <div className="flex items-center gap-1">
                                                            <Cat size={12} />
                                                            <span className="truncate">{enclosure.speciesLabels.map(getLocalizedSpeciesName).join(', ')}</span>
                                                        </div>
                                                    )}
                                                    {enclosure.purpose && enclosure.purpose !== 'general' && (
                                                        <div className="flex items-center gap-1" title={`${t('enclosures.detail.purpose')}: ${t(`enclosures.purposes.${normalizeEnclosurePurpose(enclosure.purpose)}`)}`}>
                                                            <Target size={12} />
                                                            <span>{t(`enclosures.purposes.${normalizeEnclosurePurpose(enclosure.purpose)}`)}</span>
                                                        </div>
                                                    )}
                                                    {enclosure.enclosureType && (
                                                        <div className="flex items-center gap-1" title={`${t('enclosures.detail.type')}: ${enclosure.enclosureType}`}>
                                                            <Home size={12} />
                                                            <span>{enclosure.enclosureType}</span>
                                                        </div>
                                                    )}
                                                    {(enclosure.tempMin || enclosure.tempMax) && (
                                                        <div className="flex items-center gap-1" title={t('enclosures.detail.temperatureRange')}>
                                                            <Thermometer size={12} />
                                                            <span>{enclosure.tempMin || '?'} - {enclosure.tempMax || '?'}°</span>
                                                        </div>
                                                    )}
                                                    {(enclosure.humidityMin || enclosure.humidityMax) && (
                                                        <div className="flex items-center gap-1" title={t('enclosures.detail.humidityRange')}>
                                                            <Droplets size={12} />
                                                            <span>{enclosure.humidityMin || '?'} - {enclosure.humidityMax || '?'}%</span>
                                                        </div>
                                                    )}
                                                    {(enclosure.lightingType || (enclosure.lightsOnTime && enclosure.lightsOffTime)) && (
                                                        <div className="flex items-center gap-1" title={t('enclosures.detail.lighting')}>
                                                            <Leaf size={12} />
                                                            <span className="truncate">
                                                                {enclosure.lightingType}
                                                                {enclosure.lightingType && (enclosure.lightsOnTime && enclosure.lightsOffTime) ? ' • ' : ''}
                                                                {enclosure.lightsOnTime && enclosure.lightsOffTime ? `${enclosure.lightsOnTime}-${enclosure.lightsOffTime}` : ''}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {enclosure.bedding && (
                                                        <div className="flex items-center gap-1" title={`${t('enclosures.detail.beddingSubstrate')}: ${enclosure.bedding}`}>
                                                            <Package size={12} />
                                                            <span className="truncate">{enclosure.bedding}</span>
                                                        </div>
                                                    )}
                                                    {enclosure.enrichment && (
                                                        <div className="flex items-center gap-1" title={`${t('enclosures.detail.enrichment')}: ${enclosure.enrichment}`}>
                                                            <Sparkles size={12} />
                                                            <span className="truncate">{enclosure.enrichment}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {mode === 'create' && (
                        <div className="sm:col-span-2 pt-2">
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text border-b pb-1 mb-2">{t('enclosures.form.general')}</h4>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.name')}</label>
                                <input type="text" value={newEnclosureData.name} onChange={e => setNewEnclosureData(p => ({ ...p, name: e.target.value }))} placeholder={t('enclosures.form.nameExample')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.type')}</label>
                                <input type="text" value={newEnclosureData.enclosureType} onChange={e => setNewEnclosureData(p => ({ ...p, enclosureType: e.target.value }))} placeholder={t('enclosures.form.typeExample')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.purpose')}</label>
                                <select
                                    value={newEnclosureData.purpose || 'general'}
                                    onChange={e => setNewEnclosureData(p => ({ ...p, purpose: e.target.value }))}
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg">
                                    {ENCLOSURE_PURPOSE_OPTIONS.map(o => (
                                        <option key={o.value} value={o.value}>{t(`enclosures.purposes.${o.value}`)}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.purposeDescription')}</label>
                                <input type="text" value={newEnclosureData.purposeDescription || ''} onChange={e => setNewEnclosureData(p => ({ ...p, purposeDescription: e.target.value }))} placeholder={t('enclosures.form.purposeDescriptionExample')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.building')}</label>
                                <div className="flex items-center gap-2">
                                    <select
                                        value={newEnclosureData.buildingId || ''}
                                        onChange={e => setNewEnclosureData(p => ({ ...p, buildingId: e.target.value, roomId: '' }))}
                                        className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg">
                                        <option value="">{t('enclosures.form.noBuilding')}</option>
                                        {Array.isArray(locations) && locations.filter(l => l.type === 'building').map(building => (
                                            <option key={building._id} value={building._id}>{building.name}</option>
                                        ))}
                                    </select>
                                    <button type="button" onClick={onManageLocations} className="p-2 text-sm bg-gray-200 dark:bg-dark-surface rounded-lg" title={t('enclosures.form.manageLocations')}>...</button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.room')}</label>
                                <select
                                    value={newEnclosureData.roomId || ''}
                                    onChange={e => setNewEnclosureData(p => ({ ...p, roomId: e.target.value }))}
                                    disabled={!newEnclosureData.buildingId}
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg disabled:bg-gray-100 dark:disabled:bg-dark-border"
                                >
                                    <option value="">{t('enclosures.form.noRoom')}</option>
                                    {newEnclosureData.buildingId && Array.isArray(locations) && locations
                                        .filter(l => l.type === 'room' && l.parentLocationId === newEnclosureData.buildingId)
                                        .map(room => (
                                            <option key={room._id} value={room._id}>{room.name}</option>
                                        ))
                                    }
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.dimensions')}</label>
                                <div className="grid grid-cols-4 gap-2 items-end">
                                    <input type="number" value={newEnclosureData.dimensions.length}
                                        onChange={(e) => setNewEnclosureData(p => ({ ...p, dimensions: { ...p.dimensions, length: e.target.value } }))}
                                        placeholder={t('enclosures.form.length')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                    <input type="number" value={newEnclosureData.dimensions.width}
                                        onChange={(e) => setNewEnclosureData(p => ({ ...p, dimensions: { ...p.dimensions, width: e.target.value } }))}
                                        placeholder={t('enclosures.form.width')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                    <input type="number" value={newEnclosureData.dimensions.height}
                                        onChange={(e) => setNewEnclosureData(p => ({ ...p, dimensions: { ...p.dimensions, height: e.target.value } }))}
                                        placeholder={t('enclosures.form.height')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                    <select value={newEnclosureData.dimensions.unit}
                                        onChange={(e) => setNewEnclosureData(p => ({ ...p, dimensions: { ...p.dimensions, unit: e.target.value } }))}
                                        className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                        <option value="cm">cm</option>
                                        <option value="in">in</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.capacity')}</label>
                                <input type="number" value={newEnclosureData.capacity} onChange={e => setNewEnclosureData(p => ({ ...p, capacity: e.target.value }))} placeholder={t('enclosures.form.maxAnimals')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                            </div>
                            </div>
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text border-b pb-1 mb-2 mt-4">{t('enclosures.form.environment')}</h4>
                            <div className="grid grid-cols-3 gap-2">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.tempMin')}</label>
                                    <input type="number" value={newEnclosureData.temperatureRange.min}
                                        onChange={(e) => setNewEnclosureData(p => ({ ...p, temperatureRange: { ...p.temperatureRange, min: e.target.value } }))}
                                        className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.tempMax')}</label>
                                    <input type="number" value={newEnclosureData.temperatureRange.max}
                                        onChange={(e) => setNewEnclosureData(p => ({ ...p, temperatureRange: { ...p.temperatureRange, max: e.target.value } }))}
                                        className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.unit')}</label>
                                    <select value={newEnclosureData.temperatureRange.unit}
                                        onChange={(e) => setNewEnclosureData(p => ({ ...p, temperatureRange: { ...p.temperatureRange, unit: e.target.value } }))}
                                        className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                        <option value="C">°C</option>
                                        <option value="F">°F</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.humidityMin')} (%)</label>
                                    <input type="number" value={newEnclosureData.humidityRange.min}
                                        onChange={(e) => setNewEnclosureData(p => ({ ...p, humidityRange: { ...p.humidityRange, min: e.target.value } }))}
                                        className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.humidityMax')} (%)</label>
                                    <input type="number" value={newEnclosureData.humidityRange.max}
                                        onChange={(e) => setNewEnclosureData(p => ({ ...p, humidityRange: { ...p.humidityRange, max: e.target.value } }))}
                                        className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                </div>
                            </div>
                            <div className="sm:col-span-2">
                                <div className="flex justify-between items-center mb-1">
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary">{t('enclosures.form.lightsOnOff')}</label>
                                     <input type="time" value={newEnclosureData.lightsOnTime} onChange={e => setNewEnclosureData(p => ({ ...p, lightsOnTime: e.target.value }))} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                    <input type="time" value={newEnclosureData.lightsOffTime} onChange={e => setNewEnclosureData(p => ({ ...p, lightsOffTime: e.target.value }))} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.lightingTypes')}</label>
                                <input
                                    type="text"
                                    value={newEnclosureData.lightingType || ''}
                                    onChange={e => setNewEnclosureData(p => ({ ...p, lightingType: e.target.value }))}
                                    placeholder={t('enclosures.form.lightingExample')}
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.bedding')}</label>
                                <input
                                    type="text"
                                    list="bedding-supplies"
                                    value={newEnclosureData.bedding || ''}
                                    onChange={e => setNewEnclosureData(p => ({ ...p, bedding: e.target.value }))}
                                    placeholder={t('enclosures.form.beddingExample')}
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                />
                                <datalist id="bedding-supplies">
                                    {supplies.filter(s => s.category === 'Bedding').map(s => (
                                        <option key={s._id} value={s.name} />
                                    ))}
                                </datalist>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.enrichment')}</label>
                                <textarea value={newEnclosureData.enrichment || ''} onChange={e => setNewEnclosureData(p => ({ ...p, enrichment: e.target.value }))}
                                    placeholder={t('enclosures.form.enrichmentExample')} rows="2"
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.description')}</label>
                                <textarea value={newEnclosureData.description}
                                    onChange={(e) => setNewEnclosureData(p => ({ ...p, description: e.target.value }))}
                                    className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text resize-none"
                                    rows="2" placeholder={t('enclosures.form.optionalNotes')} />
                            </div>
                        </div>
                    )}

                </div>

                <div className="p-4 border-t flex gap-2">
                    <button type="button" onClick={onClose}
                        className="flex-1 px-3 py-2 text-sm font-medium text-gray-700 dark:text-dark-text-secondary bg-gray-200 dark:bg-dark-surface rounded-md hover:bg-gray-300 dark:hover:bg-dark-surface-hover transition-colors">
                        {t('enclosures.form.cancel')}
                    </button>
                    <button type="button"
                        onClick={() => {
                            if (mode === 'create') {
                                handleCreateEnclosure();
                            }
                        }}
                        disabled={creatingEnclosure}
                        className="flex-1 px-3 py-2 text-sm font-medium bg-primary dark:bg-dark-primary text-black rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        {creatingEnclosure ? (
                            <><Loader2 size={16} className="inline animate-spin mr-1" /> {t('enclosures.form.creating')}</>
                        ) : (
                            t('enclosures.form.confirm')
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

// Only the manager of a shared animal may offer it.
const SALE_STATUSES = ['Available', 'Booked', 'Rehomed', 'Sold'];

const FormSection = ({ title, icon, children, initiallyOpen = false, locked = false }) => {
    const [isOpen, setIsOpen] = useState(initiallyOpen);
    return (
        <div className="bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border">
            <button type="button" onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center text-left">
                <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary flex items-center gap-1.5">{icon}{title}</h3>
                {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
            {isOpen && <ManagerOnly locked={locked}><div className="mt-3 pt-3 border-t space-y-3">{children}</div></ManagerOnly>}
        </div>
    );
};

// Suggestions only (datalist) task name stays free-text since this app supports any species.
// Note: Nail/Hoof/Beak/Claw Trim, Bathing, Coat Brushing, Shedding/Molt Check, Shell Care/Scrubbing,
// and Dental/Incisor Check are now covered by dedicated Grooming/Bathing/Brushing/Specialized Care schedules above.
const getCareTaskSuggestions = () => ['feather', 'ear', 'weigh', 'litter', 'handling'].map(key => i18n.t(`audit.animalForm.task_${key}`));

// Optional recurring schedule control for a single, dedicated (individually-tracked) care/training item.
// value shape: { lastDoneDate, frequencyDays }. Only frequencyDays is editable here lastDoneDate is
// set via "Mark Done" actions in the Feeding & Care management view.
const ScheduleFieldControl = ({ label, value, onChange }) => {
    const { t } = useTranslation();
    const frequencyDays = value?.frequencyDays ?? '';
    const lastDoneDate = value?.lastDoneDate;
    return (
        <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-xs font-medium text-gray-500 dark:text-dark-text-muted">{label ? t('animalForm.schedule.label', { label }) : t('animalForm.schedule.optionalLabel')}</span>
            <input
                type="number" min="1" value={frequencyDays}
                onChange={e => onChange({ ...(value || {}), frequencyDays: e.target.value ? Number(e.target.value) : null })}
                placeholder={t('animalForm.schedule.frequencyPlaceholder')}
                className="w-28 py-1 px-2 text-xs border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
            />
            <span className="text-xs text-gray-400 dark:text-dark-text-muted">
                {lastDoneDate ? t('animalForm.schedule.lastDone', { date: formatDate(lastDoneDate) }) : t('animalForm.schedule.notStarted')}
            </span>
        </div>
    );
};

const AnimalFormModalV2 = ({
    formTitle = i18n.t('audit.animalForm.createNew'),
    animalToEdit,
    species,
    initialValues,
    onSave,
    onCancel,
    onDelete,
    authToken,
    API_BASE_URL,
    showModalMessage,
    userProfile,
    handleReturnTransferredAnimal,
    handleWithdrawTransfer,
    speciesOptions = [],
    GENDER_OPTIONS = ['Male', 'Female', 'Intersex', 'Mixed', 'Unknown'], // NOSONAR
    STATUS_OPTIONS = ['Pet', 'Growout', 'Breeder', 'Available', 'Booked', 'Retired', 'Deceased', 'Culled', 'Rehomed', 'Unknown'],
    submitLabel,
    submitIcon,
    // Optional: when provided, shows a second submit button that saves the current
    // animal but keeps the (blank, re-templated) form open for adding another instead
    // of closing used by the "Add Sibling" flow to add a whole litter at once.
    onSaveAndAddAnother,
    addAnotherLabel = 'Save & Add Another',
    // Optional: called with (species, { tabs, sections }) right after a Customize-tab hidden
    // sections save succeeds, so the parent can update its own userProfile state and avoid a
    // stale Customize tab if this modal (or another instance) is reopened before a full profile refetch.
    onHiddenSectionsUpdate,
    // Optional: trims the tab bar. Lite passes ['dashboard','gallery','pedigree','records'] so
    // its edit form mirrors its trimmed view modal. Omit it and the full 11-tab form shows.
    tabs: tabsOverride
}) => {
    const { t } = useTranslation();
    const canSeeProjects = ['CTU1', 'CTU2'].includes(userProfile?.id_public);
    const editTitleMatch = formTitle.match(/^Edit (.*?)( \(Admin\))?$/);
    const siblingTitleMatch = formTitle.match(/^Add Sibling \((.*)\)(?: — (\d+) added)?$/);
    const localizedFormTitle = formTitle === 'Create New Animal'
        ? t('animalForm.createNewAnimal')
        : editTitleMatch
            ? t(editTitleMatch[2] ? 'animalForm.editTitleAdmin' : 'animalForm.editTitle', { name: editTitleMatch[1] })
            : formTitle.startsWith('Add New ')
                ? t('animalForm.addNewTitle', { species: getLocalizedSpeciesName(species) })
                : siblingTitleMatch
                    ? siblingTitleMatch[2]
                        ? t('animalForm.addSiblingTitleWithCount', { species: getLocalizedSpeciesName(species), count: siblingTitleMatch[2] })
                        : t('animalForm.addSiblingTitle', { species: getLocalizedSpeciesName(species) })
                    : formTitle === 'Edit Animal'
                        ? t('animalForm.editAnimal')
                        : formTitle;
    const localizedAddAnotherLabel = addAnotherLabel === 'Save & Add Another'
        ? t('animalForm.saveAndAddAnother')
        : addAnotherLabel === 'Save & Add Another Sibling'
            ? t('animalForm.saveAndAddAnotherSibling')
            : addAnotherLabel;
    const localizedSubmitLabel = submitLabel === 'Continue'
        ? t('animalForm.continue')
        : submitLabel || t('animalForm.saveAnimal');
    const [activeTab, setActiveTab] = useState('dashboard');
    const [loading, setLoading] = useState(false);
    // Tracks which footer submit button triggered this submission ('close' | 'addAnother').
    const submitModeRef = useRef('close');
    // Per-species hidden tabs/sections (Customize tab) declutters this form only, never the read-only view.
    const [hiddenFormSections, setHiddenFormSections] = useState(() => {
        const stored = userProfile?.uiPreferences?.hiddenFormSections?.[species];
        return { tabs: stored?.tabs || [], sections: stored?.sections || [] };
    });
    const [prefSaveStatus, setPrefSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved'
    const prefSaveTimeoutRef = useRef(null);
    const isTabHidden = (tabId) => hiddenFormSections.tabs.includes(tabId);
    const isSectionHidden = (tabId, sectionId) => hiddenFormSections.sections.includes(`${tabId}.${sectionId}`);
    const saveHiddenFormSections = useCallback((next) => {
        setPrefSaveStatus('saving');
        if (prefSaveTimeoutRef.current) clearTimeout(prefSaveTimeoutRef.current);
        prefSaveTimeoutRef.current = setTimeout(() => {
            apiClient.patch('/users/preferences', { hiddenFormSectionsSpecies: species, hiddenFormSections: next })
                .then(() => {
                    setPrefSaveStatus('saved'); setTimeout(() => setPrefSaveStatus('idle'), 2000);
                    if (onHiddenSectionsUpdate) onHiddenSectionsUpdate(species, next);
                })
                .catch(() => setPrefSaveStatus('idle'));
        }, 600);
    }, [species, onHiddenSectionsUpdate]);
    const toggleTabHidden = (tabId) => {
        setHiddenFormSections(prev => {
            const hidden = prev.tabs.includes(tabId);
            const next = { ...prev, tabs: hidden ? prev.tabs.filter(t => t !== tabId) : [...prev.tabs, tabId] };
            saveHiddenFormSections(next);
            return next;
        });
        setActiveTab(current => current === tabId ? 'customize' : current);
    };
    const toggleSectionHidden = (tabId, sectionId) => {
        const key = `${tabId}.${sectionId}`;
        setHiddenFormSections(prev => {
            const hidden = prev.sections.includes(key);
            const next = { ...prev, sections: hidden ? prev.sections.filter(s => s !== key) : [...prev.sections, key] };
            saveHiddenFormSections(next);
            return next;
        });
    };
    // Flush a pending debounced save immediately when leaving the Customize tab (e.g. switching
    // tabs or closing the form) instead of waiting out the debounce and losing the last change.
    useEffect(() => {
        if (activeTab !== 'customize' && prefSaveTimeoutRef.current) {
            clearTimeout(prefSaveTimeoutRef.current);
            prefSaveTimeoutRef.current = null;
            apiClient.patch('/users/preferences', { hiddenFormSectionsSpecies: species, hiddenFormSections })
                .then(() => {
                    setPrefSaveStatus('saved');
                    if (onHiddenSectionsUpdate) onHiddenSectionsUpdate(species, hiddenFormSections);
                })
                .catch(() => {});
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab]);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [assignModalTarget, setAssignModalTarget] = useState(null); // 'breeder' or 'keeper'
    // Contact _id behind a breeder/owner selection with no linked CTUID a manual contact can't be
    // matched automatically by CTUID, so this is used to record the assignment on the Contact itself.
    const [breederContactId, setBreederContactId] = useState(null);
    const [ownerContactId, setOwnerContactId] = useState(null);
    // Snapshot of the above as loaded from the Contact's assignedAnimals, so a save can tell which
    // contact(s) need to be unassigned versus (re)assigned.
    const initialBreederContactIdRef = useRef(null);
    const initialOwnerContactIdRef = useRef(null);
    const [uploadingDocument, setUploadingDocument] = useState(false);
    const [breederInfo, setBreederInfo] = useState(null);
    const [parentSearchModalOpen, setParentSearchModalOpen] = useState(false);
    const [parentSearchModalConfig, setParentSearchModalConfig] = useState({});
    const [newBreedingRecord, setNewBreedingRecord] = useState({
        breedingMethod: 'Unknown',
        matingDate: '',
        mate: '',
        mateAnimalId: null,
        outcome: 'Unknown',
        birthEventDate: '',
        litterSizeBorn: '',
        notes: ''
    });
    const [mateInfo, setMateInfo] = useState(null);

    // Breeding fertility tracking states (21 fields)
    const [reproductiveStateOverride, setReproductiveStateOverride] = useState(null);
    
    // Section 2: Fertility Status
    const [currentReproductiveState, setCurrentReproductiveState] = useState({
        fertilityStatus: animalToEdit?.fertilityStatus || 'Unknown',
    });

    // Section 3: Reproductive Cycle (conditional - hidden if spayed/neutered)
    const [reproductiveCycle, setReproductiveCycle] = useState({
        lastReproductiveEventDate: animalToEdit?.lastReproductiveEventDate || '',
        reproductiveEventCycleLength: animalToEdit?.reproductiveEventCycleLength || '',
        currentReproductiveEventPhase: animalToEdit?.currentReproductiveEventPhase || 'Unknown',
    });

    // Section 4: Conception & Mating History (conditional)
    const [conceptionHistory, setConceptionHistory] = useState({
        lastConceptionDate: animalToEdit?.lastConceptionDate || '',
        successfulConceptionCount: animalToEdit?.successfulConceptionCount || '',
        unsuccessfulConceptionAttempts: animalToEdit?.unsuccessfulConceptionAttempts || ''
    });

    // Section 5: Pregnancy/Development Details (conditional)
    const [developmentDetails, setDevelopmentDetails] = useState({
        developmentPeriodStart: animalToEdit?.developmentPeriodStart || '',
        developmentPeriodLength: animalToEdit?.developmentPeriodLength || '',
        expectedDeliveryDate: animalToEdit?.expectedDeliveryDate || '',
        developmentMethod: animalToEdit?.developmentMethod || 'Natural',
    });

    // Section 6: Reproductive Outcomes & Nursing
    const [reproductiveOutcomes, setReproductiveOutcomes] = useState({
        totalOffspringProduced: animalToEdit?.totalOffspringProduced || '',
        viableOffspringCount: animalToEdit?.viableOffspringCount || '',
        reproductiveEventCount: animalToEdit?.reproductiveEventCount || '',
        reproductiveEventOutcome: animalToEdit?.reproductiveEventOutcome || 'Unknown',
        dependentCareEndDate: animalToEdit?.dependentCareEndDate || ''
    });

    // Section 7: Reproductive Health & Procedures
    const [reproductiveHealth, setReproductiveHealth] = useState({
        artificialReproductionMethod: animalToEdit?.artificialReproductionMethod || 'None',
        lastReproductiveInterventionDate: animalToEdit?.lastReproductiveInterventionDate || '',
        dependentCareRequired: animalToEdit?.dependentCareRequired || false,
        reproductiveHealthNotes: animalToEdit?.reproductiveHealthNotes || ''
    });

    // Override tracking
    const [reproductiveStateOverrideReason, setReproductiveStateOverrideReason] = useState('');
    const [newVaccination, setNewVaccination] = useState({ date: new Date().toISOString().substring(0, 10), name: '', notes: '' });
    const [newDeworming, setNewDeworming] = useState({ date: new Date().toISOString().substring(0, 10), medication: '', notes: '' });
    const [newParasiteControl, setNewParasiteControl] = useState({ date: new Date().toISOString().substring(0, 10), treatment: '', notes: '' });
    const [newProcedure, setNewProcedure] = useState({ date: new Date().toISOString().substring(0, 10), name: '', notes: '' });
    const [newLabResult, setNewLabResult] = useState({ date: new Date().toISOString().substring(0, 10), testName: '', result: '', notes: '' });
    const [newMedicalCondition, setNewMedicalCondition] = useState({ name: '', notes: '', category: '' });
    const [newAllergy, setNewAllergy] = useState({ name: '', notes: '' });
    const [newMedication, setNewMedication] = useState({ name: '', dose: '', reason: '', notes: '', startDate: '', stopDate: '', intervalValue: '', intervalUnit: 'hours' });
    const [newVetVisit, setNewVetVisit] = useState({ date: new Date().toISOString().substring(0, 10), reason: '', notes: '' });
    const [newAnimalCareTaskName, setNewAnimalCareTaskName] = useState('');
    const [newAnimalCareTaskFreq, setNewAnimalCareTaskFreq] = useState('');
    const [newAnimalCareTaskNotes, setNewAnimalCareTaskNotes] = useState('');
    const [newMilestoneLabel, setNewMilestoneLabel] = useState('');
    const [newMilestoneDate, setNewMilestoneDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [newMilestoneInterval, setNewMilestoneInterval] = useState('');
    const [newMilestoneUnit, setNewMilestoneUnit] = useState('week');
    
    // Parasite prevention schedule event state
    const [newParasiteScheduleTreatment, setNewParasiteScheduleTreatment] = useState('');
    const [newParasiteScheduleDate, setNewParasiteScheduleDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [newParasiteScheduleInterval, setNewParasiteScheduleInterval] = useState('');
    const [newParasiteScheduleUnit, setNewParasiteScheduleUnit] = useState('month');
    
    const [newMeasurement, setNewMeasurement] = useState({ date: new Date().toISOString().substring(0, 10), weight: '', length: '', height: '', chestGirth: '', bcs: '', notes: '' });
    const [measurementUnits, setMeasurementUnits] = useState({
        weight: animalToEdit?.measurementUnits?.weight || 'g',
        length: animalToEdit?.measurementUnits?.length || 'cm'
    });
    const [newShow, setNewShow] = useState({ date: new Date().toISOString().substring(0, 10), showName: '', titleEarned: '', judgeName: '', score: '', judgeComments: '' });
    const [newHealthClearance, setNewHealthClearance] = useState({ clearanceType: '', result: '', dateIssued: new Date().toISOString().substring(0, 10), certificateId: '', notes: '' });

    // Ownership History add-entry states
    const [ohMode, setOhMode] = useState('manual'); // 'manual' | 'user'
    const [ohOwnerName, setOhOwnerName] = useState('');
    const [ohOwnershipType, setOhOwnershipType] = useState('');
    const [ohStartDate, setOhStartDate] = useState('');
    const [ohCountry, setOhCountry] = useState('');
    const [ohSelectedUser, setOhSelectedUser] = useState(null);
    const [ohUserSearch, setOhUserSearch] = useState('');
    const [ohUserResults, setOhUserResults] = useState([]);
    const [ohSearching, setOhSearching] = useState(false);
    const [lastOwnerId, setLastOwnerId] = useState('');

    // Sale/Purchase information states
    const [purchaseDate, setPurchaseDate] = useState('');
    const [purchasePrice, setPurchasePrice] = useState('');
    const [sellerName, setSellerName] = useState('');
    const [sellerContact, setSellerContact] = useState('');
    const [saleDate, setSaleDate] = useState('');
    const [salePrice, setSalePrice] = useState('');
    const [buyerName, setBuyerName] = useState('');
    const [buyerContact, setBuyerContact] = useState('');
    const [breedingRightsPurchased, setBreedingRightsPurchased] = useState('');
    const [showRightsPurchased, setShowRightsPurchased] = useState('');
    const [exportRightsPurchased, setExportRightsPurchased] = useState('');
    const [studServicesAllowed, setStudServicesAllowed] = useState('');
    const [resaleRestrictions, setResaleRestrictions] = useState('');
    const [breederBuybackClause, setBreederBuybackClause] = useState('');

    // Medication supply selection states
    const [medicationMode, setMedicationMode] = useState('manual'); // 'manual' | 'supply'
    const [selectedMedicationSupply, setSelectedMedicationSupply] = useState(null);
    const [availableMedicationSupplies, setAvailableMedicationSupplies] = useState([]);
    const [medicationSupplySearch, setMedicationSupplySearch] = useState('');
    const [loadingMedicationSupplies, setLoadingMedicationSupplies] = useState(false);

    // Diet/Nutrition supply selection states
    const [dietMode, setDietMode] = useState('manual'); // 'manual' | 'supply'
    const [selectedDietSupply, setSelectedDietSupply] = useState(null);
    const [availableDietSupplies, setAvailableDietSupplies] = useState([]);
    const [dietSupplySearch, setDietSupplySearch] = useState('');
    const [loadingDietSupplies, setLoadingDietSupplies] = useState(false);
    const [dietManualEntry, setDietManualEntry] = useState({ name: '', quantity: '', unit: '' });

    // Supplement supply selection states
    const [supplementMode, setSupplementMode] = useState('manual'); // 'manual' | 'supply'
    const [selectedSupplementSupply, setSelectedSupplementSupply] = useState(null);
    const [availableSupplementSupplies, setAvailableSupplementSupplies] = useState([]);
    const [supplementSupplySearch, setSupplementSupplySearch] = useState('');
    const [supplementManualEntry, setSupplementManualEntry] = useState({ name: '', dosage: '', quantity: '', unit: '' });
    const [loadingSupplementSupplies, setLoadingSupplementSupplies] = useState(false);

    // Health status override states
    const [healthStatusOverride, setHealthStatusOverride] = useState(remapLegacyHealthStatus(animalToEdit?.healthStatusOverride) || null);
    const [healthStatusOverrideNotes, setHealthStatusOverrideNotes] = useState(animalToEdit?.healthStatusOverrideNotes || '');

    // Enclosure states
    const [showEnclosureModal, setShowEnclosureModal] = useState(false);
    const [showCommunityGeneticsModal, setShowCommunityGeneticsModal] = useState(false);
    const [availableEnclosures, setAvailableEnclosures] = useState([]);
    const [loadingEnclosures, setLoadingEnclosures] = useState(false);
    const [locations, setLocations] = useState([]);
    const [supplies, setSupplies] = useState([]);
    const [enclosureFormData, setNewEnclosureForm] = useState({
        name: '', enclosureType: '', capacity: '', length: '', width: '', height: '', dimensionsUnit: 'in',
        buildingId: '', roomId: '',
        purpose: 'general', purposeDescription: '', tempMin: '', tempMax: '', temperatureUnit: 'C', humidityMin: '', humidityMax: '',
        lightsOnTime: '', lightsOffTime: '', lightTimeFormat: '24h', notes: '', imageUrl: '', tags: [], speciesLabels: [],
        cleaningTasks: []
    });
    const [editingEnclosureId, setEditingEnclosureId] = useState(null);
    const [enclosureImageFile, setEnclosureImageFile] = useState(null);
    const [enclosureImagePreview, setEnclosureImagePreview] = useState(null);
    const [enclosureSaving, setEnclosureSaving] = useState(false);
    const [newEnclosureTag, setNewEnclosureTag] = useState('');
    const [newCleaningTaskName, setNewCleaningTaskName] = useState('');
    const [newCleaningTaskFreq, setNewCleaningTaskFreq] = useState('');
    const [selectedEnclosure, setSelectedEnclosure] = useState(null);
    const [showLocationManager, setShowLocationManager] = useState(false);
    const [locationSaving, setLocationSaving] = useState(false);
    const [showAssignEnclosureModal, setShowAssignEnclosureModal] = useState(false);
  
    const resetNewEnclosureForm = () => setNewEnclosureForm({
        name: '',
        enclosureType: '',
        capacity: '',
        length: '',
        width: '',
        height: '',
        dimensionsUnit: 'in',
        buildingId: '',
        roomId: '',
        purpose: 'general',
        purposeDescription: '',
        tempMin: '',
        tempMax: '',
        temperatureUnit: 'C',
        humidityMin: '',
        humidityMax: '',
        lightsOnTime: '',
        lightsOffTime: '',
        lightTimeFormat: '24h',
        notes: '',
        imageUrl: '',
        tags: [],
        speciesLabels: [],
        cleaningTasks: [],
    });

    useEffect(() => {
        if (formData.enclosureId && availableEnclosures.length > 0 && !selectedEnclosure) {
            const enc = availableEnclosures.find(e => e._id === formData.enclosureId);
            if (enc) {
                setSelectedEnclosure(enc);
            }
        }
    });

    const fetchEnclosures = useCallback(async () => {
        if (!authToken) return;
        setLoadingEnclosures(true);
        try {
            const res = await apiClient.get(`/enclosures`);
            setAvailableEnclosures(res.data || []);
        } catch (err) {
            console.error('Failed to fetch enclosures:', err);
        } finally {
            setLoadingEnclosures(false);
        }
    }, [authToken]);

    const fetchLocations = useCallback(async () => {
        if (!authToken) return;
        try {
            const res = await apiClient.get(`/locations`);
            setLocations(res.data || []);
        } catch (err) { console.error('Failed to fetch locations:', err); }
    }, [authToken]);

    const fetchSupplies = useCallback(async () => {
        if (!authToken) return;
        try {
            const res = await apiClient.get(`/supplies`);
            setSupplies(res.data || []);
        } catch (err) { console.error('Failed to fetch supplies:', err); }
    }, [authToken]);

    useEffect(() => {
        fetchEnclosures();
        fetchLocations();
        fetchSupplies();
    }, [fetchEnclosures, fetchLocations, fetchSupplies]);

    const handleCloseEnclosureModal = useCallback(() => {
        setShowEnclosureModal(false);
        setEditingEnclosureId(null);
        resetNewEnclosureForm();
        setEnclosureImageFile(null);
        setEnclosureImagePreview(null);
    }, []);

    const handleSaveEnclosure = useCallback(async () => {
        setEnclosureSaving(true);
        if (!enclosureFormData.name?.trim()) {
            showModalMessage(t('common.validationError'), t('common.enclosureNameEmpty'));
            setEnclosureSaving(false);
            return;
        }

        try {
            const payload = {
                name: enclosureFormData.name.trim(),
                enclosureType: enclosureFormData.enclosureType,
                buildingId: enclosureFormData.buildingId || null,
                roomId: enclosureFormData.roomId || null,
                purpose: enclosureFormData.purpose,
                purposeDescription: setNewEnclosureForm.purposeDescription?.trim(),
                dimensions: {
                    length: enclosureFormData.length ? Number(enclosureFormData.length) : null,
                    width: enclosureFormData.width ? Number(enclosureFormData.width) : null,
                    height: enclosureFormData.height ? Number(enclosureFormData.height) : null,
                    unit: enclosureFormData.dimensionsUnit || 'in'
                },
                capacity: enclosureFormData.capacity ? Number(enclosureFormData.capacity) : undefined,
                tempMin: enclosureFormData.tempMin ? Number(enclosureFormData.tempMin) : null,
                tempMax: enclosureFormData.tempMax ? Number(enclosureFormData.tempMax) : null,
                temperatureUnit: enclosureFormData.temperatureUnit || 'C',
                humidityMin: enclosureFormData.humidityMin ? Number(enclosureFormData.humidityMin) : null,
                humidityMax: enclosureFormData.humidityMax ? Number(enclosureFormData.humidityMax) : null,
                lightsOnTime: enclosureFormData.lightsOnTime,
                lightsOffTime: enclosureFormData.lightsOffTime,
                lightTimeFormat: enclosureFormData.lightTimeFormat,
                notes: enclosureFormData.notes?.trim(),
                cleaningTasks: enclosureFormData.cleaningTasks,
                tags: enclosureFormData.tags,
                speciesLabels: enclosureFormData.speciesLabels,
                imageUrl: enclosureFormData.imageUrl,
            };

            if (enclosureImageFile) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', enclosureImageFile);
                uploadFormData.append('type', 'enclosure');
                const res = await apiClient.post(`/upload`, uploadFormData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                payload.imageUrl = res.data.url;
            }

            let savedEnclosure;
            if (editingEnclosureId) {
                const res = await apiClient.put(`/enclosures/${editingEnclosureId}`, payload);
                savedEnclosure = res.data;
            } else {
                const res = await apiClient.post(`/enclosures`, payload);
                savedEnclosure = res.data;
            }

            handleCloseEnclosureModal();
            await fetchEnclosures();

            if (savedEnclosure && !editingEnclosureId) {
                setFormData(prev => ({ ...prev, enclosureId: savedEnclosure._id }));
            }

        } catch (err) {
            showModalMessage(t('common.error'), err.response?.data?.message || t('common.failedToSaveEnclosure'));
        } finally {
            setEnclosureSaving(false);
        }
    }, [authToken, enclosureFormData, enclosureImageFile, editingEnclosureId, fetchEnclosures, handleCloseEnclosureModal, showModalMessage]);

    const handleDeleteEnclosure = useCallback(async () => {
        if (!editingEnclosureId) return;
        if (!window.confirm(t('common.confirmDeleteEnclosure'))) return;

        try {
            await apiClient.delete(`/enclosures/${editingEnclosureId}`);
            showModalMessage(t('common.success'), t('common.enclosureDeleted'));
            fetchEnclosures();
            handleCloseEnclosureModal();
        } catch (err) {
            showModalMessage(t('common.error'), err.response?.data?.message || t('common.failedToDeleteEnclosure'));
        }
    }, [editingEnclosureId, fetchEnclosures, handleCloseEnclosureModal, showModalMessage]);

    const openEnclosureModal = useCallback((enclosure) => {
        if (enclosure) {
            const dims = enclosure.dimensions || {};
            setNewEnclosureForm({
                name: enclosure.name || '',
                enclosureType: enclosure.enclosureType || '',
                buildingId: enclosure.buildingId || '',
                roomId: enclosure.roomId || '',
                purpose: enclosure.purpose || 'general',
                purposeDescription: enclosure.purposeDescription || '',
                capacity: enclosure.capacity || '',
                length: dims.length || '',
                width: dims.width || '',
                height: dims.height || '',
                dimensionsUnit: dims.unit || 'in',
                tempMin: enclosure.tempMin ?? '',
                tempMax: enclosure.tempMax ?? '',
                temperatureUnit: enclosure.temperatureUnit || 'C',
                humidityMin: enclosure.humidityMin ?? '',
                humidityMax: enclosure.humidityMax ?? '',
                lightsOnTime: enclosure.lightsOnTime || '',
                lightsOffTime: enclosure.lightsOffTime || '',
                lightTimeFormat: enclosure.lightTimeFormat || '24h',
                notes: enclosure.notes || '',
                imageUrl: enclosure.imageUrl || '',
                tags: enclosure.tags || [],
                speciesLabels: enclosure.speciesLabels || [],
                cleaningTasks: enclosure.cleaningTasks || [],
            });
            setEnclosureImagePreview(enclosure.imageUrl || null);
            setEnclosureImageFile(null);
            setEditingEnclosureId(enclosure._id);
        } else {
            resetNewEnclosureForm();
            setEnclosureImagePreview(null);
            setEnclosureImageFile(null);
            setEditingEnclosureId(null);
        }
        setShowEnclosureModal(true);
    }, []);

    const handleSaveLocation = useCallback(async (id, data) => {
        setLocationSaving(true);
        try {
            if (id) {
                await apiClient.put(`/locations/${id}`, { ...data, parentLocationId: data.parentLocationId || null });
            } else {
                await apiClient.post(`/locations`, data);
            }
            fetchLocations();
        } catch (err) {
            showModalMessage(t('common.error'), err.response?.data?.message || `${t('common.failedToSaveLocation')} ${err.message}`);
        } finally {
            setLocationSaving(false);
        }
    }, [fetchLocations, showModalMessage]);

    const handleDeleteLocation = useCallback(async (id) => {
        setLocationSaving(true);
        try {
            await apiClient.delete(`/locations/${id}`);
            fetchLocations();
            fetchEnclosures();
        } catch (err) {
            showModalMessage(t('common.error'), err.response?.data?.message || `${t('common.failedToDeleteLocation')} ${err.message}`);
        } finally {
            setLocationSaving(false);
        }
    }, [fetchLocations, fetchEnclosures, showModalMessage]);

    const speciesOptionsForEnclosureModal = React.useMemo(() => {
        const favoriteSpecies = userProfile?.favoriteSpecies || [];
        const allSystemSpecies = speciesOptions || [];
        const systemSpeciesNames = allSystemSpecies.map(s => s.name).filter(Boolean);
        const combined = [...new Set([...systemSpeciesNames, ...favoriteSpecies])];
        const sorted = combined.sort((a, b) => a.localeCompare(b));
        return sorted.map(speciesName => ({
            name: speciesName,
            latinName: allSystemSpecies.find(s => s.name === speciesName)?.latinName || getSpeciesLatinName(speciesName),
            category: allSystemSpecies.find(s => s.name === speciesName)?.category || getSpeciesCategory(speciesName)
        }));
    }, [userProfile?.favoriteSpecies, speciesOptions]);

    const addMeasurement = () => {
        if (!newMeasurement.date || !newMeasurement.weight) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.appearance.measurements.validationRequired'));
            return;
        }
        const newRecord = {
            id: Date.now().toString(),
            date: newMeasurement.date,
            weight: newMeasurement.weight,
            length: newMeasurement.length || null,
            height: newMeasurement.height || null,
            chestGirth: newMeasurement.chestGirth || null,
            bcs: newMeasurement.bcs || null,
            notes: newMeasurement.notes || ''
        };
        setFormData(prev => ({
            ...prev,
            growthRecords: [...(parseJsonArrayField(prev.growthRecords) || []), newRecord],
            measurementUnits: measurementUnits
        }));
        setNewMeasurement({ date: new Date().toISOString().substring(0, 10), weight: '', length: '', height: '', chestGirth: '', bcs: '', notes: '' });
    };


    const [ownerInfo, setOwnerInfo] = useState(null);
    const [sectionsCollapsed, setSectionsCollapsed] = useState({
        identity: false,
        breederOwner: true,
        availability: true,
        identificationNumbers: false,
        classification: false,
        origin: false,
        tags: false,
        projects: false,
    });

    // Persist section collapse state in localStorage to survive re-renders
    useEffect(() => {
        try {
            localStorage.setItem('crittertrack_sections_collapsed', JSON.stringify(sectionsCollapsed));
        } catch (e) {
            // Ignore localStorage errors
        }
    }, [sectionsCollapsed]);
    const [newIdentifier, setNewIdentifier] = useState({ title: '', value: '' });

    // Timeline tab states
    const [timelineNotes, setTimelineNotes] = useState(parseJsonArrayField(animalToEdit?.timelineNotes) || []);
    const [eventVisibility, setEventVisibility] = useState({
        health: true,
        breeding: true,
        keeper: true,
        show: true,
        milestones: true,
        status: true,
        feeding: true,
        care: true,
        field: true
    });
    const [animalLogs, setAnimalLogs] = useState([]);
    const [pinnedEvents, setPinnedEvents] = useState(parseJsonArrayField(animalToEdit?.pinnedEvents) || []);
    const [newTimelineNote, setNewTimelineNote] = useState({ eventId: '', noteText: '' });
    const [showNoteForm, setShowNoteForm] = useState(false);

    useEffect(() => {
        if (!animalToEdit?.id_public || !API_BASE_URL || !authToken) return;
        let cancelled = false;
        apiClient.get(`/animals/${animalToEdit.id_public}/logs`)
            .then(res => { if (!cancelled) setAnimalLogs(Array.isArray(res.data) ? res.data : []); })
            .catch(err => console.error('Failed to fetch animal logs for timeline:', err));
        return () => { cancelled = true; };
    }, [animalToEdit?.id_public, API_BASE_URL, authToken]);

    const removeArrayItem = (field, index) => {
        setFormData(prev => ({
            ...prev,
            [field]: (parseJsonArrayField(prev[field]) || []).filter((_, i) => i !== index)
        }));
    };

    const addMedicalCondition = () => {
        if (!newMedicalCondition.name && !newMedicalCondition.category) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.conditionRequired'));
            return;
        }
        const record = {
            id: Date.now().toString(),
            name: newMedicalCondition.name || t(`healthCategories.${newMedicalCondition.category}`),
            notes: newMedicalCondition.notes || '',
            ...(newMedicalCondition.category && { category: newMedicalCondition.category })
        };
        setFormData(prev => ({
            ...prev,
            medicalConditions: [...(parseJsonArrayField(prev.medicalConditions) || []), record]
        }));
        setNewMedicalCondition({ name: '', notes: '', category: '' });
    };

    const addAllergy = () => {
        if (!newAllergy.name) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.allergyRequired'));
            return;
        }
        const record = {
            id: Date.now().toString(),
            name: newAllergy.name,
            notes: newAllergy.notes || ''
        };
        setFormData(prev => ({
            ...prev,
            allergies: [...(parseJsonArrayField(prev.allergies) || []), record]
        }));
        setNewAllergy({ name: '', notes: '' });
    };

    const addMedication = () => {
        if (medicationMode === 'supply') {
            if (!selectedMedicationSupply) {
                showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.medicationSupplyRequired'));
                return;
            }
            const record = {
                id: Date.now().toString(),
                name: selectedMedicationSupply.name,
                dose: newMedication.dose || '',
                supplyId: selectedMedicationSupply.id || selectedMedicationSupply._id,
                supplyName: selectedMedicationSupply.name,
                reason: newMedication.reason || '',
                notes: newMedication.notes || '',
                startDate: newMedication.startDate || null,
                stopDate: newMedication.stopDate || null,
                intervalValue: newMedication.intervalValue ? Number(newMedication.intervalValue) : null,
                intervalUnit: newMedication.intervalUnit || 'hours',
                doseTime: newMedication.doseTime || null,
                remindersEnabled: newMedication.remindersEnabled !== false,
                source: 'supply'
            };
            setFormData(prev => ({
                ...prev,
                medications: [...(parseJsonArrayField(prev.medications) || []), record]
            }));
            setSelectedMedicationSupply(null);
            setNewMedication({ name: '', dose: '', reason: '', notes: '', startDate: '', stopDate: '', intervalValue: '', intervalUnit: 'hours' });
            setMedicationMode('manual');
        } else {
            if (!newMedication.name) {
                showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.medicationNameRequired'));
                return;
            }
            const record = {
                id: Date.now().toString(),
                name: newMedication.name,
                dose: newMedication.dose || '',
                reason: newMedication.reason || '',
                notes: newMedication.notes || '',
                startDate: newMedication.startDate || null,
                stopDate: newMedication.stopDate || null,
                intervalValue: newMedication.intervalValue ? Number(newMedication.intervalValue) : null,
                intervalUnit: newMedication.intervalUnit || 'hours',
                doseTime: newMedication.doseTime || null,
                remindersEnabled: newMedication.remindersEnabled !== false,
                source: 'manual'
            };
            setFormData(prev => ({
                ...prev,
                medications: [...(parseJsonArrayField(prev.medications) || []), record]
            }));
            setNewMedication({ name: '', dose: '', reason: '', notes: '', startDate: '', stopDate: '', intervalValue: '', intervalUnit: 'hours' });
        }
    };

    // Live preview of the health status pill while editing mirrors the same formula the
    // backend persists on save (see utils/healthStatusSync.js's computeHealthStatus).
    const calculateHealthStatus = () => calculateHealthStatusShared({ ...formData, healthStatusOverride });

    const handleQuarantineChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const prevDetails = prev.quarantineDetails || { status: 'None', type: '', reason: '', startDate: '', endDate: '' };
            let history = prev.quarantineHistory || [];
            // Starting a new period over a previously-used one archives the old period so it stays visible in the timeline.
            if (name === 'startDate' && prevDetails.startDate && prevDetails.startDate !== value) {
                history = [...history, prevDetails];
            }
            const details = { ...prevDetails, [name]: value };
            // An end date of today or earlier automatically ends the quarantine/isolation status.
            if (name === 'endDate' && value && value <= new Date().toISOString().substring(0, 10)) {
                details.status = 'None';
            }
            return { ...prev, quarantineDetails: details, quarantineHistory: history };
        });
    };


    const addVaccination = () => {
        if (!newVaccination.date || !newVaccination.name) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.vaccinationRequired'));
            return;
        }
        const record = {
            id: Date.now().toString(),
            date: newVaccination.date,
            name: newVaccination.name,
            notes: newVaccination.notes || ''
        };
        setFormData(prev => ({
            ...prev,
            vaccinations: [...(parseJsonArrayField(prev.vaccinations) || []), record]
        }));
        setNewVaccination({ date: new Date().toISOString().substring(0, 10), name: '', notes: '' });
    };

    const addDeworming = () => {
        if (!newDeworming.date || !newDeworming.medication) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.dewormingRequired'));
            return;
        }
        const record = {
            id: Date.now().toString(),
            date: newDeworming.date,
            medication: newDeworming.medication,
            notes: newDeworming.notes || ''
        };
        setFormData(prev => ({
            ...prev,
            dewormingRecords: [...(parseJsonArrayField(prev.dewormingRecords) || []), record]
        }));
        setNewDeworming({ date: new Date().toISOString().substring(0, 10), medication: '', notes: '' });
    };

    const addParasiteControl = () => {
        if (!newParasiteControl.date || !newParasiteControl.treatment) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.parasiteControlRequired'));
            return;
        }
        const record = {
            id: Date.now().toString(),
            date: newParasiteControl.date,
            treatment: newParasiteControl.treatment,
            notes: newParasiteControl.notes || ''
        };
        setFormData(prev => ({
            ...prev,
            parasiteControl: [...(parseJsonArrayField(prev.parasiteControl) || []), record]
        }));
        setNewParasiteControl({ date: new Date().toISOString().substring(0, 10), treatment: '', notes: '' });
    };

     const addMedicalProcedure = () => {
        if (!newProcedure.date || !newProcedure.name) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.procedureRequired'));
            return;
        }
        const record = {
            id: Date.now().toString(),
            date: newProcedure.date,
            name: newProcedure.name,
            notes: newProcedure.notes || ''
        };
        setFormData(prev => ({
            ...prev,
            medicalProcedures: [...(parseJsonArrayField(prev.medicalProcedures) || []), record]
        }));
        setNewProcedure({ date: new Date().toISOString().substring(0, 10), name: '', notes: '' });
    };

     const addHealthClearance = () => {
        if (!newHealthClearance.clearanceType || !newHealthClearance.result || !newHealthClearance.dateIssued) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.clearanceRequired'));
            return;
        }
        const record = {
            id: Date.now().toString(),
            clearanceType: newHealthClearance.clearanceType,
            result: newHealthClearance.result,
            dateIssued: newHealthClearance.dateIssued,
            certificateId: newHealthClearance.certificateId || '',
            notes: newHealthClearance.notes || ''
        };
        setFormData(prev => ({
            ...prev,
            healthClearances: [...(prev.healthClearances || []), record]
        }));
        setNewHealthClearance({ clearanceType: '', result: '', dateIssued: new Date().toISOString().substring(0, 10), certificateId: '', notes: '' });
    };

     const addLabResult = () => {
        if (!newLabResult.date || !newLabResult.testName) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.labResultRequired'));
            return;
        }
        const record = {
            id: Date.now().toString(),
            date: newLabResult.date,
            testName: newLabResult.testName,
            result: newLabResult.result || '',
            notes: newLabResult.notes || ''
        };
        setFormData(prev => ({
            ...prev,
            labResults: [...(parseJsonArrayField(prev.labResults) || []), record]
        }));
        setNewLabResult({ date: new Date().toISOString().substring(0, 10), testName: '', result: '', notes: '' });
    };

    const addVetVisit = () => {
        if (!newVetVisit.date || !newVetVisit.reason) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.health.validation.vetVisitRequired'));
            return;
        }
        const record = {
            id: Date.now().toString(),
            date: newVetVisit.date,
            reason: newVetVisit.reason,
            notes: newVetVisit.notes || ''
        };
        setFormData(prev => ({
            ...prev,
            vetVisits: [...(parseJsonArrayField(prev.vetVisits) || []), record]
        }));
        setNewVetVisit({ date: new Date().toISOString().substring(0, 10), reason: '', notes: '' });
    };

    const addMilestone = () => {
        if (!newMilestoneLabel.trim() || !newMilestoneDate) return;
        const entry = {
            label: newMilestoneLabel.trim(),
            startDate: newMilestoneDate,
            interval: newMilestoneInterval ? Number(newMilestoneInterval) : null,
            intervalUnit: newMilestoneInterval ? newMilestoneUnit : null,
        };
        setFormData(prev => ({ ...prev, milestones: [...(prev.milestones || []), entry] }));
        setNewMilestoneLabel('');
        setNewMilestoneDate(new Date().toISOString().split('T')[0]);
        setNewMilestoneInterval('');
        setNewMilestoneUnit('week');
    };

    const addParasiteScheduleEvent = () => {
        if (!newParasiteScheduleTreatment.trim() || !newParasiteScheduleDate) return;
        const entry = {
            treatment: newParasiteScheduleTreatment.trim(),
            startDate: newParasiteScheduleDate,
            interval: newParasiteScheduleInterval ? Number(newParasiteScheduleInterval) : null,
            intervalUnit: newParasiteScheduleInterval ? newParasiteScheduleUnit : null,
        };
        setFormData(prev => ({ ...prev, parasitePreventionSchedule: [...(prev.parasitePreventionSchedule || []), entry] }));
        setNewParasiteScheduleTreatment('');
        setNewParasiteScheduleDate(new Date().toISOString().split('T')[0]);
        setNewParasiteScheduleInterval('');
        setNewParasiteScheduleUnit('month');
    };

    const addBreedingRecord = () => {
        const record = {
            id: Date.now().toString(),
            ...newBreedingRecord,
            mate: newBreedingRecord.mate || (mateInfo ? `${mateInfo.prefix || ''} ${mateInfo.name}`.trim() : null),
        };
        setFormData(prev => ({
            ...prev,
            breedingRecords: [...(parseJsonArrayField(prev.breedingRecords) || []), record]
        }));
        setNewBreedingRecord({
            breedingMethod: 'Unknown',
            matingDate: '',
            mate: '',
            mateAnimalId: null,
            outcome: 'Unknown',
            birthEventDate: '',
            litterSizeBorn: '',
            notes: ''
        });
        setMateInfo(null);
    };

    const addShow = () => {
        if (!newShow.date || !newShow.showName) {
            showModalMessage(t('animalForm.validation.missingData'), t('animalForm.validation.dateAndShowNameRequired'));
            return;
        }
        const record = {
            id: Date.now().toString(),
            date: newShow.date,
            showName: newShow.showName,
            titleEarned: newShow.titleEarned || '',
            judgeName: newShow.judgeName || '',
            score: newShow.score || '',
            judgeComments: newShow.judgeComments || ''
        };
        setFormData(prev => ({
            ...prev,
            shows: [...(parseJsonArrayField(prev.shows) || []), record]
        }));
        setNewShow({ date: new Date().toISOString().substring(0, 10), showName: '', titleEarned: '', judgeName: '', score: '', judgeComments: '' });
    };

    const clearMateSelection = () => {
        setNewBreedingRecord(prev => ({ ...prev, mateAnimalId: null, mate: '' }));
        setMateInfo(null);
    };

    const handleSelectMate = (animal) => {
        if (animal) {
            setMateInfo({
                id_public: animal.id_public,
                prefix: animal.prefix || '',
                suffix: animal.suffix || '',
                name: animal.name || '',
            });
            setNewBreedingRecord(prev => ({
                ...prev,
                mateAnimalId: animal.id_public,
                mate: '',
            }));
        } else {
            clearMateSelection();
        }
        setParentSearchModalOpen(false);
    };
    const toggleSection = (section) => {
        setSectionsCollapsed(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const [tagInput, setTagInput] = useState('');
    const [projectInput, setProjectInput] = useState('');

    // ============================================================
    // BACKWARDS COMPATIBILITY LAYER
    // ============================================================
    // These helpers ensure data from old database fields is read correctly
    // while new code uses the standardized field names.
    // Migration plan: See MIGRATION_PLAN.md
    
    const getDateValue = (obj, newField, oldField) => {
        const value = obj?.[newField] || obj?.[oldField];
        return value ? new Date(value).toISOString().substring(0, 10) : '';
    };
    
    const getFieldValue = (obj, newField, oldField, defaultValue = '') => {
        return obj?.[newField] || obj?.[oldField] || defaultValue;
    };
    
    const getIdValue = (obj, newField, oldField, defaultValue = null) => {
        return obj?.[newField] || obj?.[oldField] || defaultValue;
    };
    
    // Ownership history: consolidates from old keeperHistory if not present
    const getOwnershipHistory = (obj) => {
        if (obj?.ownershipHistory && Array.isArray(obj.ownershipHistory)) {
            return obj.ownershipHistory;
        }
        // Fallback: convert old keeperHistory format to new ownershipHistory
        if (obj?.keeperHistory && Array.isArray(obj.keeperHistory)) {
            return obj.keeperHistory.map(keeper => ({
                ownerName: keeper.name || '',
                userId_public: keeper.userId_public || null,
                startDate: '',
                endDate: '',
                ownershipType: '',
                country: keeper.country || ''
            }));
        }
        return [];
    };

    const [formData, setFormData] = useState(
        animalToEdit ? {
            ...animalToEdit,
            species: animalToEdit.species,
            breederAssignedId: animalToEdit.breederAssignedId || animalToEdit.breederyId || animalToEdit.registryCode || '',
            prefix: animalToEdit.prefix || '',
            suffix: animalToEdit.suffix || '',
            name: animalToEdit.name || '',
            gender: animalToEdit.gender || 'Unknown',
            birthDate: animalToEdit.birthDate ? new Date(animalToEdit.birthDate).toISOString().substring(0, 10) : '',
            deceasedDate: getDateValue(animalToEdit, 'deceasedDate', 'dateOfDeath'),
            status: animalToEdit.status || 'Pet',
            color: animalToEdit.color || '',
            coat: animalToEdit.coat || '',
            earset: animalToEdit.earset || '',
            remarks: animalToEdit.remarks || '',
            tags: animalToEdit.tags || [],
            projects: animalToEdit.projects || [],
            geneticCode: animalToEdit.geneticCode || '',
            possibleHets: animalToEdit.possibleHets || [],
            breederId_public: animalToEdit.breederId_public || null,
            manualBreederName: animalToEdit.manualBreederName || '',
            ownerId_public: getIdValue(animalToEdit, 'ownerId_public', 'ownerId'),
            manualownerName: getFieldValue(animalToEdit, 'manualownerName', 'currentOwner') || getFieldValue(animalToEdit, 'manualownerName', 'currentOwnerDisplay'),
            isDisplay: animalToEdit.isDisplay ?? false,
            coOwnership: animalToEdit.coOwnership || '',
            isForSale: animalToEdit.isForSale || false, // This will be superseded by status='Available'
            salePlacementType: animalToEdit.salePlacementType || '',
            salePriceCurrency: animalToEdit.salePriceCurrency || 'USD',
            salePriceAmount: animalToEdit.salePriceAmount || '',
            availableForBreeding: animalToEdit.availableForBreeding || false,
            studFeeCurrency: animalToEdit.studFeeCurrency || 'USD',
            studFeeAmount: animalToEdit.studFeeAmount || '',
            groupRole: animalToEdit.groupRole || '',
            enclosureId: animalToEdit.enclosureId || '',
            lastFedDate: animalToEdit.lastFedDate ? new Date(animalToEdit.lastFedDate).toISOString().split('T')[0] : '',
            feedingIntervalHours: animalToEdit.feedingIntervalHours || '',
            animalCareTasks: animalToEdit.animalCareTasks || [],
            milestones: (animalToEdit.milestones || []).map(m => ({
                ...m,
                startDate: m.startDate ? new Date(m.startDate).toISOString().split('T')[0] : '',
            })),
            isOwned: animalToEdit.isOwned ?? true,
            quarantineDetails: animalToEdit.quarantineDetails
                ? (typeof animalToEdit.quarantineDetails === 'string' ? JSON.parse(animalToEdit.quarantineDetails) : animalToEdit.quarantineDetails)
                : {
                    status: animalToEdit.isQuarantine ? 'Quarantine' : 'None',
                    reason: '',
                    startDate: animalToEdit.isQuarantine ? new Date().toISOString().substring(0, 10) : '',
                    endDate: ''
                  },
            treatmentDetails: animalToEdit.treatmentDetails
                ? (typeof animalToEdit.treatmentDetails === 'string' ? JSON.parse(animalToEdit.treatmentDetails) : animalToEdit.treatmentDetails)
                : {
                    status: animalToEdit.isInTreatment ? 'Treatment' : 'None',
                    type: '',
                    reason: '',
                    startDate: animalToEdit.isInTreatment ? new Date().toISOString().substring(0, 10) : '',
                    endDate: ''
                  },
            quarantineHistory: parseJsonArrayField(animalToEdit.quarantineHistory) || [],
            treatmentHistory: parseJsonArrayField(animalToEdit.treatmentHistory) || [],
            identifiers: parseJsonArrayField(animalToEdit.identifiers),
            microchipNumber: animalToEdit.microchipNumber || '',
            pedigreeRegistrationId: animalToEdit.pedigreeRegistrationId || '',
            colonyId: animalToEdit.colonyId || '',
            tattooId: animalToEdit.tattooId || '',
            ringId: animalToEdit.ringId || '',
            eartagNumber: animalToEdit.eartagNumber || '',
            breed: animalToEdit.breed || '',
            strain: animalToEdit.strain || '',
            markings: animalToEdit.markings || '',
            eyeColor: animalToEdit.eyeColor || '',
            body: animalToEdit.body || '',
            carrierTraits: animalToEdit.carrierTraits || '',
            bodyWeight: animalToEdit.bodyWeight || '',
            bodyLength: animalToEdit.bodyLength || '',
            heightAtWithers: animalToEdit.heightAtWithers || '',
            bodyConditionScore: animalToEdit.bodyConditionScore || '',
            origin: animalToEdit.origin || 'Captive-bred',
            conservationStatus: animalToEdit.conservationStatus || 'Not Evaluated',
            isNeutered: animalToEdit.isNeutered || false,
            isInfertile: animalToEdit.isInfertile || false,
            heatStatus: animalToEdit.heatStatus || '',
            lastHeatDate: animalToEdit.lastHeatDate ? new Date(animalToEdit.lastHeatDate).toISOString().substring(0, 10) : '',
            ovulationDate: animalToEdit.ovulationDate ? new Date(animalToEdit.ovulationDate).toISOString().substring(0, 10) : '',
            matingDate: animalToEdit.matingDate || '',
            expectedDueDate: animalToEdit.expectedDueDate ? new Date(animalToEdit.expectedDueDate).toISOString().substring(0, 10) : '',
            litterCount: animalToEdit.litterCount || '',
            litterSizeBorn: animalToEdit.litterSizeBorn || '',
            litterSizeWeaned: animalToEdit.litterSizeWeaned || '',
            stillbornCount: animalToEdit.stillbornCount || '',
            nursingStartDate: animalToEdit.nursingStartDate ? new Date(animalToEdit.nursingStartDate).toISOString().substring(0, 10) : '',
            weaningDate: animalToEdit.weaningDate ? new Date(animalToEdit.weaningDate).toISOString().substring(0, 10) : '',
            fertilityStatus: animalToEdit.fertilityStatus || 'Unknown',
            lastMatingDate: animalToEdit.lastMatingDate ? new Date(animalToEdit.lastMatingDate).toISOString().substring(0, 10) : '',
            successfulMatings: animalToEdit.successfulMatings || '',
            pregnancyHistory: Array.isArray(animalToEdit.pregnancyHistory) ? animalToEdit.pregnancyHistory : [],
            offspringCount: animalToEdit.offspringCount || '',
            medicalConditions: parseJsonArrayField(animalToEdit.medicalConditions),
            allergies: parseJsonArrayField(animalToEdit.allergies),
            medications: parseJsonArrayField(animalToEdit.medications),
            breedingRecords: parseJsonArrayField(animalToEdit.breedingRecords),
            vetVisits: parseJsonArrayField(animalToEdit.vetVisits),
            primaryVet: animalToEdit.primaryVet || '',
            // Backward compatible legacy fields
            dietType: animalToEdit.dietType || '',
            feedingSchedule: animalToEdit.feedingSchedule || '',
            supplements: animalToEdit.supplements || '',
            // New structured nutrition fields (used by new UI)
            dietSupplies: Array.isArray(animalToEdit.dietSupplies)
                ? animalToEdit.dietSupplies
                : (typeof animalToEdit.dietSupplies === 'string' ? (JSON.parse(animalToEdit.dietSupplies) || []) : []),
            supplementSupplies: Array.isArray(animalToEdit.supplementSupplies)
                ? animalToEdit.supplementSupplies
                : (typeof animalToEdit.supplementSupplies === 'string' ? (JSON.parse(animalToEdit.supplementSupplies) || []) : []),

            housingType: animalToEdit.housingType || '',
            bedding: animalToEdit.bedding || '',
            temperatureRange: animalToEdit.temperatureRange || '',
            humidity: animalToEdit.humidity || '',
            lighting: animalToEdit.lighting || '',
            noise: animalToEdit.noise || '',
            enrichment: animalToEdit.enrichment || '',
            temperament: animalToEdit.temperament || '',
            handlingTolerance: animalToEdit.handlingTolerance || '',
            socialStructure: animalToEdit.socialStructure || '',
            activityCycle: animalToEdit.activityCycle || '',
            behavioralTemperament: animalToEdit.behavioralTemperament || '',
            confidence: animalToEdit.confidence || '',
            handling: animalToEdit.handling || '',
            activity: animalToEdit.activity || '',
            lifeStage: animalToEdit.lifeStage || '',
            causeOfDeath: animalToEdit.causeOfDeath || '',
            deathCategory: animalToEdit.deathCategory || '',
            necropsyResults: animalToEdit.necropsyResults || '',
            insurance: animalToEdit.insurance || '',
            legalStatus: animalToEdit.legalStatus || '',
            ownershipHistory: getOwnershipHistory(animalToEdit),
            shows: parseJsonArrayField(animalToEdit.shows),
            showTitles: animalToEdit.showTitles || '',
            showRatings: animalToEdit.showRatings || '',
            judgeComments: animalToEdit.judgeComments || '',
            workingTitles: animalToEdit.workingTitles || '',
            performanceScores: animalToEdit.performanceScores || '',
            chestGirth: animalToEdit.chestGirth || '',
            licenseNumber: animalToEdit.licenseNumber || '',
            licenseJurisdiction: animalToEdit.licenseJurisdiction || '',
            lastDeliveryDate: animalToEdit.lastDeliveryDate ? new Date(animalToEdit.lastDeliveryDate).toISOString().substring(0, 10) : '',
            deliveryMethod: animalToEdit.deliveryMethod || '',
            reproductiveComplications: animalToEdit.reproductiveComplications || '',
            reproductiveClearances: animalToEdit.reproductiveClearances || '',
            spayNeuterDate: animalToEdit.spayNeuterDate ? new Date(animalToEdit.spayNeuterDate).toISOString().substring(0, 10) : '',
            parasitePreventionSchedule: parseJsonArrayField(animalToEdit.parasitePreventionSchedule),
            heartwormStatus: animalToEdit.heartwormStatus || '',
            hipElbowScores: animalToEdit.hipElbowScores || '',
            geneticTestResults: animalToEdit.geneticTestResults || '',
            eyeClearance: animalToEdit.eyeClearance || '',
            cardiacClearance: animalToEdit.cardiacClearance || '',
            dentalRecords: animalToEdit.dentalRecords || '',
            chronicConditions: animalToEdit.chronicConditions || '',
            healthClearances: parseJsonArrayField(animalToEdit.healthClearances),
            exerciseRequirements: animalToEdit.exerciseRequirements || '',
            dailyExerciseMinutes: animalToEdit.dailyExerciseMinutes || '',
            groomingNeeds: animalToEdit.groomingNeeds || '',
            sheddingLevel: animalToEdit.sheddingLevel || '',
            crateTrained: animalToEdit.crateTrained || false,
            litterTrained: animalToEdit.litterTrained || false,
            leashTrained: animalToEdit.leashTrained || false,
            freeFlightTrained: animalToEdit.freeFlightTrained || false,
            trainingLevel: animalToEdit.trainingLevel || '',
            trainingDisciplines: animalToEdit.trainingDisciplines || '',
            certifications: animalToEdit.certifications || '',
            workingRole: animalToEdit.workingRole || '',
            behavioralIssues: animalToEdit.behavioralIssues || '',
            biteHistory: animalToEdit.biteHistory || '',
            reactivityNotes: animalToEdit.reactivityNotes || '',
            endOfLifeCareNotes: animalToEdit.endOfLifeCareNotes || '',
            transferHistory: animalToEdit.transferHistory || '',
            breedingRestrictions: animalToEdit.breedingRestrictions || '',
            exportRestrictions: animalToEdit.exportRestrictions || '',
            purchaseDate: animalToEdit.purchaseDate ? new Date(animalToEdit.purchaseDate).toISOString().substring(0, 10) : '',
            purchaseLocation: animalToEdit.purchaseLocation || '',
            purchasePrice: animalToEdit.purchasePrice || '',
            purchasePriceCurrency: animalToEdit.purchasePriceCurrency || 'USD',
            sellerName: animalToEdit.sellerName || '',
            sellerContact: animalToEdit.sellerContact || '',
            saleDate: animalToEdit.saleDate ? new Date(animalToEdit.saleDate).toISOString().substring(0, 10) : '',
            salePrice: animalToEdit.salePrice || '',
            saleRecordCurrency: animalToEdit.saleRecordCurrency || 'USD',
            buyerName: animalToEdit.buyerName || '',
            buyerContact: animalToEdit.buyerContact || '',
            breedingRightsPurchased: animalToEdit.breedingRightsPurchased || '',
            showRightsPurchased: animalToEdit.showRightsPurchased || '',
            exportRightsPurchased: animalToEdit.exportRightsPurchased || '',
            studServicesAllowed: animalToEdit.studServicesAllowed || '',
            resaleRestrictions: animalToEdit.resaleRestrictions || '',
            breederBuybackClause: animalToEdit.breederBuybackClause || '',
            legalDocuments: animalToEdit.legalDocuments || [],
            growthRecords: parseJsonArrayField(animalToEdit.growthRecords),
            measurementUnits: animalToEdit.measurementUnits || { weight: 'g', length: 'cm' },
            healthStatus: animalToEdit.healthStatus || 'Unknown',
            quarantineStatus: animalToEdit.quarantineStatus || { active: false },
            vaccinations: parseJsonArrayField(animalToEdit.vaccinations),
            dewormingRecords: parseJsonArrayField(animalToEdit.dewormingRecords),
            parasiteControl: parseJsonArrayField(animalToEdit.parasiteControl),
            medicalProcedures: parseJsonArrayField(animalToEdit.medicalProcedures),
            labResults: parseJsonArrayField(animalToEdit.labResults || animalToEdit.laboratoryResults),
            timelineNotes: parseJsonArrayField(animalToEdit.timelineNotes),
            pinnedEvents: parseJsonArrayField(animalToEdit.pinnedEvents)
        } : {
            ...(initialValues || {}),
            species: species,
            breederAssignedId: '',
            prefix: '',
            suffix: '',
            name: '',
            gender: 'Unknown',
            birthDate: initialValues?.birthDate || '',
            deceasedDate: '',
            status: 'Pet',
            color: '',
            coat: '',
            earset: '',
            remarks: '',
            tags: [],
            projects: [],
            geneticCode: '',
            possibleHets: [],
            sireId_public: initialValues?.sireId_public || null,
            damId_public: initialValues?.damId_public || null,
            breederId_public: initialValues?.breederId_public || null,
            manualownerName: '',
            groupRole: '',
            enclosureId: '',
            lastFedDate: '',
            feedingIntervalHours: '',
            animalCareTasks: [],
            milestones: [],
            breedingRole: 'both',
            isOwned: true,
            isDisplay: true,
             quarantineDetails: { status: 'None', reason: '', startDate: '', endDate: '' },
             treatmentDetails: { status: 'None', type: '', reason: '', startDate: '', endDate: '' },
             quarantineHistory: [],
             treatmentHistory: [],
            identifiers: [],
            microchipNumber: '',
            pedigreeRegistrationId: '',
            colonyId: '',
            breed: '',
            strain: '',
            markings: '',
            eyeColor: '',
            size: '',
            carrierTraits: '',
            bodyWeight: '',
            bodyLength: '',
            heightAtWithers: '',
            bodyConditionScore: '',
            origin: 'Captive-bred',
            conservationStatus: 'Not Evaluated',
            isNeutered: false,
            isInfertile: false,
            heatStatus: '',
            lastHeatDate: '',
            ovulationDate: '',
            matingDate: '',
            expectedDueDate: '',
            litterCount: '',
            litterSizeBorn: '',
            litterSizeWeaned: '',
            stillbornCount: '',
            nursingStartDate: '',
            weaningDate: '',
            availableForBreeding: false,
            studFeeCurrency: 'USD',
            studFeeAmount: '',
            isForSale: false,
            salePriceCurrency: 'USD',
            salePriceAmount: '',
            fertilityStatus: '',
            lastMatingDate: '',
            successfulMatings: '',
            pregnancyHistory: [],
            offspringCount: '',
            medicalConditions: [],
            allergies: [],
            medications: [],
            breedingRecords: [],
            vetVisits: '',
            primaryVet: '',
            // Backward compatible legacy fields
            dietType: '',
            feedingSchedule: '',
            supplements: '',
            // New structured nutrition fields
            dietSupplies: [],
            supplementSupplies: [],

            housingType: '',
            bedding: '',
            temperatureRange: '',
            humidity: '',
            lighting: '',
            noise: '',
            enrichment: '',
            temperament: '',
            handlingTolerance: '',
            socialStructure: '',
            activityCycle: '',
            behavioralTemperament: '',
            confidence: '',
            handling: '',
            activity: '',
            lifeStage: '',
            causeOfDeath: '',
            deathCategory: '',
            necropsyResults: '',
            insurance: '',
            legalStatus: '',
            ownershipHistory: [],
            shows: [],
            showTitles: '',
            showRatings: '',
            judgeComments: '',
            workingTitles: '',
            performanceScores: '',
            chestGirth: '',
            licenseNumber: '',
            licenseJurisdiction: '',
            tattooId: '',
            eartagNumber: '',
            lastDeliveryDate: '',
            deliveryMethod: '',
            reproductiveComplications: '',
            reproductiveClearances: '',
            spayNeuterDate: '',
            parasitePreventionSchedule: [],
            heartwormStatus: '',
            hipElbowScores: '',
            geneticTestResults: '',
            eyeClearance: '',
            cardiacClearance: '',
            dentalRecords: '',
            chronicConditions: '',
            healthClearances: [],
            exerciseRequirements: '',
            dailyExerciseMinutes: '',
            groomingNeeds: '',
            sheddingLevel: '',
            brushingFrequency: '',
            bathingFrequency: '',
            coatCareNotes: '',
            nailCareRequirements: '',
            beakHoofScaleMaintenance: '',
            skinEarCareNeeds: '',
            dentalCareRequirements: '',
            groomingNotes: '',
            groomingSchedule: {},
            brushingSchedule: {},
            bathingSchedule: {},
            nailCareSchedule: {},
            beakHoofScaleSchedule: {},
            skinEarCareSchedule: {},
            dentalCareSchedule: {},
            dietaryRestrictions: '',
            dietaryPreferences: '',
            specialCareNeeds: '',
            healthMonitoringNotes: '',
            additionalSpecialRequirements: '',
            specialCareSchedule: {},
            healthMonitoringSchedule: {},
            crateTrained: false,
            litterTrained: false,
            leashTrained: false,
            freeFlightTrained: false,
            trainingLevel: '',
            trainingDisciplines: '',
            certifications: '',
            workingRole: '',
            behavioralIssues: '',
            biteHistory: '',
            reactivityNotes: '',
            exerciseSchedule: {},
            crateTrainingSchedule: {},
            litterTrainingSchedule: {},
            leashTrainingSchedule: {},
            freeFlightTrainingSchedule: {},
            workingRoleTrainingSchedule: {},
            behavioralIssueTrainingSchedule: {},
            reactivityTrainingSchedule: {},
            flightRiskTrainingSchedule: {},
            endOfLifeCareNotes: '',
            coOwnership: '',
            transferHistory: '',
            breedingRestrictions: '',
            exportRestrictions: '',
            purchaseDate: '',
            purchaseLocation: '',
            purchasePrice: '',
            purchasePriceCurrency: 'USD',
            sellerName: '',
            sellerContact: '',
            saleDate: '',
            salePrice: '',
            saleRecordCurrency: 'USD',
            buyerName: '',
            buyerContact: '',
            breedingRightsPurchased: '',
            showRightsPurchased: '',
            exportRightsPurchased: '',
            studServicesAllowed: '',
            resaleRestrictions: '',
            breederBuybackClause: '',
            legalDocuments: [],
            growthRecords: [],
            measurementUnits: { weight: 'g', length: 'cm' },
            healthStatus: 'Unknown',
            quarantineStatus: { active: false },
            vaccinations: [],
            dewormingRecords: [],
            parasiteControl: [],
            medicalProcedures: [],
            labResults: [],
            ownerId_public: null,
            ringId: '',
            timelineNotes: [],
            pinnedEvents: []
        }
    );

    // Snapshot of formData as it was built at mount time (before any user edits), run through the
    // exact same defaulting/normalization above the animalToEdit raw doc did used by the admin
    // "Confirm Changes" diff so it compares like-for-like instead of transformed-payload-vs-raw-doc
    // (which produced dozens of false-positive "changes" from date/shape reformatting alone).
    const initialFormDataRef = useRef(formData);

    // Per-user, per-species dropdown-with-custom-entry options (ZooEasy-style: pick existing or
    // type new) for every appearance field. Fetched fresh whenever the species changes; new
    // values get persisted on successful save (see handleSubmit).
    const [appearanceOptionsMap, setAppearanceOptionsMap] = useState({});
    useEffect(() => {
        if (!formData.species || !API_BASE_URL) {
            setAppearanceOptionsMap({});
            return;
        }
        let cancelled = false;
        Promise.all(APPEARANCE_DROPDOWN_FIELDS.map(field =>
            apiClient.get(`/appearance-options`, {
                params: { species: formData.species, field }
            }).then(res => [field, res.data || []])
                .catch(err => { console.error(`[ComboBox] Failed to fetch ${field} options:`, err); return [field, []]; })
        )).then(pairs => {
            if (!cancelled) setAppearanceOptionsMap(Object.fromEntries(pairs));
        });
        return () => { cancelled = true; };
    }, [formData.species, API_BASE_URL, authToken]);

    const [galleryImages, setGalleryImages] = useState([]);
    const [imageEditorOpen, setImageEditorOpen] = useState(false);
    const [imagesToEdit, setImagesToEdit] = useState([]);

    useEffect(() => {
        const initialImages = [];
        if (animalToEdit) {
            const primaryUrl = animalToEdit.imageUrl || animalToEdit.photoUrl;
            if (primaryUrl) {
                initialImages.push({ id: `existing-${primaryUrl}`, url: primaryUrl, file: null });
            }
            const extraUrls = (animalToEdit.extraImages || []).filter(url => url !== primaryUrl);
            extraUrls.forEach((url, index) => {
                initialImages.push({ id: `existing-${url}-${index}`, url: url, file: null });
            });
        }
        setGalleryImages(initialImages);
    }, [animalToEdit]);

    // Track owner changes and auto-populate ownership history
    useEffect(() => {
        const currentOwner = formData.ownerId_public || formData.manualownerName;
        const ownerChanged = lastOwnerId !== currentOwner;
        
        if (ownerChanged && lastOwnerId) {
            // There was a previous owner that just changed
            setFormData(prev => {
                const updated = { ...prev };
                const ownershipHistory = updated.ownershipHistory || [];
                
                // End-date the last entry if it doesn't have an end date
                if (ownershipHistory.length > 0) {
                    const lastEntry = ownershipHistory[ownershipHistory.length - 1];
                    if (!lastEntry.endDate) {
                        const today = new Date().toISOString().substring(0, 10);
                        ownershipHistory[ownershipHistory.length - 1] = { ...lastEntry, endDate: today };
                    }
                }
                
                // Add new ownership entry if new owner exists
                if (currentOwner) {
                    const today = new Date().toISOString().substring(0, 10);
                    const newEntry = {
                        ownerName: formData.manualownerName || '',
                        userId_public: formData.ownerId_public || null,
                        startDate: today,
                        endDate: '',
                        ownershipType: '',
                        country: ''
                    };
                    ownershipHistory.push(newEntry);
                }
                
                return { ...updated, ownershipHistory };
            });
        }
        
        if (currentOwner) {
            setLastOwnerId(currentOwner);
        } else if (lastOwnerId) {
            // Owner was cleared - still update lastOwnerId but don't create empty entry
            setLastOwnerId('');
        }
    }, [formData.ownerId_public, formData.manualownerName]);

    useEffect(() => {
        if (formData.breederId_public) {
            apiClient.get(`/public/profiles/search?query=${formData.breederId_public}&limit=1`)
                .then(res => {
                    if (res.data && res.data.length > 0) {
                        setBreederInfo(res.data[0]);
                    }
                })
                .catch(err => console.error('Failed to fetch breeder info', err));
        } else {
            setBreederInfo(null);
        }
    }, [formData.breederId_public, API_BASE_URL]);

    // Look up which Contact(s) already have this animal in their assignedAnimals, so an existing
    // manual breeder/owner link (no CTUID) is reflected on open and can be diffed against on save.
    useEffect(() => {
        if (!animalToEdit?.id_public) return;
        apiClient.get(`/contacts`)
            .then(res => {
                const contacts = res.data || [];
                const breederContact = contacts.find(c => (c.assignedAnimals || []).some(a => a.animalId_public === animalToEdit.id_public && (a.role === 'breeder' || a.role === 'both')));
                const ownerContact = contacts.find(c => (c.assignedAnimals || []).some(a => a.animalId_public === animalToEdit.id_public && (a.role === 'keeper' || a.role === 'both')));
                setBreederContactId(breederContact?._id || null);
                setOwnerContactId(ownerContact?._id || null);
                initialBreederContactIdRef.current = breederContact?._id || null;
                initialOwnerContactIdRef.current = ownerContact?._id || null;
            })
            .catch(err => console.error('[contacts] Failed to load existing assignments:', err));
    }, [animalToEdit?.id_public, API_BASE_URL, authToken]);

    useEffect(() => {
        if (formData.ownerId_public) {
            apiClient.get(`/public/profiles/search?query=${formData.ownerId_public}&limit=1`)
                .then(res => {
                    if (res.data && res.data.length > 0) {
                        setOwnerInfo(res.data[0]);
                    }
                })
                .catch(err => console.error('Failed to fetch owner info', err));
        } else {
            setOwnerInfo(null);
        }
    }, [formData.ownerId_public, API_BASE_URL]);

    // Sync breeding fertility state to formData
    const untouchedBreedingRef = useRef(null);
    useEffect(() => {
        const breeding = {
            fertilityStatus: currentReproductiveState.fertilityStatus,
            lastReproductiveEventDate: reproductiveCycle.lastReproductiveEventDate,
            reproductiveEventCycleLength: reproductiveCycle.reproductiveEventCycleLength,
            currentReproductiveEventPhase: reproductiveCycle.currentReproductiveEventPhase,
            lastConceptionDate: conceptionHistory.lastConceptionDate,
            successfulConceptionCount: conceptionHistory.successfulConceptionCount,
            unsuccessfulConceptionAttempts: conceptionHistory.unsuccessfulConceptionAttempts,
            developmentPeriodStart: developmentDetails.developmentPeriodStart,
            developmentPeriodLength: developmentDetails.developmentPeriodLength,
            expectedDeliveryDate: developmentDetails.expectedDeliveryDate,
            developmentMethod: developmentDetails.developmentMethod,
            totalOffspringProduced: reproductiveOutcomes.totalOffspringProduced,
            viableOffspringCount: reproductiveOutcomes.viableOffspringCount,
            reproductiveEventCount: reproductiveOutcomes.reproductiveEventCount,
            reproductiveEventOutcome: reproductiveOutcomes.reproductiveEventOutcome,
            dependentCareEndDate: reproductiveOutcomes.dependentCareEndDate,
            artificialReproductionMethod: reproductiveHealth.artificialReproductionMethod,
            lastReproductiveInterventionDate: reproductiveHealth.lastReproductiveInterventionDate,
            dependentCareRequired: reproductiveHealth.dependentCareRequired,
            reproductiveHealthNotes: reproductiveHealth.reproductiveHealthNotes,
            reproductiveStateOverride: reproductiveStateOverride ? true : false,
            reproductiveStateOverrideReason: reproductiveStateOverrideReason
        };
        untouchedBreedingRef.current ||= breeding;
        setFormData(prev => ({ ...prev, ...breeding }));
    }, [currentReproductiveState, reproductiveCycle, conceptionHistory, developmentDetails, reproductiveOutcomes, reproductiveHealth, reproductiveStateOverride, reproductiveStateOverrideReason]);

    // Sync timeline data to formData
    useEffect(() => {
        setFormData(prev => ({
            ...prev,
            timelineNotes: timelineNotes,
            pinnedEvents: pinnedEvents
        }));
    }, [timelineNotes, pinnedEvents]);

    const handleFileChange = async (e) => {
        const input = e.target;
        if (input.files && input.files.length > 0) {
            // Copy the picked files into memory while the picker's permission grant is still
            // live see utils/pickedFiles.js. Keeping the raw handles is what made most phone
            // photos unreadable in the editor ("Couldn't load a preview for this photo...")
            // even though they were perfectly normal, small .jpg files.
            const filesArray = await readFilesIntoMemory(Array.from(input.files));
            input.value = ''; // allow re-picking the same photo later
            setImagesToEdit(filesArray);
            setImageEditorOpen(true);
        }
    };

    const handleImageEditorComplete = (processedImages) => {
        // Add processed images to gallery
        const newGalleryImages = processedImages.map((img, idx) => ({
            id: img.id,
            url: img.url,
            file: img.file,
            originalSize: img.originalSize,
            finalSize: img.finalSize,
            warning: img.warning,
        }));
        setGalleryImages(prevImages => [...prevImages, ...newGalleryImages]);
        setImageEditorOpen(false);
        setImagesToEdit([]);
    };

    const setAsPrimaryImage = (id) => {
        setGalleryImages(prevImages => {
            const imageToMove = prevImages.find(img => img.id === id);
            if (!imageToMove) return prevImages;
            const otherImages = prevImages.filter(img => img.id !== id);
            return [imageToMove, ...otherImages];
        });
    };
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        // Android WebView/IME can reset the caret to position 0 after a controlled re-render,
        // making text appear to type backwards. Remember the caret and restore it if it moved.
        const el = e.target;
        const isTextField = el.tagName === 'TEXTAREA' || type === 'text';
        const caret = isTextField ? el.selectionStart : null;
        setFormData(prev => {
            const updated = { ...prev, [name]: type === 'checkbox' ? checked : value };
            if (name === 'deceasedDate' && value && !isDeadStatus(prev.status)) {
                // Don't clobber 'Culled' the same deceasedDate field backs both dead statuses.
                updated.status = 'Deceased';
            }
            // Setting an animal to Culled or Deceased removes it from the marketplace/sale
            // listing, so uncheck the "Available for Sale" flag. A dead animal can't be
            // bred/studied either, so clear that flag too.
            if (name === 'status' && isDeadStatus(updated.status)) {
                updated.isForSale = false;
                updated.availableForBreeding = false;
            }
            return updated;
        });
        if (isTextField && caret !== null) {
            requestAnimationFrame(() => {
                try {
                    if (document.activeElement === el && el.selectionStart !== caret && el.selectionStart === 0) {
                        el.setSelectionRange(caret, caret);
                    }
                } catch (err) { /* ignore unsupported input types */ }
            });
        }
    };

    // "Seed to Appearance" copies the genetics-derived phenotype breakdown (color/markings/
    // coat/body/earset/carrierTraits) from GeneticCodeBuilder into the Appearance tab's fields.
    // Only fields with an actual derived value are touched (never blanks out a field the
    // genetics engine has no opinion on). Confirms once if any target field already has a value.
    const handleSeedAppearance = (breakdown) => {
        const { color, markings, coat, body, earset, carrierTraits } = breakdown || {};
        const updates = {};
        if (color) updates.color = color;
        if (markings) updates.markings = markings;
        if (coat) updates.coat = coat;
        if (body) updates.body = body;
        if (earset) updates.earset = earset;
        if (carrierTraits) updates.carrierTraits = carrierTraits;

        if (Object.keys(updates).length === 0) return;

        const hasExistingValues = Object.keys(updates).some(key => (formData[key] || '').trim());
        if (hasExistingValues) {
            const ok = window.confirm(t('animals.form.overwriteAppearance'));
            if (!ok) return;
        }
        setFormData(p => ({ ...p, ...updates }));
    };

    // Pedigree edit state (Manual Pedigree Beta)
    const [mpEditForm, setMpEditForm] = useState(() => animalToEdit?.manualPedigree || {});
    const [mpCTCOpenSlot, setMpCTCOpenSlot] = useState(null);
    const [mpSlotUploading, setMpSlotUploading] = useState({});
    const mpAutoFetchedRef = useRef(false);
    const animalToEditIdRef = useRef(animalToEdit?._id);
    const prevIsPregnantRef = useRef(false);

    const handleSelectContact = (selection) => {
        if (assignModalTarget === 'breeder') {
            setFormData(prev => ({
                ...prev,
                breederId_public: selection.userId || null,
                manualBreederName: selection.name || '',
            }));
            setBreederContactId(selection.contactId || null);
        } else if (assignModalTarget === 'owner') {
            setFormData(prev => ({
                ...prev,
                ownerId_public: selection.userId || null, // The new linked user ID
                manualownerName: selection.name || '', // The manual name, falls back for display
            }));
            setOwnerContactId(selection.contactId || null);
        } else if (assignModalTarget === 'seller') {
            setFormData(prev => ({
                ...prev,
                sellerName: selection.name || '',
                sellerContact: selection.contactInfo || selection.userId || '',
            }));
        } else if (assignModalTarget === 'buyer') {
            setFormData(prev => ({
                ...prev,
                buyerName: selection.name || '',
                buyerContact: selection.contactInfo || selection.userId || '',
            }));
        }
        setAssignModalOpen(false);
        setAssignModalTarget(null);
    };

    const clearContactSelection = (target) => {
        if (target === 'breeder') {
            setFormData(prev => ({
                ...prev,
                breederId_public: null,
                manualBreederName: '',
            }));
            setBreederInfo(null);
            setBreederContactId(null);
        } else if (target === 'owner') {
            setFormData(prev => ({
                ...prev,
                ownerId_public: null,
                manualownerName: '',
            }));
            setOwnerInfo(null);
            setOwnerContactId(null);
        }
    };

    const handleDocumentUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingDocument(true);
        try {
            const fd = new FormData();
            fd.append('file', file);
            const res = await apiClient.post(`/upload-document`, fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFormData(prev => ({
                ...prev,
                legalDocuments: [
                    ...(prev.legalDocuments || []),
                    {
                        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                        filename: file.name,
                        url: res.data.url,
                        uploadedAt: new Date().toISOString(),
                        uploadedBy: userProfile?.id_public || null,
                    }
                ]
            }));
        } catch (err) {
            showModalMessage(t('common.error'), err.response?.data?.message || t('common.failedToUploadDocument'));
        } finally {
            setUploadingDocument(false);
            e.target.value = '';
        }
    };

    const handleRemoveDocument = (id) => {
        setFormData(prev => ({
            ...prev,
            legalDocuments: (prev.legalDocuments || []).filter(doc => doc.id !== id)
        }));
    };

    const addIdentifier = () => {
        if (!newIdentifier.title.trim() || !newIdentifier.value.trim()) {
            showModalMessage(t('animals.form.missingData'), t('animals.form.pleaseEnterBothATitle'));
            return;
        }
        setFormData(prev => ({
            ...prev,
            identifiers: [...(prev.identifiers || []), { ...newIdentifier }]
        }));
        setNewIdentifier({ title: '', value: '' });
    };

     const removeIdentifier = (index) => {
        setFormData(prev => ({
            ...prev,
            identifiers: (prev.identifiers || []).filter((_, i) => i !== index)
        }));
    };

    // Timeline helper functions
    const aggregateTimelineEvents = () => {
        const events = [];
        const addEvent = (type, date, title, description, id) => {
            if (date) {
                events.push({
                    id: id || `${type}-${Date.now()}`,
                    type,
                    date: new Date(date).toISOString().split('T')[0],
                    title,
                    description,
                    isPinned: pinnedEvents.includes(id || `${type}-${Date.now()}`)
                });
            }
        };

        // Health events
        if (eventVisibility.health) {
            if (formData.quarantineDetails?.startDate) {
                addEvent('health', formData.quarantineDetails.startDate, t('animalDetail.tabs.quarantineStarted'), formData.quarantineDetails.reason || t('health.quarantine'), `quarantine-start-${formData.quarantineDetails.startDate}`);
            }
            if (formData.quarantineDetails?.endDate && formData.quarantineDetails.status === 'None') {
                addEvent('health', formData.quarantineDetails.endDate, t('animalDetail.tabs.quarantineEnded'), formData.quarantineDetails.reason || t('health.quarantine'), `quarantine-end-${formData.quarantineDetails.endDate}`);
            }
            (formData.quarantineHistory || []).forEach((period, idx) => {
                if (period?.startDate) addEvent('health', period.startDate, t('animalDetail.tabs.quarantineStarted'), period.reason || t('health.quarantine'), `quarantine-hist-start-${period.startDate}-${idx}`);
                if (period?.endDate) addEvent('health', period.endDate, t('animalDetail.tabs.quarantineEnded'), period.reason || t('health.quarantine'), `quarantine-hist-end-${period.endDate}-${idx}`);
            });
            // Treatment periods are defined entirely by medications below, not a separate
            // treatmentDetails period.
            (parseJsonArrayField(formData.medications) || []).forEach((med, idx) => {
                if (!med) return;
                if (med.startDate) addEvent('health', med.startDate, t('audit.timeline.medicationStarted', { name: med.name || t('animalDetail.health.medication') }), [med.reason, med.dose ? t('audit.timeline.dose', { dose: med.dose }) : null].filter(Boolean).join(' ✗ ') || t('audit.timeline.medicationStartedShort'), `med-start-${med.id || idx}-${med.startDate}`);
                (med.administrations || []).forEach((admin, aIdx) => {
                    if (admin?.date) addEvent('health', admin.date, t('audit.timeline.treatmentPerformed', { name: med.name || t('animalDetail.health.medication') }), med.dose ? t('audit.timeline.doseAdministered', { dose: med.dose }) : t('audit.timeline.scheduledDose'), `med-admin-${med.id || idx}-${aIdx}-${admin.date}`);
                });
                if (med.stopDate) addEvent('health', med.stopDate, t('audit.timeline.medicationFinished', { name: med.name || t('animalDetail.health.medication') }), med.reason || t('audit.timeline.courseEnded'), `med-stop-${med.id || idx}-${med.stopDate}`);
            });
            if (formData.spayNeuterDate) {
                addEvent('health', formData.spayNeuterDate, t('animalDetail.tabs.spayNeuterSurgery'), t('animalDetail.tabs.surgicalSterilization'));
            }
            (parseJsonArrayField(formData.vetVisits) || []).forEach((visit, idx) => {
                if (visit?.date) addEvent('health', visit.date, t('animalDetail.tabs.vetVisit'), visit.reason || t('audit.timeline.vetVisit'), `vet-${visit.date}-${idx}`);
            });
            (parseJsonArrayField(formData.vaccinations) || []).forEach((vacc, idx) => {
                if (vacc?.date) addEvent('health', vacc.date, t('animalDetail.tabs.vaccination'), vacc.name || t('animalDetail.tabs.vaccination'), `vacc-${vacc.date}-${idx}`);
            });
            (parseJsonArrayField(formData.medicalProcedures) || []).forEach((proc, idx) => {
                if (proc?.date) addEvent('health', proc.date, t('animalDetail.tabs.medicalProcedure'), proc.name || proc.procedure || t('audit.timeline.procedure'), `proc-${proc.date}-${idx}`);
            });
            (parseJsonArrayField(formData.labResults) || []).forEach((lab, idx) => {
                if (lab?.date) addEvent('health', lab.date, t('animalDetail.tabs.labResults'), lab.testName || lab.name || t('audit.timeline.labTest'), `lab-${lab.date}-${idx}`);
            });
            (parseJsonArrayField(formData.dewormingRecords) || []).forEach((deworming, idx) => {
                if (deworming?.date) addEvent('health', deworming.date, t('animalDetail.tabs.dewormingTreatment'), deworming.type || t('animalDetail.records.deworming'), `deworming-${deworming.date}-${idx}`);
            });
            (parseJsonArrayField(formData.parasiteControl) || []).forEach((parasite, idx) => {
                if (parasite?.date) addEvent('health', parasite.date, t('animalDetail.tabs.parasitePrevention'), parasite.type || t('animalDetail.health.parasiteControl'), `parasite-${parasite.date}-${idx}`);
            });
        }

        // Breeding events
        if (eventVisibility.breeding) {
            if (formData.lastHeatDate) {
                addEvent('breeding', formData.lastHeatDate, t('animalDetail.tabs.heatCycle'), t('animalDetail.tabs.lastEstrusCycle'));
            }
            if (formData.lastReproductiveEventDate) {
                addEvent('breeding', formData.lastReproductiveEventDate, t('animalDetail.tabs.reproductiveEvent'), t('animalDetail.tabs.lastReproductiveEvent'));
            }
            if (formData.lastMatingDate) {
                addEvent('breeding', formData.lastMatingDate, t('animalDetail.tabs.lastMating'), t('animalDetail.tabs.previousMatingEvent'));
            }
            if (formData.lastConceptionDate) {
                addEvent('breeding', formData.lastConceptionDate, t('animalDetail.tabs.conception'), t('animalDetail.tabs.successfulConception'));
            }
            if (formData.matingDate) {
                addEvent('breeding', formData.matingDate, t('animalDetail.tabs.mating'), t('animalDetail.tabs.animalMatingDate'));
            }
            if (formData.expectedDueDate) {
                addEvent('breeding', formData.expectedDueDate, t('animalDetail.tabs.expectedDelivery'), t('animalDetail.tabs.expectedDeliveryBirthDate'));
            }
            if (formData.developmentPeriodStart) {
                addEvent('breeding', formData.developmentPeriodStart, t('animalDetail.tabs.developmentPeriodStarted'), t('animalDetail.tabs.pregnancyDevelopmentPeriodBeginning'));
            }
            if (formData.nursingStartDate) {
                addEvent('breeding', formData.nursingStartDate, t('animalDetail.tabs.nursingStarted'), t('animalDetail.tabs.nursingPeriodBegan'));
            }
            if (formData.weaningDate) {
                addEvent('breeding', formData.weaningDate, t('animalDetail.tabs.weaning'), t('animalDetail.tabs.offspringWeaningDate'));
            }
            if (formData.lastPregnancyDate) {
                addEvent('breeding', formData.lastPregnancyDate, t('animalDetail.tabs.lastPregnancy'), t('animalDetail.tabs.previousPregnancyOccurrence'));
            }
            (parseJsonArrayField(formData.breedingRecords) || []).forEach((record, idx) => {
                if (record?.birthEventDate) addEvent('breeding', record.birthEventDate, t('animalDetail.tabs.birthHatchingEvent'), t('audit.timeline.litterSize', { count: record.litterSizeBorn || t('animalList.unknown') }), `birth-${record.birthEventDate}-${idx}`);
            });
        }

        // Keeper events
        if (eventVisibility.keeper) {
            (formData.ownershipHistory || []).forEach((ownership, idx) => {
                if (ownership?.startDate) addEvent('keeper', ownership.startDate, t('animalDetail.tabs.keeperChanged'), t('audit.timeline.newKeeper', { name: ownership.ownerName || t('animalList.unknown') }), `keeper-${ownership.startDate}-${idx}`);
            });
            if (formData.purchaseDate) {
                addEvent('keeper', formData.purchaseDate, t('animalDetail.tabs.animalPurchased'), t('audit.timeline.purchasedFor', { price: formData.purchasePrice ? `${getCurrencySymbol(formData.purchasePriceCurrency)}${formData.purchasePrice}` : t('audit.timeline.unknownPrice') }));
            }
            if (formData.saleDate) {
                addEvent('keeper', formData.saleDate, t('animalDetail.tabs.animalSold'), t('audit.timeline.soldFor', { price: formData.salePrice ? `${getCurrencySymbol(formData.saleRecordCurrency)}${formData.salePrice}` : t('audit.timeline.unknownPrice') }));
            }
        }

        // Show events
        if (eventVisibility.show) {
            (parseJsonArrayField(formData.shows) || []).forEach((show, idx) => {
                if (show?.date) {
                    const titleText = show.titleEarned ? ` - ${show.titleEarned}` : '';
                    const scoreText = show.score ? ` (${show.score})` : '';
addEvent(
  'show',
  show.date,
  `${t('animalDetail.records.show')}: ${show.showName}${titleText}`,
  `${t('animalDetail.records.judge')}: ${show.judgeName || t('animalDetail.unknown')}${scoreText}${show.judgeComments ? ` - ${show.judgeComments}` : ''}`,
  `show-${show.date}-${idx}`
);                }
            });
        }

        // Milestones
        if (eventVisibility.milestones) {
            (parseJsonArrayField(formData.milestones) || []).forEach((milestone, idx) => {
                if (milestone?.startDate) addEvent('milestones', milestone.startDate, milestone.label || t('animalForm.timeline.milestone'), milestone.description || '', `milestone-${milestone.startDate}-${idx}`);
            });
        }

        // Parasite Prevention Schedule
        if (eventVisibility.health) {
            (parseJsonArrayField(formData.parasitePreventionSchedule) || []).forEach((schedule, idx) => {
                if (schedule?.startDate) {
                    const frequency = schedule.interval && schedule.intervalUnit ? t('animalForm.health.preventiveCare.everyInterval', { interval: schedule.interval, unit: t(`animalForm.health.preventiveCare.intervalUnits.${schedule.intervalUnit}`, { count: Number(schedule.interval) }) }) : '';
                    addEvent('health', schedule.startDate, t('animalForm.health.preventiveCare.parasitePrevention'), `${schedule.treatment}${frequency}`, `parasite-schedule-${schedule.startDate}-${idx}`);
                }
            });
        }

        // Status changes
        if (eventVisibility.status) {
            if (formData.deceasedDate) {
                addEvent('status', formData.deceasedDate, formData.status === 'Culled' ? t('animalDetail.tabs.animalCulled') : t('animalDetail.tabs.animalDeceased'), t('animalDetail.tabs.statusLine', { status: valueLabel(formData.status || 'Deceased') }));
            }
        }

        // Feeding/care/field edit entries from the AnimalLog collection
        animalLogs.forEach(log => {
            if (!eventVisibility[log.category]) return;
            const parts = log.changes.map(c => {
                if (c.field === 'lastFedDate') return null;
                const newVal = formatLogValue(c.newValue);
                const oldVal = formatLogValue(c.oldValue);
                if (oldVal && newVal) return `${changeLogLabel(c)}: ${valueLabel(oldVal)} → ${valueLabel(newVal)}`;
                if (newVal === 'Completed' || newVal === 'Skipped') return `${changeLogLabel(c)}: **${valueLabel(newVal)}**`;
                return `${changeLogLabel(c)}${newVal ? `: ${valueLabel(newVal)}` : ''}`;
            }).filter(Boolean);
            const titles = {
                feeding: log.changes.some(c => c.field === 'lastFedDate' && c.label === 'Feeding Skipped') ? t('animals.form.feedingSkipped') : t('animals.form.fed'),
                care: t('animals.form.careUpdated'),
                field: t('animals.form.recordUpdated')
            };
            addEvent(log.category, log.createdAt, titles[log.category] || t('animalDetail.tabs.animalLog'), parts.join('; '), `animallog-${log._id}`);
        });

        return events.sort((a, b) => new Date(b.date) - new Date(a.date));
    };

    const addTimelineNote = () => {
        if (!newTimelineNote.eventId || !newTimelineNote.noteText.trim()) {
            showModalMessage(t('animals.form.missingData'), t('animals.form.pleaseSelectAnEventAnd'));
            return;
        }
        const note = {
            id: Date.now().toString(),
            eventId: newTimelineNote.eventId,
            noteText: newTimelineNote.noteText,
            dateAdded: new Date().toISOString().split('T')[0]
        };
        setTimelineNotes([...timelineNotes, note]);
        setNewTimelineNote({ eventId: '', noteText: '' });
        setShowNoteForm(false);
    };

    const deleteTimelineNote = (noteId) => {
        setTimelineNotes(timelineNotes.filter(n => n.id !== noteId));
    };

    const toggleEventPin = (eventId) => {
        if (pinnedEvents.includes(eventId)) {
            setPinnedEvents(pinnedEvents.filter(id => id !== eventId));
        } else {
            setPinnedEvents([...pinnedEvents, eventId]);
        }
    };

    const getNotesForEvent = (eventId) => {
        return timelineNotes.filter(n => n.eventId === eventId);
    };

    // Pedigree helper functions
    const mpEmptySlot = () => ({ mode: 'ctc', ctcId: '', prefix: '', name: '', suffix: '', variety: '', genCode: '', birthDate: '', breederName: '', gender: '', imageUrl: '', notes: '' });
    const mpToSlot = (a) => {
        const variety = ['color','coat','earset','markings'].map(k => a[k]).filter(Boolean).join(' ');
        return { mode: 'ctc', ctcId: a.id_public, prefix: a.prefix || '', name: a.name || '', suffix: a.suffix || '', variety, genCode: a.geneticCode || '', birthDate: a.birthDate ? a.birthDate.slice(0,10) : '', breederName: a.breederName || a.manualBreederName || '', gender: a.gender || '', imageUrl: a.imageUrl || a.photoUrl || '', notes: '' };
    };
    const mpFetchByCtc = async (id) => {
        try {
            const res = await apiClient.get(`/animals/any/${encodeURIComponent(id)}`);
            return res.data || null;
        } catch { return null; }
    };
    const MP_SLOT_CHILDREN = {
        sire:    { father: 'sireSire',    mother: 'sireDam'    },
        dam:     { father: 'damSire',     mother: 'damDam'     },
        sireSire:{ father: 'sireSireSire',mother: 'sireSireDam'},
        sireDam: { father: 'sireDamSire', mother: 'sireDamDam' },
        damSire: { father: 'damSireSire', mother: 'damSireDam' },
        damDam:  { father: 'damDamSire',  mother: 'damDamDam'  },
    };
    // All pedigree slot keys the form supports (Gen1 parents through Gen3 great-grandparents).
    const MP_ALL_SLOTS = ['sire','dam','sireSire','sireDam','damSire','damDam',
        'sireSireSire','sireSireDam','sireDamSire','sireDamDam',
        'damSireSire','damSireDam','damDamSire','damDamDam'];
    const mpCapitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const mpHasSlotValue = (entry) => !!entry && (entry.ctcId || Object.entries(entry).some(([k, v]) => k !== 'mode' && v && String(v).trim()));
    // When the registered-link (CTC) chain runs out at `cur` (occupying `curSlotKey` in the
    // offspring's tree), fall back to `cur`'s own manually-typed (unregistered) ancestors
    // stored in cur.manualPedigree remapped one generation down onto the offspring's tree.
    // e.g. cur.manualPedigree.sire (cur's father) -> offspring's `${curSlotKey}Sire` slot.
    const mpMergeManualDescendants = (cur, curSlotKey, updates) => {
        const curMP = cur?.manualPedigree;
        if (!curMP || typeof curMP !== 'object') return;
        MP_ALL_SLOTS.forEach((relSlot) => {
            const entry = curMP[relSlot];
            if (!mpHasSlotValue(entry)) return;
            const targetSlot = curSlotKey + mpCapitalize(relSlot);
            if (!MP_ALL_SLOTS.includes(targetSlot) || updates[targetSlot]) return;
            updates[targetSlot] = { ...entry };
        });
    };
    const mpLinkAnimal = async (slotKey, a) => {
        const updates = { [slotKey]: mpToSlot(a) };
        const queue = [{ animal: a, slot: slotKey }];
        while (queue.length) {
            const { animal: cur, slot } = queue.shift();
            const children = MP_SLOT_CHILDREN[slot];
            if (!children) continue;
            const fatherId = cur.sireId_public;
            const motherId = cur.damId_public;
            if (fatherId) { const f = await mpFetchByCtc(fatherId); if (f) { updates[children.father] = mpToSlot(f); queue.push({ animal: f, slot: children.father }); } }
            if (motherId) { const m = await mpFetchByCtc(motherId); if (m) { updates[children.mother] = mpToSlot(m); queue.push({ animal: m, slot: children.mother }); } }
            // Registered link missing for one/both sides inherit any manually-typed ancestors
            // `cur` already has recorded on its own Pedigree tab, so they aren't lost on offspring.
            mpMergeManualDescendants(cur, slot, updates);
        }
        setMpEditForm(f => ({ ...f, ...updates }));
        // Gen-1 sire/dam slots are the real parent relationship, not just pedigree-display data
        // keep sireId_public/damId_public in sync so the Dashboard parent cards reflect it too.
        if (slotKey === 'sire') setFormData(f => ({ ...f, sireId_public: a.id_public }));
        if (slotKey === 'dam') setFormData(f => ({ ...f, damId_public: a.id_public }));
    };

    // Auto-fill pedigree when tab opens
    useEffect(() => {
        if (activeTab !== 'pedigree' || mpAutoFetchedRef.current || !authToken) return;
        mpAutoFetchedRef.current = true;

        const pedigree = animalToEdit?.manualPedigree || {};

        const toSlot = (a, notes = '') => {
            const variety = ['color','coat','earset','markings'].map(f => a[f]).filter(Boolean).join(' ');
            return { mode: 'ctc', ctcId: a.id_public, prefix: a.prefix || '', name: a.name || '', suffix: a.suffix || '', variety, genCode: a.geneticCode || '', birthDate: a.birthDate ? String(a.birthDate).slice(0,10) : '', breederName: a.breederName || a.manualBreederName || '', gender: a.gender || '', imageUrl: a.imageUrl || a.photoUrl || '', notes };
        };

        const fetchAnimal = (ctcId) =>
            apiClient.get(`/animals/any/${encodeURIComponent(ctcId)}`)
                .then(r => r.data || null).catch(() => null);

        const updates = {};
        const queue = [];
        const queued = new Set();

        const enqueue = (slotKey, ctcId, notes = '') => {
            if (!ctcId || queued.has(slotKey)) return;
            queued.add(slotKey);
            queue.push({ slotKey, ctcId, notes });
        };

        const allSlots = ['sire','dam','sireSire','sireDam','damSire','damDam',
            'sireSireSire','sireSireDam','sireDamSire','sireDamDam',
            'damSireSire','damSireDam','damDamSire','damDamDam'];

        allSlots.forEach(k => { if (pedigree[k]?.mode === 'ctc' && pedigree[k]?.ctcId) enqueue(k, pedigree[k].ctcId, pedigree[k].notes || ''); });

        const sireId = animalToEdit?.sireId_public || initialValues?.sireId_public;
        const damId  = animalToEdit?.damId_public || initialValues?.damId_public;
        if (sireId && !pedigree.sire?.ctcId) enqueue('sire', sireId);
        if (damId  && !pedigree.dam?.ctcId)  enqueue('dam',  damId);

        if (!queue.length) return;

        const processQueue = async () => {
            while (queue.length) {
                const batch = queue.splice(0, queue.length);
                await Promise.all(batch.map(async ({ slotKey, ctcId, notes }) => {
                    const a = await fetchAnimal(ctcId);
                    if (!a) return;
                    updates[slotKey] = toSlot(a, notes);
                    const children = MP_SLOT_CHILDREN[slotKey];
                    if (!children) return;
                    const fId = a.sireId_public;
                    const mId = a.damId_public;
                    if (fId && !pedigree[children.father]?.ctcId) enqueue(children.father, fId);
                    if (mId && !pedigree[children.mother]?.ctcId) enqueue(children.mother, mId);
                }));
            }
            if (Object.keys(updates).length) setMpEditForm(f => ({ ...f, ...updates }));
        };

        processQueue();
    }, [activeTab, authToken, animalToEdit?.manualPedigree, initialValues]);

    // Fetch medication supplies when switching to supply mode
    useEffect(() => {
        if (medicationMode === 'supply' && availableMedicationSupplies.length === 0 && !loadingMedicationSupplies) {
            setLoadingMedicationSupplies(true);
            apiClient.get(`/supplies?category=medication`)
                .then(res => {
                    setAvailableMedicationSupplies(res.data || []);
                })
                .catch(err => {
                    console.error('Failed to fetch medication supplies:', err);
                    showModalMessage(t('animals.form.error'), t('animals.form.failedToLoadAvailableMedication'));
                })
                .finally(() => setLoadingMedicationSupplies(false));
        }
    }, [medicationMode, availableMedicationSupplies.length, loadingMedicationSupplies, showModalMessage]);

    // Reset form when switching medication mode
    useEffect(() => {
        setMedicationSupplySearch('');
        setSelectedMedicationSupply(null);
        if (medicationMode === 'manual') {
            setNewMedication({ name: '', dose: '', notes: '', startDate: '', stopDate: '', intervalValue: '', intervalUnit: 'hours' });
        }
    }, [medicationMode]);

    // Fetch diet supplies when switching to supply mode
    useEffect(() => {
        if (dietMode === 'supply' && availableDietSupplies.length === 0 && !loadingDietSupplies) {
            setLoadingDietSupplies(true);
            apiClient.get(`/supplies?category=diet`)
                .then(res => {
                    setAvailableDietSupplies(res.data || []);
                })
                .catch(err => {
                    console.error('Failed to fetch diet supplies:', err);
                    showModalMessage(t('animals.form.error'), t('animals.form.failedToLoadAvailableDiet'));
                })
                .finally(() => setLoadingDietSupplies(false));
        }
    }, [dietMode, availableDietSupplies.length, loadingDietSupplies, showModalMessage]);

    // Reset form when switching diet mode
    useEffect(() => {
        setDietSupplySearch('');
        setSelectedDietSupply(null);
    }, [dietMode]);

    // Fetch supplement supplies when switching to supply mode
    useEffect(() => {
        if (supplementMode === 'supply' && availableSupplementSupplies.length === 0 && !loadingSupplementSupplies) {
            setLoadingSupplementSupplies(true);
            apiClient.get(`/supplies?category=supplement`)
                .then(res => {
                    setAvailableSupplementSupplies(res.data || []);
                })
                .catch(err => {
                    console.error('Failed to fetch supplement supplies:', err);
                    showModalMessage(t('animals.form.error'), t('animals.form.failedToLoadAvailableSupplement'));
                })
                .finally(() => setLoadingSupplementSupplies(false));
        }
    }, [supplementMode, availableSupplementSupplies.length, loadingSupplementSupplies, showModalMessage]);

    // Reset form when switching supplement mode
    useEffect(() => {
        setSupplementSupplySearch('');
        setSelectedSupplementSupply(null);
    }, [supplementMode]);

    // Auto-capture pregnancy dates when isPregnant is set to true
    useEffect(() => {
        if (formData.isPregnant && !prevIsPregnantRef.current) {
            // Changed from false to true - add today's date to history
            const today = new Date().toISOString().split('T')[0];
            setFormData(prev => ({
                ...prev,
                pregnancyHistory: [...(prev.pregnancyHistory || []), today]
            }));
        }
        
        prevIsPregnantRef.current = formData.isPregnant;
    }, [formData.isPregnant]);

    // Fetch enclosures when opening modal
    useEffect(() => {
        if (showEnclosureModal && availableEnclosures.length === 0 && !loadingEnclosures) {
            setLoadingEnclosures(true);
            apiClient.get(`/enclosures`)
                .then(res => {
                    setAvailableEnclosures(res.data || []);
                })
                .catch(err => {
                    console.error('Failed to fetch enclosures:', err);
                    // For now, continue gracefully even if API fails
                })
                .finally(() => setLoadingEnclosures(false));
        }
    }, [showEnclosureModal, availableEnclosures.length, loadingEnclosures]);

    const deleteImage = (id) => {
        setGalleryImages(prevImages => prevImages.filter(img => img.id !== id));
    };

    const moveImage = (index, direction) => {
        setGalleryImages(prevImages => {
            const newImages = [...prevImages];
            const targetIndex = direction === 'left' ? index - 1 : index + 1;

            if (targetIndex < 0 || targetIndex >= newImages.length) {
                return newImages; // Out of bounds
            }

            // Swap elements
            [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];

            return newImages;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const missingFields = [];
        if (!formData.name?.trim()) missingFields.push(t('animalFormUI.nameDashboardTab'));
        if (!formData.species?.trim()) missingFields.push(t('animalFormUI.speciesDashboardTab'));
        if (!formData.gender?.trim()) missingFields.push(t('animalFormUI.genderDashboardTab'));
        if (!formData.status?.trim()) missingFields.push(t('animalFormUI.statusDashboardTab'));
        if (formData.quarantineDetails?.status && formData.quarantineDetails.status !== 'None' && !formData.quarantineDetails?.startDate) missingFields.push(t('animalFormUI.quarantineStartDateHealthTab'));

        if (missingFields.length > 0) {
            showModalMessage(t('common.requiredFieldsMissing'), t('common.pleaseFillRequiredFields', { fields: missingFields.join('\n· ') }));
            setLoading(false);
            return;
        }

        // Persist an in-progress measurement on Save as well (not only when the
        // "Add measurement" button is clicked), unless it duplicates an already-saved
        // record (same date + weight).
        let growthRecordsToSave = parseJsonArrayField(formData.growthRecords) || [];
        if (newMeasurement.date && newMeasurement.weight) {
            const isDuplicate = growthRecordsToSave.some(
                (rec) => rec.date === newMeasurement.date && String(rec.weight) === String(newMeasurement.weight)
            );
            if (!isDuplicate) {
                const newRecord = {
                    id: Date.now().toString(),
                    date: newMeasurement.date,
                    weight: newMeasurement.weight,
                    length: newMeasurement.length || null,
                    height: newMeasurement.height || null,
                    chestGirth: newMeasurement.chestGirth || null,
                    bcs: newMeasurement.bcs || null,
                    notes: newMeasurement.notes || ''
                };
                growthRecordsToSave = [...growthRecordsToSave, newRecord];
                setFormData(prev => ({
                    ...prev,
                    growthRecords: growthRecordsToSave,
                    measurementUnits: measurementUnits
                }));
                setNewMeasurement({ date: new Date().toISOString().substring(0, 10), weight: '', length: '', height: '', chestGirth: '', bcs: '', notes: '' });
            }
        }

        const method = animalToEdit ? 'put' : 'post';
        // Relative path only onSave (handleSaveAnimal) calls apiClient, whose baseURL already
        // includes API_BASE_URL, so prefixing it here too caused a double /api/api/... 404.
        const url = animalToEdit ? `/animals/${animalToEdit.id_public}` : `/animals`;

        try {
            const newImagesToUpload = galleryImages.filter(img => img.file);
            const existingImageUrls = galleryImages.filter(img => !img.file).map(img => img.url);

            const uploadPromises = newImagesToUpload.map(img => {
                const fd = new FormData();
                fd.append('file', img.file);
                fd.append('type', 'animal');
                return uploadIfOnline(() => apiClient.post(`/upload`, fd, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })).then(res => ({ id: img.id, ...res }));
            });

            const uploadedImages = await Promise.all(uploadPromises);
            const photoSkipped = uploadedImages.some(img => img.skipped);
            const uploadedUrlMap = new Map(uploadedImages.map(img => [img.id, img.url]));

            const finalImageUrls = galleryImages.map(img => {
                return img.file ? uploadedUrlMap.get(img.id) : img.url;
            }).filter(Boolean);

            const primaryImageUrl = finalImageUrls[0] || null;
            const extraImages = finalImageUrls.slice(1);

            const payloadToSave = { ...formData, growthRecords: growthRecordsToSave };
            payloadToSave.imageUrl = primaryImageUrl;
            payloadToSave.photoUrl = primaryImageUrl;
            payloadToSave.extraImages = extraImages;

            // isPlannedMating/isInMating/isPregnant/isNursing are auto-computed from Litter records
            // (see reproStatusSync.js) and must not be resent from this form's stale load-time
            // snapshot on every unrelated save that silently clobbers the litter-synced truth.
            // Only send them when the user explicitly enabled the Manual Override in the Breeding tab.
            if (!reproductiveStateOverride) {
                delete payloadToSave.isPlannedMating;
                delete payloadToSave.isInMating;
                delete payloadToSave.isPregnant;
                delete payloadToSave.isNursing;
            }

            // isQuarantine is derived from quarantineDetails' status + start/end dates; isInTreatment
            // is derived from active medications/critical conditions (see medicalStatus.js) neither
            // is set directly. The backend recomputes both authoritatively on save regardless, but we
            // send them here too so the Health tab and AnimalList dashboards reflect the change immediately.
            payloadToSave.isQuarantine = isStatusPeriodActive(payloadToSave.quarantineDetails);
            payloadToSave.isInTreatment = computeIsInTreatment({ medications: payloadToSave.medications, medicalConditions: payloadToSave.medicalConditions });
            // healthStatus is likewise derived (see calculateHealthStatus/computeHealthStatus) the
            // backend recomputes it on save, but sending it keeps the optimistic UI in sync too.
            payloadToSave.healthStatus = calculateHealthStatusShared({ ...payloadToSave, healthStatusOverride }).calculatedStatus;

            // Add manual pedigree data
            if (Object.keys(mpEditForm).length > 0) {
                payloadToSave.manualPedigree = mpEditForm;
            }

            // Serialize array fields that the backend schema stores as a JSON string.
            // NOTE: Most array fields (growthRecords, vaccinations, milestones, breedingRecords, etc.)
            // are real Mongoose embedded-array schemas on the backend and must be sent as actual
            // arrays, NOT JSON strings, or `findOneAndUpdate` with runValidators will throw a
            // "Cast to embedded failed" error. Only `identifiers` is stored as a String column.
            const arrayFields = ['identifiers'];

            arrayFields.forEach(field => {
                if (Array.isArray(payloadToSave[field]) && payloadToSave[field].length > 0) {
                    payloadToSave[field] = JSON.stringify(payloadToSave[field]);
                } else if (Array.isArray(payloadToSave[field]) && payloadToSave[field].length === 0) {
                    payloadToSave[field] = null; // Send null for empty arrays
                }
            });


            if (galleryImages.length === 0) {
                payloadToSave.imageUrl = null;
                payloadToSave.photoUrl = null;
                payloadToSave.extraImages = [];
            }

            const payloadForRequest = animalToEdit
                ? buildChangedSaveFields(payloadToSave, initialFormDataRef.current || {})
                : payloadToSave;

            if (animalToEdit && Object.keys(payloadForRequest).length === 0) {
                if (photoSkipped) showModalMessage(t('offline.photoSkippedTitle'), t('offline.needsConnection'));
                else showModalMessage(t('common.noChangesToSave'), t('common.noEditsToSave'));
                setLoading(false);
                return;
            }

            // What this form fills in by itself (defaults, the calculated health status, the photo) is
            // no change by the user; the admin screen lists every difference with this snapshot.
            const untouched = { ...initialFormDataRef.current, ...untouchedBreedingRef.current };
            untouched.healthStatus = calculateHealthStatusShared(untouched).calculatedStatus;
            untouched.imageUrl = untouched.photoUrl = animalToEdit?.imageUrl || animalToEdit?.photoUrl || null;
            const saveResponse = await onSave(method, url, payloadForRequest, untouched);

            // Persist any brand-new appearance values into the user's per-species dropdown
            // lists, so they're offered as suggestions next time (fire-and-forget never
            // blocks the save).
            APPEARANCE_DROPDOWN_FIELDS.forEach(field => {
                const trimmedValue = formData[field]?.trim();
                const existingOptions = appearanceOptionsMap[field] || [];
                if (trimmedValue && !existingOptions.some(opt => opt.toLowerCase() === trimmedValue.toLowerCase())) {
                    apiClient.post(`/appearance-options`, {
                        species: formData.species, field, value: trimmedValue
                    })
                        .catch(err => console.error(`[ComboBox] Failed to save new ${field} option:`, err));
                }
            });

            // Manually-picked Contacts with no linked CTUID aren't matched automatically by CTUID,
            // so record the assignment directly on the Contact so the animal shows under their
            // Owned/Bred Animals tabs and fully unassign a contact that no longer holds either role.
            const savedAnimalIdPublic = animalToEdit?.id_public
                || saveResponse?.data?.animal?.id_public
                || saveResponse?.data?.data?.id_public
                || saveResponse?.data?.id_public;
            if (savedAnimalIdPublic) {
                const affectedContactIds = new Set([
                    initialBreederContactIdRef.current,
                    initialOwnerContactIdRef.current,
                    breederContactId,
                    ownerContactId,
                ].filter(Boolean));

                const ops = Array.from(affectedContactIds).map(contactId => {
                    const isBreeder = breederContactId === contactId;
                    const isOwner = ownerContactId === contactId;
                    if (isBreeder && isOwner) {
                        return apiClient.post(`/contacts/${contactId}/assign-animal`, { animalId_public: savedAnimalIdPublic, role: 'both' });
                    } else if (isBreeder) {
                        return apiClient.post(`/contacts/${contactId}/assign-animal`, { animalId_public: savedAnimalIdPublic, role: 'breeder' });
                    } else if (isOwner) {
                        return apiClient.post(`/contacts/${contactId}/assign-animal`, { animalId_public: savedAnimalIdPublic, role: 'keeper' });
                    }
                    // No longer breeder or owner for this contact remove the assignment entirely.
                    return apiClient.delete(`/contacts/${contactId}/assign-animal/${savedAnimalIdPublic}`);
                });
                await Promise.all(ops.map(p => p.catch(err => console.error('[assign-animal] Failed to sync contact assignment:', err))));

                initialBreederContactIdRef.current = breederContactId;
                initialOwnerContactIdRef.current = ownerContactId;
            }

            if (!animalToEdit) {
                window.dispatchEvent(new Event('animals-changed'));
                if (!photoSkipped) showModalMessage(...(saveResponse?.queued ? [t('offline.savedOfflineTitle'), t('offline.savedOffline')] : [t('common.success'), t('common.animalAdded', { name: formData.name })]));
            }
            if (photoSkipped) showModalMessage(t('offline.photoSkippedTitle'), t('offline.photoSkipped'));
            if (submitModeRef.current === 'addAnother' && onSaveAndAddAnother) {
                submitModeRef.current = 'close';
                onSaveAndAddAnother();
            } else {
                onCancel();
            }
        } catch (error) {
            console.error('Animal Save Error:', JSON.stringify(error.response?.data ?? { message: error.message }, null, 2));
            showModalMessage(t('common.error'), error.response?.data?.message || t(animalToEdit ? 'common.failedToUpdateAnimal' : 'common.failedToAddAnimal'));
        } finally {
            setLoading(false);
        }
    };

    const TABS = [
        { id: 'dashboard', label: t('animalDetail.tabs.dashboard'), icon: Info },
        { id: 'identification', label: t('animalDetail.tabs.identification'), icon: Hash },
        { id: 'appearance', label: t('animalDetail.tabs.appearance'), icon: Palette },
        { id: 'health', label: t('animalDetail.tabs.health'), icon: HeartPulse },
        { id: 'care', label: t('animalDetail.tabs.care'), icon: Droplets },
        { id: 'behavior', label: t('animalDetail.tabs.behavior'), icon: Brain },
        { id: 'breeding', label: t('animalDetail.tabs.breeding'), icon: Users },
        { id: 'pedigree', label: t('animalDetail.tabs.pedigree'), icon: Dna },
        { id: 'gallery', label: t('animalDetail.tabs.gallery'), icon: Images },
        { id: 'timeline', label: t('animalDetail.tabs.timeline'), icon: Clock },
        { id: 'records', label: t('animalDetail.tabs.records'), icon: FileText },
    ];
    // Tabs the user chose to hide for this species stay out of the tab bar entirely; Customize is
    // always appended last so there's always a way back in to re-enable them.
    const isLiteForm = Array.isArray(tabsOverride);

    // `tabs` (optional) trims further and may relabel. Lite passes Dashboard/Gallery/Pedigree
    // plus the health tab relabelled 'Records' that's where the vet-visit/medication/
    // vaccination/deworming/condition/allergy editors already live, so Lite reuses them rather
    // than duplicating the UI. See LiteAnimalFormModal.jsx.
    const tabOverrides = (tabsOverride || []).map(t => (typeof t === 'string' ? { id: t } : t));
    const visibleTabs = [
        ...TABS.filter(tab => MANDATORY_TABS.includes(tab.id) || !isTabHidden(tab.id)),
        { id: 'customize', label: t('animalDetail.tabs.customize'), icon: Settings },
    ]
        .filter(t => !tabsOverride || tabOverrides.some(o => o.id === t.id))
        .map(tab => {
            const o = tabOverrides.find(x => x.id === tab.id);
            const label = o?.label?.toLowerCase() === 'records' ? t('animalDetail.tabs.records') : o?.label;
            return label ? { ...tab, label } : tab;
        });

    // Species template: prefer the real Species collection category (covers custom species too),
    // falling back to the static category map for species not present in speciesOptions yet.
    const speciesCategory = (speciesOptions || []).find(s => s.name === formData.species)?.category || getSpeciesCategory(formData.species);
    // The server refuses these changes from a co-owner too, see MANAGER_FIELDS in the backend.
    const isCoOwner = !!animalToEdit?.isCoOwner;
    const hiddenField = (field) => isFieldHiddenForSpecies(field, formData.species, speciesCategory);
    const fieldLabel = (field, def) => getFieldLabel(field, formData.species, def, speciesCategory);
    const careFieldLabel = (field, def, translationKey) => {
        const label = fieldLabel(field, def);
        return label === def ? t(`animalDetail.care.${translationKey}`) : label;
    };
    const appearanceFieldKeys = {
        Color: 'color',
        Morph: 'morph',
        Markings: 'markings',
        'Scale Pattern': 'scalePattern',
        'Plumage Pattern': 'plumagePattern',
        'Skin Pattern': 'skinPattern',
        Coat: 'coat',
        'Coat Type': 'coat',
        Scalation: 'scalation',
        Plumage: 'plumage',
        Skin: 'skin',
        Coloring: 'coloring',
        Earset: 'earset',
        'Eye Color': 'eyeColor',
        Body: 'body',
        'Body Girth': 'bodyGirth',
        'Life Stage': 'lifeStage',
    };
    const identificationFieldKeys = {
        Breed: 'breed',
        Subspecies: 'subspecies',
        'Colony ID': 'colonyId',
        'Hive ID': 'hiveId',
    };
    const localizedAppearanceFieldLabel = (field, def) => {
        const label = fieldLabel(field, def);
        const key = appearanceFieldKeys[label];
        return key ? t(`animalDetail.appearance.fields.${key}`) : label;
    };
    const localizedIdentificationFieldLabel = (field, def) => {
        const label = fieldLabel(field, def);
        const key = identificationFieldKeys[label];
        return key ? t(`animalDetail.identification.${key}`) : label;
    };
    const healthStatusKeys = {
        Healthy: 'healthy',
        Monitoring: 'monitoring',
        Concern: 'concern',
        Critical: 'critical',
    };
    const localizedHealthStatus = (status) => {
        const key = healthStatusKeys[status];
        return key ? t(`animalDetail.healthStatuses.${key}`) : status;
    };
    const quarantineTypeKeys = {
        'Preventive - New Arrival': 'newArrival',
        'Preventive - Intake': 'intake',
        'Medical - Illness/URI': 'illness',
        'Medical - Contagious Disease': 'contagiousDisease',
        'Medical - Recovery': 'recovery',
        'Behavioral - Aggression': 'aggression',
        'Behavioral - Fear/Stress': 'fearStress',
        Other: 'other',
    };
    const localizedQuarantineType = (type) => {
        const key = quarantineTypeKeys[type];
        return key ? t(`health.quarantineTypes.${key}`) : type;
    };
    const localizedHealthFactor = (factor) => {
        let match = factor.match(/^Active quarantine: (.+)$/);
        if (match) {
            return t('animalForm.health.factors.activeQuarantine', { type: localizedQuarantineType(match[1]) });
        }
        match = factor.match(/^(Quarantine|Isolation) status$/);
        if (match) {
            const status = match[1] === 'Quarantine' ? t('health.quarantine') : t('health.isolation');
            return t('animalForm.health.factors.quarantineStatus', { status });
        }
        match = factor.match(/^Under treatment: (.*)$/);
        if (match) return t('animalForm.health.factors.underTreatment', { reason: match[1] });
        if (factor === 'Currently under treatment') return t('animalForm.health.factors.currentlyUnderTreatment');
        match = factor.match(/^(\d+) active medication\(s\)$/);
        if (match) return t('animalForm.health.factors.activeMedications', { count: Number(match[1]) });
        match = factor.match(/^(\d+) medical condition\(s\)$/);
        if (match) return t('animalForm.health.factors.medicalConditions', { count: Number(match[1]) });
        match = factor.match(/^Multiple allergies \((\d+)\)$/);
        if (match) return t('animalForm.health.factors.multipleAllergies', { count: Number(match[1]) });
        return factor;
    };
    const hideableSectionLabelKeys = {
        'Identification Numbers': 'animalDetail.identification.identificationNumbers',
        Classification: 'animalDetail.identification.classification',
        Origin: 'animalDetail.identification.origin',
        Tags: 'animalDetail.identification.tags',
        Appearance: 'animalForm.appearance.title',
        'Genetic Info': 'animalForm.appearance.geneticInfo',
        'Life Stage': 'animalDetail.appearance.fields.lifeStage',
        'Measurements & Growth Tracking': 'animalForm.appearance.measurements.title',
        'Active Medical Records': 'animalDetail.health.activeMedicalRecords',
        'Preventive Care': 'animalForm.health.preventiveCare.title',
        'Health Clearances & Screening': 'animalDetail.health.healthClearancesAndScreening',
        'Procedures & Diagnostics': 'animalDetail.health.proceduresAndDiagnostics',
        'Veterinary Care': 'animalDetail.health.veterinaryCare',
        'End of Life': 'animalForm.health.endOfLife.title',
    };
    const localizedHideableSectionLabel = (label, id) => {
        const key = hideableSectionLabelKeys[label];
        return key ? t(key) : t(`animals.form.sec.${id}`, { defaultValue: label });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-0 sm:p-4 z-[80] backdrop-blur-sm">
            <AssignContactModal
                isOpen={assignModalOpen}
                onClose={() => setAssignModalOpen(false)}
                onSelect={handleSelectContact}
                target={assignModalTarget}
                API_BASE_URL={API_BASE_URL}
                authToken={authToken}
                userProfile={userProfile}
            />
            <form onSubmit={handleSubmit} className="bg-[#e1f2f5] dark:bg-dark-card-bg rounded-none sm:rounded-xl shadow-2xl w-full max-w-7xl h-full sm:h-[95vh] flex flex-col">
                {/* Header */}
                <div className="p-3 sm:p-6 border-b border-gray-300 dark:border-dark-border flex-shrink-0">
                    <h2 className="text-lg sm:text-3xl font-bold text-gray-800 dark:text-dark-text flex items-center justify-between">
                        <span className="flex items-center">
                            <PlusCircle size={20} className="inline mr-2 text-primary" />
                            {localizedFormTitle}
                            {ANIMAL_FORM_TAB_INFO[activeTab] && (
                                // No lessonId here on purpose this is an open, unsaved edit form, and the
                                // Help Center link would navigate away via react-router and abandon in-progress edits.
                                // The read-only view modals can link to the related article instead.
                                <InfoButton title={t(`animalDetail.tabs.${ANIMAL_FORM_TAB_INFO[activeTab].titleKey}`)} className="ml-2">
                                    <p>{t(`animalForm.tabInfo.${activeTab}`)}</p>
                                </InfoButton>
                            )}
                        </span>
                        <button type="button" onClick={onCancel} className="text-gray-500 dark:text-dark-text-muted hover:text-gray-700 transition duration-150 p-2 rounded-lg" title={t('animalForm.cancel')}>
                            <X size={22} />
                        </button>
                    </h2>
                </div>

                {isCoOwner && <p className="flex-shrink-0 px-3 sm:px-6 py-2 text-sm border-b border-gray-300 dark:border-dark-border text-gray-800 dark:text-dark-text">{t('shared.formNotice')}</p>}
                {/* Tabs */}
                <div className="bg-[#e1f2f5] dark:bg-dark-card-bg z-10 border-b border-gray-300 dark:border-dark-border px-3 sm:px-6 py-2">
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {visibleTabs.map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-shrink-0 px-3 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded border-2 transition-colors ${activeTab === tab.id ? 'bg-page-bg text-black border-gray-300 dark:border-dark-border' : 'bg-white dark:bg-dark-card-bg text-gray-600 dark:text-dark-text-secondary hover:text-gray-800 dark:hover:text-dark-text border-gray-300 dark:border-dark-border'}`}
                                title={tab.label}
                            >
                                {React.createElement(tab.icon, { size: 15, className: `inline-block align-middle flex-shrink-0 mr-1 ${tab.color || ''}` })}
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
                {/* Scrollable Content Area */}
                <div className="flex-1 overflow-y-auto">
                    {/* Tab Content */}
                    <div className="p-3 sm:p-6">
                        {activeTab === 'dashboard' && ( // DASHBOARD
                            <div className="space-y-4">
                            <div className="flex flex-col md:flex-row gap-4">
                                {/* Left Column: Image Upload */}
                                <div className="w-full md:w-1/4 flex-shrink-0 flex flex-col gap-2">
                                    {(() => {
                                        const mainImage = galleryImages[0];
                                        const thumbnailImages = galleryImages.slice(1, 4);
                                        return (
                                            <>
                                                <div className="aspect-square bg-gray-100 dark:bg-dark-surface rounded-lg flex items-center justify-center overflow-hidden border border-gray-300 dark:border-dark-border relative group">
                                                    {mainImage ? (
                                                        <img src={mainImage.url} alt={t('animals.form.mainAnimal')} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="text-gray-400 dark:text-dark-text-muted flex flex-col items-center gap-2">
                                                            <Camera size={48} />
                                                            <span className="text-sm">{t('animalForm.noImage')}</span>
                                                        </div>
                                                    )}
                                                    {mainImage && (
                                                        <button type="button" onClick={() => deleteImage(mainImage.id)} className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="grid grid-cols-4 gap-2">
                                                    {thumbnailImages.map(img => (
                                                        <button key={img.id} type="button" onClick={() => setAsPrimaryImage(img.id)} className="aspect-square rounded-md overflow-hidden border-2 border-gray-300 dark:border-dark-border relative group focus:outline-none focus:ring-2 focus:ring-primary">
                                                            <img src={img.url} alt={t('animals.form.thumbnail')} className="w-full h-full object-cover" />
                                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" title={t('animalForm.setAsPrimary')}>
                                                                <Star size={20} className="text-white" />
                                                            </div>
                                                        </button>
                                                    ))}
                                                    {Array.from({ length: Math.max(0, 3 - thumbnailImages.length) }).map((_, i) => (
                                                        <div key={`placeholder-${i}`} className="aspect-square bg-gray-100 dark:bg-dark-surface rounded-md border-2 border-gray-300 dark:border-dark-border" />
                                                    ))}
                                                    <label className="aspect-square bg-gray-100 dark:bg-dark-surface rounded-md flex items-center justify-center text-gray-400 dark:text-dark-text-muted border-2 border-dashed border-gray-300 dark:border-dark-border cursor-pointer hover:bg-gray-200 dark:hover:bg-dark-surface-hover hover:border-gray-400 dark:hover:border-dark-text-muted transition">
                                                        <PlusCircle size={24} />
                                                        <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
                                                    </label>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>

                                {/* Right Column: Identity Fields */}
                                <div className="w-full md:w-3/4 flex-1 flex flex-col gap-4">
                                    <div className="bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                                        <button type="button" onClick={() => toggleSection('identity')} className="w-full flex justify-between items-center text-left hover:bg-gray-100 dark:hover:bg-dark-surface-hover p-2 rounded transition-colors">
                                            <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.identity')}</h3>
                                            <div className="text-gray-700 dark:text-dark-text-secondary flex-shrink-0">
                                                {sectionsCollapsed.identity ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                                            </div>
                                        </button>
                                        {!sectionsCollapsed.identity && (
                                            <div className="mt-3 pt-3 border-t space-y-3">
                                                <ManagerOnly locked={isCoOwner}>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.prefix')}</label>
                                                        <input type="text" name="prefix" value={formData.prefix} onChange={handleChange}
                                                            className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.nameRequired')}</label>
                                                        <input type="text" name="name" value={formData.name} onChange={handleChange} required
                                                            className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.suffix')}</label>
                                                        <input type="text" name="suffix" value={formData.suffix} onChange={handleChange}
                                                            className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                                    </div>
                                                </div>
                                                </ManagerOnly>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <ManagerOnly locked={isCoOwner}>
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.genderRequired')}</label>
                                                        <select name="gender" value={formData.gender} onChange={handleChange} required
                                                            className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary">
                                                            {GENDER_OPTIONS.map(g => <option key={g} value={g}>{t(`animalList.${g.toLowerCase()}`, { defaultValue: g })}</option>)}
                                                        </select>
                                                    </div>
                                                    </ManagerOnly>
                                                    <ManagerOnly locked={isCoOwner}>
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.dateOfBirth')}</label>
                                                        <DatePicker name="birthDate" value={formData.birthDate} onChange={handleChange} maxDate={new Date()}
                                                            className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                                    </div>
                                                    </ManagerOnly>
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.statusRequired')}</label>
                                                        <select name="status" value={formData.status} onChange={handleChange} required disabled={isCoOwner && SALE_STATUSES.includes(animalToEdit.status)}
                                                            className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary">
                                                            {STATUS_OPTIONS.map(s => {
                                                                const statusKey = { 'In Treatment': 'inTreatment', 'Grow-out': 'growout', Growout: 'growout' }[s] || s.toLowerCase();
                                                                return <option key={s} value={s} disabled={isCoOwner && SALE_STATUSES.includes(s)}>{t(`animalList.${statusKey}`, { defaultValue: s })}</option>;
                                                            })}
                                                        </select>
                                                    </div>
                                                    {isDeadStatus(formData.status) && (
                                                        <div>
                                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{formData.status === 'Culled' ? t('animalForm.culledDate') : t('animalForm.deceasedDate')}</label>
                                                            <input type="date" name="deceasedDate" value={formData.deceasedDate} onChange={handleChange}
                                                                className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                                        </div>
                                                    )}
                                                </div>
                                                {!isLiteForm && (
                                                <div className="md:col-span-3">
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.remarks')}</label>
                                                    <textarea name="remarks" value={formData.remarks} onChange={handleChange} rows="3"
                                                        className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary"
                                                        placeholder={t('animalForm.notesPlaceholder')} />
                                                </div>
                                                )}
                                            {canSeeProjects && (
                                                <div className="md:col-span-3">
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.about')}</label>
                                                    <textarea name="about" value={formData.about} onChange={handleChange} rows="3"
                                                        className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary"
                                                        placeholder={t('animalForm.notesPlaceholder')} />
                                                </div>
                                            )}
                                            </div>
                                        )}
                                    </div>

                                    {canSeeProjects && (
                                        <div className="bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                                            <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary flex items-center gap-1.5 mb-3">
                                                <Tag size={16} className="flex-shrink-0" /> {t('animalDetail.identification.projects')}
                                            </h3>
                                            <div className="flex flex-wrap gap-x-5 gap-y-2">
                                                {['Merle', 'Red & Rosette'].map(project => (
                                                    <label key={project} className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-dark-text-secondary cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={Array.isArray(formData.projects) && formData.projects.includes(project)}
                                                            onChange={(e) => {
                                                                setFormData(prev => {
                                                                    const currentProjects = Array.isArray(prev.projects) ? prev.projects : [];
                                                                    return {
                                                                        ...prev,
                                                                        projects: e.target.checked
                                                                            ? [...currentProjects.filter(item => item !== project), project]
                                                                            : currentProjects.filter(item => item !== project)
                                                                    };
                                                                });
                                                            }}
                                                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                                        />
                                                        <span>{project}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )}


                                    {/* Breeder & Keeper */}
                                    <div className="bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                                        <button type="button" onClick={() => toggleSection('breederOwner')} className="w-full flex justify-between items-center text-left hover:bg-gray-100 dark:hover:bg-dark-surface-hover p-2 rounded transition-colors">
                                            <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary flex items-center gap-1.5"><User size={16} />{t('animalForm.breederAndOwner')}</h3>
                                            <div className="text-gray-700 dark:text-dark-text-secondary flex-shrink-0">
                                                {sectionsCollapsed.breederOwner ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                                            </div>
                                        </button>
                                        {!sectionsCollapsed.breederOwner && (
                                            <ManagerOnly locked={isCoOwner}>
                                            <div className="mt-3 pt-3 border-t space-y-3">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="flex items-end gap-2">
                                                        <div className="flex-1">
                                                            <ContactDisplayField
                                                                label={t('animalForm.breeder')}
                                                                placeholder={t('animalForm.clickToAssignBreeder')}
                                                                value={breederInfo ? (breederInfo.breederName || breederInfo.personalName || breederInfo.id_public) : formData.manualBreederName}
                                                                onEdit={() => { setAssignModalTarget('breeder'); setAssignModalOpen(true); }}
                                                                locked={isCoOwner}
                                                            />
                                                        </div>
                                                        {(breederInfo || formData.manualBreederName) && (
                                                            <button type="button" onClick={() => clearContactSelection('breeder')} className="text-gray-500 dark:text-dark-text-muted hover:text-red-500 transition p-1 mb-1" title={t('animalForm.clearBreeder')}>
                                                                <X size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="flex items-end gap-2">
                                                        <div className="flex-1">
                                                            <ContactDisplayField
                                                                label={t('animalForm.owner')}
                                                                placeholder={t('animalForm.clickToAssignOwner')}
                                                                value={ownerInfo ? (ownerInfo.breederName || ownerInfo.personalName || ownerInfo.id_public) : formData.manualownerName}
                                                                onEdit={() => { setAssignModalTarget('owner'); setAssignModalOpen(true); }}
                                                                locked={isCoOwner}
                                                            />
                                                        </div>
                                                        {(ownerInfo || formData.manualownerName) && (
                                                            <button type="button" onClick={() => clearContactSelection('owner')} className="text-gray-500 dark:text-dark-text-muted hover:text-red-500 transition p-1 mb-1" title={t('animalForm.clearOwner')}>
                                                                <X size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="md:col-span-2">
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.coOwnershipDetails')}</label>
                                                        <textarea name="coOwnership" value={formData.coOwnership} onChange={handleChange} rows="2"
                                                            className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary"
                                                            placeholder={t('animalForm.coOwnershipPlaceholder')} />
                                                    </div>
                                                </div>
                                            </div>
                                            </ManagerOnly>
                                        )}
                                    </div>

                                    {/* Availability */}
                                    <div className="bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                                        <button type="button" onClick={() => toggleSection('availability')} className="w-full flex justify-between items-center text-left hover:bg-gray-100 dark:hover:bg-dark-surface-hover p-2 rounded transition-colors">
                                            <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.availability')}</h3>
                                            <div className="text-gray-700 dark:text-dark-text-secondary flex-shrink-0">
                                                {sectionsCollapsed.availability ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                                            </div>
                                        </button>
                                        {!sectionsCollapsed.availability && (
                                            <ManagerOnly locked={isCoOwner}>
                                            <div className="mt-3 pt-3 border-t space-y-3">
                                                {/* For Sale */}
                                                <div className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                                    <label className="flex items-center space-x-2">
                                                        <input type="checkbox" name="isForSale" checked={formData.isForSale} onChange={handleChange} className="form-checkbox h-4 w-4 text-primary rounded" />
                                                        <span className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.availableForSale')}</span>
                                                    </label>
                                                    {formData.isForSale && (
                                                        <div className="flex gap-2 pl-6">
                                                            {/* Pet / Breeder placement type */}
                                                            <select name="salePlacementType" value={formData.salePlacementType} onChange={handleChange} className="py-1.5 px-2 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs">
                                                                <option value="">{t('animalForm.placementType')}</option>
                                                                <option value="pet">{t('marketplace.pet', { defaultValue: 'Pet only' })}</option>
                                                                <option value="breeder">{t('marketplace.breeder', { defaultValue: 'Breeder only' })}</option>
                                                                <option value="petBreeder">{t('marketplace.petBreeder', { defaultValue: 'Pet & Breeder' })}</option>
                                                            </select>
                                                            <select name="salePriceCurrency" value={formData.salePriceCurrency} onChange={handleChange} className="py-1.5 px-2 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs">
                                                                <option value="USD">{t('animals.form.usd')}</option><option value="EUR">{t('animals.form.eur')}</option><option value="GBP">{t('animals.form.gbp')}</option><option value="CAD">{t('animals.form.cad')}</option><option value="AUD">{t('animals.form.aud')}</option><option value="Negotiable">{t('animalForm.negotiable')}</option>
                                                            </select>
                                                            <input type="number" name="salePriceAmount" value={formData.salePriceAmount} onChange={handleChange} disabled={formData.salePriceCurrency === 'Negotiable'} placeholder={t('animalForm.price')} className="flex-1 py-1.5 px-2 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs" />
                                                        </div>
                                                    )}
                                                    <p className="text-xs text-gray-500 dark:text-dark-text-muted mt-1">
                                                        {t('animalForm.publicMarketplaceInfo')}
                                                    </p>
                                                </div>
                                                {/* For Stud */}
                                                {!hiddenField('studFeeCurrency') && <div className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                                    <label className="flex items-center space-x-2">
                                                        <input type="checkbox" name="availableForBreeding" checked={formData.availableForBreeding} onChange={handleChange} className="form-checkbox h-4 w-4 text-primary rounded" />
                                                        <span className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.availableForStud')}</span>
                                                    </label>
                                                    {formData.availableForBreeding && (
                                                        <div className="flex gap-2 pl-6">
                                                            <select name="studFeeCurrency" value={formData.studFeeCurrency} onChange={handleChange} className="py-1.5 px-2 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs">
                                                                <option value="USD">{t('animals.form.usd')}</option><option value="EUR">{t('animals.form.eur')}</option><option value="GBP">{t('animals.form.gbp')}</option><option value="CAD">{t('animals.form.cad')}</option><option value="AUD">{t('animals.form.aud')}</option><option value="Negotiable">{t('animalForm.negotiable')}</option>
                                                            </select>
                                                            <input type="number" name="studFeeAmount" value={formData.studFeeAmount} onChange={handleChange} disabled={formData.studFeeCurrency === 'Negotiable'} placeholder={t('animalForm.fee')} className="flex-1 py-1.5 px-2 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs" />
                                                        </div>
                                                    )}
                                                </div>}
                                            </div>
                                            </ManagerOnly>
                                        )}
                                    </div>
                                </div>
                            </div>
                            {/* Lite only: the view modal's "Notes" card renders animal.remarks, so
                                surface the same field here as its own always-open block rather than
                                leaving it buried in the collapsible Identity section (whose collapsed
                                state persists to localStorage and can hide it indefinitely). The
                                Identity copy is suppressed in Lite so there's only one editor.
                                Sits below the Availability section on purpose - it used to be the
                                first block on the tab, above the image and identity fields. */}
                            {isLiteForm && (
                                <div className="bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.notes')}</label>
                                    <textarea name="remarks" value={formData.remarks} onChange={handleChange} rows="4"
                                        className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm focus:ring-primary focus:border-primary"
                                        placeholder={t('animalForm.notesPlaceholder')} />
                                </div>
                            )}
                            </div>
                        )}
                        {activeTab === 'identification' && (
                            <div className="space-y-4">
                                {/* Identification Numbers */}
                                {!isSectionHidden('identification', 'identificationNumbers') && (
                                <div className="bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                                    <button type="button" onClick={() => toggleSection('identificationNumbers')} className="w-full flex justify-between items-center text-left hover:bg-gray-100 dark:hover:bg-dark-surface-hover p-2 rounded transition-colors">
                                        <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary flex items-center gap-1.5"><Hash size={16} className="flex-shrink-0" /> {t('animalDetail.identification.identificationNumbers')}</h3>
                                        <div className="text-gray-700 dark:text-dark-text-secondary flex-shrink-0">
                                            {sectionsCollapsed.identificationNumbers ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                                        </div>
                                    </button>
                                    {!sectionsCollapsed.identificationNumbers && (
                                        <ManagerOnly locked={isCoOwner}>
                                        <div className="mt-3 pt-3 border-t space-y-3">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.identification.breederAssignedId')}</label>
                                                <input type="text" name="breederAssignedId" value={formData.breederAssignedId || ''} onChange={handleChange}
                                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                            </div>
                                            {!hiddenField('microchipNumber') && <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.identification.microchipNumber')}</label>
                                                <input type="text" name="microchipNumber" value={formData.microchipNumber || ''} onChange={handleChange}
                                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                            </div>}
                                            {!hiddenField('pedigreeRegistrationId') && <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.identification.pedigreeRegistrationId')}</label>
                                                <input type="text" name="pedigreeRegistrationId" value={formData.pedigreeRegistrationId || ''} onChange={handleChange}
                                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                            </div>}
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{localizedIdentificationFieldLabel('colonyId', 'Colony ID')}</label>
                                                <input type="text" name="colonyId" value={formData.colonyId || ''} onChange={handleChange}
                                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                            </div>
                                            {!hiddenField('tattooId') && <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.identification.tattooId')}</label>
                                                <input type="text" name="tattooId" value={formData.tattooId || ''} onChange={handleChange}
                                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                            </div>}
                                            {!hiddenField('ringId') && <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.identification.ringId')}</label>
                                                <input type="text" name="ringId" value={formData.ringId || ''} onChange={handleChange}
                                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                            </div>}
                                            {!hiddenField('eartagNumber') && <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.identification.earTag')}</label>
                                                <input type="text" name="eartagNumber" value={formData.eartagNumber || ''} onChange={handleChange}
                                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                            </div>}
                                        </div>
                                        {/* Additional Identifiers */}
                                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-dark-border">
                                            <h4 className="text-sm font-semibold text-gray-600 dark:text-dark-text-secondary mb-2">{t('animalForm.identification.additionalIdentifiers')}</h4>
                                            {(formData.identifiers || []).filter(Boolean).map((identifier, index) => (
                                                <div key={index} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-2 p-2 bg-white dark:bg-dark-card-bg border rounded-md">
                                                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        <div className="border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text px-2 py-1 bg-gray-50 dark:bg-dark-surface min-w-0">
                                                            <span className="block text-[10px] uppercase tracking-wide text-gray-400 dark:text-dark-text-muted">{t('animalForm.identification.title')}</span>
                                                            <span className="block text-sm text-gray-700 dark:text-dark-text-secondary truncate">{identifier.title}</span>
                                                        </div>
                                                        <div className="border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text px-2 py-1 bg-gray-50 dark:bg-dark-surface min-w-0">
                                                            <span className="block text-[10px] uppercase tracking-wide text-gray-400 dark:text-dark-text-muted">{t('animalForm.identification.value')}</span>
                                                            <span className="block text-sm text-gray-700 dark:text-dark-text-secondary truncate">{identifier.value}</span>
                                                        </div>
                                                    </div>
                                                    <button type="button" onClick={() => removeIdentifier(index)} className="p-1 text-red-500 hover:text-red-700 self-end sm:self-center shrink-0">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 bg-white dark:bg-dark-card-bg border border-dashed rounded-md">
                                                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="block text-[10px] uppercase tracking-wide text-gray-400 dark:text-dark-text-muted mb-0.5">{t('animalForm.identification.title')}</label>
                                                        <input
                                                            type="text"
                                                            placeholder={t('animalForm.identification.titlePlaceholder')}
                                                            value={newIdentifier.title}
                                                            onChange={(e) => setNewIdentifier({ ...newIdentifier, title: e.target.value })}
                                                            className="w-full text-sm p-1.5 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] uppercase tracking-wide text-gray-400 dark:text-dark-text-muted mb-0.5">{t('animalForm.identification.value')}</label>
                                                        <input
                                                            type="text"
                                                            placeholder={t('animalForm.identification.valuePlaceholder')}
                                                            value={newIdentifier.value}
                                                            onChange={(e) => setNewIdentifier({ ...newIdentifier, value: e.target.value })}
                                                            className="w-full text-sm p-1.5 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                        />
                                                    </div>
                                                </div>
                                                <button type="button" onClick={addIdentifier} className="p-1 text-green-600 dark:text-green-400 hover:text-green-700 self-end sm:self-center shrink-0">
                                                    <PlusCircle size={20} />
                                                </button>
                                            </div>
                                        </div>
                                        </div>
                                        </ManagerOnly>
                                    )}
                                </div>
                                )}

                                {/* Classification */}
                                {!isSectionHidden('identification', 'classification') && (
                                <div className="bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                                    <button type="button" onClick={() => toggleSection('classification')} className="w-full flex justify-between items-center text-left hover:bg-gray-100 dark:hover:bg-dark-surface-hover p-2 rounded transition-colors">
                                        <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary flex items-center gap-1.5"><FolderOpen size={16} className="flex-shrink-0" /> {t('animalDetail.identification.classification')}</h3>
                                        <div className="text-gray-700 dark:text-dark-text-secondary flex-shrink-0">
                                            {sectionsCollapsed.classification ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                                        </div>
                                    </button>
                                    {!sectionsCollapsed.classification && (
                                        <div className="mt-3 pt-3 border-t space-y-3">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.identification.species')}</label>
                                                <input type="text" value={getLocalizedSpeciesName(formData.species)} disabled
                                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-gray-100 dark:bg-dark-surface text-gray-600 dark:text-dark-text-secondary" />
                                                <p className="text-xs text-gray-500 dark:text-dark-text-muted mt-1">{t('animalForm.identification.speciesLocked')}</p>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{localizedIdentificationFieldLabel('breed', 'Breed')}</label>
                                                <input type="text" name="breed" value={formData.breed || ''} onChange={handleChange}
                                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                            </div>
                                            {!hiddenField('strain') && <div className="md:col-span-2">
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.identification.strain')}</label>
                                                <input type="text" name="strain" value={formData.strain || ''} onChange={handleChange}
                                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary"
                                                    placeholder={t('animalForm.identification.strainPlaceholder')} />
                                            </div>}
                                        </div>
                                        </div>
                                    )}
                                </div>
                                )}

                                {/* Origin */}
                                {!hiddenField('origin') && !isSectionHidden('identification', 'origin') && (
                                <div className="bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                                    <button type="button" onClick={() => toggleSection('origin')} className="w-full flex justify-between items-center text-left hover:bg-gray-100 dark:hover:bg-dark-surface-hover p-2 rounded transition-colors">
                                        <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary flex items-center gap-1.5"><Globe size={16} className="flex-shrink-0" /> {t('animalDetail.identification.origin')}</h3>
                                        <div className="text-gray-700 dark:text-dark-text-secondary flex-shrink-0">
                                            {sectionsCollapsed.origin ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                                        </div>
                                    </button>
                                    {!sectionsCollapsed.origin && (
                                        <div className="mt-3 pt-3 border-t space-y-3">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.identification.origin')}</label>
                                            <select name="origin" value={formData.origin || ''} onChange={handleChange}
                                                className="block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary">
                                                <option value="">{t('animalForm.identification.selectOrigin')}</option>
                                                <option value="Captive-bred">{t('animalDetail.identification.origins.captiveBred')}</option>
                                                <option value="Wild-caught">{t('animalDetail.identification.origins.wildCaught')}</option>
                                                <option value="Rescue">{t('animalDetail.identification.origins.rescue')}</option>
                                            </select>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mt-2">{t('animalDetail.identification.conservationStatus')}</label>
                                            <select name="conservationStatus" value={formData.conservationStatus || 'Not Evaluated'} onChange={handleChange}
                                                className="block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm focus:ring-primary focus:border-primary">
                                                <option value="Not Evaluated">{t('animalDetail.identification.conservationStatuses.notEvaluated')}</option>
                                                <option value="Data Deficient">{t('animalDetail.identification.conservationStatuses.dataDeficient')}</option>
                                                <option value="Least Concern">{t('animalDetail.identification.conservationStatuses.leastConcern')}</option>
                                                <option value="Near Threatened">{t('animalDetail.identification.conservationStatuses.nearThreatened')}</option>
                                                <option value="Vulnerable">{t('animalDetail.identification.conservationStatuses.vulnerable')}</option>
                                                <option value="Endangered">{t('animalDetail.identification.conservationStatuses.endangered')}</option>
                                                <option value="Critically Endangered">{t('animalDetail.identification.conservationStatuses.criticallyEndangered')}</option>
                                                <option value="Extinct in the Wild">{t('animalDetail.identification.conservationStatuses.extinctInTheWild')}</option>
                                                <option value="Extinct">{t('animalDetail.identification.conservationStatuses.extinct')}</option>
                                            </select>
                                        </div>
                                    )}
                                </div>
                                )}

                                {/* Tags */}
                                {!isSectionHidden('identification', 'tags') && (
                                <div className="bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                                    <button type="button" onClick={() => toggleSection('tags')} className="w-full flex justify-between items-center text-left hover:bg-gray-100 dark:hover:bg-dark-surface-hover p-2 rounded transition-colors">
                                        <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary flex items-center gap-1.5"><Tag size={16} className="flex-shrink-0" /> {t('animalDetail.identification.tags')}</h3>
                                        <div className="text-gray-700 dark:text-dark-text-secondary flex-shrink-0">
                                            {sectionsCollapsed.tags ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                                        </div>
                                    </button>
                                    {!sectionsCollapsed.tags && (
                                        <ManagerOnly locked={isCoOwner}>
                                        <div className="mt-3 pt-3 border-t space-y-3">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animalForm.identification.tagsDescription')}</label>
                                            <input type="text" placeholder={t('animalForm.identification.tagsPlaceholder')} value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); const trimmed = tagInput.trim(); if (trimmed && !formData.tags.includes(trimmed)) { setFormData({ ...formData, tags: [...formData.tags, trimmed] }); setTagInput(''); } } else if (e.key === 'Backspace' && !tagInput && formData.tags.length > 0) { setFormData({ ...formData, tags: formData.tags.slice(0, -1) }); } }} onBlur={() => { const trimmed = tagInput.trim(); if (trimmed && !formData.tags.includes(trimmed)) { setFormData({ ...formData, tags: [...formData.tags, trimmed] }); setTagInput(''); } }} className="block w-full p-2 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                            {formData.tags.length > 0 && (
                                                <div className="mt-2 flex flex-wrap gap-2">
                                                    {formData.tags.map((tag, idx) => (
                                                        <span key={idx} className="inline-flex items-center bg-primary dark:bg-dark-primary text-black text-xs font-semibold px-3 py-1 rounded-full">
                                                            {tag}
                                                            <button type="button" onClick={() => { const newTags = formData.tags.filter((_, i) => i !== idx); setFormData({ ...formData, tags: newTags }); }} className="ml-2 text-black hover:text-gray-600 dark:hover:text-dark-text-secondary"><Trash2 size={12} /></button>
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        </ManagerOnly>
                                    )}
                                </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'appearance' && (
                            <div className="space-y-6">
                                {!isSectionHidden('appearance', 'appearance') && (
                                <FormSection locked={isCoOwner} title={t('animalForm.appearance.title')} icon={<Palette size={16} />} initiallyOpen>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{localizedAppearanceFieldLabel('color', 'Color')}</label>
                                            <ComboBoxField
                                                value={formData.color || ''}
                                                onChange={(v) => setFormData(p => ({ ...p, color: v }))}
                                                options={appearanceOptionsMap.color}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{localizedAppearanceFieldLabel('markings', 'Markings')}</label>
                                            <ComboBoxField
                                                value={formData.markings || ''}
                                                onChange={(v) => setFormData(p => ({ ...p, markings: v }))}
                                                options={appearanceOptionsMap.markings}
                                                placeholder={t('animalForm.appearance.placeholders.markings')}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{localizedAppearanceFieldLabel('coat', 'Coat Type')}</label>
                                            <ComboBoxField
                                                value={formData.coat || ''}
                                                onChange={(v) => setFormData(p => ({ ...p, coat: v }))}
                                                options={appearanceOptionsMap.coat}
                                                placeholder={t('animalForm.appearance.placeholders.coat')}
                                            />
                                        </div>
                                        {(formData.species === 'Rat' || formData.species === 'Fancy Rat') && (
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{localizedAppearanceFieldLabel('earset', 'Earset')}</label>
                                                <ComboBoxField
                                                    value={formData.earset || ''}
                                                    onChange={(v) => setFormData(p => ({ ...p, earset: v }))}
                                                    options={appearanceOptionsMap.earset}
                                                    placeholder={t('animalForm.appearance.placeholders.earset')}
                                                />
                                            </div>
                                        )}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{localizedAppearanceFieldLabel('eyeColor', 'Eye Color')}</label>
                                            <ComboBoxField
                                                value={formData.eyeColor || ''}
                                                onChange={(v) => setFormData(p => ({ ...p, eyeColor: v }))}
                                                options={appearanceOptionsMap.eyeColor}
                                                placeholder={t('animalForm.appearance.placeholders.eyeColor')}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{localizedAppearanceFieldLabel('body', 'Body')}</label>
                                            <ComboBoxField
                                                value={formData.body || ''}
                                                onChange={(v) => setFormData(p => ({ ...p, body: v }))}
                                                options={appearanceOptionsMap.body}
                                                placeholder={t('animalForm.appearance.placeholders.body')}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.carrierTraits')}</label>
                                            <input type="text" name="carrierTraits" value={formData.carrierTraits || ''} onChange={handleChange}
                                                className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary"
                                                placeholder={t('animalForm.appearance.placeholders.carrierTraits')} />
                                        </div>
                                    </div>
                                </FormSection>
                                )}
                                {!isSectionHidden('appearance', 'geneticInfo') && (
                                <FormSection locked={isCoOwner} title={t('animalForm.appearance.geneticInfo')} icon={<Dna size={16} />}>
                                    <GeneticCodeBuilder species={formData.species} gender={formData.gender} value={formData.geneticCode} onChange={(v) => setFormData(p => ({ ...p, geneticCode: v }))} possibleHets={formData.possibleHets} onPossibleHetsChange={(v) => setFormData(p => ({ ...p, possibleHets: v }))} onOpenCommunityForm={() => setShowCommunityGeneticsModal(true)} onSeedAppearance={handleSeedAppearance} />
                                </FormSection>
                                )}
                                {!isSectionHidden('appearance', 'lifeStage') && (
                                <FormSection title={localizedAppearanceFieldLabel('lifeStage', 'Life Stage')} icon={<Sprout size={16} />}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{localizedAppearanceFieldLabel('lifeStage', 'Life Stage')}</label>
                                            <select name="lifeStage" value={formData.lifeStage} onChange={handleChange}
                                                className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary">
                                                <option value="">{t('animalForm.appearance.lifeStages.unknown')}</option>
                                                <option value="Newborn">{t('animalForm.appearance.lifeStages.newborn')}</option>
                                                <option value="Juvenile">{t('animalForm.appearance.lifeStages.juvenile')}</option>
                                                <option value="Sub-adult">{t('animalForm.appearance.lifeStages.subAdult')}</option>
                                                <option value="Adult">{t('animalForm.appearance.lifeStages.adult')}</option>
                                                <option value="Senior">{t('animalForm.appearance.lifeStages.senior')}</option>
                                                <option value="Mixed">{t('animalForm.appearance.lifeStages.mixed')}</option>
                                            </select>
                                        </div>
                                    </div>
                                </FormSection>
                                )}
                                {!isSectionHidden('appearance', 'measurements') && (
                                <FormSection title={t('animalForm.appearance.measurements.title')} icon={<Ruler size={16} />}>
                                    <div className="space-y-6">
                                        {/* Current Measurement Display */}
                                        {(parseJsonArrayField(formData.growthRecords) || []).length > 0 && (() => {
                                            const sorted = [...(parseJsonArrayField(formData.growthRecords) || [])].sort((a, b) => new Date(b.date) - new Date(a.date));
                                            const mostRecentWeight = sorted[0];
                                            const mostRecentLength = sorted.find(r => r.length);
                                            const mostRecentHeight = sorted.find(r => r.height);
                                            const mostRecentGirth = sorted.find(r => r.chestGirth);
                                            
                                            return (
                                                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700/60">
                                                    <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-2">{t('animalForm.appearance.measurements.current')}</h4>
                                                    <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-sm">
                                                        <div>
                                                            <span className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('animalDetail.appearance.fields.weight')}:</span>
                                                            <p className="font-medium">{mostRecentWeight.weight} {measurementUnits.weight}</p>
                                                        </div>
                                                        {mostRecentLength && mostRecentLength.length && (
                                                            <div>
                                                                <span className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('animalForm.appearance.measurements.bodyLength')}:</span>
                                                                <p className="font-medium">{mostRecentLength.length} {measurementUnits.length}</p>
                                                            </div>
                                                        )}
                                                        {mostRecentHeight && mostRecentHeight.height && (
                                                            <div>
                                                                <span className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('animalForm.appearance.measurements.height')}:</span>
                                                                <p className="font-medium">{mostRecentHeight.height} {measurementUnits.length}</p>
                                                            </div>
                                                        )}
                                                        {mostRecentGirth && mostRecentGirth.chestGirth && (
                                                            <div>
                                                                <span className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('animalDetail.appearance.fields.chestGirth')}:</span>
                                                                <p className="font-medium">{mostRecentGirth.chestGirth} {measurementUnits.length}</p>
                                                            </div>
                                                        )}
                                                        {mostRecentWeight.bcs && (
                                                            <div>
                                                                <span className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('animalForm.appearance.measurements.bodyConditionScore')}:</span>
                                                                <p className="font-medium">{mostRecentWeight.bcs}</p>
                                                            </div>
                                                        )}
                                                        <div>
                                                            <span className="text-xs text-gray-600 dark:text-dark-text-secondary">{t('animalDetail.appearance.date')}:</span>
                                                            <p className="font-medium">{mostRecentWeight.date}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })()}

                                        {/* Weight Growth Curve (shown once 2+ dated weight entries exist) */}
                                        {(() => {
                                            const records = parseJsonArrayField(formData.growthRecords) || [];
                                            const sorted = records
                                                .filter(r => r.date && r.weight && !isNaN(parseFloat(r.weight)))
                                                .sort((a, b) => new Date(a.date) - new Date(b.date));
                                            if (sorted.length < 2) return null;

                                            const weights = sorted.map(r => parseFloat(r.weight));
                                            const width = 500;
                                            const height = 220;
                                            const margin = { top: 16, right: 20, bottom: 36, left: 60 };
                                            const graphWidth = width - margin.left - margin.right;
                                            const graphHeight = height - margin.top - margin.bottom;

                                            const minWeight = Math.min(...weights);
                                            const maxWeight = Math.max(...weights);
                                            const padding = (maxWeight - minWeight) * 0.1 || 5;
                                            const chartMin = Math.max(0, minWeight - padding);
                                            const chartMax = maxWeight + padding;
                                            const range = chartMax - chartMin || 1;

                                            const points = sorted.map((r, idx) => ({
                                                x: margin.left + (idx / Math.max(1, sorted.length - 1)) * graphWidth,
                                                y: margin.top + graphHeight - ((parseFloat(r.weight) - chartMin) / range) * graphHeight,
                                                weight: r.weight,
                                                date: r.date,
                                                notes: r.notes,
                                            }));

                                            const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

                                            return (
                                                <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                                                    <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-2 flex items-center gap-2">
                                                        <span className="inline-block w-3 h-1 bg-blue-500 rounded"></span>
                                                        {t('animalForm.appearance.measurements.weightGrowthCurve')}
                                                    </h4>
                                                    <svg width="100%" height="220" viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: '100%' }} preserveAspectRatio="xMidYMid meet">
                                                        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                                                            const y = margin.top + graphHeight * (1 - ratio);
                                                            const axisLabel = (chartMin + range * ratio).toFixed(1);
                                                            return (
                                                                <g key={`weight-grid-${i}`}>
                                                                    <line x1={margin.left} y1={y} x2={width - margin.right} y2={y} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4" />
                                                                    <text x={margin.left - 10} y={y} textAnchor="end" dy="0.3em" fontSize="10" fill="#6b7280">{axisLabel}</text>
                                                                </g>
                                                            );
                                                        })}
                                                        <line x1={margin.left} y1={margin.top} x2={margin.left} y2={height - margin.bottom} stroke={themeColors['info-blue']} strokeWidth="2" />
                                                        <line x1={margin.left} y1={height - margin.bottom} x2={width - margin.right} y2={height - margin.bottom} stroke="#1f2937" strokeWidth="2" />
                                                        {points.map((p, i) => (
                                                            i % Math.max(1, Math.floor(points.length / 5)) === 0 && (
                                                                <text key={`weight-date-${i}`} x={p.x} y={height - margin.bottom + 16} textAnchor="middle" fontSize="9" fill="#6b7280">
                                                                    {new Date(p.date).toLocaleDateString(getDateLocale(), { month: 'short', day: 'numeric' })}
                                                                </text>
                                                            )
                                                        ))}
                                                        <path d={pathData} fill="none" stroke={themeColors['info-blue']} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                        {points.map((p, i) => (
                                                            <circle key={`weight-point-${i}`} cx={p.x} cy={p.y} r="4" fill={themeColors['info-blue']} stroke="#fff" strokeWidth="1.5">
                                                                <title>{`${t('animalDetail.appearance.date')}: ${p.date}\n${t('animalDetail.appearance.fields.weight')}: ${p.weight} ${measurementUnits.weight}${p.notes ? `\n${t('animalForm.notes')}: ${p.notes}` : ''}`}</title>
                                                            </circle>
                                                        ))}
                                                    </svg>
                                                    <p className="text-xs text-gray-500 dark:text-dark-text-muted mt-1">{t('animalForm.appearance.measurements.hoverValues')}</p>
                                                </div>
                                            );
                                        })()}

                                        {/* Measurement Units */}
                                        <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700/60">
                                            <p className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-2">{t('animalForm.appearance.measurements.units')}</p>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary">{t('animalForm.appearance.measurements.weightUnit')}</label>
                                                    <select value={measurementUnits.weight} onChange={(e) => setMeasurementUnits({...measurementUnits, weight: e.target.value})} className="mt-1 block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary bg-white dark:bg-dark-card-bg">
                                                        <option value="g">{t('animalForm.appearance.measurements.weightUnits.grams')}</option>
                                                        <option value="kg">{t('animalForm.appearance.measurements.weightUnits.kilograms')}</option>
                                                        <option value="lb">{t('animalForm.appearance.measurements.weightUnits.pounds')}</option>
                                                        <option value="oz">{t('animalForm.appearance.measurements.weightUnits.ounces')}</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary">{t('animalForm.appearance.measurements.lengthUnit')}</label>
                                                    <select value={measurementUnits.length} onChange={(e) => setMeasurementUnits({...measurementUnits, length: e.target.value})} className="mt-1 block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary bg-white dark:bg-dark-card-bg">
                                                        <option value="cm">{t('animalForm.appearance.measurements.lengthUnits.centimeters')}</option>
                                                        <option value="m">{t('animalForm.appearance.measurements.lengthUnits.meters')}</option>
                                                        <option value="in">{t('animalForm.appearance.measurements.lengthUnits.inches')}</option>
                                                        <option value="ft">{t('animalForm.appearance.measurements.lengthUnits.feet')}</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Add New Measurement */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-300 dark:border-dark-border space-y-3">
                                            <p className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary">{t('animalForm.appearance.measurements.addTitle')}</p>
                                            <div className="grid gap-3 grid-cols-1 md:grid-cols-4">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.appearance.date')}</label>
                                                    <DatePicker value={newMeasurement.date} onChange={(e) => setNewMeasurement({...newMeasurement, date: e.target.value})} className="mt-1 p-2 text-sm" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.appearance.fields.weight')} ({measurementUnits.weight})</label>
                                                    <input type="number" step="0.1" value={newMeasurement.weight} onChange={(e) => setNewMeasurement({...newMeasurement, weight: e.target.value})} placeholder={t('animalForm.appearance.measurements.exampleValue', { value: measurementUnits.weight === 'g' ? '450' : measurementUnits.weight === 'kg' ? '0.45' : measurementUnits.weight === 'lb' ? '1' : '16' })} className="mt-1 block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.measurements.bodyLength')} ({measurementUnits.length})</label>
                                                    <input type="number" step="0.1" value={newMeasurement.length} onChange={(e) => setNewMeasurement({...newMeasurement, length: e.target.value})} placeholder={t('animalForm.appearance.measurements.exampleValue', { value: measurementUnits.length === 'cm' ? '20' : measurementUnits.length === 'm' ? '0.2' : measurementUnits.length === 'in' ? '8' : '0.66' })} className="mt-1 block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.measurements.heightAtWithers')} ({measurementUnits.length})</label>
                                                    <input type="number" step="0.1" value={newMeasurement.height} onChange={(e) => setNewMeasurement({...newMeasurement, height: e.target.value})} placeholder={t('animalForm.appearance.measurements.exampleValue', { value: measurementUnits.length === 'cm' ? '25' : measurementUnits.length === 'm' ? '0.25' : measurementUnits.length === 'in' ? '10' : '0.83' })} className="mt-1 block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                                </div>
                                            </div>
                                            <div className="grid gap-3 grid-cols-1 md:grid-cols-3">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.appearance.fields.chestGirth')} ({measurementUnits.length})</label>
                                                    <input type="number" step="0.1" value={newMeasurement.chestGirth} onChange={(e) => setNewMeasurement({...newMeasurement, chestGirth: e.target.value})} placeholder={t('animalForm.appearance.measurements.exampleValue', { value: measurementUnits.length === 'cm' ? '30' : measurementUnits.length === 'm' ? '0.3' : measurementUnits.length === 'in' ? '12' : '1' })} className="mt-1 block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.measurements.bodyConditionScore')}</label>
                                                    <select value={newMeasurement.bcs} onChange={(e) => setNewMeasurement({...newMeasurement, bcs: e.target.value})} className="mt-1 block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary">
                                                        <option value="">{t('animalForm.appearance.measurements.selectBcs')}</option>
                                                        {formData.species === 'Dog' ? (
                                                            <>
                                                                <option value="1">1 - {t('animalForm.appearance.measurements.bcs.emaciated')}</option>
                                                                <option value="2">2 - {t('animalForm.appearance.measurements.bcs.veryThin')}</option>
                                                                <option value="3">3 - {t('animalForm.appearance.measurements.bcs.thin')}</option>
                                                                <option value="4">4 - {t('animalForm.appearance.measurements.bcs.underweight')}</option>
                                                                <option value="5">5 - {t('animalForm.appearance.measurements.bcs.ideal')}</option>
                                                                <option value="6">6 - {t('animalForm.appearance.measurements.bcs.overweight')}</option>
                                                                <option value="7">7 - {t('animalForm.appearance.measurements.bcs.heavy')}</option>
                                                                <option value="8">8 - {t('animalForm.appearance.measurements.bcs.obese')}</option>
                                                                <option value="9">9 - {t('animalForm.appearance.measurements.bcs.severelyObese')}</option>
                                                            </>
                                                        ) : formData.species === 'Cat' ? (
                                                            <>
                                                                <option value="1">1 - {t('animalForm.appearance.measurements.bcs.emaciated')}</option>
                                                                <option value="2">2 - {t('animalForm.appearance.measurements.bcs.lean')}</option>
                                                                <option value="3">3 - {t('animalForm.appearance.measurements.bcs.ideal')}</option>
                                                                <option value="4">4 - {t('animalForm.appearance.measurements.bcs.overweight')}</option>
                                                                <option value="5">5 - {t('animalForm.appearance.measurements.bcs.obese')}</option>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <option value="1">1 - {t('animalForm.appearance.measurements.bcs.emaciated')}</option>
                                                                <option value="2">2 - {t('animalForm.appearance.measurements.bcs.thin')}</option>
                                                                <option value="3">3 - {t('animalForm.appearance.measurements.bcs.ideal')}</option>
                                                                <option value="4">4 - {t('animalForm.appearance.measurements.bcs.overweight')}</option>
                                                                <option value="5">5 - {t('animalForm.appearance.measurements.bcs.obese')}</option>
                                                            </>
                                                        )}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.notes')}</label>
                                                    <input type="text" value={newMeasurement.notes} onChange={(e) => setNewMeasurement({...newMeasurement, notes: e.target.value})} placeholder={t('animalForm.appearance.measurements.notesPlaceholder')} className="mt-1 block w-full p-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow-sm bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary" />
                                                </div>
                                            </div>
                                            <button type="button" onClick={addMeasurement} className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 text-sm font-medium">{t('animalForm.appearance.measurements.addButton')}</button>
                                        </div>

                                        {/* Measurements List */}
                                        {(parseJsonArrayField(formData.growthRecords) || []).length > 0 && (
                                            <div className="space-y-2 bg-gray-50 dark:bg-dark-surface p-3 rounded-lg border border-gray-200 dark:border-dark-border max-h-64 overflow-y-auto">
                                                {(parseJsonArrayField(formData.growthRecords) || []).map((record) => (
                                                    <div key={record.id} className="flex items-center justify-between p-2 bg-white dark:bg-dark-card-bg rounded border border-gray-100 text-sm">
                                                        <div className="flex gap-4 text-gray-700 dark:text-dark-text-secondary flex-1 flex-wrap">
                                                            <span className="font-medium">{record.date}</span>
                                                            <span>{record.weight} {measurementUnits.weight}</span>
                                                            {record.length && (<span>{t('animalDetail.appearance.fields.length')}: {record.length} {measurementUnits.length}</span>)}
                                                            {record.height && (<span>{t('animalForm.appearance.measurements.heightAtWithers')}: {record.height} {measurementUnits.length}</span>)}
                                                            {record.chestGirth && (<span>{t('animalDetail.appearance.fields.chestGirth')}: {record.chestGirth} {measurementUnits.length}</span>)}
                                                            {record.bcs && (<><span className="mx-2"></span><span className="text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.measurements.bodyConditionScore')}: {record.bcs}</span></>)}
                                                            {record.notes && (<span className="ml-2 text-xs text-gray-500 dark:text-dark-text-muted italic">({record.notes})</span>)}
                                                        </div>
                                                        <button type="button" onClick={() => setFormData(prev => ({ ...prev, growthRecords: (parseJsonArrayField(prev.growthRecords) || []).filter(r => r.id !== record.id) }))} className="text-red-500 hover:text-red-700 p-1" title={t('animalForm.appearance.measurements.deleteMeasurement')}>
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </FormSection>
                                )}
                            </div>
                        )}

                        {activeTab === 'gallery' && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animals.form.galleryManagement')}</h3>
                                <p className="text-sm text-gray-500 dark:text-dark-text-muted">
                                    {t('animals.form.useTheArrowsToReorder')}
                                </p>
                                {galleryImages.length === 0 ? (
                                    <div className="text-center py-16 text-gray-400 dark:text-dark-text-muted">
                                        <Camera size={48} className="text-gray-300 dark:text-dark-border mx-auto mb-3" />
                                        <p className="text-sm font-medium">{t('animals.form.noImagesYet')}</p>
                                        <p className="text-xs mt-1">{t('animals.form.addImagesUsingTheUploader')}</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                        {galleryImages.map((img, index) => (
                                            <div key={img.id} className={`relative group aspect-square rounded-lg overflow-hidden border-2 bg-gray-100 dark:bg-dark-surface
                                                ${index === 0 ? 'border-primary' : 'border-gray-200 dark:border-dark-border'}`}>
                                                <img src={img.url} alt={t('audit.animalDetail.galleryImage', { n: index + 1 })} className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setAsPrimaryImage(img.id)}
                                                        className={`p-2 rounded-full transition-colors ${index === 0 ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-white/20 text-white hover:bg-white/40'}`}
                                                        title={t('animals.form.setAsPrimaryImage')}
                                                    >
                                                        <Star size={18} fill={index === 0 ? 'currentColor' : 'none'} />
                                                    </button>
                                                    <div className="flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => moveImage(index, 'left')}
                                                            disabled={index === 0}
                                                            className="p-2 rounded-full bg-white/20 text-white hover:bg-white/40 disabled:opacity-30"
                                                            title={t('animals.form.moveLeft')}
                                                        >
                                                            <ArrowLeft size={16} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => moveImage(index, 'right')}
                                                            disabled={index === galleryImages.length - 1}
                                                            className="p-2 rounded-full bg-white/20 text-white hover:bg-white/40 disabled:opacity-30"
                                                            title={t('animals.form.moveRight')}
                                                        >
                                                            <ArrowRight size={16} />
                                                        </button>
                                                    </div>
                                                    <button type="button" onClick={() => deleteImage(img.id)} className="p-2 rounded-full bg-red-500/80 text-white hover:bg-red-600" title={t('animals.form.deleteImage')}>
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                                <span className="absolute bottom-1 left-1 bg-black/50 text-white text-[10px] rounded px-1.5 py-0.5 font-bold">
                                                    {index + 1}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'health' && (
                            <div className="space-y-4">
                                {!isSectionHidden('health', 'activeMedicalRecords') && (
                                <FormSection title={
                                    (() => {
                                        const { status, badgeColor, factors, isOverridden, calculatedStatus } = calculateHealthStatus();
                                        return (
                                            <div className="flex items-center justify-between w-full">
                                                <span>{t('animalDetail.health.activeMedicalRecords')}</span>
                                                <div className="flex items-center gap-2">
                                                    <div className="text-right">
                                                        <div className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badgeColor} inline-block`}>
                                                            {isOverridden && <span className="text-xs font-bold mr-1">⚙️ {t('animalForm.health.overrideBadge')}:</span>}
                                                            {localizedHealthStatus(status)}
                                                        </div>
                                                        {isOverridden && (
                                                            <div className="text-xs text-gray-500 dark:text-dark-text-muted mt-0.5">
                                                                {t('animalForm.health.calculatedStatus', { status: localizedHealthStatus(calculatedStatus) })}
                                                            </div>
                                                        )}
                                                    </div>
                                                    {factors.length > 0 && (
                                                        <div className="group relative">
                                                            <Info size={16} className="text-gray-500 dark:text-dark-text-muted cursor-help" />
                                                            <div className="hidden group-hover:block absolute right-0 bg-gray-800 text-white text-xs p-2 rounded-md whitespace-nowrap z-10 -mr-2">
                                                                <p className="font-semibold mb-1">{t('animalForm.health.factorsTitle')}</p>
                                                                {factors.map((f, i) => <p key={i}>• {localizedHealthFactor(f)}</p>)}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })()
                                } icon={<Pill size={16} />}>
                                    {/* Health Status Override */}
                                    <div className="space-y-2 mb-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <label className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.health.manualOverride')}</label>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (healthStatusOverride) {
                                                        setHealthStatusOverride(null);
                                                        setHealthStatusOverrideNotes('');
                                                        setFormData(prev => ({ ...prev, healthStatusOverride: null, healthStatusOverrideNotes: '' }));
                                                    } else {
                                                        setHealthStatusOverride('Healthy');
                                                        setFormData(prev => ({ ...prev, healthStatusOverride: 'Healthy', healthStatusOverrideNotes: '' }));
                                                    }
                                                }}
                                                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${healthStatusOverride ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                                            >
                                                {healthStatusOverride ? t('animalForm.health.disableOverride') : t('animalForm.health.enableOverride')}
                                            </button>
                                        </div>
                                        {healthStatusOverride && (
                                            <div className="space-y-3 mt-2">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.status')}</label>
                                                    <select 
                                                        value={healthStatusOverride} 
                                                        onChange={(e) => {
                                                            setHealthStatusOverride(e.target.value);
                                                            setFormData(prev => ({ ...prev, healthStatusOverride: e.target.value }));
                                                        }}
                                                        className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                    >
                                                        <option value="Healthy">{localizedHealthStatus('Healthy')}</option>
                                                        <option value="Monitoring">{localizedHealthStatus('Monitoring')}</option>
                                                        <option value="Concern">{localizedHealthStatus('Concern')}</option>
                                                        <option value="Critical">{localizedHealthStatus('Critical')}</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.health.reasonForOverride')}</label>
                                                    <textarea 
                                                        value={healthStatusOverrideNotes}
                                                        onChange={(e) => {
                                                            setHealthStatusOverrideNotes(e.target.value);
                                                            setFormData(prev => ({ ...prev, healthStatusOverrideNotes: e.target.value }));
                                                        }}
                                                        placeholder={t('animalForm.health.reasonPlaceholder')}
                                                        className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text resize-none"
                                                        rows="2"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Quarantine Status */}
                                    <div className="space-y-2">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.health.quarantine.title')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-3">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.status')}</label>
                                                    <select name="status" value={formData.quarantineDetails?.status || 'None'} onChange={handleQuarantineChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                        <option value="None">{t('animalForm.health.quarantine.none')}</option>
                                                        <option value="Quarantine">{t('health.quarantine')}</option>
                                                        <option value="Isolation">{t('health.isolation')}</option>
                                                    </select>
                                                </div>
                                                {(formData.quarantineDetails?.status === 'Quarantine' || formData.quarantineDetails?.status === 'Isolation') && (
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.typeReason')}</label>
                                                        <select name="type" value={formData.quarantineDetails?.type || ''} onChange={handleQuarantineChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                            <option value="">{t('health.selectType')}</option>
                                                            <option value="Preventive - New Arrival">{t('health.quarantineTypes.newArrival')}</option>
                                                            <option value="Preventive - Intake">{t('health.quarantineTypes.intake')}</option>
                                                            <option value="Medical - Illness/URI">{t('health.quarantineTypes.illness')}</option>
                                                            <option value="Medical - Contagious Disease">{t('health.quarantineTypes.contagiousDisease')}</option>
                                                            <option value="Medical - Recovery">{t('health.quarantineTypes.recovery')}</option>
                                                            <option value="Behavioral - Aggression">{t('health.quarantineTypes.aggression')}</option>
                                                            <option value="Behavioral - Fear/Stress">{t('health.quarantineTypes.fearStress')}</option>
                                                            <option value="Other">{t('health.quarantineTypes.other')}</option>
                                                        </select>
                                                    </div>
                                                )}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.additionalNotes')}</label>
                                                    <input type="text" name="reason" value={formData.quarantineDetails?.reason || ''} onChange={handleQuarantineChange} placeholder={t('health.additionalNotesPlaceholder')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.startDate')} {(formData.quarantineDetails?.status === 'Quarantine' || formData.quarantineDetails?.status === 'Isolation') && <span className="text-red-500">*</span>}</label>
                                                    <DatePicker name="startDate" value={formData.quarantineDetails?.startDate || ''} onChange={handleQuarantineChange} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.endDateOptional')}</label>
                                                    <DatePicker name="endDate" value={formData.quarantineDetails?.endDate || ''} onChange={handleQuarantineChange} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                                    <p className="text-[11px] text-gray-400 dark:text-dark-text-muted mt-0.5">{t('animalForm.health.quarantine.endDateInfo')}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Treatment is defined entirely by medications an active one is what drives the "In Treatment" flag/health score. */}
                                    <div className="space-y-2 pt-3 border-t">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.health.treatment.title')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-3">
                                            <div className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 rounded-md p-2">
                                                <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
                                                <span>{t('health.treatmentDefinition')}</span>
                                            </div>

                                            {/* Mode Toggle */}
                                            <div className="flex gap-2">
                                                <button type="button" onClick={() => setMedicationMode('manual')} className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${medicationMode === 'manual' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}>{t('animalForm.health.treatment.manualEntry')}</button>
                                                <button type="button" onClick={() => setMedicationMode('supply')} className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${medicationMode === 'supply' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}>{t('animalForm.health.treatment.fromSupplies')}</button>
                                            </div>

                                            {medicationMode === 'manual' ? (
                                                <div className="space-y-3">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        <input type="text" value={newMedication.name} onChange={(e) => setNewMedication({ ...newMedication, name: e.target.value })} placeholder={t('health.medicationNamePlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                        <input type="text" value={newMedication.dose} onChange={(e) => setNewMedication({ ...newMedication, dose: e.target.value })} placeholder={t('health.dosePlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                        <input type="text" value={newMedication.reason} onChange={(e) => setNewMedication({ ...newMedication, reason: e.target.value })} placeholder={t('health.reasonPlaceholder')} className="col-span-2 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                        <DatePicker value={newMedication.startDate} onChange={(e) => setNewMedication({ ...newMedication, startDate: e.target.value })} placeholder={t('health.startDate')} className="py-1.5 px-2 text-sm" />
                                                        <DatePicker value={newMedication.stopDate} onChange={(e) => setNewMedication({ ...newMedication, stopDate: e.target.value })} placeholder={t('health.stopDate')} className="py-1.5 px-2 text-sm" />
                                                        <div className="col-span-2 flex gap-2 items-center">
                                                            <input type="number" value={newMedication.intervalValue} onChange={(e) => setNewMedication({ ...newMedication, intervalValue: e.target.value })} placeholder={t('health.intervalValuePlaceholder')} className="w-20 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                            <select value={newMedication.intervalUnit} onChange={(e) => setNewMedication({ ...newMedication, intervalUnit: e.target.value })} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                                <option value="hours">{t('health.intervalHours')}</option><option value="days">{t('health.intervalDays')}</option><option value="weeks">{t('health.intervalWeeks')}</option>
                                                            </select>
                                                            <input type="text" value={newMedication.notes} onChange={(e) => setNewMedication({ ...newMedication, notes: e.target.value })} placeholder={t('health.medicationNotes')} className="flex-1 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                        </div>
                                                    </div>
                                                    <MedicationReminderFields value={newMedication} onChange={setNewMedication} />
                                                    <button type="button" onClick={addMedication} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.treatment.addMedication')}</button>
                                                </div>
                                            ) : (
                                                <div className="space-y-3">
                                                    <div className="space-y-2">
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.health.treatment.searchTitle')}</label>
                                                        <input type="text" value={medicationSupplySearch} onChange={(e) => setMedicationSupplySearch(e.target.value)} placeholder={t('animalForm.health.treatment.searchPlaceholder')} className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                    </div>

                                                    {loadingMedicationSupplies && (
                                                        <div className="text-xs text-gray-500 dark:text-dark-text-muted py-2">{t('animalForm.health.treatment.loading')}</div>
                                                    )}

                                                    {!loadingMedicationSupplies && (
                                                        <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 dark:border-dark-border rounded-md">
                                                            {availableMedicationSupplies.filter(supply =>
                                                                supply.name?.toLowerCase().includes(medicationSupplySearch.toLowerCase()) ||
                                                                supply.category?.toLowerCase().includes(medicationSupplySearch.toLowerCase())
                                                            ).length > 0 ? (
                                                                availableMedicationSupplies.filter(supply =>
                                                                    supply.name?.toLowerCase().includes(medicationSupplySearch.toLowerCase()) ||
                                                                    supply.category?.toLowerCase().includes(medicationSupplySearch.toLowerCase())
                                                                ).map(supply => (
                                                                    <button
                                                                        key={supply.id || supply._id}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setSelectedMedicationSupply(supply);
                                                                            setMedicationSupplySearch('');
                                                                        }}
                                                                        className={`w-full text-left px-3 py-2 text-xs rounded-md transition-colors ${selectedMedicationSupply?.id === supply.id || selectedMedicationSupply?._id === supply._id ? 'bg-primary dark:bg-dark-primary text-black' : 'hover:bg-gray-100 dark:hover:bg-dark-surface-hover'}`}
                                                                    >
                                                                        <div className="font-medium">{supply.name}</div>
{supply.quantity && (
  <div className="text-xs text-gray-600 dark:text-dark-text-secondary">
    {t('animalForm.stock')}: {supply.quantity}
  </div>
)}                                                                    </button>
                                                                ))
                                                            ) : (
                                                                <div className="px-3 py-2 text-xs text-gray-500 dark:text-dark-text-muted text-center">{t('animalForm.health.treatment.noSupplies')}</div>
                                                            )}
                                                        </div>
                                                    )}

                                                    {selectedMedicationSupply && (
                                                        <div className="p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded-md">
                                                            <p className="text-xs text-gray-600 dark:text-dark-text-secondary mb-2"><strong>{t('animalForm.health.treatment.selected')}</strong> {selectedMedicationSupply.name}</p>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                                <div>
                                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.dose')}</label>
                                                                    <input type="text" value={newMedication.dose} onChange={(e) => setNewMedication({ ...newMedication, dose: e.target.value })} placeholder={t('health.dosePlaceholder')} className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                                </div>
                                                                <div className="col-span-2">
                                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.reason')}</label>
                                                                    <input type="text" value={newMedication.reason} onChange={(e) => setNewMedication({ ...newMedication, reason: e.target.value })} placeholder={t('health.reasonPlaceholder')} className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                                </div>
                                                                <div>
                                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.startDate')}</label>
                                                                    <DatePicker value={newMedication.startDate} onChange={(e) => setNewMedication({ ...newMedication, startDate: e.target.value })} className="w-full py-1.5 px-2 text-sm" />
                                                                </div>
                                                                <div>
                                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.stopDate')}</label>
                                                                    <DatePicker value={newMedication.stopDate} onChange={(e) => setNewMedication({ ...newMedication, stopDate: e.target.value })} className="w-full py-1.5 px-2 text-sm" />
                                                                </div>
                                                                <div className="flex gap-2 items-end">
                                                                    <div className="flex-1">
                                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.doseInterval')}</label>
                                                                        <input type="number" value={newMedication.intervalValue} onChange={(e) => setNewMedication({ ...newMedication, intervalValue: e.target.value })} placeholder={t('health.intervalValuePlaceholder')} className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.unit')}</label>
                                                                        <select value={newMedication.intervalUnit} onChange={(e) => setNewMedication({ ...newMedication, intervalUnit: e.target.value })} className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                                            <option value="hours">{t('health.intervalHours')}</option>
                                                                            <option value="days">{t('health.intervalDays')}</option>
                                                                            <option value="weeks">{t('health.intervalWeeks')}</option>
                                                                        </select>
                                                                    </div>
                                                                </div>
                                                                <div className="col-span-2">
                                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.medicationNotes')}</label>
                                                                    <input type="text" value={newMedication.notes} onChange={(e) => setNewMedication({ ...newMedication, notes: e.target.value })} placeholder={t('health.medicationNotesPlaceholder')} className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                                </div>
                                                            </div>
                                                            <div className="mt-2"><MedicationReminderFields value={newMedication} onChange={setNewMedication} /></div>
                                                        <button type="button" onClick={addMedication} className="w-full px-3 py-1.5 mt-2 bg-green-500 text-white rounded-md text-xs font-medium hover:bg-green-600">{t('animalForm.health.treatment.addFromSupply')}</button>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                        {(formData.medications || []).filter(Boolean).map((rec, i) => (
                                            <div key={i} className="flex justify-between items-start gap-2 text-xs p-1.5 bg-white dark:bg-dark-card-bg rounded border">
                                                <span className="flex-1 min-w-0 break-words">
                                                    {rec.name} {rec.dose} {rec.source === 'supply' && <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">{t('animalForm.health.treatment.fromSupply')}</span>} {rec.reason && `• ${rec.reason}`} ({t('animalForm.health.treatment.from')} {rec.startDate || t('animalDetail.notAvailable')} {t('animalForm.health.treatment.to')} {rec.stopDate || t('animalDetail.notAvailable')})
                                                </span>
                                                <button type="button" onClick={() => removeArrayItem('medications', i)} className="flex-shrink-0"><Trash2 size={14} className="text-red-500" /></button>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Medical Conditions */}
                                    <div className="space-y-2 pt-3 border-t">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.medicalConditions')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-3">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                <HealthCategorySelect kind="condition" value={newMedicalCondition.category} onChange={(category) => setNewMedicalCondition({ ...newMedicalCondition, category })} aria-label={t('healthCategories.kind')} placeholder={t('healthCategories.kind')} />
                                                <input type="text" value={newMedicalCondition.name} onChange={(e) => setNewMedicalCondition({ ...newMedicalCondition, name: e.target.value })} placeholder={t('animalForm.health.medicalConditions.namePlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newMedicalCondition.notes} onChange={(e) => setNewMedicalCondition({ ...newMedicalCondition, notes: e.target.value })} placeholder={t('animalForm.notes')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <button type="button" onClick={addMedicalCondition} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.medicalConditions.add')}</button>
                                        </div>
                                        {(formData.medicalConditions || []).filter(Boolean).map((rec, i) => (
                                            <div key={i} className="flex justify-between items-start gap-2 text-xs p-1.5 bg-white dark:bg-dark-card-bg rounded border">
                                                <span className="flex-1 min-w-0 break-words">{withCategory(t, rec.category, rec.name)} {rec.notes && `(${rec.notes})`}</span>
                                                <button type="button" onClick={() => removeArrayItem('medicalConditions', i)} className="flex-shrink-0"><Trash2 size={14} className="text-red-500" /></button>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Allergies */}
                                    {!hiddenField('allergies') && <div className="space-y-2 pt-3 border-t">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.allergies')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-3">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                <input type="text" value={newAllergy.name} onChange={(e) => setNewAllergy({ ...newAllergy, name: e.target.value })} placeholder={t('animalForm.health.allergies.namePlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newAllergy.notes} onChange={(e) => setNewAllergy({ ...newAllergy, notes: e.target.value })} placeholder={t('animalForm.notes')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <button type="button" onClick={addAllergy} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.allergies.add')}</button>
                                        </div>
                                        {(formData.allergies || []).filter(Boolean).map((rec, i) => (
                                            <div key={i} className="flex justify-between items-start gap-2 text-xs p-1.5 bg-white dark:bg-dark-card-bg rounded border">
                                                <span className="flex-1 min-w-0 break-words">{rec.name} {rec.notes && `(${rec.notes})`}</span>
                                                <button type="button" onClick={() => removeArrayItem('allergies', i)} className="flex-shrink-0"><Trash2 size={14} className="text-red-500" /></button>
                                            </div>
                                        ))}
                                    </div>}
                                </FormSection>
                                )}

                                {!isSectionHidden('health', 'preventiveCare') && (
                                <FormSection title={t('animalForm.health.preventiveCare.title')} icon={<Shield size={16} />} initiallyOpen>
                                    {/* Vaccinations */}
                                    {!hiddenField('vaccinations') && <div className="space-y-2">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.vaccinations')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                <DatePicker value={newVaccination.date} onChange={(e) => setNewVaccination({ ...newVaccination, date: e.target.value })} className="py-1.5 px-2 text-sm" />
                                                <input type="text" value={newVaccination.name} onChange={(e) => setNewVaccination({ ...newVaccination, name: e.target.value })} placeholder={t('animalForm.health.preventiveCare.vaccinationPlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newVaccination.notes} onChange={(e) => setNewVaccination({ ...newVaccination, notes: e.target.value })} placeholder={t('animalForm.notes')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <button type="button" onClick={addVaccination} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.preventiveCare.addVaccination')}</button>
                                        </div>
                                    {(formData.vaccinations || []).filter(Boolean).map((rec, i) => <div key={i} className="flex justify-between items-start gap-2 text-xs p-1.5 bg-white dark:bg-dark-card-bg rounded border"><span className="flex-1 min-w-0 break-words">{rec.date}: {rec.name} {rec.notes && `(${rec.notes})`}</span><button type="button" onClick={() => removeArrayItem('vaccinations', i)} className="flex-shrink-0"><Trash2 size={14} className="text-red-500" /></button></div>)}
                                    </div>}
                                    {/* Deworming */}
                                    {!hiddenField('dewormingRecords') && <div className="space-y-2 pt-2 border-t">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.health.preventiveCare.deworming')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                <DatePicker value={newDeworming.date} onChange={(e) => setNewDeworming({ ...newDeworming, date: e.target.value })} className="py-1.5 px-2 text-sm" />
                                                <input type="text" value={newDeworming.medication} onChange={(e) => setNewDeworming({ ...newDeworming, medication: e.target.value })} placeholder={t('health.medicationNamePlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newDeworming.notes} onChange={(e) => setNewDeworming({ ...newDeworming, notes: e.target.value })} placeholder={t('animalForm.notes')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <button type="button" onClick={addDeworming} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.preventiveCare.addDeworming')}</button>
                                        </div>
                                    {(formData.dewormingRecords || []).filter(Boolean).map((rec, i) => <div key={i} className="flex justify-between items-start gap-2 text-xs p-1.5 bg-white dark:bg-dark-card-bg rounded border"><span className="flex-1 min-w-0 break-words">{rec.date}: {rec.medication} {rec.notes && `(${rec.notes})`}</span><button type="button" onClick={() => removeArrayItem('dewormingRecords', i)} className="flex-shrink-0"><Trash2 size={14} className="text-red-500" /></button></div>)}
                                    </div>}
                                    {/* Parasite Control */}
                                    <div className="space-y-2 pt-2 border-t">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.parasiteControl')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                <DatePicker value={newParasiteControl.date} onChange={(e) => setNewParasiteControl({ ...newParasiteControl, date: e.target.value })} className="py-1.5 px-2 text-sm" />
                                                <input type="text" value={newParasiteControl.treatment} onChange={(e) => setNewParasiteControl({ ...newParasiteControl, treatment: e.target.value })} placeholder={t('animalForm.health.preventiveCare.parasiteTreatmentPlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newParasiteControl.notes} onChange={(e) => setNewParasiteControl({ ...newParasiteControl, notes: e.target.value })} placeholder={t('animalForm.notes')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <button type="button" onClick={addParasiteControl} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.preventiveCare.addParasiteControl')}</button>
                                        </div>
                                    {(formData.parasiteControl || []).filter(Boolean).map((rec, i) => <div key={i} className="flex justify-between items-start gap-2 text-xs p-1.5 bg-white dark:bg-dark-card-bg rounded border"><span className="flex-1 min-w-0 break-words">{rec.date}: {rec.treatment} {rec.notes && `(${rec.notes})`}</span><button type="button" onClick={() => removeArrayItem('parasiteControl', i)} className="flex-shrink-0"><Trash2 size={14} className="text-red-500" /></button></div>)}
                                    
                                    {/* Parasite Prevention Schedule - Timeline Events */}
                                    <div className="space-y-2 pt-2 border-t">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.health.preventiveCare.preventionSchedule')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                <input type="text" value={newParasiteScheduleTreatment} onChange={(e) => setNewParasiteScheduleTreatment(e.target.value)} placeholder={t('animalForm.health.preventiveCare.schedulePlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <DatePicker value={newParasiteScheduleDate} onChange={(e) => setNewParasiteScheduleDate(e.target.value)} className="py-1.5 px-2 text-sm" />
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animalForm.health.preventiveCare.interval')}</label>
                                                    <input type="number" value={newParasiteScheduleInterval} onChange={(e) => setNewParasiteScheduleInterval(e.target.value)} placeholder="1, 30, 90" min="1" className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('health.unit')}</label>
                                                    <select value={newParasiteScheduleUnit} onChange={(e) => setNewParasiteScheduleUnit(e.target.value)} className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                        <option value="day">{t('animalForm.health.preventiveCare.intervalUnits.days')}</option>
                                                        <option value="week">{t('animalForm.health.preventiveCare.intervalUnits.weeks')}</option>
                                                        <option value="month">{t('animalForm.health.preventiveCare.intervalUnits.months')}</option>
                                                        <option value="year">{t('animalForm.health.preventiveCare.intervalUnits.years')}</option>
                                                    </select>
                                                </div>
                                            </div>
                                            <button type="button" onClick={addParasiteScheduleEvent} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.preventiveCare.addScheduleEvent')}</button>
                                        </div>
                                        {(parseJsonArrayField(formData.parasitePreventionSchedule) || []).filter(Boolean).map((schedule, i) => (
                                            <div key={i} className="flex justify-between items-center text-xs p-1.5 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-700/60">
                                                <span>
                                                    <strong>{schedule.treatment}</strong>{' '}
{t('common.starting')} {schedule.startDate}
                                                    {schedule.interval && schedule.intervalUnit ? ` ${t('animalForm.health.preventiveCare.everyInterval', { interval: schedule.interval, unit: t(`animalForm.health.preventiveCare.intervalUnits.${schedule.intervalUnit}`, { count: Number(schedule.interval) }) })}` : ''}
                                                </span>
                                                <button type="button" onClick={() => removeArrayItem('parasitePreventionSchedule', i)}><Trash2 size={14} className="text-red-500" /></button>
                                            </div>
                                        ))}
                                    </div>
                                    </div>
                                </FormSection>
                                )}

                                {!isSectionHidden('health', 'healthClearances') && (
                                <FormSection title={t('animalDetail.health.healthClearancesAndScreening')} icon={<Hospital size={16} />}>
                                    <div className="space-y-4">
                                        {!hiddenField('hipElbowScores') && (
                                        <>
                                        {/* Structured Health Clearances */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-3">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.health.clearances.addTitle')}</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                <select value={newHealthClearance.clearanceType} onChange={(e) => setNewHealthClearance({ ...newHealthClearance, clearanceType: e.target.value })} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                    <option value="">{t('animalForm.health.clearances.selectType')}</option>
                                                    <option value="OFA Hips">{t('animalForm.health.clearances.types.ofaHips')}</option>
                                                    <option value="OFA Elbows">{t('animalForm.health.clearances.types.ofaElbows')}</option>
                                                    <option value="OFA Cardiac">{t('animalForm.health.clearances.types.ofaCardiac')}</option>
                                                    <option value="OFA Eyes">{t('animalForm.health.clearances.types.ofaEyes')}</option>
                                                    <option value="PennHIP Hips">{t('animalForm.health.clearances.types.pennHipHips')}</option>
                                                    <option value="CAER Eyes">{t('animalForm.health.clearances.types.caerEyes')}</option>
                                                    <option value="Genetic Test">{t('animalForm.health.clearances.types.geneticTest')}</option>
                                                    <option value="Health Panel">{t('animalForm.health.clearances.types.healthPanel')}</option>
                                                    <option value="Other">{t('animalForm.health.clearances.types.other')}</option>
                                                </select>
                                                <input type="text" value={newHealthClearance.result} onChange={(e) => setNewHealthClearance({ ...newHealthClearance, result: e.target.value })} placeholder={t('animalForm.health.clearances.resultPlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <DatePicker value={newHealthClearance.dateIssued} onChange={(e) => setNewHealthClearance({ ...newHealthClearance, dateIssued: e.target.value })} className="py-1.5 px-2 text-sm" />
                                                <input type="text" value={newHealthClearance.certificateId} onChange={(e) => setNewHealthClearance({ ...newHealthClearance, certificateId: e.target.value })} placeholder={t('animalForm.health.clearances.certificatePlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <textarea value={newHealthClearance.notes} onChange={(e) => setNewHealthClearance({ ...newHealthClearance, notes: e.target.value })} placeholder={t('animalForm.health.clearances.notesPlaceholder')} rows="2" className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            <button type="button" onClick={addHealthClearance} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.clearances.add')}</button>
                                        </div>

                                        {/* Display existing clearances */}
                                        {(formData.healthClearances || []).length > 0 && (
                                            <div className="space-y-2">
                                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.health.clearances.recorded')}</h4>
                                                <div className="space-y-2 max-h-64 overflow-y-auto">
                                                    {(formData.healthClearances || []).map((clearance, i) => (
                                                        <div key={i} className="p-2 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-200 dark:border-green-700/60 flex justify-between items-start">
                                                            <div className="flex-1 text-xs">
                                                                <p className="font-semibold text-gray-800 dark:text-dark-text">{clearance.clearanceType}</p>
                                                                <p className="text-gray-600 dark:text-dark-text-secondary">{t('animalForm.health.clearances.result')} <span className="font-medium">{clearance.result}</span></p>
<p className="text-gray-600 dark:text-dark-text-secondary">
  {t('animalForm.date')}: {formatDate(clearance.dateIssued)}
</p>                                                                {clearance.certificateId && <p className="text-gray-600 dark:text-dark-text-secondary">{t('animalDetail.health.id')}: <span className="font-mono text-xs">{clearance.certificateId}</span></p>}
{clearance.notes && (
  <p className="text-gray-600 dark:text-dark-text-secondary mt-1 italic">
    {t('animals.form.note')}: {clearance.notes}
  </p>
)}                                                            </div>
                                                            <button type="button" onClick={() => removeArrayItem('healthClearances', i)} className="ml-2 flex-shrink-0">
                                                                <Trash2 size={14} className="text-red-500" />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        </>
                                        )}

                                        {/* Legacy fields - still available for reference */}
                                        <div className="border-t pt-3 mt-3">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-3">{t('animalForm.health.otherInformation.title')}</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {!hiddenField('spayNeuterDate') && <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.spayNeuterDate')}</label>
                                                    <DatePicker name="spayNeuterDate" value={formData.spayNeuterDate || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                                </div>}
                                                {!hiddenField('heartwormStatus') && <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.heartwormStatus')}</label>
                                                    <select name="heartwormStatus" value={formData.heartwormStatus || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                        <option value="">{t('animalForm.health.otherInformation.select')}</option>
                                                        <option value="Negative">{t('animalForm.health.otherInformation.heartwormStatuses.negative')}</option>
                                                        <option value="Positive">{t('animalForm.health.otherInformation.heartwormStatuses.positive')}</option>
                                                        <option value="On Prevention">{t('animalForm.health.otherInformation.heartwormStatuses.onPrevention')}</option>
                                                        <option value="Unknown">{t('animalForm.health.otherInformation.heartwormStatuses.unknown')}</option>
                                                    </select>
                                                </div>}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.geneticTestResults')}</label>
                                                    <textarea name="geneticTestResults" value={formData.geneticTestResults || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.health.otherInformation.geneticTestPlaceholder')} />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.chronicConditions')}</label>
                                                    <textarea name="chronicConditions" value={formData.chronicConditions || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.health.otherInformation.chronicConditionsPlaceholder')} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </FormSection>
                                )}

                                {!isSectionHidden('health', 'proceduresDiagnostics') && (
                                <FormSection title={t('animalDetail.health.proceduresAndDiagnostics')} icon={<Microscope size={16} />}>
                                    {/* Medical Procedures */}
                                    <div className="space-y-2">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.medicalProcedures')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                <DatePicker value={newProcedure.date} onChange={(e) => setNewProcedure({ ...newProcedure, date: e.target.value })} className="py-1.5 px-2 text-sm" />
                                                <input type="text" value={newProcedure.name} onChange={(e) => setNewProcedure({ ...newProcedure, name: e.target.value })} placeholder={t('animalForm.health.procedures.procedurePlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newProcedure.notes} onChange={(e) => setNewProcedure({ ...newProcedure, notes: e.target.value })} placeholder={t('animalForm.notes')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <button type="button" onClick={addMedicalProcedure} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.procedures.addProcedure')}</button>
                                        </div>
                                    {(formData.medicalProcedures || []).filter(Boolean).map((rec, i) => <div key={i} className="flex justify-between items-start gap-2 text-xs p-1.5 bg-white dark:bg-dark-card-bg rounded border"><span className="flex-1 min-w-0 break-words">{rec.date}: {rec.name} {rec.notes && `(${rec.notes})`}</span><button type="button" onClick={() => removeArrayItem('medicalProcedures', i)} className="flex-shrink-0"><Trash2 size={14} className="text-red-500" /></button></div>)}
                                    </div>
                                    {/* Lab Results */}
                                    <div className="space-y-2 pt-2 border-t">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.health.procedures.labResults')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                <DatePicker value={newLabResult.date} onChange={(e) => setNewLabResult({ ...newLabResult, date: e.target.value })} className="py-1.5 px-2 text-sm" />
                                                <input type="text" value={newLabResult.testName} onChange={(e) => setNewLabResult({ ...newLabResult, testName: e.target.value })} placeholder={t('animalForm.health.procedures.testNamePlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newLabResult.result} onChange={(e) => setNewLabResult({ ...newLabResult, result: e.target.value })} placeholder={t('animalForm.health.procedures.resultPlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <button type="button" onClick={addLabResult} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.procedures.addLabResult')}</button>
                                        </div>
                                    {(formData.labResults || []).filter(Boolean).map((rec, i) => <div key={i} className="flex justify-between items-start gap-2 text-xs p-1.5 bg-white dark:bg-dark-card-bg rounded border"><span className="flex-1 min-w-0 break-words">{rec.date}: {rec.testName} - {rec.result}</span><button type="button" onClick={() => removeArrayItem('labResults', i)} className="flex-shrink-0"><Trash2 size={14} className="text-red-500" /></button></div>)}
                                    </div>
                                </FormSection>
                                )}

                                {!isSectionHidden('health', 'veterinaryCare') && (
                                <FormSection title={t('animalDetail.health.veterinaryCare')} icon={<Stethoscope size={16} />}>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.primaryVeterinarian')}</label>
                                        <input type="text" name="primaryVet" value={formData.primaryVet} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                    </div>
                                    {/* Vet Visits */}
                                    <div className="space-y-2 pt-2 border-t">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.veterinaryVisits')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                <DatePicker value={newVetVisit.date} onChange={(e) => setNewVetVisit({ ...newVetVisit, date: e.target.value })} className="py-1.5 px-2 text-sm" />
                                                <input type="text" value={newVetVisit.reason} onChange={(e) => setNewVetVisit({ ...newVetVisit, reason: e.target.value })} placeholder={t('animalForm.health.veterinary.reasonPlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newVetVisit.notes} onChange={(e) => setNewVetVisit({ ...newVetVisit, notes: e.target.value })} placeholder={t('animalForm.notes')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <button type="button" onClick={addVetVisit} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.health.veterinary.addVetVisit')}</button>
                                        </div>
                                    {(formData.vetVisits || []).filter(Boolean).map((rec, i) => <div key={i} className="flex justify-between items-start gap-2 text-xs p-1.5 bg-white dark:bg-dark-card-bg rounded border"><span className="flex-1 min-w-0 break-words">{rec.date}: {rec.reason} {rec.notes && `(${rec.notes})`}</span><button type="button" onClick={() => removeArrayItem('vetVisits', i)} className="flex-shrink-0"><Trash2 size={14} className="text-red-500" /></button></div>)}
                                    </div>
                                </FormSection>
                                )}

                                {!isSectionHidden('health', 'endOfLife') && (
                                <FormSection title={t('animalForm.health.endOfLife.title')} icon={<Scale size={16} />}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{formData.status === 'Culled' ? t('animalForm.culledDate') : t('animalForm.deceasedDate')}</label>
                                            <DatePicker name="deceasedDate" value={formData.deceasedDate} onChange={handleChange} maxDate={new Date()} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                        <div>
                                            <label htmlFor="deathCategory" className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('healthCategories.reason')}</label>
                                            <HealthCategorySelect id="deathCategory" kind="death" status={formData.status} value={formData.deathCategory} onChange={(deathCategory) => setFormData(prev => ({ ...prev, deathCategory }))} className="mt-1 block w-full" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.causeOfDeath')}</label>
                                            <input type="text" name="causeOfDeath" value={formData.causeOfDeath} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.necropsyResults')}</label>
                                            <textarea name="necropsyResults" value={formData.necropsyResults} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.health.endOfLifeCareNotes')}</label>
                                            <textarea name="endOfLifeCareNotes" value={formData.endOfLifeCareNotes || ''} onChange={handleChange} rows="2"
                                                className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                placeholder={t('animalForm.health.endOfLife.careNotesPlaceholder')} />
                                        </div>
                                    </div>
                                </FormSection>
                                )}
                            </div>
                        )}
                        {activeTab === 'care' && (
                            <div className="space-y-4">
                                {!isSectionHidden('care', 'nutrition') && (
                                <FormSection title={t('animalDetail.care.nutritionAndFeeding')} icon={<UtensilsCrossed size={16} />} initiallyOpen>
                                    <div className="space-y-3">
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.feedingSchedule')}</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.feedEveryHours')}</label>
                                                    <input type="number" min="1" name="feedingIntervalHours" value={formData.feedingIntervalHours || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.hoursExample')} />
                                                    <div className="flex flex-wrap gap-1 mt-1.5">
                                                        {[6, 8, 12, 24, 48, 72, 168].map(h => (
                                                            <button
                                                                key={h}
                                                                type="button"
                                                                onClick={() => setFormData(prev => ({ ...prev, feedingIntervalHours: h }))}
                                                                className={`text-[11px] px-2 py-0.5 rounded-full border ${Number(formData.feedingIntervalHours) === h ? 'bg-primary dark:bg-dark-primary text-black border-primary' : 'bg-gray-50 dark:bg-dark-surface text-gray-600 dark:text-dark-text-secondary border-gray-300 dark:border-dark-border hover:bg-gray-100 dark:hover:bg-dark-surface-hover'}`}
                                                            >
                                                                {h < 24 ? `${h}h` : `${h / 24}d`}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('feedingCare.lastFed')}</label>
                                                    <p className="mt-1 py-1.5 px-2 text-sm text-gray-500 dark:text-dark-text-muted">{formData.lastFedDate ? formatDate(formData.lastFedDate) : t('animalForm.care.neverFedHint')}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-3">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.feedingDetailsManagement')}</h4>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animalDetail.care.dietType')}</label>
                                                <div className="flex gap-1.5 mb-1.5">
                                                    <button type="button" onClick={() => setDietMode('manual')} className={`flex-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${dietMode === 'manual' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}>{t('animalForm.care.manualEntry')}</button>
                                                    <button type="button" onClick={() => setDietMode('supply')} className={`flex-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${dietMode === 'supply' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}>{t('animalForm.care.fromSupplies')}</button>
                                                </div>
                                                {dietMode === 'manual' ? (
                                                    <div className="space-y-2">
                                                        <div className="flex gap-2">
                                                            <input
                                                                type="text"
                                                                placeholder={t('animalForm.care.placeholders.dietExample')}
                                                                value={dietManualEntry.name}
                                                                onChange={(e) => setDietManualEntry(prev => ({ ...prev, name: e.target.value }))}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        e.preventDefault();
                                                                        if (!dietManualEntry.name.trim()) return;
                                                                        const existing = parseJsonArrayField(formData.dietSupplies) || [];
                                                                        setFormData(prev => ({ ...prev, dietSupplies: [...existing, { name: dietManualEntry.name.trim(), quantity: dietManualEntry.quantity ? Number(dietManualEntry.quantity) : undefined, unit: dietManualEntry.unit.trim() }] }));
                                                                        setDietManualEntry({ name: '', quantity: '', unit: '' });
                                                                    }
                                                                }}
                                                                className="flex-1 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                            />
                                                            <input
                                                                type="number"
                                                                min="0.01"
                                                                step="any"
                                                                placeholder={t('animalForm.care.quantity')}
                                                                aria-label={t('animalForm.care.quantity')}
                                                                value={dietManualEntry.quantity}
                                                                onChange={(e) => setDietManualEntry(prev => ({ ...prev, quantity: e.target.value }))}
                                                                className="w-20 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                            />
                                                            <input
                                                                type="text"
                                                                placeholder={t('animalForm.care.unit')}
                                                                aria-label={t('animalForm.care.unit')}
                                                                value={dietManualEntry.unit}
                                                                onChange={(e) => setDietManualEntry(prev => ({ ...prev, unit: e.target.value }))}
                                                                className="w-20 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    if (!dietManualEntry.name.trim()) return;
                                                                    const existing = parseJsonArrayField(formData.dietSupplies) || [];
                                                                    setFormData(prev => ({ ...prev, dietSupplies: [...existing, { name: dietManualEntry.name.trim(), quantity: dietManualEntry.quantity ? Number(dietManualEntry.quantity) : undefined, unit: dietManualEntry.unit.trim() }] }));
                                                                    setDietManualEntry({ name: '', quantity: '', unit: '' });
                                                                }}
                                                                className="px-3 py-1.5 text-xs font-medium rounded-md bg-primary dark:bg-dark-primary text-black hover:bg-primary-dark flex items-center gap-1 flex-shrink-0"
                                                            >
                                                                <PlusCircle size={14} /> {t('animalForm.care.add')}
                                                            </button>
                                                        </div>
                                                        {parseJsonArrayField(formData.dietSupplies).length > 0 ? (
                                                            <div className="space-y-1">
                                                                {parseJsonArrayField(formData.dietSupplies).map((s, i) => (
                                                                    <div key={i} className="flex flex-wrap justify-between items-center gap-1 p-1.5 bg-blue-50 dark:bg-blue-900/20 rounded text-xs">
                                                                        <span>{s.name}{s.quantity != null && ` • ${s.quantity}${s.unit ? ` ${s.unit}` : ''}`}</span>
                                                                        <input
                                                                            type="number"
                                                                            min="0.01"
                                                                            step="any"
                                                                            aria-label={`${s.name} ${t('animalForm.care.quantity')}`}
                                                                            value={s.quantity ?? ''}
                                                                            onChange={(e) => {
                                                                                const updated = parseJsonArrayField(formData.dietSupplies).map((item, idx) => idx === i ? { ...item, quantity: e.target.value === '' ? undefined : Number(e.target.value) } : item);
                                                                                setFormData(prev => ({ ...prev, dietSupplies: updated }));
                                                                            }}
                                                                            className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text"
                                                                        />
                                                                        <input
                                                                            type="text"
                                                                            aria-label={`${s.name} ${t('animalForm.care.unit')}`}
                                                                            placeholder={t('animalForm.care.unit')}
                                                                            value={s.unit || ''}
                                                                            onChange={(e) => {
                                                                                const updated = parseJsonArrayField(formData.dietSupplies).map((item, idx) => idx === i ? { ...item, unit: e.target.value } : item);
                                                                                setFormData(prev => ({ ...prev, dietSupplies: updated }));
                                                                            }}
                                                                            className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text"
                                                                        />
                                                                        <button type="button" onClick={() => {
                                                                            const updated = parseJsonArrayField(formData.dietSupplies).filter((_, idx) => idx !== i);
                                                                            setFormData(prev => ({ ...prev, dietSupplies: updated }));
                                                                        }} className="text-red-500"><Trash2 size={12} /></button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p className="text-xs text-gray-400 dark:text-dark-text-muted italic">{t('animalForm.care.noDietSupplies')}</p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2">
                                                        <input
                                                            type="text"
                                                            placeholder={t('animalForm.care.searchDietSupplies')}
                                                            value={dietSupplySearch}
                                                            onChange={(e) => setDietSupplySearch(e.target.value)}
                                                            className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                        />
                                                        {loadingDietSupplies && <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.care.loadingSupplies')}</p>}
                                                        <div className="bg-gray-50 dark:bg-dark-surface border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text max-h-40 overflow-y-auto">
                                                            {availableDietSupplies
                                                                .filter(s => s.name?.toLowerCase().includes(dietSupplySearch.toLowerCase()))
                                                                .map(supply => (
                                                                    <div key={supply.id} className="p-2 border-b hover:bg-gray-100 dark:hover:bg-dark-surface-hover cursor-pointer flex justify-between items-center text-xs" onClick={() => {
                                                                        setSelectedDietSupply(supply);
                                                                        const existing = parseJsonArrayField(formData.dietSupplies) || [];
                                                                        const newSupply = { id: supply.id, name: supply.name, category: supply.category, quantity: 1, unit: supply.unit || '' };
                                                                        setFormData(prev => ({ ...prev, dietSupplies: [...existing, newSupply] }));
                                                                        setDietSupplySearch('');
                                                                    }}>
                                                                        <span>{supply.name}</span>
                                                                        <PlusCircle size={14} className="text-primary" />
                                                                    </div>
                                                                ))
                                                            }
                                                        </div>
                                                        <div className="text-xs text-gray-600 dark:text-dark-text-secondary">
                                                            {parseJsonArrayField(formData.dietSupplies).map((s, i) => (
                                                                <div key={i} className="flex flex-wrap justify-between items-center gap-1 p-1 bg-blue-50 dark:bg-blue-900/20 rounded mt-1">
                                                                    <span>{s.name}{s.quantity != null && ` • ${s.quantity}${s.unit ? ` ${s.unit}` : ''}`}</span>
                                                                    <input
                                                                        type="number"
                                                                        min="0.01"
                                                                        step="any"
                                                                        aria-label={`${s.name} ${t('animalForm.care.quantity')}`}
                                                                        value={s.quantity ?? ''}
                                                                        onChange={(e) => {
                                                                            const updated = parseJsonArrayField(formData.dietSupplies).map((item, idx) => idx === i ? { ...item, quantity: e.target.value === '' ? undefined : Number(e.target.value) } : item);
                                                                            setFormData(prev => ({ ...prev, dietSupplies: updated }));
                                                                        }}
                                                                        className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text"
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        aria-label={`${s.name} ${t('animalForm.care.unit')}`}
                                                                        placeholder={t('animalForm.care.unit')}
                                                                        value={s.unit || ''}
                                                                        onChange={(e) => {
                                                                            const updated = parseJsonArrayField(formData.dietSupplies).map((item, idx) => idx === i ? { ...item, unit: e.target.value } : item);
                                                                            setFormData(prev => ({ ...prev, dietSupplies: updated }));
                                                                        }}
                                                                        className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text"
                                                                    />
                                                                    <button type="button" onClick={() => {
                                                                        const updated = parseJsonArrayField(formData.dietSupplies).filter((_, idx) => idx !== i);
                                                                        setFormData(prev => ({ ...prev, dietSupplies: updated }));
                                                                    }} className="text-red-500"><Trash2 size={12} /></button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="pt-2 border-t">
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animalDetail.care.supplements')}</label>
                                                <div className="flex gap-1.5 mb-1.5">
                                                    <button type="button" onClick={() => setSupplementMode('manual')} className={`flex-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${supplementMode === 'manual' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}>{t('animalForm.care.manualEntry')}</button>
                                                    <button type="button" onClick={() => setSupplementMode('supply')} className={`flex-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${supplementMode === 'supply' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'}`}>{t('animalForm.care.fromSupplies')}</button>
                                                </div>
                                                {supplementMode === 'manual' ? (
                                                    <div className="space-y-2">
                                                        <div className="flex flex-col sm:flex-row gap-2">
                                                            <input
                                                                type="text"
                                                                placeholder={t('animalForm.care.placeholders.supplementName')}
                                                                value={supplementManualEntry.name}
                                                                onChange={(e) => setSupplementManualEntry(prev => ({ ...prev, name: e.target.value }))}
                                                                className="flex-1 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                            />
                                                            <input
                                                                type="text"
                                                                placeholder={t('animalForm.care.placeholders.supplementDosage')}
                                                                value={supplementManualEntry.dosage}
                                                                onChange={(e) => setSupplementManualEntry(prev => ({ ...prev, dosage: e.target.value }))}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        e.preventDefault();
                                                                        if (!supplementManualEntry.name.trim()) return;
                                                                        const existing = parseJsonArrayField(formData.supplementSupplies) || [];
                                                                        setFormData(prev => ({ ...prev, supplementSupplies: [...existing, { name: supplementManualEntry.name.trim(), dosage: supplementManualEntry.dosage.trim(), quantity: supplementManualEntry.quantity ? Number(supplementManualEntry.quantity) : undefined, unit: supplementManualEntry.unit.trim() }] }));
                                                                        setSupplementManualEntry({ name: '', dosage: '', quantity: '', unit: '' });
                                                                    }
                                                                }}
                                                                className="w-full sm:w-32 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                            />
                                                            <input type="number" min="0.01" step="any" placeholder={t('animalForm.care.quantity')} aria-label={t('animalForm.care.quantity')} value={supplementManualEntry.quantity} onChange={e => setSupplementManualEntry(prev => ({ ...prev, quantity: e.target.value }))} className="w-20 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                            <input type="text" placeholder={t('animalForm.care.unit')} aria-label={t('animalForm.care.unit')} value={supplementManualEntry.unit} onChange={e => setSupplementManualEntry(prev => ({ ...prev, unit: e.target.value }))} className="w-20 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    if (!supplementManualEntry.name.trim()) return;
                                                                    const existing = parseJsonArrayField(formData.supplementSupplies) || [];
                                                                    setFormData(prev => ({ ...prev, supplementSupplies: [...existing, { name: supplementManualEntry.name.trim(), dosage: supplementManualEntry.dosage.trim(), quantity: supplementManualEntry.quantity ? Number(supplementManualEntry.quantity) : undefined, unit: supplementManualEntry.unit.trim() }] }));
                                                                    setSupplementManualEntry({ name: '', dosage: '', quantity: '', unit: '' });
                                                                }}
                                                                className="px-3 py-1.5 text-xs font-medium rounded-md bg-primary dark:bg-dark-primary text-black hover:bg-primary-dark flex items-center justify-center gap-1 flex-shrink-0 w-full sm:w-auto"
                                                            >
                                                                <PlusCircle size={14} /> {t('animalForm.care.add')}
                                                            </button>
                                                        </div>
                                                        {parseJsonArrayField(formData.supplementSupplies).length > 0 ? (
                                                            <div className="space-y-1">
                                                                {parseJsonArrayField(formData.supplementSupplies).map((s, i) => (
                                                                    <div key={i} className="flex flex-wrap justify-between items-center gap-1 p-1.5 bg-purple-50 dark:bg-purple-900/20 rounded text-xs">
                                                                        <span>{s.name} {s.dosage && `(${s.dosage})`}{s.quantity != null && ` • ${s.quantity}${s.unit ? ` ${s.unit}` : ''}`}</span>
                                                                        <input type="number" min="0.01" step="any" aria-label={`${s.name} ${t('animalForm.care.quantity')}`} value={s.quantity ?? ''} onChange={e => {
                                                                            const updated = parseJsonArrayField(formData.supplementSupplies).map((item, idx) => idx === i ? { ...item, quantity: e.target.value === '' ? undefined : Number(e.target.value) } : item);
                                                                            setFormData(prev => ({ ...prev, supplementSupplies: updated }));
                                                                        }} className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text" />
                                                                        <input type="text" aria-label={`${s.name} ${t('animalForm.care.unit')}`} placeholder={t('animalForm.care.unit')} value={s.unit || ''} onChange={e => {
                                                                            const updated = parseJsonArrayField(formData.supplementSupplies).map((item, idx) => idx === i ? { ...item, unit: e.target.value } : item);
                                                                            setFormData(prev => ({ ...prev, supplementSupplies: updated }));
                                                                        }} className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text" />
                                                                        <button type="button" onClick={() => {
                                                                            const updated = parseJsonArrayField(formData.supplementSupplies).filter((_, idx) => idx !== i);
                                                                            setFormData(prev => ({ ...prev, supplementSupplies: updated }));
                                                                        }} className="text-red-500"><Trash2 size={12} /></button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p className="text-xs text-gray-400 dark:text-dark-text-muted italic">{t('animalForm.care.noSupplements')}</p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2">
                                                        <input
                                                            type="text"
                                                            placeholder={t('animalForm.care.searchSupplementSupplies')}
                                                            value={supplementSupplySearch}
                                                            onChange={(e) => setSupplementSupplySearch(e.target.value)}
                                                            className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                                        />
                                                        {loadingSupplementSupplies && <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.care.loadingSupplies')}</p>}
                                                        <div className="bg-gray-50 dark:bg-dark-surface border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text max-h-40 overflow-y-auto">
                                                            {availableSupplementSupplies
                                                                .filter(s => s.name?.toLowerCase().includes(supplementSupplySearch.toLowerCase()))
                                                                .map(supply => (
                                                                    <div key={supply.id} className="p-2 border-b hover:bg-gray-100 dark:hover:bg-dark-surface-hover cursor-pointer flex justify-between items-center text-xs" onClick={() => {
                                                                        setSelectedSupplementSupply(supply);
                                                                        const existing = parseJsonArrayField(formData.supplementSupplies) || [];
                                                                        const newSupply = { id: supply.id, name: supply.name, category: supply.category, dosage: supply.dosage || '', quantity: 1, unit: supply.unit || '' };
                                                                        setFormData(prev => ({ ...prev, supplementSupplies: [...existing, newSupply] }));
                                                                        setSupplementSupplySearch('');
                                                                    }}>
                                                                        <span>{supply.name}</span>
                                                                        <PlusCircle size={14} className="text-primary" />
                                                                    </div>
                                                                ))
                                                            }
                                                        </div>
                                                        <div className="text-xs text-gray-600 dark:text-dark-text-secondary">
                                                            {parseJsonArrayField(formData.supplementSupplies).map((s, i) => (
                                                                <div key={i} className="flex flex-wrap justify-between items-center gap-1 p-1 bg-purple-50 dark:bg-purple-900/20 rounded mt-1">
                                                                    <span>{s.name} {s.dosage && `(${s.dosage})`}{s.quantity != null && ` • ${s.quantity}${s.unit ? ` ${s.unit}` : ''}`}</span>
                                                                    <input type="number" min="0.01" step="any" aria-label={`${s.name} ${t('animalForm.care.quantity')}`} value={s.quantity ?? ''} onChange={e => {
                                                                        const updated = parseJsonArrayField(formData.supplementSupplies).map((item, idx) => idx === i ? { ...item, quantity: e.target.value === '' ? undefined : Number(e.target.value) } : item);
                                                                        setFormData(prev => ({ ...prev, supplementSupplies: updated }));
                                                                    }} className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text" />
                                                                    <input type="text" aria-label={`${s.name} ${t('animalForm.care.unit')}`} placeholder={t('animalForm.care.unit')} value={s.unit || ''} onChange={e => {
                                                                        const updated = parseJsonArrayField(formData.supplementSupplies).map((item, idx) => idx === i ? { ...item, unit: e.target.value } : item);
                                                                        setFormData(prev => ({ ...prev, supplementSupplies: updated }));
                                                                    }} className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text" />
                                                                    <button type="button" onClick={() => {
                                                                        const updated = parseJsonArrayField(formData.supplementSupplies).filter((_, idx) => idx !== i);
                                                                        setFormData(prev => ({ ...prev, supplementSupplies: updated }));
                                                                    }} className="text-red-500"><Trash2 size={12} /></button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="pt-2 border-t"><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.portionSize')}</label><input type="text" name="portionSize" value={formData.portionSize || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.portionSize')} /></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.feedingMethod')}</label><input type="text" name="feedingMethod" value={formData.feedingMethod || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.feedingMethod')} /></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.feedingLocation')}</label><input type="text" name="feedingLocation" value={formData.feedingLocation || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.feedingLocation')} /></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.waterAccess')}</label><input type="text" name="waterAccess" value={formData.waterAccess || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.waterAccess')} /></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.feedingBehaviorNotes')}</label><textarea name="feedingBehaviorNotes" value={formData.feedingBehaviorNotes || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.feedingBehaviorNotes')} /></div>
                                        </div>
                                    </div>

                                </FormSection>
                                )}
                                {!isSectionHidden('care', 'enclosure') && (
                                <FormSection title={t('animalDetail.care.enclosure')} icon={<Home size={16} />}>
                                    {/* Enclosure Assignment */}
                                    <ManagerOnly locked={isCoOwner}>
                                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700/60 space-y-2 mb-4">
                                        <label className="block text-xs font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.enclosureAssignment')}</label>
                                        {selectedEnclosure ? (
                                            <div className="p-3 bg-white dark:bg-dark-card-bg border border-blue-300 rounded-lg">
                                                <div className="flex items-start gap-4">
                                                    <div className="w-24 h-24 bg-gray-100 dark:bg-dark-surface rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center">
                                                        <AnimalImage src={selectedEnclosure.imageUrl} alt={selectedEnclosure.name} className="w-full h-full object-cover" iconSize={40} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between items-start">
                                                            <p className="font-semibold text-lg text-gray-800 dark:text-dark-text truncate">{selectedEnclosure.name}</p>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedEnclosure(null);
                                                                    setFormData(prev => ({ ...prev, enclosureId: null }));
                                                                }}
                                                                className="text-red-500 hover:text-red-700"
                                                                title={t('animalForm.care.unassignEnclosure')}
                                                            >
                                                                <Unlink size={16} />
                                                            </button>
                                                        </div>
                                                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-dark-text-secondary">
                                                            <div className="flex items-center gap-1">
                                                                <Users size={14} />
                                                                <span>{selectedEnclosure.currentAnimals || 0} / {selectedEnclosure.capacity || '?'}</span>
                                                            </div>
                                                            {selectedEnclosure.dimensions && (selectedEnclosure.dimensions.length || selectedEnclosure.dimensions.width) && (
                                                                <div className="flex items-center gap-1">
                                                                    <Ruler size={14} />
                                                                    <span>{`${selectedEnclosure.dimensions.length || '?'} x ${selectedEnclosure.dimensions.width || '?'} ${selectedEnclosure.dimensions.unit}`}</span>
                                                                </div>
                                                            )}
                                                            {selectedEnclosure.purpose && selectedEnclosure.purpose !== 'general' && (
                                                                <div className="flex items-center gap-1" title={`${t('enclosures.detail.purpose')}: ${t(`enclosures.purposes.${normalizeEnclosurePurpose(selectedEnclosure.purpose)}`)}`}>
                                                                    <Target size={14} />
                                                                    <span>{t(`enclosures.purposes.${normalizeEnclosurePurpose(selectedEnclosure.purpose)}`)}</span>
                                                                </div>
                                                            )}
                                                            {selectedEnclosure.enclosureType && (
                                                                <div className="flex items-center gap-1" title={`${t('enclosures.detail.type')}: ${selectedEnclosure.enclosureType}`}>
                                                                    <Home size={14} />
                                                                    <span>{selectedEnclosure.enclosureType}</span>
                                                                </div>
                                                            )}
                                                            {(selectedEnclosure.tempMin || selectedEnclosure.tempMax) && (
                                                                <div className="flex items-center gap-1" title={t('enclosures.detail.temperatureRange')}>
                                                                    <Thermometer size={14} />
                                                                    <span>{selectedEnclosure.tempMin || '?'} - {selectedEnclosure.tempMax || '?'}°</span>
                                                                </div>
                                                            )}
                                                            {(selectedEnclosure.humidityMin || selectedEnclosure.humidityMax) && (
                                                                <div className="flex items-center gap-1" title={t('enclosures.detail.humidityRange')}>
                                                                    <Droplets size={14} />
                                                                    <span>{selectedEnclosure.humidityMin || '?'} - {selectedEnclosure.humidityMax || '?'}%</span>
                                                                </div>
                                                            )}
                                                            {(selectedEnclosure.lightingType || (selectedEnclosure.lightsOnTime && selectedEnclosure.lightsOffTime)) && (
                                                                <div className="flex items-center gap-1" title={t('enclosures.detail.lighting')}>
                                                                    <Leaf size={14} />
                                                                    <span className="truncate">
                                                                        {selectedEnclosure.lightingType}
                                                                        {selectedEnclosure.lightingType && (selectedEnclosure.lightsOnTime && selectedEnclosure.lightsOffTime) ? ' • ' : ''}
                                                                        {selectedEnclosure.lightsOnTime && selectedEnclosure.lightsOffTime ? `${selectedEnclosure.lightsOnTime}-${selectedEnclosure.lightsOffTime}` : ''}
                                                                    </span>
                                                                </div>
                                                            )}
                                                            {selectedEnclosure.bedding && (
                                                                <div className="flex items-center gap-1" title={`${t('enclosures.detail.beddingSubstrate')}: ${selectedEnclosure.bedding}`}>
                                                                    <Package size={14} />
                                                                    <span className="truncate">{selectedEnclosure.bedding}</span>
                                                                </div>
                                                            )}
                                                            {selectedEnclosure.enrichment && (
                                                                <div className="flex items-center gap-1" title={`${t('enclosures.detail.enrichment')}: ${selectedEnclosure.enrichment}`}>
                                                                    <Sparkles size={14} />
                                                                    <span className="truncate">{selectedEnclosure.enrichment}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        {selectedEnclosure.speciesLabels && selectedEnclosure.speciesLabels.length > 0 && (
                                                            <div className="mt-1 flex items-center gap-1 text-xs text-gray-500 dark:text-dark-text-muted">
                                                                <Cat size={12} />
                                                                <span className="truncate">{t('enclosures.form.suitableSpecies')}: {selectedEnclosure.speciesLabels.map(getLocalizedSpeciesName).join(', ')}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowAssignEnclosureModal(true)}
                                                    className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium hover:bg-primary/90 transition-colors"
                                                >
                                                    {t('animalForm.care.searchAssignEnclosure')}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    </ManagerOnly>
                                </FormSection>
                                )}

                                {/* Environment Needs */}
                                {!isSectionHidden('care', 'environmentNeeds') && (
                                <FormSection title={t('animalForm.care.environmentNeeds')} icon={<Leaf size={16} />}>
                                    <div className="space-y-3">
                                        {/* Lighting */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.lighting')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.lightingType')}</label><input type="text" name="lightingType" value={formData.lightingType || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.lightingType')} /></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.lightingSchedule')}</label><input type="text" name="lightingSchedule" value={formData.lightingSchedule || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.lightingSchedule')} /></div>
                                        </div>

                                        {/* Sound & Noise */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.soundAndNoise')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.noiseToleranceLevel')}</label><input type="text" name="noiseToleranceLevel" value={formData.noiseToleranceLevel || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.noiseTolerance')} /></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.soundPreferencesTriggers')}</label><input type="text" name="soundPreferences" value={formData.soundPreferences || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.soundPreferences')} /></div>
                                        </div>

                                        {/* Enrichment */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.enrichmentAndActivity')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.enrichmentNeeds')}</label><textarea name="enrichmentNeeds" value={formData.enrichmentNeeds || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.enrichmentNeeds')} /></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.enrichmentScheduleFrequency')}</label><input type="text" name="enrichmentFrequency" value={formData.enrichmentFrequency || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.enrichmentFrequency')} /></div>
                                        </div>

                                    </div>
                                </FormSection>
                                )}

                                {/* Grooming & Coat Care */}
                                {!isSectionHidden('care', 'groomingCoatCare') && (
                                <FormSection title={t('animalDetail.care.groomingAndPersonalCare')} icon={<Scissors size={16} />}>
                                    <div className="space-y-3">
                                        {/* General Grooming */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.generalGrooming')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{careFieldLabel('groomingNeeds', 'Grooming Needs', 'groomingNeeds')}</label><input type="text" name="groomingNeeds" value={formData.groomingNeeds} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.groomingNeeds')} /></div>
                                            {!hiddenField('sheddingLevel') && <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.sheddingLevel')}</label><input type="text" name="sheddingLevel" value={formData.sheddingLevel} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.sheddingLevel')} /></div>}
                                            <ScheduleFieldControl value={formData.groomingSchedule} onChange={v => setFormData(prev => ({ ...prev, groomingSchedule: v }))} />
                                        </div>

                                        {/* Brushing & Bathing */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.brushingAndBathing')}</h4>
                                            {!hiddenField('brushingFrequency') && <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.brushingFrequency')}</label><input type="text" name="brushingFrequency" value={formData.brushingFrequency || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.brushingFrequency')} /></div>}
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{careFieldLabel('bathingFrequency', 'Bathing Frequency & Requirements', 'bathingFrequency')}</label><input type="text" name="bathingFrequency" value={formData.bathingFrequency || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.bathingFrequency')} /></div>
                                            {!hiddenField('coatCareNotes') && <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.coatCareNotes')}</label><textarea name="coatCareNotes" value={formData.coatCareNotes || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.coatCareNotes')} /></div>}
                                            {!hiddenField('brushingFrequency') && <ScheduleFieldControl label={t('animalDetail.care.brushingFrequency')} value={formData.brushingSchedule} onChange={v => setFormData(prev => ({ ...prev, brushingSchedule: v }))} />}
                                            <ScheduleFieldControl label={t('animalDetail.care.bathingFrequency')} value={formData.bathingSchedule} onChange={v => setFormData(prev => ({ ...prev, bathingSchedule: v }))} />
                                        </div>

                                        {/* Specialized Care */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.specializedCare')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.nailCareRequirements')}</label><input type="text" name="nailCareRequirements" value={formData.nailCareRequirements || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.nailCare')} /></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{careFieldLabel('beakHoofScaleMaintenance', 'Beak/Hoof/Scale Maintenance', 'beakHoofScaleMaintenance')}</label><input type="text" name="beakHoofScaleMaintenance" value={formData.beakHoofScaleMaintenance || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.beakHoofScale')} /></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{careFieldLabel('skinEarCareNeeds', 'Skin & Ear Care Needs', 'skinEarCareNeeds')}</label><input type="text" name="skinEarCareNeeds" value={formData.skinEarCareNeeds || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.skinEarCare')} /></div>
                                            {!hiddenField('dentalCareRequirements') && <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.dentalCareRequirements')}</label><input type="text" name="dentalCareRequirements" value={formData.dentalCareRequirements || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.dentalCare')} /></div>}
                                            <ScheduleFieldControl label={t('animalDetail.care.nailCareRequirements')} value={formData.nailCareSchedule} onChange={v => setFormData(prev => ({ ...prev, nailCareSchedule: v }))} />
                                            <ScheduleFieldControl label={t('animalDetail.care.beakHoofScaleMaintenance')} value={formData.beakHoofScaleSchedule} onChange={v => setFormData(prev => ({ ...prev, beakHoofScaleSchedule: v }))} />
                                            <ScheduleFieldControl label={t('animalDetail.care.skinEarCareNeeds')} value={formData.skinEarCareSchedule} onChange={v => setFormData(prev => ({ ...prev, skinEarCareSchedule: v }))} />
                                            {!hiddenField('dentalCareRequirements') && <ScheduleFieldControl label={t('animalDetail.care.dentalCareRequirements')} value={formData.dentalCareSchedule} onChange={v => setFormData(prev => ({ ...prev, dentalCareSchedule: v }))} />}
                                        </div>

                                        {/* General Notes */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{careFieldLabel('groomingNotes', 'Grooming Notes & Preferences', 'groomingNotes')}</h4>
                                            <textarea name="groomingNotes" value={formData.groomingNotes || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.groomingNotes')} />
                                        </div>
                                    </div>
                                </FormSection>
                                )}

                                {/* Special Requirements */}
                                {!isSectionHidden('care', 'specialRequirements') && (
                                <FormSection title={t('animalDetail.care.specialCareAndHealthMonitoring')} icon={<Heart size={16} />}>
                                    <div className="space-y-3">
                                        {/* Dietary */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.dietaryRequirementsRestrictions')}</h4>
                                            <textarea name="dietaryRestrictions" value={formData.dietaryRestrictions || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.dietaryRestrictions')} />
                                        </div>

                                        {/* Dietary Preferences */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.dietaryPreferences')}</h4>
                                            <textarea name="dietaryPreferences" value={formData.dietaryPreferences || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.dietaryPreferences')} />
                                        </div>

                                        {/* Special Care Needs */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.specialCareNeeds')}</h4>
                                            <textarea name="specialCareNeeds" value={formData.specialCareNeeds || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.specialCareNeeds')} />
                                            <ScheduleFieldControl value={formData.specialCareSchedule} onChange={v => setFormData(prev => ({ ...prev, specialCareSchedule: v }))} />
                                        </div>

                                        {/* Special Observations */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.specialObservations')}</h4>
                                            <textarea name="healthMonitoringNotes" value={formData.healthMonitoringNotes || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.healthMonitoring')} />
                                            <ScheduleFieldControl value={formData.healthMonitoringSchedule} onChange={v => setFormData(prev => ({ ...prev, healthMonitoringSchedule: v }))} />
                                        </div>

                                        {/* General Special Requirements */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.care.additionalSpecialRequirements')}</h4>
                                            <textarea name="additionalSpecialRequirements" value={formData.additionalSpecialRequirements || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.additionalSpecialRequirements')} />
                                        </div>
                                    </div>
                                </FormSection>
                                )}

                                {/* Animal Care Tasks (direct, hands-on animal upkeep shown in Scheduled Care section of the management view) */}
                                {!isSectionHidden('care', 'animalCareTasks') && (
                                <FormSection title={t('animalDetail.care.animalSpecificTasks')} icon={<CheckSquare size={16} />}>
                                    <div className="space-y-3">
                                        <datalist id="care-task-suggestions">
                                            {getCareTaskSuggestions().map(s => <option key={s} value={s} />)}
                                        </datalist>

                                        <ApplyCareTemplateButton
                                            species={formData.species}
                                            existingTasks={formData.animalCareTasks}
                                            onApply={(newTasks) => setFormData(prev => ({ ...prev, animalCareTasks: [...(prev.animalCareTasks || []), ...newTasks] }))}
                                        />

                                        {/* Add New Animal-Specific Care Task */}
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.addAnimalCareTask')}</h4>
                                            <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.care.animalCareTaskDescription')}</p>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                <input type="text" list="care-task-suggestions" value={newAnimalCareTaskName} onChange={e => setNewAnimalCareTaskName(e.target.value)} placeholder={t('animalForm.care.taskNamePlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="number" min="1" value={newAnimalCareTaskFreq} onChange={e => setNewAnimalCareTaskFreq(e.target.value)} placeholder={t('animalForm.care.frequencyDaysPlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newAnimalCareTaskNotes} onChange={e => setNewAnimalCareTaskNotes(e.target.value)} placeholder={t('animalForm.care.notesOptionalPlaceholder')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text md:col-span-2" />
                                            </div>
                                            <button type="button" onClick={() => {
                                                if (newAnimalCareTaskName.trim()) {
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        animalCareTasks: [...(prev.animalCareTasks || []), {
                                                            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                                                            taskName: newAnimalCareTaskName.trim(),
                                                            notes: newAnimalCareTaskNotes.trim() || null,
                                                            frequencyDays: newAnimalCareTaskFreq ? Number(newAnimalCareTaskFreq) : null,
                                                            lastDoneDate: null,
                                                        }]
                                                    }));
                                                    setNewAnimalCareTaskName('');
                                                    setNewAnimalCareTaskFreq('');
                                                    setNewAnimalCareTaskNotes('');
                                                }
                                            }} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.care.addTask')}</button>
                                        </div>

                                        {/* Existing Animal-Specific Care Tasks */}
                                        {(formData.animalCareTasks || []).length > 0 && (
                                            <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.care.animalCareTasksCount', { count: (formData.animalCareTasks || []).length })}</h4>
                                                <div className="space-y-1 max-h-48 overflow-y-auto">
                                                    {(formData.animalCareTasks || []).map((task, i) => (
                                                        <div key={task.id || i} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-dark-surface rounded border border-gray-200 dark:border-dark-border text-xs">
                                                            <div className="flex-1 min-w-0">
                                                                <p className="font-medium text-gray-700 dark:text-dark-text-secondary truncate">{task.taskName}</p>
                                                                <p className="text-gray-500 dark:text-dark-text-muted text-xs">
                                                                    {task.frequencyDays ? t('animalDetail.care.everyDays', { count: task.frequencyDays }) : t('enclosures.detail.noSchedule')}
                                                                    {task.lastDoneDate ? ` • ${t('feedingCare.lastDone')}: ${formatDate(task.lastDoneDate)}` : ''}
                                                                </p>
                                                                {task.notes && <p className="text-gray-400 dark:text-dark-text-muted text-xs truncate" title={task.notes}>{task.notes}</p>}
                                                            </div>
                                                            <button type="button" onClick={() => {
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    animalCareTasks: (prev.animalCareTasks || []).filter((_, idx) => idx !== i)
                                                                }));
                                                            }} className="text-red-500 hover:text-red-700 ml-2 flex-shrink-0">
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </FormSection>
                                )}
                            </div>
                        )}
                        {activeTab === 'behavior' && (
                            <div className="space-y-4">
                                {!isSectionHidden('behavior', 'quickAssessment') && (
                                <FormSection title={t('animalDetail.behavior.quickAssessment')} icon={<Activity size={16} />}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animalForm.behavioralTemperament')}</label>
                                            <select
                                    name="behavioralTemperament"
                                    value={formData.behavioralTemperament || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, behavioralTemperament: e.target.value }))}
                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                >
                                    {BEHAVIORAL_TEMPERAMENT_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label ? t(opt.label) : opt.label}
                                        </option>
                                    ))}
                                </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animalForm.confidence')}</label>
                                            <select
                                    name="confidence"
                                    value={formData.confidence || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, confidence: e.target.value }))}
                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                >
                                    {CONFIDENCE_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label ? t(opt.label) : opt.label}
                                        </option>
                                    ))}
                                </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animalForm.handling')}</label>
                                            <select
                                    name="handling"
                                    value={formData.handling || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, handling: e.target.value }))}
                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                >
                                    {HANDLING_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label ? t(opt.label) : opt.label}
                                        </option>
                                    ))}
                                </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animalForm.activityLevel')}</label>
                                            <select
                                    name="activity"
                                    value={formData.activity || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, activity: e.target.value }))}
                                    className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                >
                                    {ACTIVITY_LEVEL_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label ? t(opt.label) : opt.label}
                                        </option>
                                    ))}
                                </select>
                                        </div>
                                    </div>
                                </FormSection>
                                )}

                                {!isSectionHidden('behavior', 'behaviorTemperament') && (
                                <FormSection title={t('animalDetail.behavior.temperamentAndSocial')} icon={<MessageSquare size={16} />} initiallyOpen>
                                    <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.temperament')}</label><input type="text" name="temperament" value={formData.temperament} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.temperament')} /></div>
                                    <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.handlingTolerance')}</label><input type="text" name="handlingTolerance" value={formData.handlingTolerance} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.handlingTolerance')} /></div>
                                    <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.socialStructure')}</label><textarea name="socialStructure" value={formData.socialStructure} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.socialStructure')} /></div>
                                </FormSection>
                                )}

                                {!isSectionHidden('behavior', 'activityTraining') && (
                                <FormSection title={t('animalDetail.behavior.activityAndTraining')} icon={<Brain size={16} />}>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.activityCycle')}</label>
                                            <select name="activityCycle" value={formData.activityCycle} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                <option value="">{t('animalForm.behavior.select')}</option>
                                                <option value="Diurnal">{t('animalForm.behavior.activityCycles.diurnal')}</option>
                                                <option value="Nocturnal">{t('animalForm.behavior.activityCycles.nocturnal')}</option>
                                                <option value="Crepuscular">{t('animalForm.behavior.activityCycles.crepuscular')}</option>
                                            </select>
                                        </div>
                                        {!hiddenField('exerciseRequirements') && <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.exerciseRequirements')}</label><input type="text" name="exerciseRequirements" value={formData.exerciseRequirements} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>}
                                        {!hiddenField('dailyExerciseMinutes') && <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.dailyExerciseMinutes')}</label><input type="number" name="dailyExerciseMinutes" value={formData.dailyExerciseMinutes} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>}
                                    </div>
                                    {!hiddenField('trainingLevel') && <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.trainingLevel')}</label><input type="text" name="trainingLevel" value={formData.trainingLevel} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>}
                                    {!hiddenField('trainingDisciplines') && <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.trainingDisciplines')}</label><input type="text" name="trainingDisciplines" value={formData.trainingDisciplines} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>}
                                    <div className="flex flex-wrap gap-4 pt-2">
                                        {!hiddenField('crateTrained') && <label className="flex items-center gap-2"><input type="checkbox" name="crateTrained" checked={!!formData.crateTrained} onChange={handleChange} className="form-checkbox h-4 w-4" /> {t('animalDetail.behavior.crateTrained')}</label>}
                                        {!hiddenField('litterTrained') && <label className="flex items-center gap-2"><input type="checkbox" name="litterTrained" checked={!!formData.litterTrained} onChange={handleChange} className="form-checkbox h-4 w-4" /> {t('animalDetail.behavior.litterTrained')}</label>}
                                        {!hiddenField('leashTrained') && <label className="flex items-center gap-2"><input type="checkbox" name="leashTrained" checked={!!formData.leashTrained} onChange={handleChange} className="form-checkbox h-4 w-4" /> {t('animalDetail.behavior.leashTrained')}</label>}
                                        {!hiddenField('freeFlightTrained') && <label className="flex items-center gap-2"><input type="checkbox" name="freeFlightTrained" checked={!!formData.freeFlightTrained} onChange={handleChange} className="form-checkbox h-4 w-4" /> {t('animalDetail.behavior.freeFlightTrained')}</label>}
                                    </div>
                                </FormSection>
                                )}

                                {!isSectionHidden('behavior', 'workingRoleCertifications') && (!hiddenField('workingRole') || !hiddenField('certifications')) && (
                                <FormSection title={t('animalForm.behavior.workingRoleCertifications')} icon={<Trophy size={16} />}>
                                    <div className="space-y-3">
                                        {!hiddenField('workingRole') && <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.workingRole')}</label><input type="text" name="workingRole" value={formData.workingRole || ''} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.workingRole')} /></div>}
                                        {!hiddenField('certifications') && <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.certifications')}</label><textarea name="certifications" value={formData.certifications || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.certifications')} /></div>}
                                    </div>
                                </FormSection>
                                )}

                                {!isSectionHidden('behavior', 'knownIssuesSafety') && (
                                <FormSection title={t('animalForm.behavior.knownIssuesSafety')} icon={<AlertTriangle size={16} />}>
                                    <div className="space-y-3">
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.behavioralIssues')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.behavioralIssues')}</label><textarea name="behavioralIssues" value={formData.behavioralIssues} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.behavioralIssues')} /></div>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.biteHistory')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.biteHistory')}</label><textarea name="biteHistory" value={formData.biteHistory} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.biteHistory')} /></div>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.reactivityAndTriggers')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.reactivityNotes')}</label><textarea name="reactivityNotes" value={formData.reactivityNotes} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.reactivity')} /></div>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.escapeAndFlightRisk')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.escapeRiskLevel')}</label><select name="escapeRiskLevel" value={formData.escapeRiskLevel || 'Low'} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="None">{t('animalForm.behavior.escapeRiskOptions.none')}</option><option value="Low">{t('animalForm.behavior.escapeRiskOptions.low')}</option><option value="Moderate">{t('animalForm.behavior.escapeRiskOptions.moderate')}</option><option value="High">{t('animalForm.behavior.escapeRiskOptions.high')}</option><option value="Critical">{t('animalForm.behavior.escapeRiskOptions.critical')}</option></select></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.escapeMethodsFlightTriggers')}</label><textarea name="escapeBehavior" value={formData.escapeBehavior || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.escapeBehavior')} /></div>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.stereotypicStressBehaviors')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.stereotypicBehaviorsPresent')}</label><textarea name="stereotypicBehaviors" value={formData.stereotypicBehaviors || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.stereotypicBehaviors')} /></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.stressIndicators')}</label><textarea name="stressIndicators" value={formData.stressIndicators || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.stressIndicators')} /></div>
                                        </div>
                                    </div>
                                </FormSection>
                                )}

                                {!isSectionHidden('behavior', 'trainingSchedules') && (
                                <FormSection title={t('animalDetail.behavior.trainingSchedules')} icon={<Brain size={16} />}>
                                    <p className="text-xs text-gray-500 dark:text-dark-text-muted -mt-1">{t('animalForm.behavior.optionalTrainingSchedules')}</p>
                                    <div className="space-y-3">
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-1">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.schedules.dailyExercise')}</h4>
                                            <ScheduleFieldControl label={t('animalDetail.behavior.schedules.dailyExercise')} value={formData.exerciseSchedule} onChange={v => setFormData(prev => ({ ...prev, exerciseSchedule: v }))} />
                                        </div>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-1">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.schedules.crateTraining')}</h4>
                                            <ScheduleFieldControl label={t('animalDetail.behavior.schedules.crateTraining')} value={formData.crateTrainingSchedule} onChange={v => setFormData(prev => ({ ...prev, crateTrainingSchedule: v }))} />
                                        </div>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-1">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.schedules.litterTraining')}</h4>
                                            <ScheduleFieldControl label={t('animalDetail.behavior.schedules.litterTraining')} value={formData.litterTrainingSchedule} onChange={v => setFormData(prev => ({ ...prev, litterTrainingSchedule: v }))} />
                                        </div>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-1">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.schedules.leashTraining')}</h4>
                                            <ScheduleFieldControl label={t('animalDetail.behavior.schedules.leashTraining')} value={formData.leashTrainingSchedule} onChange={v => setFormData(prev => ({ ...prev, leashTrainingSchedule: v }))} />
                                        </div>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-1">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.schedules.freeFlightTraining')}</h4>
                                            <ScheduleFieldControl label={t('animalDetail.behavior.schedules.freeFlightTraining')} value={formData.freeFlightTrainingSchedule} onChange={v => setFormData(prev => ({ ...prev, freeFlightTrainingSchedule: v }))} />
                                        </div>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-1">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.schedules.workingRoleTraining')} <span className="font-normal text-gray-400 dark:text-dark-text-muted">{t('animalForm.behavior.workingRoleScheduleNote')}</span></h4>
                                            <ScheduleFieldControl label={t('animalDetail.behavior.schedules.workingRoleTraining')} value={formData.workingRoleTrainingSchedule} onChange={v => setFormData(prev => ({ ...prev, workingRoleTrainingSchedule: v }))} />
                                        </div>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-1">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.schedules.behavioralIssueTraining')} <span className="font-normal text-gray-400 dark:text-dark-text-muted">{t('animalForm.behavior.behavioralIssueScheduleNote')}</span></h4>
                                            <ScheduleFieldControl label={t('animalDetail.behavior.schedules.behavioralIssueTraining')} value={formData.behavioralIssueTrainingSchedule} onChange={v => setFormData(prev => ({ ...prev, behavioralIssueTrainingSchedule: v }))} />
                                        </div>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-1">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.schedules.reactivityTraining')}</h4>
                                            <ScheduleFieldControl label={t('animalDetail.behavior.schedules.reactivityTraining')} value={formData.reactivityTrainingSchedule} onChange={v => setFormData(prev => ({ ...prev, reactivityTrainingSchedule: v }))} />
                                        </div>
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-1">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalDetail.behavior.schedules.flightRiskTraining')}</h4>
                                            <ScheduleFieldControl label={t('animalDetail.behavior.schedules.flightRiskTraining')} value={formData.flightRiskTrainingSchedule} onChange={v => setFormData(prev => ({ ...prev, flightRiskTrainingSchedule: v }))} />
                                        </div>
                                    </div>
                                </FormSection>
                                )}

                                {!isSectionHidden('behavior', 'temperamentAssessment') && (
                                <FormSection title={t('animalForm.behavior.temperamentAssessment')} icon={<Brain size={16} />}>
                                    <div className="space-y-3">
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="flex justify-between items-center">
                                                <label className="text-xs font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.aggressionLevel')}</label>
                                                <span className="text-xs bg-primary text-black px-2 py-1 rounded">{formData.aggressionLevel || 3}</span>
                                            </div>
                                            <input type="range" name="aggressionLevel" min="1" max="5" value={formData.aggressionLevel || 3} onChange={handleChange} className="w-full" />
                                            <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.behavior.aggressionScale')}</p>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mt-2">{t('animalForm.behavior.aggressionTriggers')}</label><textarea name="aggressionTriggers" value={formData.aggressionTriggers || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.aggressionTriggers')} /></div>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="flex justify-between items-center">
                                                <label className="text-xs font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.fearAnxietyLevel')}</label>
                                                <span className="text-xs bg-primary text-black px-2 py-1 rounded">{formData.fearAnxietyLevel || 3}</span>
                                            </div>
                                            <input type="range" name="fearAnxietyLevel" min="1" max="5" value={formData.fearAnxietyLevel || 3} onChange={handleChange} className="w-full" />
                                            <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.behavior.fearAnxietyScale')}</p>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mt-2">{t('animalForm.behavior.specificFears')}</label><textarea name="specificFears" value={formData.specificFears || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.specificFears')} /></div>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="flex justify-between items-center">
                                                <label className="text-xs font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.boldnessLevel')}</label>
                                                <span className="text-xs bg-primary text-black px-2 py-1 rounded">{formData.boldnessLevel || 3}</span>
                                            </div>
                                            <input type="range" name="boldnessLevel" min="1" max="5" value={formData.boldnessLevel || 3} onChange={handleChange} className="w-full" />
                                            <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.behavior.boldnessScale')}</p>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="flex justify-between items-center">
                                                <label className="text-xs font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.sociabilityLevel')}</label>
                                                <span className="text-xs bg-primary text-black px-2 py-1 rounded">{formData.sociabilityLevel || 3}</span>
                                            </div>
                                            <input type="range" name="sociabilityLevel" min="1" max="5" value={formData.sociabilityLevel || 3} onChange={handleChange} className="w-full" />
                                            <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.behavior.sociabilityScale')}</p>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="flex justify-between items-center">
                                                <label className="text-xs font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.independenceLevel')}</label>
                                                <span className="text-xs bg-primary text-black px-2 py-1 rounded">{formData.independenceLevel || 3}</span>
                                            </div>
                                            <input type="range" name="independenceLevel" min="1" max="5" value={formData.independenceLevel || 3} onChange={handleChange} className="w-full" />
                                            <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.behavior.independenceScale')}</p>
                                        </div>
                                    </div>
                                </FormSection>
                                )}

                                {!isSectionHidden('behavior', 'specializedTraits') && (
                                <FormSection title={t('animalForm.behavior.specializedTraits')} icon={<Sparkles size={16} />}>
                                    <div className="space-y-3">
                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.preyDriveAndHunting')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.preyDriveLevel')}</label><select name="preyDriveLevel" value={formData.preyDriveLevel || 'Unknown'} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="Unknown">{t('animalForm.behavior.preyDriveOptions.unknown')}</option><option value="None">{t('animalForm.behavior.preyDriveOptions.none')}</option><option value="Low">{t('animalForm.behavior.preyDriveOptions.low')}</option><option value="Moderate">{t('animalForm.behavior.preyDriveOptions.moderate')}</option><option value="High">{t('animalForm.behavior.preyDriveOptions.high')}</option><option value="Very High">{t('animalForm.behavior.preyDriveOptions.veryHigh')}</option></select></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.huntingBehaviorNotes')}</label><textarea name="huntingBehavior" value={formData.huntingBehavior || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.huntingBehavior')} /></div>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.feedingBehavior')}</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.foodAggressionLevel')}</label><select name="foodAggressionLevel" value={formData.foodAggressionLevel || 'None'} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="None">{t('animalForm.behavior.foodAggressionOptions.none')}</option><option value="Mild">{t('animalForm.behavior.foodAggressionOptions.mild')}</option><option value="Moderate">{t('animalForm.behavior.foodAggressionOptions.moderate')}</option><option value="Severe">{t('animalForm.behavior.foodAggressionOptions.severe')}</option></select></div>
                                                <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.eatingSpeed')}</label><select name="eatingSpeed" value={formData.eatingSpeed || 'Normal'} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="Very Slow">{t('animalForm.behavior.eatingSpeedOptions.verySlow')}</option><option value="Slow">{t('animalForm.behavior.eatingSpeedOptions.slow')}</option><option value="Normal">{t('animalForm.behavior.eatingSpeedOptions.normal')}</option><option value="Fast">{t('animalForm.behavior.eatingSpeedOptions.fast')}</option><option value="Very Fast">{t('animalForm.behavior.eatingSpeedOptions.veryFast')}</option></select></div>
                                            </div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.foodPreferences')}</label><textarea name="foodPreferences" value={formData.foodPreferences || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.foodPreferences')} /></div>
                                        </div>

                                        {!hiddenField('attachmentStyle') && <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.bondingAndAttachment')}</h4>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.attachmentType')}</label><select name="attachmentStyle" value={formData.attachmentStyle || 'Unknown'} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="Unknown">{t('animalForm.behavior.attachmentOptions.unknown')}</option><option value="Solitary">{t('animalForm.behavior.attachmentOptions.solitary')}</option><option value="Pair Bonded">{t('animalForm.behavior.attachmentOptions.pairBonded')}</option><option value="Group Bonded">{t('animalForm.behavior.attachmentOptions.groupBonded')}</option><option value="Handler Bonded">{t('animalForm.behavior.attachmentOptions.handlerBonded')}</option><option value="Multi-individual">{t('animalForm.behavior.attachmentOptions.multiIndividual')}</option></select></div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.bondingBehavior')}</label><textarea name="bondingBehavior" value={formData.bondingBehavior || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.bondingBehavior')} /></div>
                                        </div>}

                                        <div className="bg-white dark:bg-dark-card-bg p-3 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.sensorySensitivities')}</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.noiseSensitivity')}</label><select name="noiseSensitivity" value={formData.noiseSensitivity || 'Normal'} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="Normal">{t('animalForm.behavior.sensitivityOptions.normal')}</option><option value="Mildly Sensitive">{t('animalForm.behavior.sensitivityOptions.mildlySensitive')}</option><option value="Highly Sensitive">{t('animalForm.behavior.sensitivityOptions.highlySensitive')}</option></select></div>
                                                <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.touchSensitivity')}</label><select name="touchSensitivity" value={formData.touchSensitivity || 'Normal'} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="Normal">{t('animalForm.behavior.sensitivityOptions.normal')}</option><option value="Mildly Sensitive">{t('animalForm.behavior.sensitivityOptions.mildlySensitive')}</option><option value="Highly Sensitive">{t('animalForm.behavior.sensitivityOptions.highlySensitive')}</option></select></div>
                                                <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.lightSensitivity')}</label><select name="lightSensitivity" value={formData.lightSensitivity || 'Normal'} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="Normal">{t('animalForm.behavior.sensitivityOptions.normal')}</option><option value="Prefers Dim">{t('animalForm.behavior.sensitivityOptions.prefersDim')}</option><option value="Highly Sensitive">{t('animalForm.behavior.sensitivityOptions.highlySensitive')}</option></select></div>
                                            </div>
                                            <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.behavior.sensoryNotes')}</label><textarea name="sensoryNotes" value={formData.sensoryNotes || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animalForm.care.placeholders.sensoryNotes')} /></div>
                                        </div>
                                    </div>
                                </FormSection>
                                )}
                            </div>
                        )}
                        {activeTab === 'breeding' && (
                            <div className="space-y-4">
                                {/* SECTION 1: Current Reproductive State */}
                                {!isSectionHidden('breeding', 'currentReproductiveState') && (
                                <FormSection title={t('animals.form.currentReproductiveState')} icon={<Heart size={16} />}>
                                    {/* Auto-calculated display */}
                                    <div className="space-y-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded-lg mb-3">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animals.form.autoCalculatedFromLitters')}</h4>
                                        <div className="space-y-1 text-sm text-gray-700 dark:text-dark-text-secondary">
<div> 📋 {t('animalDetail.breeding.plannedMating')}: {formData.isPlannedMating ? '✓' : '✗'} </div>                                            
<div> ⚡ {t('animalDetail.breeding.inMating')}: {formData.isInMating ? '✓' : '✗'} </div>                                            
{formData.gender !== 'Male' && <div>🤰 {fieldLabel('isPregnant', t('animalList.pregnant'))}: {formData.isPregnant ? '✓' : '✗'}</div>}
{formData.gender !== 'Male' && !hiddenField('isNursing') && (
  <div>
    🍼 {t('animalDetail.breeding.nursing')}: {formData.isNursing ? '✓' : '✗'}
  </div>
)}                                        </div>
                                        {(formData.isPlannedMating || formData.isInMating || (formData.gender !== 'Male' && (formData.isPregnant || formData.isNursing))) && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (!window.confirm(t('animals.form.clearReproFlags'))) return;
                                                    setFormData(p => ({ ...p, isPlannedMating: false, isInMating: false, isPregnant: false, isNursing: false }));
                                                }}
                                                className="mt-1 w-full px-3 py-1.5 text-xs font-medium rounded-md bg-gray-600 text-white hover:bg-gray-700 transition-colors"
                                            >
                                                {t('animals.form.finishCycleClearState')}
                                            </button>
                                        )}
                                    </div>

                                    {/* Override controls */}
                                    <div className="flex items-center justify-between mb-3">
                                        <label className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animals.form.manualOverride')}</label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (reproductiveStateOverride) {
                                                    setReproductiveStateOverride(null);
                                                    setReproductiveStateOverrideReason('');
                                                } else {
                                                    setReproductiveStateOverride({});
                                                }
                                            }}
                                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${reproductiveStateOverride ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                                        >
                                            {reproductiveStateOverride ? t('animals.form.clearOverride') : t('animals.form.enableOverride')}
                                        </button>
                                    </div>

                                    {/* Override options */}
                                    {reproductiveStateOverride && (
                                        <div className="space-y-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700/60 rounded-lg">
                                            <div className="flex items-center gap-2"><input type="checkbox" className="w-4 h-4" checked={!!formData.isPlannedMating} onChange={(e) => setFormData(p => ({...p, isPlannedMating: e.target.checked}))} /> <label className="text-xs font-medium">{t('animals.form.markAsPlannedMating')}</label></div>
                                            <div className="flex items-center gap-2"><input type="checkbox" className="w-4 h-4" checked={!!formData.isInMating} onChange={(e) => setFormData(p => ({...p, isInMating: e.target.checked}))} /> <label className="text-xs font-medium">{t('animals.form.markAsInMating')}</label></div>
{formData.gender !== 'Male' && (
  <div className="flex items-center gap-2">
    <input
      type="checkbox"
      className="w-4 h-4"
      checked={!!formData.isPregnant}
      onChange={(e) => setFormData(p => ({ ...p, isPregnant: e.target.checked }))}
    />
    <label className="text-xs font-medium">
      {t('litters.details.overview.markAs', { action: String(fieldLabel('isPregnant', t('animalList.pregnant'))).toLowerCase() })}
    </label>
  </div>
)}                                            {formData.gender !== 'Male' && formData.pregnancyHistory && formData.pregnancyHistory.length > 0 && (
                                                <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded-lg space-y-1">
<p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
  {t('animalForm.pregnancyHistory')} ({formData.pregnancyHistory.length})
</p>                                                    <div className="space-y-1">
                                                        {formData.pregnancyHistory.map((date, idx) => (
                                                            <div key={idx} className="flex items-center justify-between text-xs p-1 bg-white dark:bg-dark-card-bg border border-blue-100 dark:border-blue-700/60 rounded">
                                                                <span>🤰 {new Date(date + 'T00:00:00').toLocaleDateString(getDateLocale())}</span>
                                                                <button 
                                                                    type="button"
                                                                    onClick={() => setFormData(p => ({...p, pregnancyHistory: p.pregnancyHistory.filter((_, i) => i !== idx)}))}
                                                                    className="text-red-500 hover:text-red-700 font-bold"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {formData.gender !== 'Male' && !hiddenField('isNursing') && <div className="flex items-center gap-2"><input type="checkbox" className="w-4 h-4" checked={!!formData.isNursing} onChange={(e) => setFormData(p => ({...p, isNursing: e.target.checked}))} /> <label className="text-xs font-medium">{t('animals.form.markAsNursing')}</label></div>}
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animals.form.reasonForOverride')}</label>
                                                <textarea value={reproductiveStateOverrideReason} onChange={(e) => setReproductiveStateOverrideReason(e.target.value)} placeholder={t('animals.form.whyOverridingAutoCalculatedState')} className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text resize-none" rows="2" />
                                            </div>
                                        </div>
                                    )}
                                </FormSection>
                                )}

                                {/* SECTION 2: Fertility Status */}
                                {!isSectionHidden('breeding', 'fertilityStatus') && (
                                <FormSection title={t('animals.form.fertilityStatus')} icon={<Sparkles size={16} />}>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animals.form.fertilityStatus')}</label>
                                        <select value={currentReproductiveState.fertilityStatus} onChange={(e) => setCurrentReproductiveState({...currentReproductiveState, fertilityStatus: e.target.value})} className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                            <option value="Fertile">{t('animals.form.fertile')}</option>
                                            <option value="Subfertile">{t('animals.form.subfertile')}</option>
                                            <option value="Infertile">{t('animals.form.infertile')}</option>
                                            {(formData.gender === 'Female' || formData.gender === 'Intersex' || formData.gender === 'Unknown') && <option value="Spayed (Female)">{t('animals.form.spayedFemale')}</option>}
                                            {(formData.gender === 'Male' || formData.gender === 'Intersex' || formData.gender === 'Unknown') && <option value="Neutered (Male)">{t('animals.form.neuteredMale')}</option>}
                                            <option value="Castrated">{t('animals.form.castrated')}</option>
                                            <option value="Unknown">{t('animals.form.unknown')}</option>
                                            <option value="Not Applicable">{t('animals.form.notApplicable')}</option>
                                        </select>
                                    </div>
                                </FormSection>
                                )}

                                {/* SECTION 3: Reproductive Cycle (Conditional) */}
                                {!isSectionHidden('breeding', 'reproductiveCycle') && ['Fertile', 'Subfertile', 'Infertile', 'Unknown'].includes(currentReproductiveState.fertilityStatus) && (
                                    <FormSection title={t('animals.form.reproductiveCycle')} icon={<Activity size={16} />}>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.lastReproductiveEventDate')}</label>
                                                <DatePicker value={reproductiveCycle.lastReproductiveEventDate} onChange={(e) => setReproductiveCycle({...reproductiveCycle, lastReproductiveEventDate: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.cycleLengthDays')}</label>
                                                <input type="number" value={reproductiveCycle.reproductiveEventCycleLength} onChange={(e) => setReproductiveCycle({...reproductiveCycle, reproductiveEventCycleLength: e.target.value})} placeholder={t('common.example', { value: '21' })} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.currentReproductivePhase')}</label>
                                                <select value={reproductiveCycle.currentReproductiveEventPhase} onChange={(e) => setReproductiveCycle({...reproductiveCycle, currentReproductiveEventPhase: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                    <option value="Available">{t('animals.form.available')}</option>
                                                    <option value="In Cycle">{t('animals.form.inCycle')}</option>
                                                    <option value="Resting">{t('animals.form.resting')}</option>
                                                    <option value="Unknown">{t('animals.form.unknown')}</option>
                                                </select>
                                            </div>
                                        </div>
                                    </FormSection>
                                )}

                                {/* SECTION 4: Conception & Mating History (Conditional) */}
                                {!isSectionHidden('breeding', 'conceptionMatingHistory') && ['Fertile', 'Subfertile', 'Infertile', 'Unknown'].includes(currentReproductiveState.fertilityStatus) && (
                                    <FormSection title={t('animals.form.conceptionMatingHistory')} icon={<MessageSquare size={16} />}>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.lastConceptionDate')}</label>
                                                <DatePicker value={conceptionHistory.lastConceptionDate} onChange={(e) => setConceptionHistory({...conceptionHistory, lastConceptionDate: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.successfulConceptionsLifetime')}</label>
                                                <input type="number" value={conceptionHistory.successfulConceptionCount} onChange={(e) => setConceptionHistory({...conceptionHistory, successfulConceptionCount: e.target.value})} placeholder={t('common.example', { value: '5' })} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.unsuccessfulConceptionAttempts')}</label>
                                                <input type="number" value={conceptionHistory.unsuccessfulConceptionAttempts} onChange={(e) => setConceptionHistory({...conceptionHistory, unsuccessfulConceptionAttempts: e.target.value})} placeholder={t('common.example', { value: '2' })} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                        </div>
                                    </FormSection>
                                )}

                                {/* SECTION 5: Pregnancy/Development Details (Conditional, not applicable to males) */}
                                {!isSectionHidden('breeding', 'pregnancyDevelopmentDetails') && formData.gender !== 'Male' && ['Fertile', 'Subfertile', 'Infertile', 'Unknown'].includes(currentReproductiveState.fertilityStatus) && (
                                    <FormSection title={t('animals.form.pregnancyDevelopmentDetails')} icon={<AlertTriangle size={16} />}>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.developmentPeriodStart')}</label>
                                                <DatePicker value={developmentDetails.developmentPeriodStart} onChange={(e) => setDevelopmentDetails({...developmentDetails, developmentPeriodStart: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.developmentPeriodLengthDays')}</label>
                                                <input type="number" value={developmentDetails.developmentPeriodLength} onChange={(e) => setDevelopmentDetails({...developmentDetails, developmentPeriodLength: e.target.value})} placeholder={t('common.example', { value: '63' })} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.expectedDeliveryDate')}</label>
                                                <DatePicker value={developmentDetails.expectedDeliveryDate} onChange={(e) => setDevelopmentDetails({...developmentDetails, expectedDeliveryDate: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.developmentMethod')}</label>
                                                <select value={developmentDetails.developmentMethod} onChange={(e) => setDevelopmentDetails({...developmentDetails, developmentMethod: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                    <option value="Natural">{t('animals.form.natural')}</option>
                                                    <option value="Assisted">{t('animals.form.assisted')}</option>
                                                    <option value="Artificial Incubation">{t('animals.form.artificialIncubation')}</option>
                                                    <option value="Unknown">{t('animals.form.unknown')}</option>
                                                </select>
                                            </div>
                                        </div>
                                    </FormSection>
                                )}

                                {/* SECTION 6: Reproductive Outcomes & Nursing */}
                                {!isSectionHidden('breeding', 'reproductiveOutcomes') && (
                                <FormSection title={t('animals.form.reproductiveOutcomesNursing')} icon={<Trophy size={16} />}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.totalOffspringProducedLifetime')}</label>
                                            <input type="number" value={reproductiveOutcomes.totalOffspringProduced} onChange={(e) => setReproductiveOutcomes({...reproductiveOutcomes, totalOffspringProduced: e.target.value})} placeholder={t('common.example', { value: '45' })} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.viableOffspringCount')}</label>
                                            <input type="number" value={reproductiveOutcomes.viableOffspringCount} onChange={(e) => setReproductiveOutcomes({...reproductiveOutcomes, viableOffspringCount: e.target.value})} placeholder={t('common.example', { value: '43' })} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.reproductiveEventCountLittersClutches')}</label>
                                            <input type="number" value={reproductiveOutcomes.reproductiveEventCount} onChange={(e) => setReproductiveOutcomes({...reproductiveOutcomes, reproductiveEventCount: e.target.value})} placeholder={t('common.example', { value: '8' })} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.reproductiveEventOutcome')}</label>
                                            <select value={reproductiveOutcomes.reproductiveEventOutcome} onChange={(e) => setReproductiveOutcomes({...reproductiveOutcomes, reproductiveEventOutcome: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                <option value="Successful">{t('animals.form.successful')}</option>
                                                <option value="Partial">{t('animals.form.partial')}</option>
                                                <option value="Failed">{t('animals.form.failed')}</option>
                                                <option value="Unknown">{t('animals.form.unknown')}</option>
                                            </select>
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.dependentCareEndDateWeaning')}</label>
                                            <DatePicker value={reproductiveOutcomes.dependentCareEndDate} onChange={(e) => setReproductiveOutcomes({...reproductiveOutcomes, dependentCareEndDate: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                        </div>
                                    </div>
                                </FormSection>
                                )}

                                {/* SECTION 7: Reproductive Health & Procedures */}
                                {!isSectionHidden('breeding', 'reproductiveHealthProcedures') && (
                                <FormSection title={t('animals.form.reproductiveHealthProcedures')} icon={<Leaf size={16} />}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.artificialReproductionMethod')}</label>
                                            <select value={reproductiveHealth.artificialReproductionMethod} onChange={(e) => setReproductiveHealth({...reproductiveHealth, artificialReproductionMethod: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                <option value="None">{t('animals.form.none')}</option>
                                                <option value="AI (Artificial Insemination)">{t('animals.form.aiArtificialInsemination')}</option>
                                                <option value="Embryo Transfer">{t('animals.form.embryoTransfer')}</option>
                                                <option value="In Vitro">{t('animals.form.inVitro')}</option>
                                                <option value="Other">{t('animals.form.other')}</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.lastReproductiveInterventionDate')}</label>
                                            <DatePicker value={reproductiveHealth.lastReproductiveInterventionDate} onChange={(e) => setReproductiveHealth({...reproductiveHealth, lastReproductiveInterventionDate: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <div className="flex items-center gap-2">
                                                <input type="checkbox" id="dependentCare" checked={reproductiveHealth.dependentCareRequired} onChange={(e) => setReproductiveHealth({...reproductiveHealth, dependentCareRequired: e.target.checked})} className="w-4 h-4" />
                                                <label htmlFor="dependentCare" className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.dependentCareRequiredSpeciesNeeds')}</label>
                                            </div>
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.reproductiveHealthNotesClearancesRestric')}</label>
                                            <textarea value={reproductiveHealth.reproductiveHealthNotes} onChange={(e) => setReproductiveHealth({...reproductiveHealth, reproductiveHealthNotes: e.target.value})} placeholder={t('animals.form.eGPennhipCertifiedGenetic')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text resize-none" rows="3" />
                                        </div>
                                    </div>
                                </FormSection>
                                )}

                                {/* Delivery & Breeding Health Details */}
                                {!isSectionHidden('breeding', 'deliveryBreedingHealth') && (
                                <FormSection title={t('animals.form.deliveryBreedingHealth')} icon={<Heart size={16} />}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.lastDeliveryDate')}</label>
                                            <DatePicker value={formData.lastDeliveryDate} onChange={(e) => setFormData({...formData, lastDeliveryDate: e.target.value})} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{fieldLabel('deliveryMethod', t('animals.form.deliveryMethod'))}</label>
                                            <input type="text" value={formData.deliveryMethod} onChange={(e) => setFormData({...formData, deliveryMethod: e.target.value})} placeholder={t('animals.form.eGNaturalCSection')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.reproductiveComplications')}</label>
                                            <input type="text" value={formData.reproductiveComplications} onChange={(e) => setFormData({...formData, reproductiveComplications: e.target.value})} placeholder={t('animals.form.eGDystociaRetainedPlacenta')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                        {!hiddenField('reproductiveClearances') && <div className="md:col-span-2">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.reproductiveClearances')}</label>
                                            <input type="text" value={formData.reproductiveClearances} onChange={(e) => setFormData({...formData, reproductiveClearances: e.target.value})} placeholder={t('animals.form.eGOfaCertifiedGenetic')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>}
                                    </div>
                                </FormSection>
                                )}

                                {/* Original Breeding Records Section (kept for history) */}
                                {!isSectionHidden('breeding', 'addBreedingRecord') && (
                                <FormSection title={t('animals.form.addBreedingRecordManualLog')} icon={<Egg size={16} />} initiallyOpen>
                                    <div className="p-2 bg-red-50 dark:bg-red-900/20 border-2 border-red-400 rounded-lg flex items-start gap-2 mb-1">
                                        <AlertTriangle size={16} className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                                        <p className="text-xs text-red-800 dark:text-red-300 leading-snug">
<span className="font-bold uppercase">{t('animals.form.manualNoteOnly')}</span>{' '}
• {t('animals.form.manualNoteWarning', {
  not: t('animals.form.not'),
  litterManagement: t('animals.form.litterManagement'),
})}                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.breedingMethod')}</label>
                                            <select name="breedingMethod" value={newBreedingRecord.breedingMethod} onChange={(e) => setNewBreedingRecord(p => ({ ...p, breedingMethod: e.target.value }))} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                <option value="Natural">{t('animals.form.natural')}</option><option value="AI">{t('animals.form.ai')}</option><option value="Assisted">{t('animals.form.assisted')}</option><option value="Unknown">{t('animals.form.unknown')}</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.matingDate')}</label>
                                            <DatePicker value={newBreedingRecord.matingDate} onChange={(e) => setNewBreedingRecord(p => ({ ...p, matingDate: e.target.value }))} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.mate')}</label>
                                            {mateInfo ? (
                                                <div className="flex items-center gap-2 mt-1 p-2 border rounded-md bg-white dark:bg-dark-card-bg">
                                                    <span className="flex-1">{formatAnimalDisplayName(mateInfo)} ({mateInfo.id_public})</span>
                                                    <button type="button" onClick={clearMateSelection} className="text-red-500"><X size={16} /></button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 mt-1">
                                                    <input type="text" value={newBreedingRecord.mate} onChange={(e) => setNewBreedingRecord(p => ({ ...p, mate: e.target.value, mateAnimalId: null }))} placeholder={t('animals.form.enterMateNameManually')} className="flex-1 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                    <button type="button" onClick={() => { setParentSearchModalConfig({ title: t('animals.form.selectMate'), onSelect: handleSelectMate, requiredGender: formData.gender === 'Male' ? ['Female', 'Intersex', 'Unknown'] : ['Male', 'Intersex', 'Unknown'] }); setParentSearchModalOpen(true); }} className="px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animals.form.selectFromDb')}</button>
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.outcome')}</label>
                                            <select name="outcome" value={newBreedingRecord.outcome} onChange={(e) => setNewBreedingRecord(p => ({ ...p, outcome: e.target.value }))} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text">
                                                <option value="Successful">{t('animals.form.successful')}</option><option value="Unsuccessful">{t('animals.form.unsuccessful')}</option><option value="Pending">{t('animals.form.pending')}</option><option value="Unknown">{t('animals.form.unknown')}</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.birthLayDate')}</label>
                                            <DatePicker value={newBreedingRecord.birthEventDate} onChange={(e) => setNewBreedingRecord(p => ({ ...p, birthEventDate: e.target.value }))} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.litterSize')}</label>
                                            <input type="number" value={newBreedingRecord.litterSizeBorn} onChange={(e) => setNewBreedingRecord(p => ({ ...p, litterSizeBorn: e.target.value }))} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.notes')}</label>
                                            <textarea value={newBreedingRecord.notes} onChange={(e) => setNewBreedingRecord(p => ({ ...p, notes: e.target.value }))} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                    </div>
                                    <button type="button" onClick={addBreedingRecord} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-sm font-medium mt-2">{t('animals.form.addBreedingRecord')}</button>
                                </FormSection>
                                )}
                            </div>
                        )}
                        {activeTab === 'pedigree' && (() => {
                            // CTC selector modal always rendered so it works regardless of activeTab
                            const ctcModal = mpCTCOpenSlot ? (
                                <ParentSearchModal
                                    title={mpCTCOpenSlot.endsWith('Sire') || mpCTCOpenSlot === 'sire' ? t('animals.form.sire') : t('animals.form.dam')}
                                    currentId={animalToEdit?.id_public}
                                    onSelect={async (a) => { setMpCTCOpenSlot(null); if (a) await mpLinkAnimal(mpCTCOpenSlot, a); }}
                                    onClose={() => setMpCTCOpenSlot(null)}
                                    authToken={authToken}
                                    showModalMessage={showModalMessage}
                                    API_BASE_URL={API_BASE_URL}
                                    X={X}
                                    Search={Search}
                                    Loader2={Loader2}
                                    LoadingSpinner={LoadingSpinner}
                                    requiredGender={mpCTCOpenSlot.endsWith('Sire') || mpCTCOpenSlot === 'sire' ? 'Male' : 'Female'}
                                    species={formData.species}
                                />
                            ) : null;

                            const getSlot = (key) => mpEditForm[key] || mpEmptySlot();
                            const setSlotField = (key, field, val) => setMpEditForm(f => ({ ...f, [key]: { ...(f[key] || mpEmptySlot()), [field]: val } }));

                            const renderEditSlot = (slotKey, label, sideColor) => {
                                const d = getSlot(slotKey);
                                const isSire = slotKey === 'sire' || slotKey.endsWith('Sire');
                                // Manual entry is retired (see utils/pedigreeFlags). Slots that
                                // already hold hand-typed data stay readable but frozen; every
                                // other slot behaves as link-only so users can't create more.
                                const isLockedManual = !MANUAL_PEDIGREE_ENABLED && d.mode !== 'ctc' && mpHasSlotValue(d);
                                const isCTC = d.mode === 'ctc' || !isLockedManual;
                                const isParent = slotKey === 'sire' || slotKey === 'dam';
                                const bdr = isSire ? 'border-blue-200 dark:border-blue-700/60 bg-blue-50/40' : 'border-pink-200 dark:border-pink-700/60 bg-pink-50/40';
                                const lbl = isSire ? 'text-blue-500' : 'text-pink-500';

                                return (
                                    <div key={slotKey} className={`rounded-lg border ${isParent ? 'p-4' : 'p-3'} space-y-2 text-xs ${bdr}`}>
                                        <div className="flex items-center justify-between">
                                            <p className={`${isParent ? 'text-xs' : 'text-[10px]'} font-bold uppercase tracking-widest ${lbl}`}>{label}</p>
                                            {MANUAL_PEDIGREE_ENABLED ? (
                                                <div className="flex rounded border border-gray-300 dark:border-dark-border overflow-hidden text-[10px]">
                                                    <button type="button" onClick={() => setSlotField(slotKey, 'mode', 'manual')}
                                                        className={`px-2 py-0.5 transition-colors ${!isCTC ? 'bg-gray-200 dark:bg-dark-surface font-semibold text-gray-800 dark:text-dark-text' : 'text-gray-400 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface-hover'}`}>{t('animals.form.manual')}</button>
                                                    <button type="button" onClick={() => setSlotField(slotKey, 'mode', 'ctc')}
                                                        className={`px-2 py-0.5 transition-colors ${isCTC ? 'bg-primary dark:bg-dark-primary font-semibold text-black' : 'text-gray-400 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface-hover'}`}>{t('animals.form.linkCtc')}</button>
                                                </div>
                                            ) : isLockedManual ? (
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 font-semibold">{t('animals.form.retired')}</span>
                                            ) : null}
                                        </div>

                                        {isLockedManual ? (
                                            <div className="space-y-1">
                                                <div className={`flex items-center gap-2 ${isParent ? 'p-2' : ''} bg-white dark:bg-dark-card-bg rounded border border-amber-200 dark:border-amber-800/60`}>
                                                    {d.imageUrl
                                                        ? <img src={d.imageUrl} className={`${isParent ? 'w-12 h-12' : 'w-8 h-8'} rounded-full object-cover flex-shrink-0`} alt="" />
                                                        : <div className={`${isParent ? 'w-12 h-12' : 'w-8 h-8'} rounded-full bg-gray-100 dark:bg-dark-surface flex items-center justify-center flex-shrink-0`}><Cat size={isParent ? 18 : 13} className="text-gray-300 dark:text-dark-border" /></div>}
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs font-semibold text-gray-800 dark:text-dark-text truncate">{formatAnimalDisplayName(d)}</p>
                                                        {d.genCode && <p className="text-[10px] font-mono text-gray-500 dark:text-dark-text-muted truncate">{d.genCode}</p>}
                                                    </div>
                                                </div>
                                                <p className="text-[10px] text-gray-400 dark:text-dark-text-muted">{t('animals.form.previouslyEnteredByHandKept')}</p>
                                            </div>
                                        ) : isCTC ? (
                                            d.ctcId ? (
                                                <div className="space-y-1.5">
                                                    <div className={`flex items-center gap-3 ${isParent ? 'p-3' : 'p-2'} bg-white dark:bg-dark-card-bg rounded border border-primary/30`}>
                                                        {d.imageUrl
                                                            ? <img src={d.imageUrl} className={`${isParent ? 'w-16 h-16' : 'w-10 h-10'} rounded-full object-cover flex-shrink-0`} alt="" />
                                                            : <div className={`${isParent ? 'w-16 h-16' : 'w-10 h-10'} rounded-full bg-gray-100 dark:bg-dark-surface flex items-center justify-center flex-shrink-0`}><Cat size={isParent ? 22 : 16} className="text-gray-300 dark:text-dark-border" /></div>
                                                        }
                                                        <div className="flex-1 min-w-0">
                                                            <p className={`${isParent ? 'text-sm' : 'text-xs'} font-semibold text-gray-800 dark:text-dark-text truncate`} title={formatAnimalDisplayName(d)}>{formatAnimalDisplayName(d)}</p>
                                                            {d.variety && <p className={`${isParent ? 'text-xs' : 'text-[11px]'} text-gray-500 dark:text-dark-text-muted truncate`}>{d.variety}</p>}
                                                            <p className="text-[10px] font-mono text-gray-500 dark:text-dark-text-muted">{d.ctcId}</p>
                                                        </div>
                                                    </div>
                                                    <button type="button"
                                                        onClick={() => {
                                                            setMpEditForm(f => ({ ...f, [slotKey]: { ...f[slotKey], mode: 'ctc', ctcId: '' } }));
                                                            if (slotKey === 'sire') setFormData(f => ({ ...f, sireId_public: null }));
                                                            if (slotKey === 'dam') setFormData(f => ({ ...f, damId_public: null }));
                                                        }}
                                                        className="text-[10px] text-red-400 hover:text-red-600 transition-colors">{t('animals.form.unlink')}</button>
                                            </div>
                                            ) : (
                                                <div className="space-y-1.5">
                                                    <button type="button" onClick={() => setMpCTCOpenSlot(slotKey)}
                                                        className={`w-full px-2 ${isParent ? 'py-4 text-sm' : 'py-1.5 text-xs'} border border-dashed border-primary/40 rounded text-primary hover:bg-primary/5 transition flex items-center gap-1.5 justify-center`}>
                                                        <Search size={isParent ? 15 : 12} /> {t('animalFormUI.searchCTCAnimal')}
                                                    </button>
                                                </div>
                                            )
                                        ) : (
                                            <>
                                                <input placeholder={t('animals.form.name')} value={d.name || ''} onChange={e => setSlotField(slotKey, 'name', e.target.value)}
                                                    className="w-full px-2 py-1 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs focus:ring-1 focus:ring-primary focus:border-primary" />
                                                <input placeholder={t('animals.form.varietyMorph')} value={d.variety || ''} onChange={e => setSlotField(slotKey, 'variety', e.target.value)}
                                                    className="w-full px-2 py-1 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs focus:ring-1 focus:ring-primary focus:border-primary" />
                                                <input placeholder={t('animals.form.geneticCode')} value={d.genCode || ''} onChange={e => setSlotField(slotKey, 'genCode', e.target.value)}
                                                    className="w-full px-2 py-1 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs font-mono focus:ring-1 focus:ring-primary focus:border-primary" />
                                                <input type="date" value={d.birthDate || ''} onChange={e => setSlotField(slotKey, 'birthDate', e.target.value)}
                                                    className="w-full px-2 py-1 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs focus:ring-1 focus:ring-primary focus:border-primary" />
                                                <input placeholder={t('animals.form.breederName')} value={d.breederName || ''} onChange={e => setSlotField(slotKey, 'breederName', e.target.value)}
                                                    className="w-full px-2 py-1 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs focus:ring-1 focus:ring-primary focus:border-primary" />
                                                <div className="flex items-center gap-2">
                                                    {d.imageUrl && <img src={d.imageUrl} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-gray-200 dark:border-dark-border" />}
                                                    <label className={`flex-1 flex items-center gap-1.5 px-2 py-1 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-xs cursor-pointer bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover transition ${mpSlotUploading[slotKey] ? 'opacity-50 pointer-events-none' : ''}`}>
                                                        {mpSlotUploading[slotKey] ? <><Loader2 size={11} className="animate-spin" /> {t('animals.form.uploading')}</> : <><Camera size={11} /> {d.imageUrl ? t('animals.form.changePhoto') : t('animals.form.addPhoto')}</>}
                                                        <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                                                            const file = e.target.files?.[0];
                                                            e.target.value = '';
                                                            if (!file) return;
                                                            setMpSlotUploading(p => ({ ...p, [slotKey]: true }));
                                                            try {
                                                                // Copy into memory first phone pickers hand back one-shot content://
                                                                // streams that can die before the upload reads them (see utils/pickedFiles.js).
                                                                const [pickedFile] = await readFilesIntoMemory([file]);
                                                                // Simplified image compression - using standard fetch
                                                                const fd = new FormData();
                                                                fd.append('file', pickedFile);
                                                                const up = await apiClient.post(`/upload`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                                                                setSlotField(slotKey, 'imageUrl', up.data.url);
                                                            } catch { showModalMessage(t('animals.form.uploadFailed'), t('animals.form.couldNotUploadAncestorImage')); }
                                                            setMpSlotUploading(p => ({ ...p, [slotKey]: false }));
                                                        }} />
                                                    </label>
                                                    {d.imageUrl && <button type="button" onClick={() => setSlotField(slotKey, 'imageUrl', '')} className="text-[10px] text-red-400 hover:text-red-600 transition-colors flex-shrink-0">{t('animals.form.remove')}</button>}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                );
                            };

                            return (<>
                                {ctcModal}
                                <ManagerOnly locked={isCoOwner}>
                                <div className="space-y-6">
                                    <div className="flex items-center gap-2">
                                        <Dna size={18} className="text-orange-500" />
                                        <h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animals.form.pedigree')}</h3>
                                    </div>
                                    {MANUAL_PEDIGREE_ENABLED ? (
                                        <p className="text-xs text-gray-400 dark:text-dark-text-muted -mt-3">{t('animals.form.thisPedigreeDisplaysBothLinked')}</p>
                                    ) : (
                                        <p className="text-xs text-gray-400 dark:text-dark-text-muted -mt-3">{t('animals.form.everyAncestorHereIsA')}</p>
                                    )}

                                    <div>
                                        <p className="text-xs font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-widest mb-2">{t('animals.form.generation1Parents')}</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {renderEditSlot('sire', 'Sire', 'sire')}
                                            {renderEditSlot('dam', 'Dam', 'dam')}
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-widest mb-2">{t('animals.form.generation2Grandparents')}</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-widest">{t('animals.form.paternal')}</p>
                                                {renderEditSlot('sireSire', 'Grandsire', 'sire')}
                                                {renderEditSlot('sireDam', 'Granddam', 'sire')}
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-[10px] font-semibold text-pink-400 uppercase tracking-widest">{t('animals.form.maternal')}</p>
                                                {renderEditSlot('damSire', 'Grandsire', 'dam')}
                                                {renderEditSlot('damDam', 'Granddam', 'dam')}
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-widest mb-2">{t('animals.form.generation3GreatGrandparents')}</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-widest">{t('animals.form.paternal')}</p>
                                                <p className="text-[10px] text-gray-400 dark:text-dark-text-muted -mt-1 mb-0.5">{t('animalForm.viaGrandsire')}</p>
                                                {renderEditSlot('sireSireSire', t('animalFormUI.greatGrandsire'), 'sire')}
                                                {renderEditSlot('sireSireDam', t('animalFormUI.greatGranddam'), 'sire')}
                                                <p className="text-[10px] text-gray-400 dark:text-dark-text-muted mt-1 mb-0.5">{t('animalForm.viaGranddam')}</p>
                                                {renderEditSlot('sireDamSire', t('animalFormUI.greatGrandsire'), 'sire')}
                                                {renderEditSlot('sireDamDam', t('animalFormUI.greatGranddam'), 'sire')}
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-[10px] font-semibold text-pink-400 uppercase tracking-widest">{t('animals.form.maternal')}</p>
                                                <p className="text-[10px] text-gray-400 dark:text-dark-text-muted -mt-1 mb-0.5">{t('animalForm.viaGrandsire')}</p>
                                                {renderEditSlot('damSireSire', t('animalFormUI.greatGrandsire'), 'dam')}
                                                {renderEditSlot('damSireDam', t('animalFormUI.greatGranddam'), 'dam')}
                                                <p className="text-[10px] text-gray-400 dark:text-dark-text-muted mt-1 mb-0.5">{t('animalForm.viaGranddam')}</p>
                                                {renderEditSlot('damDamSire', t('animalFormUI.greatGrandsire'), 'dam')}
                                                {renderEditSlot('damDamDam', t('animalFormUI.greatGranddam'), 'dam')}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                </ManagerOnly>
                            </>);
                        })()}
                        
                        
                        
                        {activeTab === 'timeline' && (
                            <div className="space-y-4">
                                {/* Event Visibility Toggles */}
                                {!isSectionHidden('timeline', 'eventFilters') && (
                                <FormSection title={t('animals.form.eventFilters')} icon={<Eye size={16} />} initiallyOpen>
                                    <div className="space-y-2">
                                        {[
                                            { key: 'health', label: t('animals.form.evHealth') },
                                            { key: 'breeding', label: t('animals.form.evBreeding') },
                                            { key: 'keeper', label: t('animals.form.evKeeper') },
                                            { key: 'show', label: t('animals.form.evShow') },
                                            { key: 'milestones', label: t('animals.form.evMilestones') },
                                            { key: 'status', label: t('animals.form.evStatus') },
                                            { key: 'feeding', label: t('animals.form.evFeeding') },
                                            { key: 'care', label: t('animals.form.evCare') },
                                            { key: 'field', label: t('animals.form.evField') }
                                        ].map(({key, label}) => (
                                            <label key={key} className="flex items-center gap-2 p-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded transition">
                                                <input
                                                    type="checkbox"
                                                    checked={eventVisibility[key]}
                                                    onChange={(e) => setEventVisibility({...eventVisibility, [key]: e.target.checked})}
                                                    className="w-4 h-4 rounded border-gray-300 dark:border-dark-border text-blue-600 dark:text-blue-400"
                                                />
                                                <span className="text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{label}</span>
                                            </label>
                                        ))}
                                    </div>
                                </FormSection>
                                )}

                                {/* Milestones Section */}
                                {!isSectionHidden('timeline', 'milestones') && (
                                <FormSection title={t('animals.form.milestones')} icon={<Target size={16} />} initiallyOpen>
                                    {(formData.milestones || []).length > 0 && (
                                        <div className="space-y-2 mb-4">
                                            {(formData.milestones || []).map((milestone, idx) => (
                                                <div key={idx} className="flex items-start justify-between bg-white dark:bg-dark-card-bg border border-yellow-200 dark:border-yellow-700/60 rounded-lg p-3">
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">{milestone.label}</p>
                                                        <p className="text-xs text-gray-500 dark:text-dark-text-muted">{formatDate(milestone.startDate)}</p>
                                                        {milestone.description && <p className="text-xs text-gray-600 dark:text-dark-text-secondary mt-1">{milestone.description}</p>}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const updatedMilestones = formData.milestones.filter((_, i) => i !== idx);
                                                            setFormData(prev => ({...prev, milestones: updatedMilestones}));
                                                        }}
                                                        className="text-red-400 hover:text-red-600 transition-colors ml-2"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="space-y-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded-lg">
                                        <input
                                            type="text"
                                            placeholder={t('animals.form.milestoneLabel')}
                                            value={newMilestoneLabel}
                                            onChange={(e) => setNewMilestoneLabel(e.target.value)}
                                            className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                        />
                                        <DatePicker
                                            value={newMilestoneDate}
                                            onChange={setNewMilestoneDate}
                                            label={t('animals.form.date')}
                                            className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                        />
                                        <div className="flex gap-2">
                                            <input
                                                type="number"
                                                placeholder={t('animals.form.interval')}
                                                value={newMilestoneInterval}
                                                onChange={(e) => setNewMilestoneInterval(e.target.value)}
                                                className="flex-1 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                            />
                                            <select
                                                value={newMilestoneUnit}
                                                onChange={(e) => setNewMilestoneUnit(e.target.value)}
                                                className="flex-1 py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                            >
                                                <option>{t('animalForm.week')}</option>
                                                <option>{t('animalForm.month')}</option>
                                                <option>{t('animalForm.year')}</option>
                                            </select>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (!newMilestoneLabel.trim() || !newMilestoneDate) {
                                                    showModalMessage(t('animals.form.missingData'), t('animals.form.pleaseEnterALabelAnd'));
                                                    return;
                                                }
                                                const newMilestone = {
                                                    id: Date.now().toString(),
                                                    label: newMilestoneLabel,
                                                    startDate: newMilestoneDate,
                                                    interval: newMilestoneInterval || null,
                                                    intervalUnit: newMilestoneUnit,
                                                    description: ''
                                                };
                                                setFormData(prev => ({
                                                    ...prev,
                                                    milestones: [...(prev.milestones || []), newMilestone]
                                                }));
                                                setNewMilestoneLabel('');
                                                setNewMilestoneDate(new Date().toISOString().split('T')[0]);
                                                setNewMilestoneInterval('');
                                            }}
                                            className="w-full py-1.5 px-2 bg-blue-600 dark:bg-dark-info-blue text-white text-sm font-medium rounded-md hover:bg-blue-700 dark:hover:bg-dark-info-blue-hover transition flex items-center justify-center gap-1"
                                        >
                                            <Plus size={16} /> {t('animalFormUI.addMilestone')}
                                        </button>
                                    </div>
                                </FormSection>
                                )}

                                {/* Timeline Events */}
                                {!isSectionHidden('timeline', 'timelineEvents') && (
                                <FormSection title={t('animals.form.timelineEvents')} icon={<Clock size={16} />} initiallyOpen>
                                    {(() => {
                                        const events = aggregateTimelineEvents();
                                        const pinnedEvents_filtered = events.filter(e => pinnedEvents.includes(e.id));
                                        const regularEvents = events.filter(e => !pinnedEvents.includes(e.id));
                                        
                                        return (
                                            <div className="space-y-3">
                                                {/* Pinned Events */}
                                                {pinnedEvents_filtered.length > 0 && (
                                                    <div className="space-y-2">
                                                        <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary uppercase">{t('animalForm.pinnedEvents')}</h4>
                                                        {pinnedEvents_filtered.map(event => (
                                                            <div key={event.id} className="border-l-4 border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                                                                <div className="flex items-start justify-between">
                                                                    <div className="flex-1">
                                                                        <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">{event.title}</p>
                                                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{event.date} • {event.type}</p>
                                                                        {event.description && <p className="text-xs text-gray-700 dark:text-dark-text-secondary mt-1">{renderBoldText(event.description)}</p>}
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => toggleEventPin(event.id)}
                                                                        className="text-yellow-500 hover:text-yellow-700 transition-colors ml-2"
                                                                    >
                                                                        <Star size={16} fill="currentColor" />
                                                                    </button>
                                                                </div>
                                                                {getNotesForEvent(event.id).length > 0 && (
                                                                    <div className="mt-2 space-y-1">
                                                                        {getNotesForEvent(event.id).map(note => (
                                                                            <div key={note.id} className="text-xs bg-white dark:bg-dark-card-bg p-2 rounded border border-yellow-200 dark:border-yellow-700/60">
                                                                                <p className="text-gray-700 dark:text-dark-text-secondary">{note.noteText}</p>
                                                                                <div className="flex justify-between items-center mt-1">
                                                                                    <span className="text-gray-400 dark:text-dark-text-muted text-[10px]">{note.dateAdded}</span>
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => deleteTimelineNote(note.id)}
                                                                                        className="text-red-400 hover:text-red-600"
                                                                                    >
                                                                                        <Trash2 size={12} />
                                                                                    </button>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Regular Events */}
                                                {regularEvents.length > 0 && (
                                                    <div className="space-y-2">
                                                        {pinnedEvents_filtered.length > 0 && <hr className="my-3" />}
                                                        <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary uppercase">{t('animals.form.allEvents')}</h4>
                                                        {regularEvents.map(event => (
                                                            <div key={event.id} className="border-l-4 border-gray-300 dark:border-dark-border bg-gray-50 dark:bg-dark-surface p-3 rounded-lg">
                                                                <div className="flex items-start justify-between">
                                                                    <div className="flex-1">
                                                                        <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">{event.title}</p>
                                                                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary">{event.date} • {event.type}</p>
                                                                        {event.description && <p className="text-xs text-gray-700 dark:text-dark-text-secondary mt-1">{renderBoldText(event.description)}</p>}
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => toggleEventPin(event.id)}
                                                                        className="text-gray-400 dark:text-dark-text-muted hover:text-yellow-500 transition-colors ml-2"
                                                                    >
                                                                        <Star size={16} />
                                                                    </button>
                                                                </div>
                                                                {getNotesForEvent(event.id).length > 0 && (
                                                                    <div className="mt-2 space-y-1">
                                                                        {getNotesForEvent(event.id).map(note => (
                                                                            <div key={note.id} className="text-xs bg-white dark:bg-dark-card-bg p-2 rounded border border-gray-200 dark:border-dark-border">
                                                                                <p className="text-gray-700 dark:text-dark-text-secondary">{note.noteText}</p>
                                                                                <div className="flex justify-between items-center mt-1">
                                                                                    <span className="text-gray-400 dark:text-dark-text-muted text-[10px]">{note.dateAdded}</span>
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => deleteTimelineNote(note.id)}
                                                                                        className="text-red-400 hover:text-red-600"
                                                                                    >
                                                                                        <Trash2 size={12} />
                                                                                    </button>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {events.length === 0 && (
                                                    <p className="text-sm text-gray-500 dark:text-dark-text-muted italic text-center py-4">{t('animals.form.noEventsToDisplayCheck')}</p>
                                                )}
                                            </div>
                                        );
                                    })()}
                                </FormSection>
                                )}

                                {/* Add Event Note */}
                                {!isSectionHidden('timeline', 'eventAnnotations') && (
                                <FormSection title={t('animals.form.eventAnnotations')} icon={<MessageSquare size={16} />} initiallyOpen={showNoteForm}>
                                    {!showNoteForm ? (
                                        <button
                                            type="button"
                                            onClick={() => setShowNoteForm(true)}
                                            className="w-full py-2 px-3 bg-blue-600 dark:bg-dark-info-blue text-white text-sm font-medium rounded-md hover:bg-blue-700 dark:hover:bg-dark-info-blue-hover transition flex items-center justify-center gap-1"
                                        >
                                            <Plus size={16} /> {t('animalDetail.timeline.addNoteToEvent')}
                                        </button>
                                    ) : (
                                        <div className="space-y-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded-lg">
                                            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.selectEvent')}</label>
                                            <select
                                                value={newTimelineNote.eventId}
                                                onChange={(e) => setNewTimelineNote({...newTimelineNote, eventId: e.target.value})}
                                                className="w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"
                                            >
                                                <option value="">{t('animals.form.chooseAnEvent')}</option>
                                                {aggregateTimelineEvents().map(event => (
                                                    <option key={event.id} value={event.id}>
                                                        {event.title} ({event.date})
                                                    </option>
                                                ))}
                                            </select>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mt-2">{t('animals.form.note')}</label>
                                            <textarea
                                                value={newTimelineNote.noteText}
                                                onChange={(e) => setNewTimelineNote({...newTimelineNote, noteText: e.target.value})}
                                                placeholder={t('animals.form.addContextOrNotesAbout')}
                                                className="w-full py-2 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text resize-none"
                                                rows={3}
                                            />
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={addTimelineNote}
                                                    className="flex-1 py-1.5 px-2 bg-blue-600 dark:bg-dark-info-blue text-white text-sm font-medium rounded-md hover:bg-blue-700 dark:hover:bg-dark-info-blue-hover transition"
                                                >
                                                    {t('animals.form.saveNote')}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowNoteForm(false);
                                                        setNewTimelineNote({ eventId: '', noteText: '' });
                                                    }}
                                                    className="flex-1 py-1.5 px-2 bg-gray-300 text-gray-700 dark:text-dark-text-secondary text-sm font-medium rounded-md hover:bg-gray-400 transition"
                                                >
                                                    {t('animals.form.cancel')}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </FormSection>
                                )}
                            </div>
                        )}
                        {activeTab === 'records' && (
                            <div className="space-y-4">
                                {!isSectionHidden('records', 'ownershipHistory') && (
                                <FormSection locked={isCoOwner} title={t('animals.form.ownershipHistory')} icon={<Home size={16} />} initiallyOpen>
                                    {/* Existing entries */}
                                    {(formData.ownershipHistory || []).length > 0 && (
                                        <div className="space-y-2 mb-4">
                                            {(formData.ownershipHistory || []).map((entry, idx) => (
                                                <div key={idx} className="flex items-center justify-between bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-border rounded-lg p-3">
                                                    <div className="flex items-center gap-2 min-w-0 flex-1">
                                                        {entry.country && <span className={`${getCountryFlag(entry.country)} inline-block h-4 w-6 flex-shrink-0`}></span>}
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-sm font-medium text-gray-800 dark:text-dark-text truncate">{entry.ownerName || t('common.unnamedAnimal')}</p>
                                                            {entry.userId_public && <p className="text-xs text-gray-400 dark:text-dark-text-muted font-mono">{entry.userId_public}</p>}
                                                            <div className="flex gap-2 text-xs text-gray-500 dark:text-dark-text-muted mt-1">
                                                                <span>{entry.startDate || t('audit.animalForm.tbd')}</span>
                                                                {entry.endDate && <span>→ {entry.endDate}</span>}
                                                                {entry.ownershipType && <span className="bg-gray-100 dark:bg-dark-surface px-1.5 py-0.5 rounded">{valueLabel(entry.ownershipType)}</span>}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button type="button" onClick={() => setFormData(prev => ({ ...prev, ownershipHistory: (prev.ownershipHistory || []).filter((_, i) => i !== idx) }))} className="text-red-400 hover:text-red-600 p-1 flex-shrink-0 ml-2">
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Add new entry */}
                                    <div className="bg-white dark:bg-dark-card-bg border border-dashed border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text p-3 space-y-3">
                                        <p className="text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wide">{t('animals.form.addManualEntry')}</p>

                                        {/* Mode toggle */}
                                        <div className="flex gap-2">
                                            <button type="button" onClick={() => { setOhMode('manual'); setOhSelectedUser(null); setOhUserSearch(''); setOhUserResults([]); }} className={`px-3 py-1 text-xs rounded-full border transition ${ohMode === 'manual' ? 'bg-gray-700 text-white border-gray-700' : 'bg-white dark:bg-dark-card-bg text-gray-600 dark:text-dark-text-secondary border-gray-300 dark:border-dark-border hover:border-gray-500 dark:hover:border-dark-text-muted'}`}>{t('animals.form.manualName')}</button>
                                            <button type="button" onClick={() => setOhMode('user')} className={`px-3 py-1 text-xs rounded-full border transition ${ohMode === 'user' ? 'bg-gray-700 text-white border-gray-700' : 'bg-white dark:bg-dark-card-bg text-gray-600 dark:text-dark-text-secondary border-gray-300 dark:border-dark-border hover:border-gray-500 dark:hover:border-dark-text-muted'}`}>{t('animals.form.selectUser')}</button>
                                        </div>

                                        {ohMode === 'manual' ? (
                                            <input type="text" value={ohOwnerName} onChange={e => setOhOwnerName(e.target.value)} placeholder={t('animals.form.ownerName')} className="block w-full p-2 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-sm focus:ring-primary focus:border-primary" />
                                        ) : (
                                            <div className="space-y-2">
                                                <div className="flex gap-2">
                                                    <input type="text" value={ohUserSearch} onChange={e => { setOhUserSearch(e.target.value); setOhUserResults([]); setOhSelectedUser(null); setOhOwnerName(''); }} placeholder={t('animals.form.searchByNameOrCtuid')} className="flex-1 p-2 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-sm focus:ring-primary focus:border-primary" />
                                                    <button type="button" disabled={ohSearching || !ohUserSearch.trim()} onClick={async () => {
                                                        if (!ohUserSearch.trim()) return;
                                                        setOhSearching(true);
                                                        try {
                                                            const res = await apiClient.get(`/public/profiles/search?query=${encodeURIComponent(ohUserSearch.trim())}&limit=10`);
                                                            setOhUserResults(res.data || []);
                                                        } catch(e) {}
                                                        setOhSearching(false);
                                                    }} className="px-3 py-1 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-sm rounded disabled:opacity-40 transition flex-shrink-0">
                                                        {ohSearching ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                                                    </button>
                                                </div>
                                                {ohUserResults.length > 0 && !ohSelectedUser && (
                                                    <div className="border border-gray-200 dark:border-dark-border rounded divide-y divide-gray-100 max-h-44 overflow-y-auto bg-white dark:bg-dark-card-bg shadow-sm">
                                                        {ohUserResults.map(u => {
                                                            const showP = u.showPersonalName ?? false;
                                                            const showB = u.showBreederName ?? false;
                                                            const dName = (showP && showB && u.personalName && u.breederName) ? `${u.personalName} (${u.breederName})` : (showB && u.breederName) ? u.breederName : (showP && u.personalName) ? u.personalName : t('audit.animalForm.anonymous');
                                                            return (
                                                                <button key={u.id_public} type="button" onClick={() => { setOhSelectedUser(u); setOhOwnerName(dName); setOhCountry(u.country || ''); setOhUserResults([]); }} className="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-dark-surface-hover flex items-center gap-2">
                                                                    {u.profileImage && u.profileImage !== 'present' ? <img src={u.profileImage} className="w-7 h-7 rounded-full object-cover flex-shrink-0" alt="" /> : <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-dark-surface flex items-center justify-center flex-shrink-0"><User size={12} className="text-gray-400 dark:text-dark-text-muted" /></div>}
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="text-sm font-medium text-gray-800 dark:text-dark-text truncate">{dName}</p>
                                                                        <p className="text-xs text-gray-400 dark:text-dark-text-muted font-mono">{u.id_public}</p>
                                                                    </div>
                                                                    {u.country && <span className={`${getCountryFlag(u.country)} inline-block h-4 w-6 flex-shrink-0`}></span>}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                                {ohSelectedUser && (
                                                    <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded-lg p-2">
                                                        {ohSelectedUser.profileImage && ohSelectedUser.profileImage !== 'present' ? <img src={ohSelectedUser.profileImage} className="w-9 h-9 rounded-full object-cover flex-shrink-0" alt="" /> : <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-dark-surface flex items-center justify-center flex-shrink-0"><User size={14} className="text-gray-400 dark:text-dark-text-muted" /></div>}
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-semibold text-gray-800 dark:text-dark-text truncate">{ohOwnerName}</p>
                                                            <p className="text-xs text-gray-500 dark:text-dark-text-muted font-mono">{ohSelectedUser.id_public}</p>
                                                        </div>
                                                        {ohSelectedUser.country && <span className={`${getCountryFlag(ohSelectedUser.country)} inline-block h-4 w-6 flex-shrink-0`}></span>}
                                                        <button type="button" onClick={() => { setOhSelectedUser(null); setOhOwnerName(''); setOhUserSearch(''); setOhCountry(''); }} className="text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text-secondary p-0.5"><X size={13} /></button>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Ownership Type */}
                                        <select value={ohOwnershipType} onChange={e => setOhOwnershipType(e.target.value)} className="block w-full p-2 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-sm focus:ring-primary focus:border-primary">
                                            <option value="">{t('animals.form.ownershipTypeOptional')}</option>
                                            <option value="Breeder">{t('animals.form.breeder')}</option>
                                            <option value="Pet Owner">{t('animals.form.petOwner')}</option>
                                            <option value="Sanctuary">{t('animals.form.sanctuary')}</option>
                                            <option value="Foster">{t('animals.form.foster')}</option>
                                            <option value="Show Home">{t('animals.form.showHome')}</option>
                                            <option value="Research">{t('animals.form.research')}</option>
                                            <option value="Other">{t('animals.form.other')}</option>
                                        </select>

                                        {/* Start Date */}
                                        <input type="date" value={ohStartDate} onChange={e => setOhStartDate(e.target.value)} placeholder={t('animals.form.startDate')} className="block w-full p-2 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-sm focus:ring-primary focus:border-primary" />

                                        {/* Country dropdown */}
                                        <select value={ohCountry} onChange={e => setOhCountry(e.target.value)} className="block w-full p-2 border border-gray-300 dark:border-dark-border rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text text-sm focus:ring-primary focus:border-primary">
                                            <option value="">{t('animals.form.countryOptional')}</option>
                                            {[['US','United States'],['CA','Canada'],['GB','United Kingdom'],['AU','Australia'],['NZ','New Zealand'],['DE','Germany'],['FR','France'],['IT','Italy'],['ES','Spain'],['NL','Netherlands'],['SE','Sweden'],['NO','Norway'],['DK','Denmark'],['CH','Switzerland'],['BE','Belgium'],['AT','Austria'],['PL','Poland'],['CZ','Czech Republic'],['IE','Ireland'],['PT','Portugal'],['GR','Greece'],['RU','Russia'],['JP','Japan'],['KR','South Korea'],['CN','China'],['IN','India'],['BR','Brazil'],['MX','Mexico'],['ZA','South Africa'],['SG','Singapore'],['HK','Hong Kong'],['MY','Malaysia'],['TH','Thailand']].map(([code, name]) => (
                                                <option key={code} value={code}>{getCountryName(code) || name}</option>
                                            ))}
                                        </select>

                                        <button type="button" disabled={!ohOwnerName.trim()} onClick={() => {
                                            const entry = { ownerName: ohOwnerName.trim(), userId_public: ohSelectedUser?.id_public || null, country: ohCountry || null, startDate: ohStartDate || '', endDate: '', ownershipType: ohOwnershipType || '' };
                                            setFormData(prev => ({ ...prev, ownershipHistory: [...(prev.ownershipHistory || []), entry] }));
                                            setOhOwnerName(''); setOhCountry(''); setOhSelectedUser(null); setOhUserSearch(''); setOhUserResults([]); setOhOwnershipType(''); setOhStartDate('');
                                        }} className="w-full py-1.5 bg-gray-700 hover:bg-gray-800 text-white text-sm rounded transition disabled:opacity-40 disabled:cursor-not-allowed">
                                            {t('common.addEntry')}
                                        </button>
                                    </div>
                                </FormSection>
                                )}
                                {!isSectionHidden('records', 'showPerformance') && (
                                <FormSection title={t('animals.form.showPerformance')} icon={<Trophy size={16} />}>
                                    {/* Structured Show Events */}
                                    <div className="space-y-2 mb-4 pb-4 border-b border-gray-200 dark:border-dark-border">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animals.form.showEvents')}</h4>
                                        <div className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                                <DatePicker value={newShow.date} onChange={(e) => setNewShow({ ...newShow, date: e.target.value })} className="py-1.5 px-2 text-sm" />
                                                <input type="text" value={newShow.showName} onChange={(e) => setNewShow({ ...newShow, showName: e.target.value })} placeholder={t('animals.form.showNameEGWestminster')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newShow.titleEarned} onChange={(e) => setNewShow({ ...newShow, titleEarned: e.target.value })} placeholder={t('animals.form.titleEarnedEGBest')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newShow.judgeName} onChange={(e) => setNewShow({ ...newShow, judgeName: e.target.value })} placeholder={t('animals.form.judgeName')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <input type="text" value={newShow.score} onChange={(e) => setNewShow({ ...newShow, score: e.target.value })} placeholder={t('animals.form.scorePlacementEG95')} className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                                <textarea value={newShow.judgeComments} onChange={(e) => setNewShow({ ...newShow, judgeComments: e.target.value })} placeholder={t('animals.form.judgeComments')} rows="2" className="py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text md:col-span-2 lg:col-span-1" />
                                            </div>
                                            <button type="button" onClick={addShow} className="w-full px-3 py-1.5 bg-primary dark:bg-dark-primary text-black rounded-md text-xs font-medium">{t('animalForm.addShowEvent')}</button>
                                        </div>
                                        {(parseJsonArrayField(formData.shows) || []).map((show, i) => (
                                            <div key={i} className="flex justify-between items-start text-xs p-2 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded border border-purple-200 dark:border-purple-700/60">
                                                <div className="flex-1">
                                                    <div className="font-semibold text-purple-900">{show.showName}</div>
                                                    <div className="text-gray-700 dark:text-dark-text-secondary">{show.date}: {show.titleEarned || t('animalForm.noTitle')}</div>
{show.judgeName && (
  <div className="text-gray-600 dark:text-dark-text-secondary">
    {t('animalDetail.records.judge')}: {show.judgeName}
  </div>
)}                                                    {show.score && (
  <div className="text-gray-600 dark:text-dark-text-secondary">
    {t('animalDetail.records.score')}: {show.score}
  </div>
)}
                                                    {show.judgeComments && <div className="text-gray-600 dark:text-dark-text-secondary italic">{show.judgeComments}</div>}
                                                </div>
                                                <button type="button" onClick={() => removeArrayItem('shows', i)} className="ml-2"><Trash2 size={14} className="text-red-500" /></button>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Legacy Text Fields for Backward Compatibility */}
                                    <div className="space-y-2 text-xs text-gray-500 dark:text-dark-text-muted italic">
                                        <p className="font-semibold">{t('animals.form.legacyFieldsForImportCompatibility')}</p>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.showTitles')}</label><textarea name="showTitles" value={formData.showTitles} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.workingTitles')}</label><textarea name="workingTitles" value={formData.workingTitles} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.showRatingsPlacements')}</label><textarea name="showRatings" value={formData.showRatings || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animals.form.eGGrandChampion2024')} /></div>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.judgeCommentsEvaluations')}</label><textarea name="judgeComments" value={formData.judgeComments || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animals.form.notableFeedbackFromJudgesCritiques')} /></div>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.performanceScoresAssessments')}</label><textarea name="performanceScores" value={formData.performanceScores || ''} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" placeholder={t('animals.form.eGAgility910')} /></div>
                                    </div>
                                </FormSection>
                                )}
                                {!isSectionHidden('records', 'salePurchase') && (
                                <FormSection locked={isCoOwner} title={t('animals.form.salePurchase')} icon={<DollarSign size={16} />}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 pb-4 border-b border-gray-200 dark:border-dark-border">
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.purchaseDate')}</label><input type="date" name="purchaseDate" value={formData.purchaseDate} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                        <div className="flex gap-2">
                                            <div className="flex-1"><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.purchasePrice')}</label><input type="text" name="purchasePrice" value={formData.purchasePrice} onChange={handleChange} placeholder={t('common.example', { value: '500, 250' })} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                            <div className="w-24"><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.currency')}</label><select name="purchasePriceCurrency" value={formData.purchasePriceCurrency} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="USD">{t('animals.form.usd2')}</option><option value="EUR">{t('animals.form.eur2')}</option><option value="GBP">{t('animals.form.gbp2')}</option><option value="CAD">{t('animals.form.cadC')}</option><option value="AUD">{t('animals.form.audA')}</option><option value="JPY">{t('animals.form.jpy')}</option><option value="CHF">{t('animals.form.chf')}</option><option value="INR">{t('animals.form.inr')}</option><option value="AED">{t('animals.form.aed')}</option></select></div>
                                        </div>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.sellerBreederName')}</label><input type="text" name="sellerName" value={formData.sellerName} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.sellerContactInfo')}</label>
                                                <button type="button" onClick={() => { setAssignModalTarget('seller'); setAssignModalOpen(true); }} className="text-xs text-primary-dark font-medium hover:underline">{t('animals.form.selectContact')}</button>
                                            </div>
                                            <input type="text" name="sellerContact" value={formData.sellerContact} onChange={handleChange} placeholder={t('animals.form.phoneEmailOrAddress')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 pb-4 border-b border-gray-200 dark:border-dark-border">
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.saleDate')}</label><input type="date" name="saleDate" value={formData.saleDate} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                        <div className="flex gap-2">
                                            <div className="flex-1"><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.salePrice')}</label><input type="text" name="salePrice" value={formData.salePrice} onChange={handleChange} placeholder={t('common.example', { value: '800, 400' })} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                            <div className="w-24"><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.currency')}</label><select name="saleRecordCurrency" value={formData.saleRecordCurrency} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="USD">{t('animals.form.usd2')}</option><option value="EUR">{t('animals.form.eur2')}</option><option value="GBP">{t('animals.form.gbp2')}</option><option value="CAD">{t('animals.form.cadC')}</option><option value="AUD">{t('animals.form.audA')}</option><option value="JPY">{t('animals.form.jpy')}</option><option value="CHF">{t('animals.form.chf')}</option><option value="INR">{t('animals.form.inr')}</option><option value="AED">{t('animals.form.aed')}</option></select></div>
                                        </div>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.buyerName')}</label><input type="text" name="buyerName" value={formData.buyerName} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.buyerContactInfo')}</label>
                                                <button type="button" onClick={() => { setAssignModalTarget('buyer'); setAssignModalOpen(true); }} className="text-xs text-primary-dark font-medium hover:underline">{t('animals.form.selectContact')}</button>
                                            </div>
                                            <input type="text" name="buyerContact" value={formData.buyerContact} onChange={handleChange} placeholder={t('animals.form.phoneEmailOrAddress')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" />
                                        </div>
                                        {animalToEdit?.originalCreatorId && <p className="md:col-span-2 text-xs text-gray-600 dark:text-dark-text-secondary">{t('ownership.saleSeen')}</p>}
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.breedingRights')}</label><select name="breedingRightsPurchased" value={formData.breedingRightsPurchased} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="">{t('animals.form.notSpecified')}</option><option value="yes">{t('animals.form.yesBreedingRightsIncluded')}</option><option value="conditional">{t('animals.form.conditionalLimitedTerms')}</option><option value="no">{t('animals.form.noBreedingRightsNotIncluded')}</option></select></div>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.showRights')}</label><select name="showRightsPurchased" value={formData.showRightsPurchased} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="">{t('animals.form.notSpecified')}</option><option value="yes">{t('animals.form.yesShowRightsIncluded')}</option><option value="conditional">{t('animals.form.conditionalLimitedTerms')}</option><option value="no">{t('animals.form.noShowRightsNotIncluded')}</option></select></div>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.exportRights')}</label><select name="exportRightsPurchased" value={formData.exportRightsPurchased} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="">{t('animals.form.notSpecified')}</option><option value="yes">{t('animals.form.yesExportRightsIncluded')}</option><option value="no">{t('animals.form.noExportRightsNotIncluded')}</option></select></div>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.studServicesAllowed')}</label><select name="studServicesAllowed" value={formData.studServicesAllowed} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text"><option value="">{t('animals.form.notSpecified')}</option><option value="yes">{t('animals.form.yes')}</option><option value="conditional">{t('animals.form.conditional')}</option><option value="no">{t('animals.form.no')}</option></select></div>
                                    </div>
                                    <div className="space-y-3 mt-4">
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.resaleRestrictions')}</label><textarea name="resaleRestrictions" value={formData.resaleRestrictions} onChange={handleChange} rows="2" placeholder={t('animals.form.anyRestrictionsOnResellingOr')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                        <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.breederBuybackClause')}</label><textarea name="breederBuybackClause" value={formData.breederBuybackClause} onChange={handleChange} rows="2" placeholder={t('animals.form.detailsOnWhetherOriginalBreeder')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                    </div>
                                </FormSection>
                                )}
                                {!isSectionHidden('records', 'legalDocumentation') && (
                                <FormSection locked={isCoOwner} title={t('animals.form.legalDocumentation')} icon={<FileCheck size={16} />}>
                                    <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.licenseNumber')}</label><input type="text" name="licenseNumber" value={formData.licenseNumber} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                    <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.licenseJurisdiction')}</label><input type="text" name="licenseJurisdiction" value={formData.licenseJurisdiction} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                    <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.insurance')}</label><input type="text" name="insurance" value={formData.insurance} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                    <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.legalStatus')}</label><input type="text" name="legalStatus" value={formData.legalStatus} onChange={handleChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                    <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.breedingRestrictions')}</label><textarea name="breedingRestrictions" value={formData.breedingRestrictions} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>
                                    <div><label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animals.form.exportRestrictions')}</label><textarea name="exportRestrictions" value={formData.exportRestrictions} onChange={handleChange} rows="2" className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text" /></div>

                                    {/* Document uploads (PDF, DOC, DOCX, Pages max 10MB) */}
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary mb-1">{t('animals.form.documentsRegistrationPapersContractsHeal')}</label>
                                        {(formData.legalDocuments || []).length > 0 && (
                                            <div className="space-y-1 mb-2">
                                                {formData.legalDocuments.map(doc => (
                                                    <div key={doc.id} className="flex items-center justify-between gap-2 p-2 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-card-bg">
                                                        <a href={doc.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary-dark hover:underline truncate min-w-0">
                                                            <FileText size={14} className="flex-shrink-0" />
                                                            <span className="truncate">{doc.filename || t('audit.animalForm.document')}</span>
                                                        </a>
                                                        <button type="button" onClick={() => handleRemoveDocument(doc.id)} className="text-red-500 hover:text-red-700 flex-shrink-0" title={t('animals.form.removeDocument')}>
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        <label className={`flex items-center justify-center gap-2 w-full py-2 px-3 text-sm font-medium rounded-md border-2 border-dashed cursor-pointer transition-colors ${uploadingDocument ? 'border-gray-300 dark:border-dark-border text-gray-400 dark:text-dark-text-muted cursor-not-allowed' : 'border-primary text-primary-dark hover:bg-primary/10'}`}>
                                            {uploadingDocument ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                                            <span>{uploadingDocument ? t('animalFormUI.uploading') : t('animalFormUI.uploadDocument')}</span>
                                            <input type="file" accept=".pdf,.doc,.docx,.pages,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.apple.pages" onChange={handleDocumentUpload} disabled={uploadingDocument} className="hidden" />
                                        </label>
                                    </div>
                                </FormSection>
                                )}
                            </div>
                        )}

                        {activeTab === 'customize' && ( // CUSTOMIZE
                            <div className="space-y-4">
                                <div className="flex items-start justify-between gap-3 flex-wrap">
                                    <div>
<h3 className="text-base font-semibold text-gray-700 dark:text-dark-text-secondary">
  {t('animalForm.customize.customizingSectionsFor', {
    species: formData.species || t('animalForm.customize.thisSpecies'),
  })}
</h3>                                        <p className="text-xs text-gray-500 dark:text-dark-text-muted mt-1 max-w-lg">{t('animals.form.hideTabsOrSectionsYou')}</p>
                                    </div>
                                    <div className="text-xs font-medium flex items-center gap-1.5 flex-shrink-0 h-5">
                                        {prefSaveStatus === 'saving' && (
                                            <>
                                                <Loader2 size={13} className="animate-spin text-gray-400" />
                                                <span className="text-gray-400 dark:text-dark-text-muted">{t('animals.form.saving')}</span>
                                            </>
                                        )}
                                        {prefSaveStatus === 'saved' && (
                                            <>
                                                <Check size={13} className="text-green-500" />
                                                <span className="text-green-600 dark:text-green-400">{t('animals.form.saved')}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    {HIDEABLE_TAB_IDS.map(tabId => {
                                        const tabDef = TABS.find(t => t.id === tabId);
                                        const tabHidden = isTabHidden(tabId);
                                        const sections = HIDEABLE_TAB_SECTIONS[tabId] || [];
                                        return (
                                            <div key={tabId} className="bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-lg p-3">
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input type="checkbox" className="w-4 h-4 flex-shrink-0" checked={!tabHidden} onChange={() => toggleTabHidden(tabId)} />
                                                    {tabDef && React.createElement(tabDef.icon, { size: 15, className: 'flex-shrink-0 text-gray-500 dark:text-dark-text-muted' })}
                                                    <span className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">{t('animalForm.customize.showTab', { tab: tabDef?.label || tabId })}</span>
                                                </label>
                                                {!tabHidden && sections.length > 0 && (
                                                    <div className="mt-2 ml-6 pl-3 border-l-2 border-gray-200 dark:border-dark-border space-y-1.5">
                                                        {sections.map(sec => (
                                                            <label key={sec.id} className="flex items-center gap-2 cursor-pointer">
                                                                <input type="checkbox" className="w-3.5 h-3.5 flex-shrink-0" checked={!isSectionHidden(tabId, sec.id)} onChange={() => toggleSectionHidden(tabId, sec.id)} />
                                                                <span className="text-xs text-gray-600 dark:text-dark-text-secondary">{localizedHideableSectionLabel(sec.label, sec.id)}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {parentSearchModalOpen && (
                    <ParentSearchModal
                        title={parentSearchModalConfig.title}
                        currentId={animalToEdit?.id_public}
                        onSelect={parentSearchModalConfig.onSelect}
                        onClose={() => setParentSearchModalOpen(false)}
                        authToken={authToken}
                        API_BASE_URL={API_BASE_URL}
                        showModalMessage={showModalMessage}
                        requiredGender={parentSearchModalConfig.requiredGender}
                        species={formData.species}
                    />
                )}
                
                {imageEditorOpen && (
                    <ImageEditorModal
                        files={imagesToEdit}
                        onComplete={handleImageEditorComplete}
                        onCancel={() => {
                            setImageEditorOpen(false);
                            setImagesToEdit([]);
                        }}
                    />
                )}

                {showLocationManager && (
                    <LocationManagerModal
                        isOpen={showLocationManager}
                        onClose={() => setShowLocationManager(false)}
                        locations={locations}
                        onSave={handleSaveLocation}
                        onDelete={handleDeleteLocation}
                        saving={locationSaving}
                    />
                )}
                {/* Footer */}
                <div className="p-3 sm:p-6 border-t border-gray-300 dark:border-dark-border flex-shrink-0">
                    <div className="flex flex-wrap justify-between items-center gap-3">
                        <div className="flex flex-wrap gap-3">
                            <button type="button" onClick={onCancel} className="bg-gray-300 hover:bg-gray-400 text-gray-800 dark:text-dark-text font-semibold py-2 px-4 rounded-lg transition duration-150 shadow-md flex items-center space-x-2">
                                <ArrowLeft size={18} />
                                <span>{t('animalForm.cancel')}</span>
                            </button>
                            {animalToEdit && (() => {
                                // Transferred-to-me animals must never be deletable by the new owner
                                // only the original breeder can (via Return), matching AnimalModalV2's header logic.
                                const isOriginalCreator = animalToEdit.originalCreatorId && userProfile?._id && animalToEdit.originalCreatorId === userProfile._id;
                                const isCurrentOwner = userProfile?._id && animalToEdit.creatorId_public === userProfile?.id_public;
                                const isNewOwner = animalToEdit.originalCreatorId && !isOriginalCreator && isCurrentOwner;
                                if (isNewOwner && handleReturnTransferredAnimal) {
                                    return (
                                        <button type="button" onClick={() => handleReturnTransferredAnimal(animalToEdit.id_public)} className="bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-150 shadow-md flex items-center space-x-2">
                                            <RotateCcw size={18} />
                                            <span>{t('animalDetail.returnToOriginalBreeder')}</span>
                                        </button>
                                    );
                                }
                                // A pending outgoing transfer must be withdrawn before this animal can be deleted,
                                // otherwise the recipient is left with a notification for an animal that no longer exists.
                                if (animalToEdit.pendingTransferId && handleWithdrawTransfer && !animalToEdit.isCoOwner) {
                                    return (
                                        <button type="button" onClick={() => handleWithdrawTransfer(animalToEdit.pendingTransferId)} className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-150 shadow-md flex items-center space-x-2">
                                            <RotateCcw size={18} />
                                            <span>{t('animalDetail.withdrawPendingTransfer')}</span>
                                        </button>
                                    );
                                }
                                return onDelete ? (
                                    <button type="button" onClick={() => onDelete(animalToEdit.id_public)} className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-150 shadow-md flex items-center space-x-2">
                                        <Trash2 size={18} />
                                        <span>{t('animalForm.deleteAnimal')}</span>
                                    </button>
                                ) : null;
                            })()}
                        </div>
                        <div className="flex flex-wrap gap-3 ml-auto">
                            {onSaveAndAddAnother && (
                                <button type="submit" disabled={loading} onClick={() => { submitModeRef.current = 'addAnother'; }} className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-150 shadow-md flex items-center space-x-2 disabled:opacity-50">
                                    {loading ? <Loader2 size={18} className="animate-spin" /> : <PlusCircle size={18} />}
                                    <span>{localizedAddAnotherLabel}</span>
                                </button>
                            )}
                            <button type="submit" disabled={loading} onClick={() => { submitModeRef.current = 'close'; }} className="bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black font-semibold py-2 px-4 rounded-lg transition duration-150 shadow-md flex items-center space-x-2 disabled:opacity-50">
                                {loading ? <Loader2 size={18} className="animate-spin" /> : (submitIcon || <Save size={18} />)}
                                <span>{loading ? t('animalForm.saving') : localizedSubmitLabel}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </form>
            {showCommunityGeneticsModal && (
                <CommunityGeneticsModal
                    species={formData.species}
                    onClose={() => setShowCommunityGeneticsModal(false)}
                    authToken={authToken}
                    API_BASE_URL={API_BASE_URL}
                    showModalMessage={showModalMessage}
                />
            )}
            {showAssignEnclosureModal && (
                <AssignEnclosureModal
                    isOpen={showAssignEnclosureModal}
                    onClose={() => setShowAssignEnclosureModal(false)}
                    onSelect={(enclosure) => {
                        setSelectedEnclosure(enclosure);
                        setFormData(prev => ({ ...prev, enclosureId: enclosure._id }));
                        setShowAssignEnclosureModal(false);
                    }}
                    availableEnclosures={availableEnclosures}
                    loadingEnclosures={loadingEnclosures}
                    onCreateNew={() => {
                        setShowAssignEnclosureModal(false);
                        openEnclosureModal(null);
                    }}
                    API_BASE_URL={API_BASE_URL}
                    authToken={authToken}
                    showModalMessage={showModalMessage}
                    locations={locations}
                    onManageLocations={() => setShowLocationManager(true)}
                />
            )}
            <EnclosureModal
                isOpen={showEnclosureModal}
                onClose={handleCloseEnclosureModal}
                enclosureFormData={enclosureFormData}
                setNewEnclosureForm={setNewEnclosureForm}
                editingEnclosureId={editingEnclosureId}
                handleSaveEnclosure={handleSaveEnclosure}
                handleDeleteEnclosure={handleDeleteEnclosure}
                enclosureSaving={enclosureSaving}
                enclosureImageFile={enclosureImageFile}
                setEnclosureImageFile={setEnclosureImageFile}
                enclosureImagePreview={enclosureImagePreview}
                setEnclosureImagePreview={setEnclosureImagePreview}
                locations={locations}
                onManageLocations={() => setShowLocationManager(true)}
                supplies={supplies}
                speciesOptions={speciesOptions}
            />
            {showLocationManager && (
                <LocationManagerModal
                    isOpen={showLocationManager}
                    onClose={() => setShowLocationManager(false)}
                    locations={locations}
                    onSave={handleSaveLocation}
                    onDelete={handleDeleteLocation}
                    saving={locationSaving}
                />
            )}
        </div>
    );
};

export default AnimalFormModalV2;
