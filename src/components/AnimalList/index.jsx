import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import apiClient from '../../utils/apiClient';
import { resolveLiteMode } from '../../utils/liteMode';
import LiteAnimalRow from './LiteAnimalRow';
import ArchiveScreen from '../ArchiveScreen';
import NotificationPanel from '../Notifications/NotificationPanel';
import EnclosureDetailModal from '../EnclosureDetailModal'; // Import new modal
import AnimalImage from '../shared/AnimalImage';
import DeceasedBanner, { DeceasedCornerBadge } from '../shared/DeceasedBanner';
import { DEAD_STATUSES, isDeadStatus } from '../../utils/constants';
import { SPECIES_CATEGORY_MAP } from '../../utils/speciesFieldTemplates';
import { getBallPythonDisplayPhenotype } from '../../data/ballPythonPhenotypeRules';
import {
    Activity, AlertCircle, AlertTriangle, Archive, ArrowLeftRight, Ban, Info,
    Bell, Bird, Bug, Bean, Building, Calendar, Cat, Check, ChevronDown, ChevronLeft, ChevronRight, Dna, Hourglass, Star,
    ChevronUp, MoreVertical, Circle, ClipboardList, Edit, Eye, EyeOff, Fish, Flag, FolderOpen, Heart, HeartOff, Settings, Users, PawPrint,
    Home, LayoutGrid, Loader2, LockOpen, MapPin, Mars, MessageSquare, Pin, Network, Droplet, ScanHeart, LampCeiling, BarChart2, Thermometer, Worm,
    Package, Plus, PlusCircle, RefreshCw, Ruler, Save, Search, ShoppingBag, SkipForward, SlidersHorizontal, Utensils,
    Sparkles, Trash2, Turtle, Venus, VenusAndMars, Wrench, X, Scissors, Dumbbell, Undo2,
    Bookmark, Tag, Gift, Egg, Rabbit, Trophy, Crown, Shield, Award, Layers
} from 'lucide-react';
import FamilyTreeView from '../FamilyTree/FamilyTreeView';
import { formatDate, formatDateShort, calculateBreedingAge, formatLocalDate, parseLocalDate, isStatusPeriodActive } from '../../utils/dateFormatter';
import { isHealthEnclosurePurpose } from '../../utils/enclosurePurpose';
import { computeIsInTreatment, HEALTH_STATUS_TEXT_COLORS, remapLegacyHealthStatus } from '../../utils/medicalStatus';
import EnclosureModal from '../EnclosureModal';
import LocationManagerModal from './LocationManagerModal';
import AssignHealthStatusModal, { QUARANTINE_TYPES } from './AssignHealthStatusModal';

import { getSpeciesLatinName } from '../../utils/speciesUtils';
import { prefetchPedigreeTree } from '../AnimalForm';
import { ALERT_CATEGORIES } from '../../utils/alertCategories';
import { breedingLineBgStyle, breedingLineTextStyle, breedingLineGlyph, sortLinesGradientFirst, hideRedundantLegacyLines } from '../../utils/breedingLineColor';
import { GROOMING_SCHEDULE_DEFS, TRAINING_SCHEDULE_DEFS } from '../../utils/scheduleFieldDefs';
import { getUserKey } from '../../utils/userKey';
import { AnimalNameWithFlag, formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { getAssignedDietSupply, getDietSupplyLabels } from '../../utils/feedingDisplay';
import { convertFeedingQuantity, getCanonicalFeedingUnit, getCompatibleFeedingUnits } from '../../utils/feedingUnits';

import AnimalModalV2 from '../AnimalDetail/AnimalModalV2';
import InfoButton from '../shared/InfoButton';
import GeneralTaskModal from '../GeneralTaskModal';
import QuickAddAnimalModal from '../QuickAddAnimalModal';
import { API_BASE_URL } from '../../utils/apiConfig';

const FAMILY_TREE_MIN_WIDTH = 900;

const GENDER_OPTIONS = ['All Genders', 'Male', 'Female', 'Intersex', 'Mixed', 'Unknown'];
const STATUS_OPTIONS = ['Pet', 'Growout', 'Breeder', 'Available', 'Booked', 'Retired', 'Deceased', 'Culled', 'Rehomed', 'Unknown'];
const GENDER_TRANSLATION_KEYS = {
    'All Genders': 'allGenders',
    Male: 'male',
    Female: 'female',
    Intersex: 'intersex',
    Mixed: 'mixed',
    Unknown: 'unknown',
};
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
const SPECIES_CATEGORY_TRANSLATION_KEYS = {
    Mammal: 'mammal',
    Reptile: 'reptile',
    Bird: 'bird',
    Amphibian: 'amphibian',
    Fish: 'fish',
    Invertebrate: 'invertebrate',
    Other: 'other',
};
const HEALTH_STATUS_TRANSLATION_KEYS = {
    Healthy: 'healthy',
    Concern: 'concern',
    Critical: 'critical',
};
const LIFE_STAGE_TRANSLATION_KEYS = {
    Newborn: 'newborn',
    Juvenile: 'juvenile',
    'Sub-adult': 'subAdult',
    Adult: 'adult',
    Senior: 'senior',
    Mixed: 'mixed',
    Unknown: 'unknown',
};
const getSpeciesCategoryDisplayName = (category, t, plural = false) => {
    const key = SPECIES_CATEGORY_TRANSLATION_KEYS[category];
    if (!key) return category;
    return t(`animalHome.categories.${plural && key !== 'fish' ? `${key}s` : key}`);
};
const getLifeStageDisplayName = (lifeStage, t) => {
    const key = LIFE_STAGE_TRANSLATION_KEYS[lifeStage];
    return key ? t(`animalHome.lifeStages.${key}`) : lifeStage;
};

// Curated icon/color pickers for user-created Collections (folders under the Collections tab).
const COLLECTION_ICON_OPTIONS = [
    { key: 'folder', labelKey: 'folder', Icon: FolderOpen },
    { key: 'star', labelKey: 'star', Icon: Star },
    { key: 'heart', labelKey: 'heart', Icon: Heart },
    { key: 'bookmark', labelKey: 'bookmark', Icon: Bookmark },
    { key: 'flag', labelKey: 'flag', Icon: Flag },
    { key: 'sparkles', labelKey: 'sparkles', Icon: Sparkles },
    { key: 'shoppingBag', labelKey: 'forSale', Icon: ShoppingBag },
    { key: 'tag', labelKey: 'tag', Icon: Tag },
    { key: 'gift', labelKey: 'gift', Icon: Gift },
    { key: 'egg', labelKey: 'egg', Icon: Egg },
    { key: 'pawPrint', labelKey: 'pawPrint', Icon: PawPrint },
    { key: 'dna', labelKey: 'dna', Icon: Dna },
    { key: 'users', labelKey: 'group', Icon: Users },
    { key: 'cat', labelKey: 'cat', Icon: Cat },
    { key: 'bird', labelKey: 'bird', Icon: Bird },
    { key: 'fish', labelKey: 'fish', Icon: Fish },
    { key: 'turtle', labelKey: 'turtle', Icon: Turtle },
    { key: 'bug', labelKey: 'bug', Icon: Bug },
    { key: 'rabbit', labelKey: 'rabbit', Icon: Rabbit },
    { key: 'home', labelKey: 'home', Icon: Home },
    { key: 'building', labelKey: 'building', Icon: Building },
    { key: 'mapPin', labelKey: 'location', Icon: MapPin },
    { key: 'trophy', labelKey: 'trophy', Icon: Trophy },
    { key: 'crown', labelKey: 'crown', Icon: Crown },
    { key: 'shield', labelKey: 'shield', Icon: Shield },
    { key: 'award', labelKey: 'award', Icon: Award },
    { key: 'layers', labelKey: 'layers', Icon: Layers },
    { key: 'package', labelKey: 'package', Icon: Package },
];
const COLLECTION_ICON_MAP = Object.fromEntries(COLLECTION_ICON_OPTIONS.map(o => [o.key, o.Icon]));
const getCollectionIcon = (key) => COLLECTION_ICON_MAP[key] || FolderOpen;
const COLLECTION_COLOR_OPTIONS = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#a855f7', '#ec4899'];
const DEFAULT_COLLECTION_COLOR = '#f59e0b';

const normalizeAnimalView = (value) =>
    ['collections', 'enclosures', 'reproduction', 'health', 'feeding', 'familyTree'].includes(value) ? value : 'list';

// Short contextual hints for the page-header info button, keyed by animalView.
const PIN_TAB_HINT = <p>Tip: hover a tab above and click its pin icon to set that tab as your default view • it'll open automatically next time.</p>;
const ANIMAL_VIEW_INFO = {
    list: {
        title: 'My Animals', lessonId: 'animal-list-overview', body: <>
            <p>All animals you own or manage. Use the search and filters to narrow the list, and switch between card/table layouts.</p>
            <p><strong>Owned vs. Unowned:</strong> the Ownership filter shows "Owned" animals currently in your care vs. "Unowned" ones you created but are only tracking (e.g. co-owned, borrowed, or animals created for pedigrees.).</p>
            <p><strong>Public vs. Private:</strong> the Public/Private filter is based on each animal's public-profile visibility toggle • "Public" animals appear on your public breeder profile and pedigrees, "Private" ones are completely hidden from other users.</p>
            {PIN_TAB_HINT}
        </>
    },
    collections: {
        title: 'Collections', lessonId: 'animal-collections', body: <>
            <p>Group animals into custom folders for quick access • separate from enclosures, useful for breeding groups, sale lists, or any grouping you choose.</p>
            <p>The same Ownership (owned/unowned) and Public/Private profile filters from My Animals apply here too, so you can narrow a collection down further.</p>
            {PIN_TAB_HINT}
        </>
    },
    enclosures: {
        title: 'Enclosures', lessonId: 'enclosures-overview', body: <>
            <p>Manage enclosures and see which animals are assigned to each. Occupant lists automatically exclude sold/transferred, archived, and deceased animals.</p>
            <p>Toggle between Card and Section views using the buttons above the enclosure list.</p>
            {PIN_TAB_HINT}
        </>
    },
    reproduction: { lessonId: 'reproduction-tracking' },
    health: { lessonId: 'health-tracking' },
    feeding: { lessonId: 'feeding-care' },
};

const DEFAULT_LIST_COLUMNS = { animal: true, species: true, variety: true, enclosure: true, lifeStage: true, status: true, health: true, birthdateAge: true, breedingLines: true, tags: true };

// Shared "Health" column renderer for the list/collection table views \u2014 Quarantine/Treatment
// take priority as the most actionable state, otherwise falls back to the derived health status
// pill (healthStatusOverride || healthStatus, computed server-side, see medicalStatus.js).
const renderHealthColumnCell = (animal, t) => {
    if (animal.isQuarantine) return <span className="font-medium text-orange-600 dark:text-orange-400">{t('animalList.quarantine')}</span>;
    if (animal.isInTreatment) return <span className="font-medium text-red-600 dark:text-red-400">{t('animalList.treatment')}</span>;
    if (isDeadStatus(animal.status)) {
        const statusKey = STATUS_TRANSLATION_KEYS[animal.status];
        return <span className="text-gray-500 dark:text-dark-text-muted">{statusKey ? t(`animalList.${statusKey}`) : animal.status}</span>;
    }
    const status = remapLegacyHealthStatus(animal.healthStatusOverride || animal.healthStatus) || 'Healthy';
    const statusKey = HEALTH_STATUS_TRANSLATION_KEYS[status];
    return <span className={`font-medium ${HEALTH_STATUS_TEXT_COLORS[status] || HEALTH_STATUS_TEXT_COLORS.Healthy}`}>{statusKey ? t(`animalHome.healthStatuses.${statusKey}`) : status}</span>;
};

const getSpeciesDisplayName = (species) => {
    const displayNames = {
        'Fancy Mouse': 'Fancy Mice', 'Mouse': 'Fancy Mice',
        'Fancy Rat': 'Fancy Rats', 'Rat': 'Fancy Rats',
        'Russian Dwarf Hamster': 'Russian Dwarf Hamsters',
        'Campbells Dwarf Hamster': 'Campbells Dwarf Hamsters',
        'Chinese Dwarf Hamster': 'Chinese Dwarf Hamsters',
        'Syrian Hamster': 'Syrian Hamsters', 'Hamster': 'Hamsters',
        'Guinea Pig': 'Guinea Pigs'
    };
    return displayNames[species] || species;
};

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

const formatTime12h = (time24) => {
    if (!time24) return '...';
    const [hours, minutes] = time24.split(':');
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
};

const formatDimensions = (dim) => {
    if (dim && (dim.length || dim.width || dim.height)) {
        return `${dim.length || '?'}x${dim.width || '?'}x${dim.height || '?'} ${dim.unit || ''}`;
    }
    return null;
};

const formatDateDisplay = (dateStr) => {
    if (!dateStr) return '';
    try { return formatDateShort(dateStr); } catch(e) { return dateStr; }
};

const BreedingLineManagerModal = ({ lines, onClose, onClearLine }) => {
    const { t } = useTranslation();
    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60" onClick={onClose}>
            <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow-xl p-4 w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-3 pb-3 border-b dark:border-dark-text-muted">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{t('reproduction.manageLines')}</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-dark-surface-hover"><X size={20} /></button>
                </div>
                <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
                    {sortLinesGradientFirst((lines || []).filter(l => l.name)).map(line => (
                        <div key={line.id} className="flex items-center justify-between p-2 border rounded-md hover:bg-gray-50 dark:border-dark-text-muted dark:hover:bg-dark-surface-hover">
                            <div className="flex items-center gap-3">
                                <span style={breedingLineBgStyle(line.color)} className="w-4 h-4 rounded-full border border-gray-300 dark:border-dark-text-muted"></span>
                                <span className="font-medium text-gray-800 dark:text-dark-text">{line.name}</span>
                            </div>
                            <button onClick={() => onClearLine(line.id)} className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20" title={t('reproduction.clearLine')}>
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                    {(lines || []).filter(l => l.name).length === 0 && (
                        <p className="text-sm text-gray-500 dark:text-dark-text-secondary text-center py-4">{t('reproduction.noNamedLines')}</p>
                    )}
                </div>
            </div>
        </div>
    );
};

// -- Module-level cache so AnimalList survives unmount/remount without refetching --
let _alCache = null;       // last animals array
let _familyTreePrefetchCacheByUser = {};
let _familyTreePrefetchLoadingByUser = {};

// Keep cache patched even while AnimalList is unmounted
if (!window.__alCacheListenerAttached) {
    window.__alCacheListenerAttached = true;
    window.addEventListener('animal-updated', (e) => {
        const u = e.detail;
        if (_alCache && u?.id_public) {
            _alCache = _alCache.map(a => a.id_public === u.id_public ? { ...a, ...u } : a);
        }
    });
    window.addEventListener('animals-changed', () => { _alCache = null; }); // bust on full reload signal
}

const AnimalList = ({ 
    authToken, 
    showModalMessage, 
    onEditAnimal, 
    onViewAnimal, 
    viewingAnimal, // Assuming parent passes this down
    onClose, // Assuming parent passes this down
    onAddSibling,
    onUpdateAnimal,
    onToggleOwned,
    userProfile,
    handleAcceptTransfer,
    handleRejectTransfer,
    onTransfer,
    onCloseAll,
    navigate,
    initialAnimalView = 'list',
    // Archive props
    showArchiveScreen,
    setShowArchiveScreen,
    // Breeding lines (display-only for cards)
    breedingLineDefs = [],
    animalBreedingLines = {},
    onBreedingLinesUpdate,
    speciesOptions = [],
    locations,
    fetchLocations,
    // Standalone (not animal/enclosure-linked) Feeding & Care tasks
    generalTasksState,
    onBulkTransferSelected,
}) => {
    // Stable ref so showModalMessage (inline prop) doesn't destabilise useCallbacks
    const showModalMessageRef = useRef(showModalMessage);
    const coiCacheRef = useRef({});

    const { t } = useTranslation();

    const getScheduleDisplayLabel = (definition) => t(
        `feedingCare.scheduleLabels.${definition.key}`,
        { defaultValue: definition.label }
    );
    const getCareTaskTypeLabel = (type) => t(
        `feedingCare.taskTypes.${String(type || 'other').toLowerCase()}`,
        { defaultValue: type || t('feedingCare.taskTypes.other') }
    );
    const getCareFrequencyLabel = (frequency, unit = 'days') => {
        const count = Number(frequency);
        if (!Number.isFinite(count)) return '';
        const unitName = String(unit || 'days').toLowerCase();
        const singularUnit = unitName.endsWith('s') ? unitName.slice(0, -1) : unitName;
        const periodKey = `${singularUnit}${count === 1 ? '' : 's'}`;
        const translatedUnit = t(`feedingCare.periods.${periodKey}`, { defaultValue: unitName });
        return t('feedingCare.everyFrequency', { count, unit: translatedUnit });
    };
    const formatFeedingInterval = (hours) => {
        const totalHours = Number(hours);
        if (!totalHours) return '';
        if (totalHours % 24 === 0) return getCareFrequencyLabel(totalHours / 24, 'days');
        if (totalHours < 24) return getCareFrequencyLabel(totalHours, 'hours');
        const days = Math.floor(totalHours / 24);
        const remainingHours = totalHours % 24;
        return t('feedingCare.everyDaysAndHours', {
            days,
            dayUnit: t(`feedingCare.periods.${days === 1 ? 'day' : 'days'}`),
            hours: remainingHours,
            hourUnit: t(`feedingCare.periods.${remainingHours === 1 ? 'hour' : 'hours'}`),
        });
    };

    const TASK_TYPE_STYLES = {
        Cleaning: { icon: <Wrench size={12} />, color: 'text-amber-700 dark:text-amber-400' },
        Maintenance: { icon: <Settings size={12} />, color: 'text-orange-700 dark:text-orange-400' },
        Feeding: { icon: <Utensils size={12} />, color: 'text-red-700 dark:text-red-400' },
        Other: { icon: <Info size={12} />, color: 'text-gray-600 dark:text-dark-text-muted' },
    };


    // Per-user localStorage key prefix scopes all persistent state to the logged-in user
    // so that switching accounts never leaks one user's collections/prefs into another's.
    const userKey = useMemo(() => getUserKey(authToken), [authToken]);
    const [returningAnimal, setReturningAnimal] = useState(false);

    const handleWithdrawTransfer = useCallback(async (transferId) => {
        if (!transferId) return;

        if (!window.confirm('Are you sure you want to withdraw this transfer request?')) {
            return;
        }

        try {
            await apiClient.post(`/transfers/${transferId}/withdraw`, {});
            showModalMessage('Success', 'Transfer request has been withdrawn.');
            // Optimistically update the viewing animal to remove the pending transfer state
            if (onUpdateAnimal) {
                onUpdateAnimal({ ...viewingAnimal, pendingTransfer: null, pendingTransferId: undefined });
            }
        } catch (err) {
            console.error('Failed to withdraw transfer:', err);
            showModalMessage('Error', `Failed to withdraw transfer: ${err.response?.data?.message || err.message}`);
        }
    }, [showModalMessage, viewingAnimal, onUpdateAnimal]);

    const [sortConfig, setSortConfig] = useState(() => {
        try {
            const saved = localStorage.getItem(`ct_list_sort_config_${userKey}`);
            return saved ? JSON.parse(saved) : { key: 'birthdate', direction: 'descending' };
        } catch {
            return { key: 'birthdate', direction: 'descending' };
        }
    });

    const setSortOption = (key, direction) => {
        const newSortConfig = { key, direction };
        setSortConfig(newSortConfig);
        try { localStorage.setItem(`ct_list_sort_config_${userKey}`, JSON.stringify(newSortConfig)); } catch {}
    };
    const [showNotifications, setShowNotifications] = useState(false);
    const [showMessages, setShowMessages] = useState(false);
    const [showCategoryBreakdown, setShowCategoryBreakdown] = useState(false);
    useEffect(() => { showModalMessageRef.current = showModalMessage; });

    const [animals, setAnimalsRaw] = useState(() => _alCache || []);
    const setAnimals = useCallback((valOrFn) => {
        setAnimalsRaw(prev => {
            const next = typeof valOrFn === 'function' ? valOrFn(prev) : valOrFn;
            _alCache = next;
            return next;
        });
    }, []);
    const [allAnimalsRaw, setAllAnimalsRaw] = useState([]); // Unfiltered ? used by Management View
    const [soldTransferredRaw, setSoldTransferredRaw] = useState([]); // View-only/transferred animals ? shown in Management > Sold/Transferred section
    const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);
    const [soldOwnerFilter, setSoldOwnerFilter] = useState(''); // Filter sold/transferred section by recipient owner
    const [loading, setLoading] = useState(() => !_alCache);
    const [allAnimalsFetched, setAllAnimalsFetched] = useState(false); // true once Phase 2 (all animals) fetch completes
    
    // Load filters from localStorage or use defaults
    const [statusFilter, setStatusFilter] = useState(() => {
        try {
            return localStorage.getItem('animalList_statusFilter') || '';
        } catch { return ''; }
    });
    // Manual search: `searchInput` is the controlled input, `appliedNameFilter` is sent to the API
    const [searchInput, setSearchInput] = useState(() => {
        try {
            return localStorage.getItem('animalList_searchInput') || '';
        } catch { return ''; }
    });
    const [appliedNameFilter, setAppliedNameFilter] = useState(() => {
        try {
            return localStorage.getItem('animalList_appliedNameFilter') || '';
        } catch { return ''; }
    });
    const [genderFilter, setGenderFilter] = useState(() => {
        try {
            return localStorage.getItem('animalList_genderFilter') || '';
        } catch { return ''; }
    });
    // Always start with all species selected (empty array = show all)
    // Don't persist this filter to prevent newly created animals from being hidden
     const [speciesFilter, setSpeciesFilter] = useState(() => {
        try { return localStorage.getItem('animalList_speciesFilter') || ''; } catch { return ''; }
    });
    const [categoryFilter, setCategoryFilter] = useState(() => {
        try { return localStorage.getItem('animalList_categoryFilter') || ''; } catch { return ''; }
    });
    // Master species list all species the user has ANY animal for, never filtered
    const [allUserSpecies, setAllUserSpecies] = useState([]);
    const [statusFilterPregnant, setStatusFilterPregnant] = useState(() => {
        try {
            return localStorage.getItem('animalList_statusFilterPregnant') === 'true';
        } catch { return false; }
    });
    const [statusFilterNursing, setStatusFilterNursing] = useState(() => {
        try {
            return localStorage.getItem('animalList_statusFilterNursing') === 'true';
        } catch { return false; }
    });
    const [statusFilterMating, setStatusFilterMating] = useState(() => {
        try {
            return localStorage.getItem('animalList_statusFilterMating') === 'true';
        } catch { return false; }
    });
    const [blFilter, setBlFilter] = useState(() => {
        try {
            const saved = localStorage.getItem('animalList_blFilter');
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    }); // array of line IDs to filter by (empty = no filter)
    const [ownedFilterMode, setOwnedFilterMode] = useState(() => {
        try {
            return localStorage.getItem('animalList_ownedFilterMode') || 'owned';
        } catch { return 'owned'; }
    });
    const [publicFilter, setPublicFilter] = useState(() => {
        try {
            return localStorage.getItem('animalList_publicFilter') || '';
        } catch { return ''; }
    });
    // When true, animals housed in a Breeding/Nursery enclosure still appear in the Planned/Mating/
    // Pregnant/Nursing lists below (in addition to the enclosure card) instead of being hidden there.
    const [showReproEnclosureAnimalsInLists, setShowReproEnclosureAnimalsInLists] = useState(() => {
        try {
            return localStorage.getItem('animalList_showReproEnclosureAnimalsInLists') === 'true';
        } catch { return false; }
    });
    const toggleShowReproEnclosureAnimalsInLists = useCallback(() => {
        setShowReproEnclosureAnimalsInLists(prev => {
            const next = !prev;
            try { localStorage.setItem('animalList_showReproEnclosureAnimalsInLists', String(next)); } catch {}
            return next;
        });
    }, []);
    const [hideReproMales, setHideReproMales] = useState(() => {
        try { return localStorage.getItem('animalList_hideReproMales') === 'true'; } catch { return false; }
    });
    const toggleHideReproMales = useCallback(() => {
        setHideReproMales(prev => {
            const next = !prev;
            try { localStorage.setItem('animalList_hideReproMales', String(next)); } catch {}
            return next;
        });
    }, []);

    // When true, animals housed in a Medical/Quarantine enclosure still appear in the
    // Quarantine / In Treatment lists below (in addition to the enclosure card) instead of being hidden there.
    const [showHealthEnclosureAnimalsInLists, setShowHealthEnclosureAnimalsInLists] = useState(() => {
        try {
            return localStorage.getItem('animalList_showHealthEnclosureAnimalsInLists') === 'true';
        } catch { return false; }
    });
    const toggleShowHealthEnclosureAnimalsInLists = useCallback(() => {
        setShowHealthEnclosureAnimalsInLists(prev => {
            const next = !prev;
            try { localStorage.setItem('animalList_showHealthEnclosureAnimalsInLists', String(next)); } catch {}
            return next;
        });
    }, []);
    const [bulkDeleteMode, setBulkDeleteMode] = useState({}); // { species: true/false }
    const [bulkArchiveMode, setBulkArchiveMode] = useState({}); // { species: true/false }
    const [bulkTransferMode, setBulkTransferMode] = useState({});
    const [selectedAnimals, setSelectedAnimals] = useState({}); // { species: [id1, id2, ...] }
    const [liteBulkTransferMode, setLiteBulkTransferMode] = useState(false);
    const [liteTransferSelectedIds, setLiteTransferSelectedIds] = useState(new Set());
    const [collapsedSpecies, setCollapsedSpecies] = useState({}); // { species: true/false } - for mobile collapse
    const [userSpeciesOrder, setUserSpeciesOrder] = useState([]); // User's custom species order
    const [filtersExpanded, setFiltersExpanded] = useState(false); // toggle filter panel visibility
    const [defaultAnimalView, setDefaultAnimalView] = useState(() => {
        try { return localStorage.getItem('ct_default_animal_view') || 'list'; } catch { return 'list'; }
    });
    const [animalView, setAnimalView] = useState(() => {
        try {
            const saved = localStorage.getItem('ct_default_animal_view');
            return normalizeAnimalView(saved || initialAnimalView);
        } catch { return normalizeAnimalView(initialAnimalView); }
    }); // 'list' | 'collections' | 'management'
    const [isFamilyTreeEnabled, setIsFamilyTreeEnabled] = useState(() => {
        if (typeof window === 'undefined') return true;
        return window.innerWidth >= FAMILY_TREE_MIN_WIDTH;
    });
    const [collapsedMgmtSections, setCollapsedMgmtSections] = useState({ enclosures: false }); // { sectionKey: bool }
    const [collapsedMgmtGroups, setCollapsedMgmtGroups] = useState({}); // { groupKey: bool }
    // Session-only "Revert last action" support for Feeding & Care task rows: { [rowKey]: () => Promise<void> }.
    // Cleared on refresh intentionally not persisted anywhere.
    const [taskUndoStack, setTaskUndoStack] = useState({});
    const handleRevertTask = async (e, key) => {
        e.stopPropagation();
        const revertFn = taskUndoStack[key];
        if (!revertFn) return;
        setTaskUndoStack(prev => { const next = { ...prev }; delete next[key]; return next; });
        await revertFn();
    };

    const [litters, setLitters] = useState([]);

    const fetchLitters = useCallback(async () => {
        if (!authToken) return;
        try {
            const res = await apiClient.get(`/litters`);
            setLitters(res.data || []);
        } catch (err) {
            console.error('[AnimalList] Failed to fetch litters:', err);
        }
    }, [authToken]);

    const fetchAnimals = useCallback(async () => {
        // Two-phase fetch: fast owned-only first, then all animals in background
        try {
            // Phase 1: fetch owned animals quickly to get content on screen
            const ownedRes = await apiClient.get(`/animals?isOwned=true`);
            let ownedData = (ownedRes.data || []).filter(a => !a.isViewOnly);

            // Cache-bust images ONLY once per session startup
            if (!fetchAnimals._cacheBusted) {
                fetchAnimals._cacheBusted = true;
                const bustImages = (data) => data.map(a => {
                    const img = a.imageUrl || a.photoUrl || null;
                    if (img) {
                        const busted = img.includes('?') ? `${img}&t=${Date.now()}` : `${img}?t=${Date.now()}`;
                        return { ...a, imageUrl: busted, photoUrl: busted };
                    }
                    return a;
                });
                ownedData = bustImages(ownedData);
            }

            setAnimals(ownedData);
            const speciesList = [...new Set(ownedData.map(a => a.species).filter(Boolean))];
            if (speciesList.length > 0) setAllUserSpecies(speciesList);
            setLoading(false);

            // Phase 2: background-fetch ALL animals so unowned toggle works instantly
            // slim=true strips heavy fields (breedingRecords, health, etc.) list cards don't need them
            try {
                const allRes = await apiClient.get(`/animals?slim=true`);
                let allData = (allRes.data || []).filter(a => !a.isViewOnly);
                // Preserve cache-busted image URLs from phase 1
                const ownedMap = new Map(ownedData.map(a => [a.id_public || a._id, a]));
                allData = allData.map(a => {
                    const key = a.id_public || a._id;
                    return ownedMap.has(key) ? ownedMap.get(key) : a;
                });
                setAnimals(allData);
                const allSpecies = [...new Set(allData.map(a => a.species).filter(Boolean))];
                if (allSpecies.length > 0) setAllUserSpecies(allSpecies);
            } catch (err) {
                console.warn('[fetchAnimals] Background all-animals fetch failed, owned-only still shown:', err);
            } finally {
                setAllAnimalsFetched(true);
            }
        } catch (error) {
            console.error('Fetch animals error:', error);
            showModalMessageRef.current('Error', 'Failed to fetch animal list.');
            setLoading(false);
        } finally {
            // setPendingFilters(false); // This state was removed, causing a ReferenceError.
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [authToken]);

    // Species list is now derived from the fetchAnimals result - no separate API call needed
    const fetchAllSpecies = useCallback(async () => {
        // No-op: species are populated as a side-effect of fetchAnimals()
        // Kept for compatibility with the animals-changed event handler
    }, []);

    // Fetch ALL user animals (no client-side filters) used by Management View and Collections
    const fetchAllAnimals = useCallback(async () => {
        if (!authToken) return;
        try {
            const res = await apiClient.get(`/animals`, {
                params: { slim: 'true' }
            });
            const archivedRes = await apiClient.get(`/animals/archived`);
            // Manually add `archived: true` to animals from the archived list,
            // as the backend doesn't seem to include this flag, which breaks counter logic.
            const archivedData = (archivedRes.data?.archived || []).map(a => ({ ...a, archived: true }));
            // Also ensure sold/transferred animals are correctly marked as view-only for the counters.
            const soldTransferredData = (archivedRes.data?.soldTransferred || []).map(a => ({ ...a, isViewOnly: true }));

            const combinedData = [...(res.data || []), ...archivedData, ...soldTransferredData];
            const uniqueData = Array.from(new Map(combinedData.map(item => [item.id_public || item._id, item])).values());
            setAllAnimalsRaw(uniqueData);
        } catch (err) { console.error('[fetchAllAnimals]', err); }
    }, [authToken]);

    // Fetch view-only/transferred animals these are animals the user sold/transferred but retains view-only access to
    const fetchSoldTransferred = useCallback(async () => {
        if (!authToken) return;
        try {
            // Fetch without isOwned filter so the backend returns both owned + view-only animals
            const res = await apiClient.get(`/animals`);
            // Only keep view-only entries (creatorId !== current user)
            setSoldTransferredRaw((res.data || []).filter(a => a.isViewOnly));
        } catch (err) { console.error('[fetchSoldTransferred]', err); }
    }, [authToken]);

    // ---- Collection CRUD helpers ----
    const _syncToApi = (cols, map) => {
        if (!authToken) return;
        apiClient.put(`/collections`, { collections: cols, animalMap: map })
            .catch(err => console.warn('[collections sync]', err));
    };
    const _saveCollections = (cols, mapOverride) => {
        const map = mapOverride !== undefined ? mapOverride : animalCollections;
        setUserCollections(cols);
        try { localStorage.setItem(`ct_collections_${userKey}`, JSON.stringify(cols)); } catch {}
        _syncToApi(cols, map);
    };
    const _saveAnimalCollections = (map) => {
        setAnimalCollections(map);
        try { localStorage.setItem(`ct_animal_collections_${userKey}`, JSON.stringify(map)); } catch {}
        _syncToApi(userCollections, map);
    };
    const createCollection = (name, color = DEFAULT_COLLECTION_COLOR, icon = 'folder') => {
        if (!name.trim()) return;
        const id = `col_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        _saveCollections([...userCollections, { id, name: name.trim(), color, icon }]);
    };
    const deleteCollection = (id) => {
        if (!userCollections.some(collection => collection.id === id)) return;
        const newCols = userCollections.filter(c => c.id !== id);
        const next = { ...animalCollections };
        Object.keys(next).forEach(aid => {
            if (Array.isArray(next[aid])) {
                next[aid] = next[aid].filter(collectionId => collectionId !== id);
            }
        });
        setUserCollections(newCols);
        setAnimalCollections(next);
        try { localStorage.setItem(`ct_collections_${userKey}`, JSON.stringify(newCols)); } catch {}
        try { localStorage.setItem(`ct_animal_collections_${userKey}`, JSON.stringify(next)); } catch {}
        apiClient.put(`/collections`, { collections: newCols, animalMap: next })
            .catch(err => {
                console.error('[collections delete]', err);
                showModalMessage(t('animalHome.error'), err.response?.data?.message || t('collections.deleteFailed'));
            });
    };
    const renameCollection = (id, name) => {
        if (!name.trim()) return;
        _saveCollections(userCollections.map(c => c.id === id ? { ...c, name: name.trim() } : c));
    };
    const updateCollectionStyle = (id, patch) => {
        _saveCollections(userCollections.map(c => c.id === id ? { ...c, ...patch } : c));
    };
    const assignAnimalToCollection = (animalId, collectionId) => {
        const current = animalCollections[animalId] || [];
        if (current.includes(collectionId)) return;
        _saveAnimalCollections({ ...animalCollections, [animalId]: [...current, collectionId] });
    };
    const removeAnimalFromCollection = (animalId, collectionId) => {
        const current = animalCollections[animalId] || [];
        _saveAnimalCollections({ ...animalCollections, [animalId]: current.filter(cid => cid !== collectionId) });
    };

    // Duplicates state
     const [defaultMyAnimalsViewMode, setDefaultMyAnimalsViewMode] = useState(() => {
        try { return localStorage.getItem(`ct_default_my_animals_view_mode_${userKey}`) || 'cards'; } catch { return 'cards'; }
    });
    const [myAnimalsViewMode, setMyAnimalsViewMode] = useState(defaultMyAnimalsViewMode);
    useEffect(() => {
        try { localStorage.setItem(`ct_default_my_animals_view_mode_${userKey}`, defaultMyAnimalsViewMode); } catch {}
    }, [defaultMyAnimalsViewMode, userKey]);
    const [defaultCollectionsViewMode, setDefaultCollectionsViewMode] = useState(() => {
        try { return localStorage.getItem(`ct_default_collections_view_mode_${userKey}`) || 'cards'; } catch { return 'cards'; }
    });
    const [collectionsViewMode, setCollectionsViewMode] = useState(defaultCollectionsViewMode);
    useEffect(() => {
        try { localStorage.setItem(`ct_default_collections_view_mode_${userKey}`, defaultCollectionsViewMode); } catch {}
    }, [defaultCollectionsViewMode, userKey]);
    // 'cards' = default grid of EnclosureCards; 'sections' = collapsible per-enclosure sections (like Collections)
    const [defaultEnclosuresViewMode, setDefaultEnclosuresViewMode] = useState(() => {
        try { return localStorage.getItem(`ct_default_enclosures_view_mode_${userKey}`) || 'cards'; } catch { return 'cards'; }
    });
    const [enclosuresViewMode, setEnclosuresViewMode] = useState(defaultEnclosuresViewMode);
    useEffect(() => {
        try { localStorage.setItem(`ct_default_enclosures_view_mode_${userKey}`, defaultEnclosuresViewMode); } catch {}
    }, [defaultEnclosuresViewMode, userKey]);

    const [showDuplicatesScreen, setShowDuplicatesScreen] = useState(false);
    const [duplicateGroups, setDuplicateGroups] = useState([]);
    const [duplicatesLoading, setDuplicatesLoading] = useState(false);
    const [supplyForm, setSupplyForm] = useState({ name: '', category: 'Other', currentStock: '', unit: '', reorderThreshold: '', notes: '', isFeederAnimal: false, feederType: '', feederSize: '', costPerUnit: '', nextOrderDate: '', orderFrequency: '', orderFrequencyUnit: 'months' });
    const [supplyFormVisible, setSupplyFormVisible] = useState(false);
    const [editingSupplyId, setEditingSupplyId] = useState(null);
    const [supplySaving, setSupplySaving] = useState(false);
    const [supplies, setSupplies] = useState([]);
    const [suppliesLoading, setSuppliesLoading] = useState(false);
    const [showBreedingLineManager, setShowBreedingLineManager] = useState(false);
    const [supplyCategoryFilter, setSupplyCategoryFilter] = useState('All');
    const [restockingSupplyId, setRestockingSupplyId] = useState(null);
    const [restockForm, setRestockForm] = useState({ qty: '', cost: '', date: new Date().toISOString().slice(0, 10), notes: '' });
    const [restockSaving, setRestockSaving] = useState(false);
    const [openActionMenu, setOpenActionMenu] = useState(null); // For list view action dropdown
    const actionMenuRef = useRef(null);
    const alertsDropdownRef = useRef(null);
    const columnsDropdownRef = useRef(null);

    const [showColumnsDropdown, setShowColumnsDropdown] = useState(false);
    const [listViewColumns, setListViewColumns] = useState(() => {
        try {
            const saved = localStorage.getItem(`ct_list_columns_${userKey}`);
            return saved ? { ...DEFAULT_LIST_COLUMNS, ...JSON.parse(saved) } : DEFAULT_LIST_COLUMNS;
        } catch {
            return DEFAULT_LIST_COLUMNS;
        }
    });
    const [alertSettings, setAlertSettings] = useState(() =>
        Object.keys(ALERT_CATEGORIES).reduce((acc, key) => ({ ...acc, [key]: true }), {})
    );
    const toggleAlertCategory = (key) => {
        setAlertSettings(prev => {
            const next = { ...prev, [key]: !prev[key] };
            const storageKey = `ct_alert_settings_${userKey}`;
            try {
                localStorage.setItem(storageKey, JSON.stringify(next));
                // Notify the globally-rendered NotificationBar (a sibling, not a child) so it
                // picks up the change immediately without needing a page reload.
                window.dispatchEvent(new StorageEvent('storage', { key: storageKey }));
            } catch {}
            return next;
        });
    };

    const [showQuickAdd, setShowQuickAdd] = useState(false); // Lite mode's Add Animal flow (see QuickAddAnimalModal)

    // Assign Quarantine/Treatment modal state
    const [showAssignHealthStatusModal, setShowAssignHealthStatusModal] = useState(false);
    const [assigningHealthStatus, setAssigningHealthStatus] = useState(false);

    // Standalone (not animal/enclosure-linked) custom task modal state
    const [showGeneralTaskModal, setShowGeneralTaskModal] = useState(false);
    const [editingGeneralTask, setEditingGeneralTask] = useState(null);
    // ---- Collections state (user-scoped localStorage + backend sync) ----
    const [userCollections, setUserCollections] = useState([]); // populated from user-scoped key below
    const [listSelectedIds, setListSelectedIds] = useState(new Set());
    const [animalCollections, setAnimalCollections] = useState({}); // populated from user-scoped key below
    const [showCollectionManager, setShowCollectionManager] = useState(false);
    const [newCollectionName, setNewCollectionName] = useState('');
    const [newCollectionColor, setNewCollectionColor] = useState(DEFAULT_COLLECTION_COLOR);
    const [newCollectionIcon, setNewCollectionIcon] = useState('folder');
    const [showNewCollectionPicker, setShowNewCollectionPicker] = useState(false);
    const [stylingCollectionId, setStylingCollectionId] = useState(null);
    const [renamingCollectionId, setRenamingCollectionId] = useState(null);
    const [renamingCollectionName, setRenamingCollectionName] = useState('');
    const [collapsedCollections, setCollapsedCollections] = useState({});
    const [assigningCollectionAnimalId, setAssigningCollectionAnimalId] = useState(null);

    // Close action menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (actionMenuRef.current && !actionMenuRef.current.contains(event.target)) {
                setOpenActionMenu(null);
            }
            if (alertsDropdownRef.current && !alertsDropdownRef.current.contains(event.target)) {
                setShowAlertsDropdown(false);
            }
            if (columnsDropdownRef.current && !columnsDropdownRef.current.contains(event.target)) {
                setShowColumnsDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [actionMenuRef, alertsDropdownRef, columnsDropdownRef]);

    // ---- Re-load user-scoped prefs & collections whenever the logged-in user changes ----
    // This prevents one user's data from leaking into another account after switching.
    useEffect(() => {
        if (!userKey || userKey === 'anon') return;
        // Collections
        try {
            const cols = JSON.parse(localStorage.getItem(`ct_collections_${userKey}`) || '[]');
            const map  = JSON.parse(localStorage.getItem(`ct_animal_collections_${userKey}`) || '{}');
            setUserCollections(cols);
            setAnimalCollections(map);
        } catch { setUserCollections([]); setAnimalCollections({}); }
        // View mode & column config
        try {
            const dcvm = localStorage.getItem(`ct_default_collections_view_mode_${userKey}`);
            if (dcvm) {
                setDefaultCollectionsViewMode(dcvm);
                setCollectionsViewMode(dcvm);
            }
            const dvm = localStorage.getItem(`ct_default_my_animals_view_mode_${userKey}`); if (dvm) {
                setMyAnimalsViewMode(dvm);
                setDefaultMyAnimalsViewMode(dvm);
            }
            const devm = localStorage.getItem(`ct_default_enclosures_view_mode_${userKey}`);
            if (devm) {
                setEnclosuresViewMode(devm);
                setDefaultEnclosuresViewMode(devm);
            }
            const lvc = localStorage.getItem(`ct_list_columns_${userKey}`);
            if (lvc) {
                try { setListViewColumns({ ...DEFAULT_LIST_COLUMNS, ...JSON.parse(lvc) }); }
                catch {}
            }
        } catch {} // Alert settings
        try {
            const saved = localStorage.getItem(`ct_alert_settings_${userKey}`);
            if (saved) {
                const parsed = JSON.parse(saved);
                const defaults = Object.keys(ALERT_CATEGORIES).reduce((acc, key) => ({ ...acc, [key]: true }), {});
                setAlertSettings({ ...defaults, ...parsed });
            }
        } catch {}
    }, [userKey]);

    const speciesOptionsForEnclosureModal = useMemo(() => {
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

    const isCollectionsView = animalView === 'collections';
    const isMgmtTab = ['enclosures', 'reproduction', 'health', 'feeding', 'supplies'].includes(animalView);
    const isListLikeView = animalView === 'list' || isCollectionsView;

    // Lite (web-only, see docs/lite-web-toggle-brainstorm.md) drops the Reproduction, Health
    // and Feeding & Care tabs from the management bar. Everything else on this page is the
    // Full frontend see app.jsx for the matching main-nav trimming.
    const isLite = resolveLiteMode(userProfile);
    const LITE_HIDDEN_TABS = ['reproduction', 'health', 'feeding'];

    // Lite mode's bottom nav routes (/, /collections, /enclosures) all render this same
    // AnimalList instance without remounting it, so a route change only shows up here as
    // `initialAnimalView` changing on an already-mounted component.
    const initialAnimalViewAppliedRef = useRef(false);
    useEffect(() => {
        if (!initialAnimalViewAppliedRef.current) {
            // First mount: only override if the caller explicitly passed a non-default view
            // (e.g. deep-link). Otherwise respect the user's pinned default from localStorage.
            initialAnimalViewAppliedRef.current = true;
            if (initialAnimalView && initialAnimalView !== 'list') {
                setAnimalView(normalizeAnimalView(initialAnimalView));
            }
            return;
        }
        // Subsequent changes are real in-app navigation (e.g. switching animal view tabs)
        // always sync, otherwise navigating back to "Animals" gets stuck showing the previous
        // tab until refresh.
        setAnimalView(normalizeAnimalView(initialAnimalView));
    }, [initialAnimalView]);

    // In Lite mode the Reproduction / Health / Feeding & Care tabs are hidden from the tab bar
    // (LITE_HIDDEN_TABS above), but a stale deep-link or a router state can still land on one of
    // them bounce those back to the main list. MUST be scoped to isLite: in Full mode these are
    // real, working tabs, and without this guard every click on them snapped straight back to
    // 'list' (the effect below was unconditional, so it fired in Full too).
    useEffect(() => {
        if (!isLite) return;
        if (['reproduction', 'health', 'feeding', 'supplies'].includes(animalView)) {
            setAnimalView('list');
        }
    }, [animalView, isLite]);

    // Deep-link from the NotificationBar ticker (navigate('/', { state: { animalView } })). The browser
    // keeps history.state for an entry across reloads/remounts, so the state must be explicitly cleared
    // here once consumed otherwise it keeps re-forcing this view (e.g. after a Lite/full mode switch
    // or a page refresh), fighting the user's pinned default view.
    const routerLocation = useLocation();
    const routerNavigate = useNavigate();
    useEffect(() => {
        const requestedView = routerLocation.state?.animalView;
        if (requestedView) {
            setAnimalView(normalizeAnimalView(requestedView));
            routerNavigate(routerLocation.pathname, { replace: true, state: null });
        }
    }, [routerLocation.state, routerLocation.pathname, routerNavigate]);
    const [feedingModal, setFeedingModal] = useState(null); // { animal } when open
    const [feedingForm, setFeedingForm] = useState({ supplyId: '', qty: '1', qtyUnit: '', notes: '', updateStock: false });
    const [feedingSubmitting, setFeedingSubmitting] = useState(false);
    const [enclosures, setEnclosures] = useState([]);
    const [enclosureFormVisible, setEnclosureFormVisible] = useState(false);
    const [reproEncFormVisible, setReproEncFormVisible] = useState(false);
    const [healthEncFormVisible, setHealthEncFormVisible] = useState(false);
    const [enclosureFormData, setNewEnclosureForm] = useState({
        name: '', enclosureType: '', capacity: '', length: '', width: '', height: '', dimensionsUnit: 'in',
        buildingId: '', roomId: '',
        purpose: 'general', purposeDescription: '', tempMin: '', tempMax: '', temperatureUnit: 'C', humidityMin: '', humidityMax: '',
        lightsOnTime: '', lightsOffTime: '', lightTimeFormat: '24h', notes: '', imageUrl: '', tags: [], speciesLabels: [],
        cleaningTasks: [], showDetailsOnPublicProfile: true,
        bedding: '', lightingType: '', enrichment: ''
    });
    const [editingEnclosureId, setEditingEnclosureId] = useState(null);
    const [newEnclosureTag, setNewEnclosureTag] = useState('');
    const [enclosureImageFile, setEnclosureImageFile] = useState(null);
    const [enclosureImagePreview, setEnclosureImagePreview] = useState(null);

    const [enclosureSaving, setEnclosureSaving] = useState(false);
    const [assigningAnimalId, setAssigningAnimalId] = useState(null);
    const [newCleaningTaskName, setNewCleaningTaskName] = useState('');
    const [newCleaningTaskFreq, setNewCleaningTaskFreq] = useState('');
    
    const isSavingEnclosureRef = useRef(false);
    const [showEnclosureModal, setShowEnclosureModal] = useState(false); // State for the new modal
    // New states for Enclosures tab overhaul
    const [enclosureSearch, setEnclosureSearch] = useState('');
    const [enclosureTypeFilter, setEnclosureTypeFilter] = useState('');
    const [enclosureStatusFilter, setEnclosureStatusFilter] = useState(''); // 'occupied' | 'empty'
    const [enclosureBuildingFilter, setEnclosureBuildingFilter] = useState('');
    const [enclosureSpeciesFilter, setEnclosureSpeciesFilter] = useState('');
    const [enclosureRoomFilter, setEnclosureRoomFilter] = useState('');

    const [showEnclosureBreakdown, setShowEnclosureBreakdown] = useState(false);
    const [showCapacityBreakdown, setShowCapacityBreakdown] = useState(false);
    const [showNeedsAttentionBreakdown, setShowNeedsAttentionBreakdown] = useState(false);
    const [showMainAlertsBreakdown, setShowMainAlertsBreakdown] = useState(false);
    const [showReproNeedsAttentionBreakdown, setShowReproNeedsAttentionBreakdown] = useState(false);
    const [showHealthNeedsAttentionBreakdown, setShowHealthNeedsAttentionBreakdown] = useState(false);
    const [showFeedingCareNeedsAttentionBreakdown, setShowFeedingCareNeedsAttentionBreakdown] = useState(false);
    // Lite mode: which collection/enclosure row is expanded to show its animals inline (see docs/lite-web-toggle-brainstorm.md)
    const [liteExpandedCollectionId, setLiteExpandedCollectionId] = useState(null);
    // Which collection's "add animals" picker is open (null = none). The picker itself is the
    // group card's expanded panel, so it's one piece of state rather than a modal.
    const [liteAssigningCollectionId, setLiteAssigningCollectionId] = useState(null);
    const [liteExpandedEnclosureId, setLiteExpandedEnclosureId] = useState(null);
    // Enclosure Detail Modal State
    const [selectedEnclosure, setSelectedEnclosure] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [originalEnclosureForEdit, setOriginalEnclosureForEdit] = useState(null);
    const [enclosureAnimals, setEnclosureAnimals] = useState([]);
    const [loadingAnimals, setLoadingAnimals] = useState(false);

    const fetchSupplies = useCallback(async () => {
        if (!authToken) return;
        setSuppliesLoading(true);
        try {
            const res = await apiClient.get(`/supplies`);
            setSupplies(res.data || []);
        } catch (err) { console.error('[fetchSupplies]', err); }
        setSuppliesLoading(false);
    }, [authToken]);

    useEffect(() => { fetchSupplies(); }, [fetchSupplies]);

    
    const fetchEnclosures = useCallback(async () => {
        try {
            const res = await apiClient.get(`/enclosures`);
            setEnclosures(res.data);
        } catch (err) { console.error('[fetchEnclosures]', err); }
    }, [authToken]);
    useEffect(() => { fetchEnclosures(); }, [fetchEnclosures]);


    // Fetch archived + sold/transferred animals from API
    const handleCloseEnclosureModal = useCallback(() => {
        console.log('[AnimalList] EnclosureModal onClose triggered.');
        setShowEnclosureModal(false);
        setOriginalEnclosureForEdit(null);
        setEditingEnclosureId(null);
        setNewEnclosureForm({
            name: '', enclosureType: '', capacity: '', length: '', width: '', height: '', dimensionsUnit: 'in',
            buildingId: '', roomId: '',
            purpose: 'general', purposeDescription: '', tempMin: '', tempMax: '', temperatureUnit: 'C', humidityMin: '', humidityMax: '',
            lightsOnTime: '', lightsOffTime: '', lightTimeFormat: '24h', notes: '', imageUrl: '', tags: [], speciesLabels: [],
            cleaningTasks: [], showDetailsOnPublicProfile: true,
            bedding: '', lightingType: '', enrichment: ''
        });
        setEnclosureImageFile(null);
        setEnclosureImagePreview(null);
    }, [setNewEnclosureForm, setEnclosureImageFile, setEnclosureImagePreview, setEditingEnclosureId, setShowEnclosureModal]);

    const handleSaveEnclosure = useCallback(async () => {
        if (isSavingEnclosureRef.current) return;
        isSavingEnclosureRef.current = true;

        const generateHistoryDiff = (oldEnc, newEncData, user) => {
            const history = [];
            const timestamp = new Date().toISOString();
            const userName = user.personalName || user.breederName;
            const userId = user._id;
        
            const fieldsToCompare = [
                'name', 'enclosureType', 'purpose', 'purposeDescription', 'capacity', 
                'tempMin', 'tempMax', 'humidityMin', 'humidityMax', 
                'lightsOnTime', 'lightsOffTime', 'notes'
            ];
        
            fieldsToCompare.forEach(field => {
                const oldVal = (oldEnc[field] == null) ? '' : String(oldEnc[field]).trim();
                const newVal = (newEncData[field] == null) ? '' : String(newEncData[field]).trim();

                if (oldVal !== newVal) {
                    history.push({
                        timestamp,
                        userId,
                        userName,
                        action: 'update',
                        details: { field, oldValue: oldVal, newValue: newVal }
                    });
                }
            });
        
            const oldDims = oldEnc.dimensions || {};
            const newDims = {
                length: newEncData.length,
                width: newEncData.width,
                height: newEncData.height,
                unit: newEncData.dimensionsUnit
            };
            if (JSON.stringify(oldDims) !== JSON.stringify(newDims)) {
                 history.push({ timestamp, userId, userName, action: 'update', details: { field: 'dimensions', oldValue: `${oldDims.length || '?'}x${oldDims.width || '?'}x${oldDims.height || '?'} ${oldDims.unit || ''}`.trim(), newValue: `${newDims.length || '?'}x${newDims.width || '?'}x${newDims.height || '?'} ${newDims.unit || ''}`.trim() } });
            }
        
            const oldLocation = getLocationPath(oldEnc.buildingId, oldEnc.roomId, locations);
            const newLocation = getLocationPath(newEncData.buildingId, newEncData.roomId, locations);
            if (oldLocation !== newLocation) {
                history.push({ timestamp, userId, userName, action: 'update', details: { field: 'location', oldValue: oldLocation, newValue: newLocation } });
            }
        
            const oldTasks = oldEnc.cleaningTasks || [];
            const newTasks = newEncData.cleaningTasks || [];
            if (oldTasks.length > newTasks.length) {
                const removedTasks = oldTasks.filter(ot => !newTasks.find(nt => nt.taskName === ot.taskName && nt.frequency === ot.frequency));
                removedTasks.forEach(task => history.push({ timestamp, userId, userName, action: 'task_removed', details: { taskName: task.taskName } }));
            } else if (newTasks.length > oldTasks.length) {
                const addedTasks = newTasks.filter(nt => !oldTasks.find(ot => ot.taskName === nt.taskName && nt.frequency === ot.frequency));
                addedTasks.forEach(task => history.push({ timestamp, userId, userName, action: 'task_added', details: { taskName: task.taskName } }));
            }
        
            return history;
        };

           // Set saving state immediately
        setEnclosureSaving(true);
          const dataToSave = { ...enclosureFormData };
        const imageFileToSave = enclosureImageFile;
        const enclosureIdToSave = editingEnclosureId;
        
        if (!dataToSave || !dataToSave.name || !dataToSave.name.trim()) {
            showModalMessageRef.current('Validation Error', 'Enclosure name cannot be empty.');
            setEnclosureSaving(false); // Reset saving state if validation fails
            isSavingEnclosureRef.current = false;
            return;
        }
        try {
            const payload = {
                name: dataToSave.name.trim(),
                enclosureType: dataToSave.enclosureType,
                buildingId: dataToSave.buildingId || null,
                roomId: dataToSave.roomId || null,
                purpose: dataToSave.purpose,
                purposeDescription: dataToSave.purposeDescription?.trim(),
                dimensions: {
                    length: dataToSave.length ? Number(dataToSave.length) : null,
                    width: dataToSave.width ? Number(dataToSave.width) : null,
                    height: dataToSave.height ? Number(dataToSave.height) : null,
                    unit: dataToSave.dimensionsUnit || 'in'
                },
                capacity: dataToSave.capacity ? Number(dataToSave.capacity) : undefined,
                tempMin: dataToSave.tempMin ? Number(dataToSave.tempMin) : null,
                tempMax: dataToSave.tempMax ? Number(dataToSave.tempMax) : null,
                temperatureUnit: dataToSave.temperatureUnit || 'C',
                humidityMin: dataToSave.humidityMin ? Number(dataToSave.humidityMin) : null,
                humidityMax: dataToSave.humidityMax ? Number(dataToSave.humidityMax) : null,
                lightsOnTime: dataToSave.lightsOnTime,
                lightsOffTime: dataToSave.lightsOffTime,
                lightTimeFormat: dataToSave.lightTimeFormat,
                notes: dataToSave.notes?.trim(),
                cleaningTasks: dataToSave.cleaningTasks,
                showDetailsOnPublicProfile: Boolean(dataToSave.showDetailsOnPublicProfile),
                tags: dataToSave.tags,
                speciesLabels: dataToSave.speciesLabels,
                bedding: dataToSave.bedding,
                lightingType: dataToSave.lightingType,
                enrichment: dataToSave.enrichment,
                imageUrl: dataToSave.imageUrl, // This will now be correct from handleEnclosureImageChange
            };

            if (imageFileToSave) {
                // Only upload if there's a new file
                const uploadFormData = new FormData();
                uploadFormData.append('file', imageFileToSave);
                uploadFormData.append('type', 'enclosure'); // Add type for backend processing
                const res = await apiClient.post(`/upload`, uploadFormData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                console.log('[AnimalList] Image upload response data:', res.data); // Log the full response data for debugging
                payload.imageUrl = res.data.url; // Use 'url' to be consistent with other uploads
                console.log('[AnimalList] Image uploaded. New imageUrl (from response):', payload.imageUrl); // Log the updated URL
            } else if (enclosureImagePreview === null && dataToSave.imageUrl !== '') {
                // If no new file, preview is null, but formData still has an imageUrl,
                // it means the user removed the image. Clear it.
                payload.imageUrl = '';
            }

            if (enclosureIdToSave && originalEnclosureForEdit) {
                const newHistory = generateHistoryDiff(originalEnclosureForEdit, dataToSave, userProfile);
                if (newHistory.length > 0) {
                    const existingHistory = originalEnclosureForEdit.history || [];
                    payload.history = [...existingHistory, ...newHistory];
                }
            }

            if (enclosureIdToSave) {
                await apiClient.put(`/enclosures/${enclosureIdToSave}`, payload);
            } else {
                await apiClient.post(`/enclosures`, payload);
            }
            handleCloseEnclosureModal();
            fetchEnclosures();
        } catch (err) {
            showModalMessageRef.current('Error', err.response?.data?.message || 'Failed to save enclosure');
        } finally {
            setEnclosureSaving(false);
            isSavingEnclosureRef.current = false;
        }
    }, [enclosureFormData, enclosureImageFile, editingEnclosureId, fetchEnclosures, handleCloseEnclosureModal]);
    
    const deleteEnclosureById = useCallback(async (enclosureId, closeModal = false) => {
        if (!enclosureId || !window.confirm(t('enclosures.deleteConfirm'))) return;

        try {
            await apiClient.delete(`/enclosures/${enclosureId}`);
            setEnclosures(prev => prev.filter(enclosure => enclosure._id !== enclosureId));
            setAnimals(prev => prev.map(animal => animal.enclosureId === enclosureId ? { ...animal, enclosureId: null } : animal));
            setAllAnimalsRaw(prev => prev.map(animal => animal.enclosureId === enclosureId ? { ...animal, enclosureId: null } : animal));
            await Promise.all([fetchEnclosures(), fetchAnimals(), fetchAllAnimals()]);
            showModalMessageRef.current(t('animalHome.success'), t('enclosures.deleteSuccess'));
            if (closeModal) handleCloseEnclosureModal();
        } catch (err) {
            console.error('[deleteEnclosure]', err);
            showModalMessageRef.current(t('animalHome.error'), err.response?.data?.message || t('enclosures.deleteFailed'));
        }
    }, [fetchEnclosures, fetchAnimals, fetchAllAnimals, handleCloseEnclosureModal, t]);

    const handleDeleteEnclosure = useCallback(() => {
        if (!editingEnclosureId) return;
        return deleteEnclosureById(editingEnclosureId, true);
    }, [editingEnclosureId, deleteEnclosureById]);

    const getLocationPath = useCallback((buildingId, roomId, allLocations) => {
        if (!buildingId || !allLocations.length) return '';
        const locationMap = new Map(allLocations.map(l => [l._id, l]));
        const path = [];
        const building = locationMap.get(buildingId);
        const room = locationMap.get(roomId);
        
        if (building) path.push(building.name);
        if (room) path.push(room.name);
        
        return path.join(' / ');
    }, []);

    // --- Location Management ---
    const [showLocationManager, setShowLocationManager] = useState(false);
    const [locationSaving, setLocationSaving] = useState(false);

    const handleSaveLocation = useCallback(async (id, data) => {
        setLocationSaving(true);
        try {
            if (id) {
                // Ensure parentLocationId is null if it's an empty string
                await apiClient.put(`/locations/${id}`, { ...data, parentLocationId: data.parentLocationId || null });
            } else {
                await apiClient.post(`/locations`, data);
            }
            fetchLocations();
        } catch (err) {
            showModalMessageRef.current('Error', err.response?.data?.message || `Failed to save location: ${err.message}`);
        } finally {
            setLocationSaving(false);
        }
    }, [fetchLocations]);

    const handleDeleteLocation = useCallback(async (id) => {
        setLocationSaving(true);
        try {
            await apiClient.delete(`/locations/${id}`);
            fetchLocations();
            fetchEnclosures(); // Refetch enclosures as their location might be cleared
        } catch (err) {
            showModalMessageRef.current('Error', err.response?.data?.message || `Failed to delete location: ${err.message}`);
        } finally {
            setLocationSaving(false);
        }
    }, [fetchLocations, fetchEnclosures]);

    // Base list for "active" animals (not sold or archived) for dashboard counts.
    const activeAnimalsForDashboard = useMemo(() => {
        return allAnimalsRaw.filter(a =>
            !a.isViewOnly &&
            !a.archived
        );
    }, [allAnimalsRaw]);

    const categoryBreakdown = useMemo(() => {
        const breakdown = { 'Mammal': 0, 'Reptile': 0, 'Bird': 0, 'Amphibian': 0, 'Fish': 0, 'Invertebrate': 0, 'Other': 0 };
        activeAnimalsForDashboard.forEach(animal => {
            const category = getSpeciesCategory(animal.species);
            breakdown[category]++;
        });

        const total = activeAnimalsForDashboard.length;
        if (total === 0) return [];
        return Object.entries(breakdown).map(([name, count]) => ({ name, count, percentage: ((count / total) * 100).toFixed(1) })).filter(cat => cat.count > 0);
    }, [activeAnimalsForDashboard]);

    const enclosureSpeciesCapacityBreakdown = useMemo(() => {
        const breakdown = {};
        enclosures.forEach(enc => {
            const capacity = Number(enc.capacity) || 0;
            if (capacity > 0) {
                (enc.speciesLabels || []).forEach(species => {
                    breakdown[species] = (breakdown[species] || 0) + capacity;
                });
            }
        });
        return Object.entries(breakdown)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);
    }, [enclosures]);

    const enclosureBreakdown = useMemo(() => {
        if (!locations.length) return [];

        const buildings = locations.filter(l => l.type === 'building');
        const rooms = locations.filter(l => l.type === 'room');

        const breakdown = buildings.map(building => {
            const buildingRooms = rooms.filter(r => r.parentLocationId === building._id);
            const roomCounts = buildingRooms.map(room => ({
                name: room.name,
                count: enclosures.filter(e => e.roomId === room._id).length
            }));
            const enclosuresDirectlyInBuilding = enclosures.filter(e => e.buildingId === building._id && !e.roomId).length;
            
            const totalInBuilding = roomCounts.reduce((sum, room) => sum + room.count, 0) + enclosuresDirectlyInBuilding;

            return {
                name: building.name,
                count: totalInBuilding,
                rooms: roomCounts.filter(r => r.count > 0)
            };
        });

        const unassignedBuildingEnclosures = enclosures.filter(e => !e.buildingId);
        if (unassignedBuildingEnclosures.length > 0) {
            breakdown.push({ isUnassigned: true, name: 'Unassigned to Building', count: unassignedBuildingEnclosures.length, rooms: [] });
        }

        return breakdown.filter(b => b.count > 0).sort((a, b) => a.name.localeCompare(b.name));
    }, [enclosures, locations]);

    // Save filters to localStorage whenever they change
    useEffect(() => {
        try {
            localStorage.setItem('animalList_statusFilter', statusFilter);
        } catch (e) { console.warn('Failed to save statusFilter', e); }
    }, [statusFilter]);
    
    useEffect(() => {
        try {
            localStorage.setItem('animalList_searchInput', searchInput);
        } catch (e) { console.warn('Failed to save searchInput', e); }
    }, [searchInput]);
    
    useEffect(() => {
        try {
            localStorage.setItem('animalList_appliedNameFilter', appliedNameFilter);
        } catch (e) { console.warn('Failed to save appliedNameFilter', e); }
    }, [appliedNameFilter]);
    
    useEffect(() => {
          try { localStorage.setItem('animalList_genderFilter', genderFilter); }
        catch (e) { console.warn('Failed to save genderFilter', e); }
    }, [genderFilter]);

    // Removed selectedSpecies persistence - always default to showing all species
    // This prevents confusion when users create new animals and they don't appear due to cached filters
    
useEffect(() => {
        try { localStorage.setItem('animalList_speciesFilter', speciesFilter); }
        catch (e) { console.warn('Failed to save speciesFilter', e); }
    }, [speciesFilter]);

    useEffect(() => {
        try { localStorage.setItem('animalList_categoryFilter', categoryFilter); }
        catch (e) { console.warn('Failed to save categoryFilter', e); }
    }, [categoryFilter]);


    useEffect(() => {
        try {
            localStorage.setItem('animalList_statusFilterPregnant', statusFilterPregnant.toString());
        } catch (e) { console.warn('Failed to save statusFilterPregnant', e); }
    }, [statusFilterPregnant]);
    
    useEffect(() => {
        try {
            localStorage.setItem('animalList_statusFilterNursing', statusFilterNursing.toString());
        } catch (e) { console.warn('Failed to save statusFilterNursing', e); }
    }, [statusFilterNursing]);
    
    useEffect(() => {
        try {
            localStorage.setItem('animalList_statusFilterMating', statusFilterMating.toString());
        } catch (e) { console.warn('Failed to save statusFilterMating', e); }
    }, [statusFilterMating]);
    
    useEffect(() => {
        try { localStorage.setItem('animalList_ownedFilterMode', ownedFilterMode); }
        catch (e) { console.warn('Failed to save ownedFilterMode', e); }
    }, [ownedFilterMode]);
    useEffect(() => { try {
            localStorage.setItem('animalList_publicFilter', publicFilter);
        } catch (e) { console.warn('Failed to save publicFilter', e); }
    }, [publicFilter]);

    useEffect(() => {
        try {
            localStorage.setItem('animalList_blFilter', JSON.stringify(blFilter));
        } catch (e) { console.warn('Failed to save blFilter', e); }
    }, [blFilter]);

    useEffect(() => {
        try {
            localStorage.setItem(`ct_list_columns_${userKey}`, JSON.stringify(listViewColumns));
        } catch (e) { console.warn('Failed to save listViewColumns', e); }
    }, [listViewColumns, userKey]);

     const EnclosureCard = ({ enclosure }) => {
        const occupants = enclosureAnimalMap[enclosure._id] || [];
        const occupancyStatus = occupants.length > 0 ? 'Occupied' : 'Empty';
        const capacity = parseInt(enclosure.capacity, 10);
        const locationName = getLocationPath(enclosure.buildingId, enclosure.roomId, locations);
        const occupancyPercentage = capacity > 0 ? (occupants.length / capacity) * 100 : 0;

        const tempRange = (enclosure.tempMin != null && enclosure.tempMax != null)
            ? `${enclosure.tempMin}° - ${enclosure.tempMax}°${enclosure.temperatureUnit || 'C'}`
            : null;

        const humidityRange = (enclosure.humidityMin != null && enclosure.humidityMax != null)
            ? `${enclosure.humidityMin}% - ${enclosure.humidityMax}%`
            : null;
        
        const lightSchedule = (enclosure.lightsOnTime && enclosure.lightsOffTime)
            ? `${formatTime12h(enclosure.lightsOnTime)} - ${formatTime12h(enclosure.lightsOffTime)}`
            : null;

        const dimensions = formatDimensions(enclosure.dimensions);

        const dueTasks = (enclosure.cleaningTasks || []).filter(isTaskDue);
        const needsAttention = dueTasks.length > 0;
        const dueTypes = needsAttention ? [...new Set(dueTasks.map(t => t.type || 'Other'))] : [];

        return (
            <div 
                className="bg-white dark:bg-dark-card-bg rounded-xl shadow-md overflow-hidden border border-gray-200 dark:border-dark-text-muted transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer flex flex-col"
                onClick={() => handleOpenDetail(enclosure)}
            >
                {/* Banner Image */}
                <div className="h-28 bg-gray-200 dark:bg-dark-card-bg flex items-center justify-center relative">
                    {enclosure.imageUrl ? (
                        <img src={enclosure.imageUrl} alt={enclosure.name} className="w-full h-full object-cover" />
                    ) : (
                        <Home size={40} className="text-gray-400 dark:text-dark-text-muted" />
                    )}
                    <span className={`absolute top-2 right-2 px-2 py-0.5 text-xs font-semibold rounded-full ${occupancyStatus === 'Occupied' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-gray-100 dark:bg-dark-surface text-gray-700 dark:bg-dark-card-bg dark:text-dark-text-secondary'}`}>
                        {t(occupancyStatus === 'Occupied' ? 'enclosures.occupied' : 'enclosures.empty')}
                    </span>
                </div>
                
                <div className="p-3 flex-grow flex flex-col">
                    {/* Name */}
                    <h3 className="font-bold text-base text-gray-800 dark:text-dark-text truncate">{enclosure.name}</h3>
                    
                    {/* Type, Size, Location */}
                    <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                        {enclosure.enclosureType && <span className="flex items-center gap-1"><Home size={12} /> {enclosure.enclosureType}</span>}
                        {dimensions && <span className="flex items-center gap-1"><Ruler size={12} /> {dimensions}</span>}
                        {locationName && <span className="flex items-center gap-1"><MapPin size={12} /> {locationName}</span>}
                    </div>

                    {/* Stats Row */}
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-dark-text-muted grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs">
                        <div className="flex items-center gap-1.5" title={t('enclosures.animalsHousedLabel')}>
                            <Cat size={14} className="text-gray-400 dark:text-dark-text-muted" />
                            <span className="font-medium text-gray-700 dark:text-dark-text">{t('enclosures.animalsHoused', { count: occupants.length })}</span>
                        </div>
                        {capacity > 0 && ( <div className="flex items-center gap-1.5" title={t('enclosures.occupancyPercentage')}><BarChart2 size={14} className="text-gray-400 dark:text-dark-text-muted" /><span className="font-medium text-gray-700 dark:text-dark-text">{t('enclosures.percentFull', { percent: occupancyPercentage.toFixed(0) })}</span></div> )}
                        {tempRange && ( <div className="flex items-center gap-1.5" title={t('enclosures.temperatureRange')}><Thermometer size={14} className="text-gray-400 dark:text-dark-text-muted" /><span className="font-medium text-gray-700 dark:text-dark-text">{tempRange}</span></div> )}
                        {humidityRange && ( <div className="flex items-center gap-1.5" title={t('enclosures.humidityRange')}><Droplet size={14} className="text-gray-400 dark:text-dark-text-muted" /><span className="font-medium text-gray-700 dark:text-dark-text">{humidityRange}</span></div> )}
                        {lightSchedule && ( <div className="flex items-center gap-1.5" title={t('enclosures.lightingSchedule')}><LampCeiling size={14} className="text-gray-400 dark:text-dark-text-muted" /><span className="font-medium text-gray-700 dark:text-dark-text">{lightSchedule}</span></div> )}
                    </div>
                    
                    {/* Warnings */}
                    <div className="mt-auto pt-2 flex flex-wrap gap-2">
                        {needsAttention && dueTypes.map(type => {
                            let label = t('enclosures.taskDue', { task: t(`enclosures.taskTypes.${type.toLowerCase()}`, { defaultValue: type }) });
                            let colorClass = 'bg-gray-100 dark:bg-dark-surface text-gray-800 dark:bg-gray-700 dark:text-gray-300';
                            let icon = <Wrench size={12} />;

                            switch(type) {
                                case 'Cleaning': label = t('enclosures.needsCleaning'); colorClass = 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'; icon = <Wrench size={12} />; break;
                                case 'Maintenance': label = t('enclosures.needsMaintenance'); colorClass = 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'; icon = <Settings size={12} />; break;
                                case 'Feeding': label = t('enclosures.feedingDue'); colorClass = 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:bg-red-900/30 dark:text-red-300'; icon = <Utensils size={12} />; break;
                            }
                            return ( <span key={type} className={`flex items-center gap-1 text-xs ${colorClass} px-2 py-1 rounded-full font-medium`}>{icon} {label}</span> );
                        })}
                    </div>
                </div>
            </div>
        );
    };

    const handleClearBreedingLine = async (lineId) => {
        const lineToClear = breedingLineDefs.find(l => l.id === lineId);
        if (!lineToClear || !lineToClear.name) return;

        if (!window.confirm(`Are you sure you want to clear the "${lineToClear.name}" breeding line? This will also unassign it from all animals.`)) {
            return;
        }

        try {
            // Assumes a backend endpoint that clears the name and unassigns from all animals.
            await apiClient.delete(`/breeding-lines/${lineId}`);

            showModalMessageRef.current('Success', `Breeding line "${lineToClear.name}" has been cleared.`);

            // Trigger a refetch in the parent component
            onBreedingLinesUpdate?.();
            setShowBreedingLineManager(false);

        } catch (error) {
            console.error('Error clearing breeding line:', error);
            showModalMessageRef.current('Error', error.response?.data?.message || 'Failed to clear breeding line.');
        }
    };

    useEffect(() => {
        // Skip fetch if we have a cache (e.g. returning from edit/view)
        if (_alCache && _alCache.length > 0) {
            fetchLitters();
            setAnimalsRaw(_alCache);
            setLoading(false);
            // Still derive species from cached data
            const speciesList = [...new Set(_alCache.map(a => a.species).filter(Boolean))];
            if (speciesList.length > 0) setAllUserSpecies(speciesList);
            // Still run Phase 2 in background so unowned toggle works
            fetchAnimals();
            return;
        }
        fetchAnimals();
        fetchLitters();
    }, [fetchAnimals, fetchLitters]);

    // Removed extensive prefetch logic - with only 4 generations to show, 
    // pedigrees are fetched on-demand when viewing individual animals

    // Refresh animals when other parts of the app signal a change (e.g., after upload/save)
    useEffect(() => {
        const handleAnimalsChanged = () => {
            try { fetchLitters(); } catch (e) { /* ignore */ }
            try { fetchAnimals(); } catch (e) { /* ignore */ }
            try { fetchAllSpecies(); } catch (e) { /* ignore */ }
            try { fetchAllAnimals(); } catch (e) { /* ignore */ }
            try { fetchSoldTransferred(); } catch (e) { /* ignore */ }
        };
        window.addEventListener('animals-changed', handleAnimalsChanged);
        return () => window.removeEventListener('animals-changed', handleAnimalsChanged);
    }, [fetchAnimals, fetchAllSpecies, fetchAllAnimals, fetchSoldTransferred, fetchLitters]);

    // Patch a single updated animal in-place without reloading the full list
    useEffect(() => {
        const handleAnimalUpdated = (e) => {
            const updated = e.detail;
            if (!updated?.id_public) return;
            setAnimals(prev => prev.map(a => a.id_public === updated.id_public ? { ...a, ...updated } : a));
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === updated.id_public ? { ...a, ...updated } : a));
            setSoldTransferredRaw(prev =>
                prev.map(a => a.id_public === updated.id_public ? { ...a, ...updated } : a).filter(a => a.isViewOnly)
            );
        };
        window.addEventListener('animal-updated', handleAnimalUpdated);
        return () => window.removeEventListener('animal-updated', handleAnimalUpdated);
    }, []);

    // Listen for archive events from App component to refresh lists
    useEffect(() => {
        const handleAnimalArchived = () => {
            fetchAnimals();
            fetchAllAnimals();
        };
        window.addEventListener('animal-archived', handleAnimalArchived);
        return () => window.removeEventListener('animal-archived', handleAnimalArchived);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchAnimals, fetchAllAnimals, showArchiveScreen]);

    useEffect(() => { fetchAllAnimals(); }, [fetchAllAnimals]);
    useEffect(() => { fetchSoldTransferred(); }, [fetchSoldTransferred]);

    // Load collections from API on auth change always overwrite state from server to prevent cross-user leakage
    useEffect(() => {
        if (!authToken) return;
        // Reset to empty immediately so a user with no collections doesn't see a previous user's data
        setUserCollections([]);
        setAnimalCollections({});
        apiClient.get(`/collections`)
            .then(res => {
                const { collections, animalMap } = res.data || {};
                const cols = Array.isArray(collections) ? collections : [];
                const map  = (animalMap && typeof animalMap === 'object') ? animalMap : {};
                setUserCollections(cols);
                setAnimalCollections(map);
                try { localStorage.setItem(`ct_collections_${userKey}`, JSON.stringify(cols)); } catch {}
                try { localStorage.setItem(`ct_animal_collections_${userKey}`, JSON.stringify(map)); } catch {}
            })
            .catch(err => console.warn('[collections load]', err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [authToken]);

    // Reset management-related screens when navigating away from management view
    useEffect(() => {
        if (animalView !== 'management') { setSupplyFormVisible(false); setShowDuplicatesScreen(false); }
    }, [animalView]);
    
    // Auto-fetch duplicates when duplicates screen opens for the first time
    useEffect(() => {
        if (showDuplicatesScreen && duplicateGroups.length === 0 && !duplicatesLoading) {
            fetchDuplicates();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showDuplicatesScreen]);

    const handleEnclosureTagAdd = useCallback(() => {
        if (!newEnclosureTag.trim()) return;
        setNewEnclosureForm(p => ({ ...p, tags: [...new Set([...(p.tags || []), newEnclosureTag.trim()])] }));
        setNewEnclosureTag('');
    }, [newEnclosureTag]);

    const handleEnclosureSpeciesLabelAdd = useCallback((speciesLabel) => {
        setNewEnclosureForm(p => ({
            ...p,
            speciesLabels: [...new Set([...(p.speciesLabels || []), speciesLabel])]
        }));
    }, []);

    const handleEnclosureSpeciesLabelRemove = useCallback((speciesLabelToRemove) => {
        setNewEnclosureForm(p => ({
            ...p,
            speciesLabels: (p.speciesLabels || []).filter(s => s !== speciesLabelToRemove)
        }));
    }, []);

    const handleEnclosureTagRemove = useCallback((tagToRemove) => {
        setNewEnclosureForm(p => ({ ...p, tags: (p.tags || []).filter(t => t !== tagToRemove) }));
    }, []);

      const openEnclosureModal = useCallback((enclosure, defaultValues = {}) => {
        console.log('[AnimalList] openEnclosureModal called. Editing enclosure:', enclosure ? enclosure._id : 'new');
        if (enclosure) {
              setOriginalEnclosureForEdit(enclosure); // Edit mode
            const dims = enclosure.dimensions;
            let length = '', width = '', height = '', dimensionsUnit = 'in';
            if (typeof dims === 'object' && dims !== null) {
                length = dims.length || '';
                width = dims.width || '';
                height = dims.height || '';
                dimensionsUnit = dims.unit || 'in';
            }
            setNewEnclosureForm({
                name: enclosure.name || '',
                enclosureType: enclosure.enclosureType || enclosure.roomType || '',
                buildingId: enclosure.buildingId || '',
                roomId: enclosure.roomId || '',
                purpose: enclosure.purpose || 'general',
                purposeDescription: enclosure.purposeDescription || '',
                capacity: enclosure.capacity || '',
                length, width, height, dimensionsUnit,
                tempMin: enclosure.tempMin ?? enclosure.temperatureRange?.min ?? '',
                tempMax: enclosure.tempMax ?? enclosure.temperatureRange?.max ?? '',
                temperatureUnit: enclosure.temperatureUnit || 'C',
                humidityMin: enclosure.humidityMin ?? enclosure.humidityRange?.min ?? '',
                humidityMax: enclosure.humidityMax ?? enclosure.humidityRange?.max ?? '',
                lightsOnTime: enclosure.lightsOnTime || '',
                lightsOffTime: enclosure.lightsOffTime || '',
                lightTimeFormat: enclosure.lightTimeFormat || '24h',
                notes: enclosure.notes || enclosure.description || '',
                imageUrl: enclosure.imageUrl || '',
                bedding: enclosure.bedding || '',
                lightingType: enclosure.lightingType || '',
                enrichment: enclosure.enrichment || '',
                tags: enclosure.tags || [],
                speciesLabels: enclosure.speciesLabels || [],
                cleaningTasks: enclosure.cleaningTasks || [],
                showDetailsOnPublicProfile: enclosure.showDetailsOnPublicProfile !== false,
            });
            setEnclosureImagePreview(enclosure.imageUrl || null);
            setEnclosureImageFile(null);
            setEditingEnclosureId(enclosure._id);
        } else {
            // Add new mode
            setOriginalEnclosureForEdit(null);
            setNewEnclosureForm({
                name: '', enclosureType: '', capacity: '', length: '', width: '', height: '', dimensionsUnit: 'in', buildingId: '', roomId: '',
                purpose: 'general', purposeDescription: '', tempMin: '', tempMax: '', temperatureUnit: 'C', humidityMin: '', humidityMax: '',
                lightsOnTime: '', lightsOffTime: '', lightTimeFormat: '24h', notes: '', imageUrl: '', tags: [], speciesLabels: [],
                cleaningTasks: [], showDetailsOnPublicProfile: true,
                bedding: '', lightingType: '', enrichment: '',
                ...defaultValues
            });
            setEnclosureImagePreview(null);
            setEnclosureImageFile(null);
            setEditingEnclosureId(null);
        }
        setShowEnclosureModal(true);
    }, [setNewEnclosureForm, setEnclosureImagePreview, setEnclosureImageFile, setEditingEnclosureId, setShowEnclosureModal]);
    
    const logEnclosureHistory = useCallback(async (enclosureId, action, details) => {
        if (!userProfile) return;
        try {
            const newHistoryEntry = {
                timestamp: new Date().toISOString(),
                userId: userProfile._id,
                userName: userProfile.personalName || userProfile.breederName,
                action,
                details
            };
    
            // Use a PATCH request with MongoDB's $push operator to safely append to the history array.
            // This is more efficient and avoids race conditions from a GET-then-PUT approach.
            await apiClient.patch(`/enclosures/${enclosureId}`, { '$push': { history: newHistoryEntry } });
    
            fetchEnclosures();
        } catch (error) {
            console.error('Failed to log enclosure history:', error);
        }
    }, [userProfile, fetchEnclosures]);

    const handleAssignAnimalInModal = useCallback(async (animalToAssign, enclosureToAssignTo) => {
        if (!animalToAssign || !enclosureToAssignTo) return;
        const animalIdPublic = animalToAssign.id_public;
        const enclosureId = enclosureToAssignTo._id || enclosureToAssignTo.id;

        // Optimistic update
        setAllAnimalsRaw(prev => prev.map(a => a.id_public === animalIdPublic ? { ...a, enclosureId } : a));
        setEnclosureAnimals(prev => [...prev, { ...animalToAssign, enclosureId }]);

        try {
            await apiClient.patch(`/enclosures/assign-animal`,
                { animalId_public: animalIdPublic, enclosureId: enclosureId }
            );
            logEnclosureHistory(enclosureId, 'assign_animal', {
                animalId: animalIdPublic,
                animalName: animalToAssign.name,
                prefix: animalToAssign.prefix,
                suffix: animalToAssign.suffix
            });
        } catch (err) {
            console.error('Assign enclosure failed:', err);
            showModalMessageRef.current('Error', `Failed to assign animal: ${err.response?.data?.message || err.message}`);
            // Rollback
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animalIdPublic ? { ...a, enclosureId: null } : a));
            setEnclosureAnimals(prev => prev.filter(a => a.id_public !== animalIdPublic));
        }
    }, [logEnclosureHistory]);

    const handleUnassignAnimalInModal = useCallback(async (animalToUnassign) => {
        if (!animalToUnassign) return;
        const animalIdPublic = animalToUnassign.id_public;
        const originalEnclosureId = animalToUnassign.enclosureId;

        // Optimistic update
        setAllAnimalsRaw(prev => prev.map(a => a.id_public === animalIdPublic ? { ...a, enclosureId: null } : a));
        setEnclosureAnimals(prev => prev.filter(a => a.id_public !== animalIdPublic));

        try {
            await apiClient.patch(`/enclosures/assign-animal`, { animalId_public: animalIdPublic, enclosureId: null });
            logEnclosureHistory(originalEnclosureId, 'unassign_animal', {
                animalId: animalIdPublic,
                animalName: animalToUnassign.name,
                prefix: animalToUnassign.prefix,
                suffix: animalToUnassign.suffix
            });
        } catch (err) {
            console.error('Unassign enclosure failed:', err);
            showModalMessageRef.current('Error', `Failed to unassign animal: ${err.response?.data?.message || err.message}`);
            // Rollback
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animalIdPublic ? { ...a, enclosureId: originalEnclosureId } : a));
            setEnclosureAnimals(prev => [...prev, animalToUnassign]);
        }
    }, [logEnclosureHistory]);

    const handleOpenDetail = useCallback((enclosure) => {
        setSelectedEnclosure(enclosure);
        setShowDetailModal(true);
        setLoadingAnimals(false); // Not loading from API anymore

        const enclosureId = enclosure._id || enclosure.id;
        const enrichedEnclosure = { ...enclosure, locationName: getLocationPath(enclosure.buildingId, enclosure.roomId, locations) };

        setSelectedEnclosure(enrichedEnclosure);

        const occupants = allAnimalsRaw.filter(a => a.enclosureId === enclosureId); // This is correct
        setEnclosureAnimals(occupants);
    }, [allAnimalsRaw, getLocationPath, locations]);

    useEffect(() => {
        const requestedEnclosureId = new URLSearchParams(routerLocation.search).get('open');
        if (!requestedEnclosureId || routerLocation.pathname !== '/enclosures') return;

        const enclosure = enclosures.find(item => String(item._id || item.id) === requestedEnclosureId);
        if (!enclosure) return;

        handleOpenDetail(enclosure);
        routerNavigate(routerLocation.pathname, { replace: true, state: null });
    }, [routerLocation.pathname, routerLocation.search, enclosures, routerNavigate, handleOpenDetail]);

    const assignableAnimals = useMemo(() => {
        if (!selectedEnclosure) return [];
        
        const suitableSpecies = new Set(selectedEnclosure.speciesLabels || []);
        const unassignableStatuses = [...DEAD_STATUSES, 'Rehomed', 'Sold'];

        let filteredAnimals = allAnimalsRaw.filter(a => 
            !a.enclosureId && 
            !a.isViewOnly &&
            !a.archived &&
            !unassignableStatuses.includes(a.status)
        );

        // Purpose-based filtering
        switch (selectedEnclosure.purpose) {
            case 'reproduction': // Nursery / Breeding
                filteredAnimals = filteredAnimals.filter(a => a.isPlannedMating || a.isInMating || a.isPregnant || a.isNursing);
                break;
            case 'medical':
            case 'quarantine':
                filteredAnimals = filteredAnimals.filter(a => a.isInTreatment === true || a.isQuarantine === true);
                break;
            case 'general':
            default:
                // No additional animal state filtering for 'general'
                break;
        }

        // Finally, filter by suitable species if specified
        if (suitableSpecies.size > 0) {
            filteredAnimals = filteredAnimals.filter(a => suitableSpecies.has(a.species));
        }

        return filteredAnimals;
    }, [allAnimalsRaw, selectedEnclosure]);



    // Fetch user's custom species order on mount
    useEffect(() => {
        const fetchSpeciesOrder = async () => {
            try {
                const response = await apiClient.get(`/users/species-order`);
                if (response.data && Array.isArray(response.data.speciesOrder)) {
                    setUserSpeciesOrder(response.data.speciesOrder);
                }
            } catch (error) {
                console.error('[SPECIES ORDER] Error fetching:', error);
            }
        };
        if (authToken) {
            fetchSpeciesOrder();
        }
    }, [authToken]);

    const groupedAnimals = useMemo(() => {
        let source = animals;

        if (categoryFilter) {
            source = source.filter(a => getSpeciesCategory(a.species) === categoryFilter);
        }

        // Status filter
        if (statusFilter) {
            source = source.filter(a => a.status === statusFilter);
        }

        // Name search (applied on Search button click)
        if (appliedNameFilter) {
            const term = appliedNameFilter.toLowerCase();
            source = source.filter(a => {
                const name = (a.name || '').toString().toLowerCase();
                const registry = (a.breederAssignedId || a.registryCode || '').toString().toLowerCase();
                const idPublic = (a.id_public || '').toString().toLowerCase();
                const tags = (a.tags || []).map(t => t.toLowerCase());
                const tagsMatch = tags.some(tag => tag.includes(term));
                return name.includes(term) || registry.includes(term) || idPublic.includes(term.replace(/^ct-?/,'').toLowerCase()) || tagsMatch;
            });
        }

        // Species filter
         if (speciesFilter) {
            source = source.filter(a => a.species === speciesFilter);
        }

        // Gender filter
        if (genderFilter) {
            source = source.filter(a => a.gender === genderFilter);
        }

        // Pregnant / Nursing / Mating filters
        if (statusFilterPregnant || statusFilterNursing) {
            source = source.filter(a => (a.gender || '').toLowerCase() !== 'male');
        }
        if (statusFilterPregnant) source = source.filter(a => a.isPregnant === true);
        if (statusFilterNursing) source = source.filter(a => a.isNursing === true);
        if (statusFilterMating) source = source.filter(a => a.isInMating === true);

        // Public/private filter
        if (publicFilter === 'public') {
            source = source.filter(a => a.isDisplay === true);
        } else if (publicFilter === 'private') {
            source = source.filter(a => !a.isDisplay);
        }

        // Ownership filter
        if (ownedFilterMode === 'owned') {
            source = source.filter(a => a.isOwned !== false); // isOwned: true or undefined for owned, false for unowned
        }
        // Breeding line filter
        if (blFilter.length > 0) {
            source = source.filter(a => {
                const assigned = animalBreedingLines[a.id_public] || [];
                return blFilter.some(lineId => assigned.map(String).includes(String(lineId)));
            });
        }

        // Create a new array to sort to avoid mutating the original source
        const sortedSource = [...source];

        // Sorting logic
        if (sortConfig.key) {
            sortedSource.sort((a, b) => {
                const dir = sortConfig.direction === 'ascending' ? 1 : -1;
                let valA, valB;

                if (sortConfig.key === 'name') {
                    valA = (a.name || '').toLowerCase();
                    valB = (b.name || '').toLowerCase();
                } else if (sortConfig.key === 'birthdate') {
                    const dateA = a.birthDate ? new Date(a.birthDate) : null;
                    const dateB = b.birthDate ? new Date(b.birthDate) : null;
                    if (dateA === dateB) return 0;
                    if (dateA === null) return 1; // nulls/invalid dates last
                    if (dateB === null) return -1;
                    valA = dateA.getTime();
                    valB = dateB.getTime();
                }

                if (valA < valB) return -1 * dir;
                if (valA > valB) return 1 * dir;
                
                return 0;
            });
        }
        return sortedSource.reduce((groups, animal) => { // ownedFilterMode is a direct dependency now
            const species = animal.species || 'Unspecified Species';
            if (!groups[species]) {
                groups[species] = [];
            }
            groups[species].push(animal);
            return groups;
        }, {});
    }, [animals, statusFilter, genderFilter, speciesFilter, categoryFilter, statusFilterPregnant, statusFilterNursing, statusFilterMating, publicFilter, blFilter, appliedNameFilter, animalBreedingLines, ownedFilterMode, sortConfig, userProfile]);

    const displayedAnimalsForList = useMemo(() => {
        let source = animals;

        if (categoryFilter) {
            source = source.filter(a => getSpeciesCategory(a.species) === categoryFilter);
        }
        if (statusFilter) source = source.filter(a => a.status === statusFilter);
        if (appliedNameFilter) {
            const term = appliedNameFilter.toLowerCase();
            source = source.filter(a => {
                const name = (a.name || '').toString().toLowerCase();
                const registry = (a.breederAssignedId || a.registryCode || '').toString().toLowerCase();
                const idPublic = (a.id_public || '').toString().toLowerCase();
                const tags = (a.tags || []).map(t => t.toLowerCase());
                const tagsMatch = tags.some(tag => tag.includes(term));
                return name.includes(term) || registry.includes(term) || idPublic.includes(term.replace(/^ct-?/,'').toLowerCase()) || tagsMatch;
            });
        }
        if (speciesFilter) source = source.filter(a => a.species === speciesFilter);
        if (genderFilter) source = source.filter(a => a.gender === genderFilter);
        if (statusFilterPregnant) source = source.filter(a => a.isPregnant === true);
        if (statusFilterNursing) source = source.filter(a => a.isNursing === true);
        if (statusFilterMating) source = source.filter(a => a.isInMating === true);
        if (publicFilter === 'public') {
            source = source.filter(a => a.isDisplay === true);
        } else if (publicFilter === 'private') {
            source = source.filter(a => !a.isDisplay);
        }
        if (ownedFilterMode === 'owned') source = source.filter(a => a.isOwned !== false);
        if (blFilter.length > 0) source = source.filter(a => { const assigned = animalBreedingLines[a.id_public] || []; return blFilter.some(lineId => assigned.map(String).includes(String(lineId))); });
        const sortedSource = [...source];
        if (sortConfig.key) {
            sortedSource.sort((a, b) => {
                const dir = sortConfig.direction === 'ascending' ? 1 : -1;
                let valA, valB;
                if (sortConfig.key === 'name') {
                    valA = (a.name || '').toLowerCase();
                    valB = (b.name || '').toLowerCase();
                } else if (sortConfig.key === 'birthdate') {
                    const dateA = a.birthDate ? new Date(a.birthDate) : null;
                    const dateB = b.birthDate ? new Date(b.birthDate) : null;
                    if (dateA === dateB) return 0;
                    if (dateA === null) return 1;
                    if (dateB === null) return -1;
                    valA = dateA.getTime();
                    valB = dateB.getTime();
                }
                if (valA < valB) return -1 * dir;
                if (valA > valB) return 1 * dir;
                return 0;
            });
        }
        return sortedSource;
    }, [animals, statusFilter, genderFilter, speciesFilter, categoryFilter, statusFilterPregnant, statusFilterNursing, statusFilterMating, publicFilter, blFilter, appliedNameFilter, animalBreedingLines, ownedFilterMode, sortConfig, userProfile]);

    const displayedAnimalCount = useMemo(() => {
        return Object.values(groupedAnimals).reduce((sum, arr) => sum + arr.length, 0);
    }, [groupedAnimals]);
    
    const speciesNames = useMemo(() => {
        return [...allUserSpecies].sort((a, b) => {
            // Use user's custom order if available
            if (userSpeciesOrder.length > 0) {
                const aIndex = userSpeciesOrder.indexOf(a);
                const bIndex = userSpeciesOrder.indexOf(b);
                
                // Both are in user's custom order
                if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
                // Only a is in custom order, it comes first
                if (aIndex !== -1) return -1;
                // Only b is in custom order, it comes first
                if (bIndex !== -1) return 1;
                // Neither in custom order, use alphabetical
                return a.localeCompare(b);
            }
            
            // Fallback to default order (Mouse, Rat, Hamster, then alphabetical)
            const order = ['Mouse', 'Rat', 'Hamster'];
            const aIndex = order.indexOf(a);
            const bIndex = order.indexOf(b);
            
            if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
            if (aIndex !== -1) return -1;
            if (bIndex !== -1) return 1;
            return a.localeCompare(b);
        });
    }, [allUserSpecies, userSpeciesOrder]);

    const moveSpecies = useCallback((species, direction) => {
        const currentOrder = speciesNames;
        const idx = currentOrder.indexOf(species);
        const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (idx === -1 || swapIdx < 0 || swapIdx >= currentOrder.length) return;

        const newOrder = [...currentOrder];
        [newOrder[idx], newOrder[swapIdx]] = [newOrder[swapIdx], newOrder[idx]];
        setUserSpeciesOrder(newOrder);

        if (authToken) {
            apiClient.post(`/users/species-order`, { speciesOrder: newOrder })
                .catch(error => console.error('[SPECIES ORDER] Error saving:', error));
        }
    }, [speciesNames, authToken]);

    const allSpeciesCategories = useMemo(() => {
        const categories = new Set(allUserSpecies.map(getSpeciesCategory));
        return ['All Categories', ...Array.from(categories).sort()];
    }, [allUserSpecies]);

    const filteredSpeciesNames = useMemo(() => {
        if (!categoryFilter) {
            return speciesNames;
        }
        return speciesNames.filter(species => getSpeciesCategory(species) === categoryFilter);
    }, [speciesNames, categoryFilter]);

    // -- Dashboard & Management Data Calculations --
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const daysSince = (dateStr) => {
        if (!dateStr) return null;
        const d = parseLocalDate(dateStr);
        d.setHours(0, 0, 0, 0);
        return Math.floor((today - d) / 86400000);
    };

    const isDue = (lastDate, freqDays) => {
        if (!freqDays) return false;
        if (!lastDate) return true;
        const ds = daysSince(lastDate);
        return ds !== null && ds >= Number(freqDays);
    };

    // Feeding uses an hours-based interval (supports multiple feedings/day, e.g. 12h = 2x/day),
    // so it needs real elapsed-hours precision rather than the midnight-truncated daysSince() above.
    const hoursSince = (dateStr) => {
        if (!dateStr) return null;
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return null;
        return (Date.now() - d.getTime()) / 3600000;
    };

    const isFeedingDue = (lastDate, intervalHours) => {
        if (!intervalHours) return false;
        if (!lastDate) return true;
        const hrs = hoursSince(lastDate);
        return hrs !== null && hrs >= Number(intervalHours);
    };

    const parseArrayField = (val) => {
        if (!val) return [];
        if (Array.isArray(val)) return val;
        try { return JSON.parse(val); } catch { return [{ name: String(val) }]; }
    };

    const calcNextDose = (med) => {
        if (!med.intervalValue || !med.intervalUnit) return null;
        // A finished medication (stop date reached) has no more doses due.
        if (med.stopDate && new Date(med.stopDate) <= new Date()) return null;
        const v = Number(med.intervalValue);
        const unitMs = med.intervalUnit === 'hours' ? 3600000
            : med.intervalUnit === 'days' ? 86400000
            : med.intervalUnit === 'weeks' ? 604800000
            : med.intervalUnit === 'months' ? 2592000000 : null;
        if (!unitMs) return null;
        // Anchor the schedule to the most recently confirmed dose, falling back to the start date.
        const lastAdmin = med.administrations?.length > 0 ? med.administrations[med.administrations.length - 1].date : null;
        const anchor = lastAdmin || med.startDate;
        if (!anchor) return null;
        const start = new Date(anchor).getTime();
        if (isNaN(start)) return null;
        const intervalMs = v * unitMs;
        const now = Date.now();
        const elapsed = now - start;
        if (elapsed < 0) return new Date(start);
        const nextDose = new Date(start + (Math.floor(elapsed / intervalMs) + 1) * intervalMs);
        return nextDose;
    };

    const formatNextDose = (date) => {
        const today = new Date(); today.setHours(0,0,0,0);
        const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
        const d = parseLocalDate(date); d.setHours(0,0,0,0);
        if (date <= Date.now()) return 'due now';
        if (d.getTime() === today.getTime()) return 'today';
        if (d.getTime() === tomorrow.getTime()) return 'tomorrow';
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    };

    // --- Dashboard Counter Calculations ---
    // Per your instructions, these counters strictly follow these rules:
    // - Total = All animals excluding sold/archived.
    // - Owned = All owned animals excluding sold/archived.
    // - Public = All public animals excluding sold/archived.
    // - Sold/Archived = All animals that are sold (transferred) or archived.
    // - DECEASED animals are NOT excluded from any of these counts.

    // Sold/Archived = all transferred (isViewOnly) + Archived.
    const soldOrArchivedCount = useMemo(() => {
         return allAnimalsRaw.filter(a => a.archived || a.isViewOnly).length;
}, [allAnimalsRaw]);

    // Dashboard Counters
    const totalDashboardAnimalsCount = activeAnimalsForDashboard.length;
    const ownedDashboardCount = activeAnimalsForDashboard.filter(a => a.isOwned !== false).length;
    const publicDashboardCount = activeAnimalsForDashboard.filter(a => a.isDisplay === true).length;

    const availableDashboardList = useMemo(() => {
        return activeAnimalsForDashboard.filter(a => a.status === 'Available');
    }, [activeAnimalsForDashboard]);

    // "Feeding & Care" needs-attention entries for the main dashboard one entry per animal with the
    // list of reasons (feeding, custom animal care tasks, and/or Grooming/Special Care/Training
    // schedules) so the breakdown dropdown can show which animal(s) and why, not just a bare count.
    const feedingCareDueDashboard = useMemo(() => {
        return activeAnimalsForDashboard
            .map(a => {
                const reasons = [];
                if (isFeedingDue(a.lastFedDate, a.feedingIntervalHours)) reasons.push(t('feedingCare.feedingDue'));
                (a.animalCareTasks || []).forEach(task => {
                    if (isDue(task.lastDoneDate, task.frequencyDays)) {
                        reasons.push(t('feedingCare.taskDue', { task: task.taskName }));
                    }
                });
                GROOMING_SCHEDULE_DEFS.forEach(def => {
                    if (a[def.key]?.frequencyDays && isDue(a[def.key]?.lastDoneDate, a[def.key]?.frequencyDays)) {
                        reasons.push(t('feedingCare.taskDue', { task: getScheduleDisplayLabel(def) }));
                    }
                });
                TRAINING_SCHEDULE_DEFS.forEach(def => {
                    if (a[def.key]?.frequencyDays && isDue(a[def.key]?.lastDoneDate, a[def.key]?.frequencyDays)) {
                        reasons.push(t('feedingCare.taskDue', { task: getScheduleDisplayLabel(def) }));
                    }
                });
                return { animal: a, reasons };
            })
            .filter(entry => entry.reasons.length > 0);
    }, [activeAnimalsForDashboard, t]);

    const reproEnclosures = enclosures.filter(e => e.purpose === 'reproduction');
    const reproEnclosureIds = new Set(reproEnclosures.map(e => e._id));
    const inReproEnclosure = a => a.enclosureId && reproEnclosureIds.has(a.enclosureId);

    // isHealthEnclosurePurpose also matches the legacy combined 'health' purpose, so
    // enclosures saved before Medical/Quarantine were split still group into this panel.
    const healthEnclosures = enclosures.filter(e => isHealthEnclosurePurpose(e.purpose));
    const healthEnclosureIds = new Set(healthEnclosures.map(e => e._id));
    const inHealthEnclosure = useCallback(a => a.enclosureId && healthEnclosureIds.has(a.enclosureId), [healthEnclosureIds]);

    const isTaskDue = useCallback((task) => {
        const freq = task.frequencyDays || task.frequency;
        if (!freq) return false;
        if (!task.lastDoneDate) return true;

        const lastDone = parseLocalDate(task.lastDoneDate);
        const nextDue = new Date(lastDone);
        
        let frequencyInDays = task.frequencyDays;
        if (!frequencyInDays && task.frequency) {
            if (task.frequencyUnit === 'weeks') {
                frequencyInDays = task.frequency * 7;
            } else if (task.frequencyUnit === 'months') {
                frequencyInDays = task.frequency * 30;
            } else { // Assumes 'days'
                frequencyInDays = task.frequency;
            }
        }

        if (!frequencyInDays) return false;

        nextDue.setDate(nextDue.getDate() + Number(frequencyInDays));

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        nextDue.setHours(0, 0, 0, 0);

        return nextDue <= today;
    }, []);

    // Next due date for a task, for display purposes (e.g. the Custom Tasks "Next Due" column).
    // Returns null if the task has no frequency set (one-off/no schedule).
    const getTaskNextDueDate = useCallback((task) => {
        let frequencyInDays = task.frequencyDays;
        if (!frequencyInDays && task.frequency) {
            if (task.frequencyUnit === 'weeks') frequencyInDays = task.frequency * 7;
            else if (task.frequencyUnit === 'months') frequencyInDays = task.frequency * 30;
            else if (task.frequencyUnit === 'years') frequencyInDays = task.frequency * 365;
            else frequencyInDays = task.frequency; // 'days'
        }
        if (!frequencyInDays) return null;

        const base = task.lastDoneDate ? parseLocalDate(task.lastDoneDate) : new Date();
        const nextDue = new Date(base);
        nextDue.setDate(nextDue.getDate() + Number(frequencyInDays));
        return nextDue;
    }, []);

    const enclosureMaintenanceDueCount = useMemo(() => {
        return enclosures.reduce((count, enc) => {
            const hasDueTask = (enc.cleaningTasks || []).some(isTaskDue);
            return count + (hasDueTask ? 1 : 0);
        }, 0);
    }, [enclosures, isTaskDue]);

    const enclosuresNeedingAttention = useMemo(() => {
        return enclosures
            .map(enc => ({
                ...enc,
                dueTasks: (enc.cleaningTasks || []).filter(isTaskDue)
            }))
            .filter(enc => enc.dueTasks.length > 0);
    }, [enclosures, isTaskDue]);

    const totalDueEnclosureTasks = useMemo(() => {
        return enclosuresNeedingAttention.reduce((sum, enc) => sum + enc.dueTasks.length, 0);
    }, [enclosuresNeedingAttention]);

    const dueEnclosureTasksByType = useMemo(() => {
        const taskCounts = {};

        enclosuresNeedingAttention.forEach(enc => {
            enc.dueTasks.forEach(task => {
                const type = task.type || 'Other';
                taskCounts[type] = (taskCounts[type] || 0) + 1;
            });
        });

        return Object.entries(taskCounts)
            .map(([type, count]) => ({ type, count }))
            .filter(item => item.count > 0);
    }, [enclosuresNeedingAttention]);

    // Flattened enclosure tasks for the Feeding & Care management tab same `enclosures`
    // state and `isTaskDue` used by the enclosure cards/detail modal, just a 2nd display surface.
    const enclosureCleaningFlat = useMemo(() => {
        return enclosures.flatMap(enc => (enc.cleaningTasks || []).map(task => ({ enclosure: enc, task })));
    }, [enclosures]);
    const enclosureCleaningDue = useMemo(() => enclosureCleaningFlat.filter(e => isTaskDue(e.task)), [enclosureCleaningFlat, isTaskDue]);
    const enclosureCleaningOk = useMemo(() => enclosureCleaningFlat.filter(e => !isTaskDue(e.task)), [enclosureCleaningFlat, isTaskDue]);

    // Standalone (not animal/enclosure-linked) custom tasks for the Feeding & Care management tab.
    const generalCareTasksList = generalTasksState?.generalCareTasks || [];
    const generalTaskDue = useMemo(() => generalCareTasksList.filter(t => isTaskDue(t)), [generalCareTasksList, isTaskDue]);
    const generalTaskOk = useMemo(() => generalCareTasksList.filter(t => !isTaskDue(t)), [generalCareTasksList, isTaskDue]);

    // The original 'allAnimals' variable (used for the main list and management views) remains unchanged.
    // Must exclude view-only animals (e.g. transferred away, kept only for pedigree/history access)
    // otherwise a transferred animal with stale isQuarantine/isInTreatment flags keeps showing up here
    // for the previous owner even though it's no longer theirs to manage.
    const quarantineList = allAnimalsRaw.filter(a => a.isQuarantine && !a.isViewOnly && (!inHealthEnclosure(a) || showHealthEnclosureAnimalsInLists));
    const treatmentList = allAnimalsRaw.filter(a => a.isInTreatment && !a.isQuarantine && !a.isViewOnly && (!inHealthEnclosure(a) || showHealthEnclosureAnimalsInLists));
    const allAnimals = allAnimalsRaw.filter(a => !a.isViewOnly);
    const activeMedicationsCount = treatmentList.reduce((sum, a) => sum + parseArrayField(a.medications).filter(m => !m.status || m.status === 'active').length, 0);
    // Entries needing action now: a medication dose is due, or a quarantine end date has been reached.
    const healthNeedsAttentionList = [
        ...treatmentList.flatMap(animal => parseArrayField(animal.medications)
            .filter(m => !m.status || m.status === 'active')
            .map(m => calcNextDose(m))
            .filter(next => next && next.getTime() <= Date.now())
            .map(() => ({ animal, reasonKey: 'medicationDoseDue' }))
        ).filter((item, idx, arr) => arr.findIndex(o => o.animal.id_public === item.animal.id_public) === idx),
        ...quarantineList.filter(a => a.quarantineDetails?.endDate && daysSince(a.quarantineDetails.endDate) >= 0).map(animal => ({ animal, reasonKey: 'quarantineEndDateReached' })),
        // A Concern/Critical derived health status is itself an actionable alert, regardless of quarantine/treatment state.
        ...allAnimals.filter(a => ['Concern', 'Critical'].includes(remapLegacyHealthStatus(a.healthStatusOverride || a.healthStatus)))
            .map(animal => ({ animal, reasonKey: 'healthStatus', status: remapLegacyHealthStatus(animal.healthStatusOverride || animal.healthStatus) })),
    ];
    const translateHealthAttentionReason = ({ reasonKey, status }) => reasonKey === 'healthStatus'
        ? t('animalHome.healthStatusReason', { status: t(`animalHome.healthStatuses.${HEALTH_STATUS_TRANSLATION_KEYS[status]}`, { defaultValue: status }) })
        : t(`animalHome.healthReasons.${reasonKey}`);

    const activeReproEventsByAnimal = useMemo(() => {
        const map = new Map();
        if (!litters || litters.length === 0) return map;

        const sortedLitters = [...litters].sort((a, b) => {
            const dateA = new Date(a.birthDate || a.pregnancyDate || a.matingDate || a.pairingDate || a.createdAt).getTime() || 0;
            const dateB = new Date(b.birthDate || b.pregnancyDate || b.matingDate || b.pairingDate || b.createdAt).getTime() || 0;
            return dateB - dateA;
        });

        sortedLitters.forEach(litter => {
            const hasBirth = !!litter.birthDate;
            // Born with an unknown birth date: its own class not nursing, mated, pregnant or planned
            const isBornUnknown = !!litter.birthDateUnknown && !hasBirth;
            // Nursing only ends once weaning is explicitly confirmed via the "Wean Today" action
            // recording/correcting a weaningDate value alone shouldn't close the litter.
            const isWeaned = !!litter.weaningConfirmed;
            const hasPregnancy = !!litter.pregnancyDate;
            const isClosed = litter.pregnancyLost || (hasBirth && isWeaned);
            const isNursing = hasBirth && !isWeaned && !isClosed;
            const isPregnant = hasPregnancy && !hasBirth && !isClosed && !isBornUnknown;
            // A planned mating only advances to "mating" via the explicit "Mated Today" action
            // (which clears isPlanned) a matingDate arriving on its own doesn't advance it.
            const isMated = !litter.isPlanned && !!litter.matingDate && !hasPregnancy && !hasBirth && !isClosed && !isBornUnknown;
            const isPlanned = litter.isPlanned && !hasPregnancy && !hasBirth && !isClosed && !isBornUnknown;

            let status = null;
            if (isNursing) status = 'nursing';
            else if (isPregnant) status = 'pregnant';
            else if (isMated) status = 'mating';
            else if (isPlanned) status = 'planned';

            if (status) {
                const litterInfo = {
                    status,
                    _litterId: litter._id,
                    matingDate: litter.matingDate || litter.pairingDate,
                    dueDate: litter.expectedDueDate,
                    birthDate: litter.birthDate,
                    weaningDate: litter.weaningDate,
                };

                if (litter.sireId_public && !map.has(litter.sireId_public)) {
                    map.set(litter.sireId_public, litterInfo);
                }
                if (litter.damId_public && !map.has(litter.damId_public)) {
                    map.set(litter.damId_public, litterInfo);
                }
            }
        });
        return map;
    }, [litters]);

    const mergeLitterData = useCallback((animal) => {
        const litterInfo = activeReproEventsByAnimal.get(animal.id_public) || {};
        return {
            ...animal,
            reproStatus: litterInfo.status,
            matingDate: litterInfo.matingDate,
            dueDate: litterInfo.dueDate,
            birthDate: litterInfo.birthDate,
            weaningDate: litterInfo.weaningDate,
            _litterId: litterInfo._litterId,
        };
    }, [activeReproEventsByAnimal]);

    const plannedMatingList = useMemo(() => allAnimals.filter(a => a.isPlannedMating && (showReproEnclosureAnimalsInLists || !inReproEnclosure(a))).map(mergeLitterData), [allAnimals, inReproEnclosure, mergeLitterData, showReproEnclosureAnimalsInLists]);
    const matingList = useMemo(() => allAnimals.filter(a => a.isInMating && (showReproEnclosureAnimalsInLists || !inReproEnclosure(a))).map(mergeLitterData), [allAnimals, inReproEnclosure, mergeLitterData, showReproEnclosureAnimalsInLists]);
    // Membership relies solely on the backend-authoritative flags (which apply the per-species
    // nursing cutoff) the locally-derived litterStatus above has no cutoff and would otherwise
    // keep long-past litters showing here forever, out of sync with the flag used for the status pill.
    const pregnantList = useMemo(() => allAnimals
        .filter(a => a.gender !== 'Male' && (showReproEnclosureAnimalsInLists || !inReproEnclosure(a)) && !!a.isPregnant)
        .map(mergeLitterData), [allAnimals, inReproEnclosure, mergeLitterData, showReproEnclosureAnimalsInLists]);
    const nursingList = useMemo(() => allAnimals
        .filter(a => a.gender !== 'Male' && (showReproEnclosureAnimalsInLists || !inReproEnclosure(a)) && !!a.isNursing)
        .map(mergeLitterData), [allAnimals, inReproEnclosure, mergeLitterData, showReproEnclosureAnimalsInLists]);
    const feedDue = allAnimals.filter(a => isFeedingDue(a.lastFedDate, a.feedingIntervalHours)); // This is for the Feeding management view
    const animalsWithAnimalTasks = allAnimals.filter(a => a.animalCareTasks?.length > 0); // For Scheduled Care management view
    const animalCareDue = feedDue.length + animalsWithAnimalTasks.reduce((sum, a) => sum + (a.animalCareTasks || []).filter(isTaskDue).length, 0);
    const reproTotal = matingList.length + pregnantList.length + nursingList.length;
    // Entries whose planned mating / due / weaning date lands on today. Checked directly against the
    // litter records rather than the derived isPlannedMating/isPregnant/isNursing flags, because those
    // flags auto-advance to the next stage (mating/closed) as soon as that same date is reached which
    // would otherwise make the animal disappear from plannedMatingList/nursingList before this alert fires.
    const reproNeedsAttentionList = useMemo(() => {
        const items = [];
        // Stages only advance via an explicit user action ("Mated Today"/confirm birth/"Wean
        // Today"), so a due date that passes without that click must keep alerting (>= 0), not
        // just fire once on the exact day (=== 0) and then silently disappear as "overdue".
        // dam.isNursing reflects only her most recent litter, so an older already-weaned litter
        // with a stale weaningDate must not be treated as "still nursing" just because she's
        // currently nursing a newer one track each dam's latest birth litter to gate on that.
        const latestBirthLitterIdByDam = new Map();
        (litters || []).forEach(litter => {
            if (!litter.birthDate || !litter.damId_public) return;
            const existing = latestBirthLitterIdByDam.get(litter.damId_public);
            if (!existing || new Date(litter.birthDate) > new Date(existing.birthDate)) {
                latestBirthLitterIdByDam.set(litter.damId_public, litter);
            }
        });
        (litters || []).forEach(litter => {
            const dam = litter.damId_public ? allAnimals.find(a => a.id_public === litter.damId_public) : null;
            const sire = litter.sireId_public ? allAnimals.find(a => a.id_public === litter.sireId_public) : null;

            if (litter.isPlanned && !litter.pregnancyDate && !litter.birthDate && litter.matingDate) {
                const days = daysSince(litter.matingDate);
                if (days !== null && days >= 0) {
                    [dam, sire].filter(Boolean).forEach(animal => items.push({ animal, reasonKey: 'plannedMatingDate', days, view: 'planned' }));
                }
            }
            if (litter.pregnancyDate && !litter.birthDate && !litter.pregnancyLost && litter.expectedDueDate && dam) {
                const days = daysSince(litter.expectedDueDate);
                if (days !== null && days >= 0) items.push({ animal: dam, reasonKey: 'dueDate', days, view: 'pregnant' });
            }
            // Skip litters already weaned/closed, and rely on the dam's isNursing flag when
            // available the backend auto-closes it past the species' maxNursingDays safety-net
            // cutoff (see utils/reproStatusSync.js), so a litter nobody marked "Wean Today" for
            // doesn't alert forever once it's well past any realistic nursing window.
            const isLatestBirthForDam = litter.damId_public && latestBirthLitterIdByDam.get(litter.damId_public)?._id === litter._id;
            const stillNursing = dam ? (!!dam.isNursing && isLatestBirthForDam) : (!litter.weaningConfirmed && !litter.pregnancyLost);
            if (litter.birthDate && litter.weaningDate && dam && stillNursing) {
                const days = daysSince(litter.weaningDate);
                if (days !== null && days >= 0) items.push({ animal: dam, reasonKey: 'weaningDate', days, view: 'nursing' });
            }
        });
        return items;
    }, [litters, allAnimals]);
    const translateReproductionAttentionReason = ({ reasonKey, days }) => {
        const label = t(`animalHome.reproductionReasons.${reasonKey}`);
        return days > 0
            ? t('animalHome.reproductionOverdue', { label, count: days })
            : t('animalHome.reproductionDueToday', { label });
    };
    const feedOk = allAnimals.filter(a => a.feedingIntervalHours && !isFeedingDue(a.lastFedDate, a.feedingIntervalHours));
    // Flatten Grooming/Special Care and Training schedules to one entry per assigned task per animal
    // each schedule is tracked/displayed completely separately (never merged), only shown when assigned.
    const groomingScheduleEntries = allAnimals.flatMap(a =>
        GROOMING_SCHEDULE_DEFS.filter(def => a[def.key]?.frequencyDays).map(def => ({ animal: a, ...def }))
    );
    const groomingScheduleDue = groomingScheduleEntries.filter(entry => isDue(entry.animal[entry.key]?.lastDoneDate, entry.animal[entry.key]?.frequencyDays));
    const groomingScheduleOk = groomingScheduleEntries.filter(entry => !isDue(entry.animal[entry.key]?.lastDoneDate, entry.animal[entry.key]?.frequencyDays));
    const trainingScheduleEntries = allAnimals.flatMap(a =>
        TRAINING_SCHEDULE_DEFS.filter(def => a[def.key]?.frequencyDays).map(def => ({ animal: a, ...def }))
    );
    const trainingScheduleDue = trainingScheduleEntries.filter(entry => isDue(entry.animal[entry.key]?.lastDoneDate, entry.animal[entry.key]?.frequencyDays));
    const trainingScheduleOk = trainingScheduleEntries.filter(entry => !isDue(entry.animal[entry.key]?.lastDoneDate, entry.animal[entry.key]?.frequencyDays));
    // Flatten Custom Animal Care tasks to one entry per task per animal, matching the Grooming/Training bar layout.
    const animalCareTaskEntries = animalsWithAnimalTasks.flatMap(a =>
        (a.animalCareTasks || []).map((task, taskIdx) => ({ animal: a, task, taskIdx }))
    );
    const animalCareTaskDue = animalCareTaskEntries.filter(entry => isDue(entry.task.lastDoneDate, entry.task.frequencyDays));
    const animalCareTaskOk = animalCareTaskEntries.filter(entry => !isDue(entry.task.lastDoneDate, entry.task.frequencyDays));
    const scheduledCareDueCount = animalCareTaskDue.length;
    // Unique-animal totals for the Feeding & Care StatCards (entries assigned, not due counts Needs Attention covers due).
    const feedingAssignedCount = feedDue.length + feedOk.length;
    const groomingAssignedCount = new Set(groomingScheduleEntries.map(entry => entry.animal.id_public)).size;
    const trainingAssignedCount = new Set(trainingScheduleEntries.map(entry => entry.animal.id_public)).size;
    const scheduledCareAssignedCount = animalsWithAnimalTasks.length;
    const feedingCareNeedsAttentionList = [
        ...feedDue.map(animal => ({ animal, reason: t('feedingCare.feedingDue') })),
        ...groomingScheduleDue.map(entry => ({ animal: entry.animal, reason: t('feedingCare.taskDue', { task: getScheduleDisplayLabel(entry) }) })),
        ...trainingScheduleDue.map(entry => ({ animal: entry.animal, reason: t('feedingCare.taskDue', { task: getScheduleDisplayLabel(entry) }) })),
        ...animalsWithAnimalTasks.flatMap(a => (a.animalCareTasks || [])
            .filter(task => isDue(task.lastDoneDate, task.frequencyDays))
            .map(task => ({ animal: a, reason: t('feedingCare.taskDue', { task: task.taskName }) }))
        ),
        // Standalone (not animal-linked) custom tasks no `animal`, keyed/clicked by task id instead.
        ...generalTaskDue.map(task => ({ animal: null, task, reason: t('feedingCare.taskDue', { task: task.taskName }) })),
    ];
    const soldList = soldTransferredRaw.filter(a => a.isViewOnly);
    const generalEnclosures = enclosures.filter(e => !e.purpose || e.purpose === 'general');
    const enclosureAnimalMap = {}; // { enclosureId: [animals] }
    // Enclosures view should never show transferred/archived/deceased animals as occupants.
    const housedAnimals = allAnimals.filter(a => !a.archived && !isDeadStatus(a.status));
    housedAnimals.forEach(a => {
        const key = a.enclosureId || 'unassigned';
        if (!enclosureAnimalMap[key]) enclosureAnimalMap[key] = [];
        enclosureAnimalMap[key].push(a);
    });
    const unassignedAnimals = enclosureAnimalMap['unassigned'] || [];


    // Check if any filters are active (different from defaults) uses appliedFilters for panel filters
    const hasActiveFilters = (
        statusFilter !== '' ||
        appliedNameFilter !== '' ||
        genderFilter !== '' ||
        speciesFilter !== '' ||
        categoryFilter !== '' ||
        statusFilterPregnant ||
        statusFilterNursing ||
        statusFilterMating ||
        publicFilter !== '' ||
        blFilter.length > 0
    );

    const handleClearFilters = () => {
        setStatusFilter('');
        setSearchInput('');
        setAppliedNameFilter('');
        setGenderFilter('');
        setSpeciesFilter('');
        setCategoryFilter('');
        setStatusFilterPregnant(false);
        setStatusFilterNursing(false);
        setStatusFilterMating(false);
        setOwnedFilterMode('owned'); // Reset to default 'owned'
        setPublicFilter('');
        setBlFilter([]);
    };
    
    const handleSearchInputChange = (e) => {
        setSearchInput(e.target.value);
    };

    const handleRefresh = async () => {
        try {
            setLoading(true);
            
            // Bust the module-level cache so fetchAnimals does a fresh API call
            _alCache = null;

            // Re-fetch the animal list from the server
            await fetchAnimals();
            await fetchAllAnimals();
        } catch (error) {
            console.error('Error refreshing:', error);
        } finally {
            setLoading(false);
        }
    };

    // Bulk-assigns a quarantine/isolation or treatment period to one or more animals at once
    // (see AssignHealthStatusModal), mirroring the per-animal archiving logic used by the
    // Health tab in AnimalFormModalV2 (starting a new period over a prior one archives it).
    const handleAssignHealthStatus = async (selectedIds, statusType, details, medication) => {
        setAssigningHealthStatus(true);
        const isQuarantineType = statusType === 'quarantine';

        const results = await Promise.allSettled(selectedIds.map(async (id_public) => {
            const animal = allAnimalsRaw.find(a => a.id_public === id_public);
            if (!animal) return;

            const patch = {};
            let updatedMedications = null;

            if (isQuarantineType) {
                const prevDetails = animal.quarantineDetails || { status: 'None', type: '', reason: '', startDate: '', endDate: '' };
                let history = animal.quarantineHistory || [];
                if (prevDetails.startDate && prevDetails.startDate !== details.startDate) {
                    history = [...history, prevDetails];
                }
                const newDetails = { status: details.status, type: details.type, reason: details.reason, startDate: details.startDate, endDate: details.endDate };
                patch.quarantineDetails = newDetails;
                patch.quarantineHistory = history;
                patch.isQuarantine = isStatusPeriodActive(newDetails);
            } else {
                // Treatment is defined entirely by the medication record (name, dose, reason,
                // start/stop date, interval, notes) \u2014 there's no separate treatmentDetails period.
                if (medication?.name?.trim()) {
                    const medicationRecord = {
                        id: Date.now().toString() + '-' + id_public,
                        name: medication.name.trim(),
                        dose: medication.dose || '',
                        reason: medication.reason || '',
                        notes: medication.notes || '',
                        startDate: medication.startDate || null,
                        stopDate: medication.stopDate || null,
                        intervalValue: medication.intervalValue ? Number(medication.intervalValue) : null,
                        intervalUnit: medication.intervalUnit || 'hours',
                        source: 'manual'
                    };
                    updatedMedications = [...parseArrayField(animal.medications), medicationRecord];
                    patch.medications = updatedMedications;
                }
                // isInTreatment is derived from active medications/critical conditions \u2014
                // recompute using the (possibly just-added) medication.
                patch.isInTreatment = computeIsInTreatment({
                    medications: updatedMedications !== null ? updatedMedications : animal.medications,
                    medicalConditions: animal.medicalConditions,
                });
            }

            setAllAnimalsRaw(prev => prev.map(a => a.id_public === id_public ? { ...a, ...patch } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public, ...patch } }));

            await apiClient.put(`/animals/${id_public}`, patch);
        }));

        setAssigningHealthStatus(false);
        setShowAssignHealthStatusModal(false);

        const failures = results.filter(r => r.status === 'rejected');
        if (failures.length > 0) {
            console.error('Failed to assign health status to some animals:', failures);
            showModalMessage(
                t('health.partialFailureTitle'),
                t('health.partialFailureMessage', {
                    succeeded: selectedIds.length - failures.length,
                    total: selectedIds.length,
                    failed: failures.length,
                })
            );
            fetchAllAnimals();
        }
    };

    const triggerSearch = () => {
        const term = searchInput.trim();
        if (!term) {
            // empty -> clear filter
            setAppliedNameFilter('');
            return;
        }
        if (term.length < 3) {
            showModalMessage('Search Info', 'Please enter at least 3 characters to search.');
            return;
        }
        setAppliedNameFilter(term);
    };

    const toggleBulkDeleteMode = (species) => {
        setBulkDeleteMode(prev => ({ ...prev, [species]: !prev[species] }));
        setSelectedAnimals(prev => ({ ...prev, [species]: [] }));
    };

    const toggleBulkArchiveMode = (species) => {
        setBulkArchiveMode(prev => ({ ...prev, [species]: !prev[species] }));
        setSelectedAnimals(prev => ({ ...prev, [species]: [] }));
    };

    const toggleBulkTransferMode = (species) => {
        setBulkTransferMode(prev => ({ ...prev, [species]: !prev[species] }));
        setSelectedAnimals(prev => ({ ...prev, [species]: [] }));
    };

    const toggleAnimalSelection = (species, animalId) => {
        setSelectedAnimals(prev => {
            const current = prev[species] || [];
            const updated = current.includes(animalId)
                ? current.filter(id => id !== animalId)
                : [...current, animalId];
            return { ...prev, [species]: updated };
        });
    };

    const toggleAnimalPrivacy = async (animalId, newPrivacyValue) => {
        // Update local state immediately for instant UI feedback
        const updatedAnimals = animals.map(animal => 
            animal.id_public === animalId 
                ? { ...animal, isDisplay: newPrivacyValue }
                : animal
        );
        setAnimals(updatedAnimals);
        window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animalId, isDisplay: newPrivacyValue } }));

        // Update database in the background
        try {
            const response = await fetch(`${API_BASE_URL}/animals/${animalId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ 
                    isDisplay: newPrivacyValue 
                })
            });

            if (!response.ok) {
                // Revert on failure
                const revertedAnimals = animals.map(animal => 
                    animal.id_public === animalId 
                        ? { ...animal, isDisplay: !newPrivacyValue }
                        : animal
                );
                setAnimals(revertedAnimals);
                showModalMessage(t('animalHome.error'), t('animalHome.failedToUpdatePrivacy'));
            }
        } catch (error) {
            console.error('Error updating privacy:', error);
            // Revert on error
            const revertedAnimals = animals.map(animal => 
                animal.id_public === animalId 
                    ? { ...animal, isDisplay: !newPrivacyValue }
                    : animal
            );
            setAnimals(revertedAnimals);
            showModalMessage(t('animalHome.error'), t('animalHome.failedToUpdatePrivacy'));
        }
    };

    const toggleAnimalOwned = async (animalId, newOwnedValue) => {
        // Update local state immediately for instant UI feedback
        const updatedAnimals = animals.map(animal => 
            animal.id_public === animalId 
                ? { ...animal, isOwned: newOwnedValue }
                : animal
        );
        setAnimals(updatedAnimals);
        window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animalId, isOwned: newOwnedValue } }));

        // Update database in the background
        try {
            const response = await fetch(`${API_BASE_URL}/animals/${animalId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ 
                    isOwned: newOwnedValue
                })
            });

            if (!response.ok) {
                // Revert on failure
                const revertedAnimals = animals.map(animal => 
                    animal.id_public === animalId 
                        ? { ...animal, isOwned: !newOwnedValue }
                        : animal
                );
                setAnimals(revertedAnimals);
                showModalMessage(t('animalHome.error'), t('animalHome.failedToUpdateOwned'));
            }
        } catch (error) {
            console.error('Error updating owned status:', error);
            // Revert on error
            const revertedAnimals = animals.map(animal => 
                animal.id_public === animalId 
                    ? { ...animal, isOwned: !newOwnedValue }
                    : animal
            );
            setAnimals(revertedAnimals);
            showModalMessage(t('animalHome.error'), t('animalHome.failedToUpdateOwned'));
        }
    };

    const toggleBulkPrivacy = async (species, makePublic) => {
        const speciesAnimals = groupedAnimals[species] || [];
        const animalIds = speciesAnimals.map(animal => animal.id_public);
        
        if (animalIds.length === 0) {
            showModalMessage(t('animalHome.noAnimalsTitle'), t('animalHome.noAnimalsForSpecies'));
            return;
        }

        const confirmChange = window.confirm(t(
            makePublic ? 'animalHome.confirmSpeciesMakePublic' : 'animalHome.confirmSpeciesMakePrivate',
            { count: animalIds.length, species: getSpeciesDisplayName(species) },
        ));
        if (!confirmChange) return;

        // Update local state immediately for instant UI feedback
        const updatedAnimals = animals.map(animal => 
            animalIds.includes(animal.id_public) 
                ? { ...animal, isDisplay: makePublic }
                : animal
        );
        setAnimals(updatedAnimals);
        setAllAnimalsRaw(prev => prev.map(animal =>
            animalIds.includes(animal.id_public)
                ? { ...animal, isDisplay: makePublic }
                : animal
        ));

        // Update database in the background
        let failedUpdates = 0;
        for (const animalId of animalIds) {
            try {
                await fetch(`${API_BASE_URL}/animals/${animalId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authToken}`
                    },
                    body: JSON.stringify({ 
                        isDisplay: makePublic 
                    })
                });
            } catch (error) {
                console.error(`Error updating animal ${animalId}:`, error);
                failedUpdates++;
            }
        }

        // Show notification if there were failures
        if (failedUpdates > 0) {
            showModalMessage(t('animalHome.partialSuccess'), t('animalHome.partialSyncFailure', { count: failedUpdates }));
        }
    };

    const toggleAllAnimalsPrivacy = async (makePublic) => {
        if (animals.length === 0) {
            showModalMessage(t('animalHome.noAnimalsTitle'), t('animalHome.noAnimalsFound'));
            return;
        }

        const confirmChange = window.confirm(t(makePublic ? 'animalHome.confirmMakePublic' : 'animalHome.confirmMakePrivate', { count: animals.length }));
        if (!confirmChange) return;

        // Update local state immediately for instant UI feedback
        const updatedAnimals = animals.map(animal => ({
            ...animal,
            isDisplay: makePublic
        }));
        setAnimals(updatedAnimals);
        setAllAnimalsRaw(prev => prev.map(animal => ({
            ...animal,
            isDisplay: makePublic
        })));

        // Update database in the background
        let failedUpdates = 0;
        for (const animal of animals) {
            try {
                await fetch(`${API_BASE_URL}/animals/${animal.id_public}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authToken}`
                    },
                    body: JSON.stringify({ 
                        isDisplay: makePublic 
                    })
                });
            } catch (error) {
                console.error(`Error updating animal ${animal.id_public}:`, error);
                failedUpdates++;
            }
        }

        // Show notification if there were failures
        if (failedUpdates > 0) {
            showModalMessage(t('animalHome.partialSuccess'), t('animalHome.partialSyncFailure', { count: failedUpdates }));
        }
    };

    const handleListToggle = (animalId) => {
        setListSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(animalId)) {
                next.delete(animalId);
            } else {
                next.add(animalId);
            }
            return next;
        });
    };

    const handleListSelectAll = (e) => {
        if (e.target.checked) {
            setListSelectedIds(new Set(displayedAnimalsForList
                .filter(animal => animal.isOwned !== false && !animal.pendingTransferId)
                .map(animal => animal.id_public)));
        } else {
            setListSelectedIds(new Set());
        }
    };

    const handleBulkDelete = async (species) => {
        const selectedIds = selectedAnimals[species] || [];
        if (selectedIds.length === 0) {
            showModalMessage(t('animalHome.noSelectionTitle'), t('animalHome.selectForDelete'));
            return;
        }

        const confirmDelete = window.confirm(t('animalHome.confirmDeleteSelected', { count: selectedIds.length }));
        if (!confirmDelete) return;

        try {
            setLoading(true);
            for (const id of selectedIds) {
                await apiClient.delete(`/animals/${id}`);
            }
            showModalMessage(t('animalHome.success'), t('animalHome.deleteSuccess', { count: selectedIds.length }));
            setBulkDeleteMode(prev => ({ ...prev, [species]: false }));
            setSelectedAnimals(prev => ({ ...prev, [species]: [] }));
            await fetchAnimals();
            await fetchAllAnimals();
        } catch (error) {
            console.error('Error deleting animals:', error);
            showModalMessage(t('animalHome.error'), t('animalHome.deleteFailure'));
        } finally {
            setLoading(false);
        }
    };

    const handleBulkArchive = async (species) => {
        const selectedIds = selectedAnimals[species] || [];
        if (selectedIds.length === 0) {
            showModalMessage(t('animalHome.noSelectionTitle'), t('animalHome.selectForArchive'));
            return;
        }

        const confirmArchive = window.confirm(t('animalHome.confirmArchiveSelected', { count: selectedIds.length }));
        if (!confirmArchive) return;

        try {
            setLoading(true);
            for (const id of selectedIds) {
                // Archive endpoint is a RESTful PUT with { archived: true } on the animal resource
                // itself there is no separate POST /:id/archive command endpoint on the backend.
                await apiClient.put(`/animals/${id}`, { archived: true });
            }
            window.dispatchEvent(new Event('animals-changed'));
            showModalMessage(t('animalHome.success'), t('animalHome.archiveSuccess', { count: selectedIds.length }));
            setBulkArchiveMode(prev => ({ ...prev, [species]: false }));
            setSelectedAnimals(prev => ({ ...prev, [species]: [] }));
            await fetchAnimals();
            await fetchAllAnimals();
        } catch (error) {
            console.error('Error archiving animals:', error);
            showModalMessage(t('animalHome.error'), t('animalHome.archiveFailure'));
        } finally {
            setLoading(false);
        }
    };

    const AnimalCard = ({ animal, onEditAnimal, species, isSelectable, isSelected, onToggleSelect, onTogglePrivacy, onToggleOwned, hideControls, hideBreedingLines, cardActions, statusSlot }) => {
        const birth = animal.birthDate ? formatDate(animal.birthDate) : '';
        const imgSrc = animal.imageUrl || animal.photoUrl || null;

        const handleClick = () => {
            if (isSelectable) {
                onToggleSelect(species, animal.id_public);
            } else {
                onViewAnimal(animal);
            }
        };

        return (
            <div className="w-full flex justify-center">
                    <div
                        onClick={handleClick}
                        className={`relative bg-white dark:bg-dark-card-bg rounded-xl shadow-sm w-full max-w-[165px] sm:max-w-[140px] md:max-w-[176px] h-64 md:h-72 flex flex-col items-center overflow-hidden cursor-pointer hover:shadow-md transition border-2 pt-3 ${isSelected ? 'border-red-500' : 'border-gray-300 dark:border-dark-text'}`}
                    >
                    {isSelectable && (
                        <div className="absolute top-2 left-2 z-10" onClick={(e) => e.stopPropagation()}>
                            <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => onToggleSelect(species, animal.id_public)}
                                className="w-5 h-5 cursor-pointer"
                            />
                        </div>
                    )}
                    {/* Transfer icon now lives in the status bar (see below), freeing the card's
                        top-left corner for the breeding line diamonds. */}

                    {/* Breeding line diamonds, absolute top-left of the card, stacked vertically so
                        they run down from the corner. The birthdate is centred and the gender icon
                        is top-right, so this corner is free; being absolute, it costs no card
                        height. */}
                    {!hideBreedingLines && (() => {
                        const assignedIds = Array.isArray(animalBreedingLines[animal.id_public]) ? animalBreedingLines[animal.id_public] : [];
                        const activeLines = sortLinesGradientFirst(hideRedundantLegacyLines(breedingLineDefs.filter(l => assignedIds.includes(l.id) && l.name && l.enabled !== false)));
                        if (activeLines.length === 0) return null;
                        return (
                            <div className="absolute top-2.5 left-1.5 z-10 flex flex-col items-start gap-0.5" onClick={(e) => e.stopPropagation()}>
                                {activeLines.map(l => (
                                    <span key={l.id} title={l.name} style={breedingLineTextStyle(l.color)} className="text-xs leading-none">{breedingLineGlyph(l.color)}</span>
                                ))}
                            </div>
                        );
                    })()}

                    {/* Birthdate, absolute and centred at the top of the card. It is out of flow, so
                        the row below is only a spacer that keeps the photo where it was - the
                        card's height is unchanged. */}
                    {birth && !isSelectable && (
                        <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 z-10 text-xs text-gray-600 dark:text-dark-text-secondary">
                            {birth}
                        </div>
                    )}

                    {/* Spacer reserving the birthdate's row. */}
                    <div className="w-full h-5 shrink-0" />

                    {/* Gender icon, absolute top-right. */}
                    {animal.gender && (
                        <div className="absolute top-2 right-2" title={GENDER_TRANSLATION_KEYS[animal.gender] ? t(`animalList.${GENDER_TRANSLATION_KEYS[animal.gender]}`) : animal.gender}>
                            {animal.gender === 'Male' ? <Mars size={16} strokeWidth={2.5} className="text-primary" /> : animal.gender === 'Female' ? <Venus size={16} strokeWidth={2.5} className="text-accent" /> : animal.gender === 'Intersex' ? <VenusAndMars size={16} strokeWidth={2.5} className="text-purple-500" /> : <Circle size={16} strokeWidth={2.5} className="text-gray-500 dark:text-dark-text-muted" />}
                        </div>
                    )}

                    {/* Photo. mt-0.5/mb-1 keep the vertical budget tight - the public card's mt-6
                        is dead space we no longer need because the birthdate is out of flow.
                        The tile is w-24 sm:w-28 md:w-32 to match the card's restored responsive
                        widths: a fixed w-32 (128px) plus the px-2 padding (16px) needs 144px and
                        would overflow the sm card's 140px max-width.
                        The band is h-24 rather than h-28 because it is a FIXED height: the tile
                        fills it exactly, and a landscape photo is letterboxed inside it, so the
                        slack shows up as white space above and below the image. A shorter band
                        means less of that dead area. mb-0.5 and the pill's -mt-1 close the rest
                        of the gap, and both are free - the card's total height is unchanged. */}
                    <div className="flex items-center justify-center w-full px-2 mt-0.5 mb-0.5 h-24 md:h-28">
                        {/* Grey tile is only the no-photo placeholder backdrop, as on the public
                            card; it is not drawn behind an actual image. */}
                        <div className={`relative w-24 sm:w-28 md:w-32 h-24 md:h-28 rounded-md flex items-center justify-center text-gray-400 dark:text-dark-text-muted ${imgSrc ? '' : 'bg-gray-100 dark:bg-dark-surface'}`}>
                            {imgSrc ? (
                                // Shrink-wrapped to the rendered (letterboxed) image size so the corner badge anchors to the actual photo edge instead of empty tile space.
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

                    {/* Info block: just the name, for now. flex-grow so it takes the card's spare
                        height, matching the public card, whose name block does the same. */}
                    <div className="w-full flex-grow min-h-0 flex flex-col justify-center">

                    {/* Name. Fixed height sized to exactly two lines (h-8 at text-xs, h-9 at
                        text-sm) with overflow-hidden, so a name that wraps - or a long name whose
                        flag emoji pushes it onto a second line - can never grow the card past
                        min-h-56. Without this the card height varied with the name length, which
                        is most visible in the Collections grid where long names sit side by side.
                        flex-1 keeps it soaking up spare height, and items-end keeps a one-line
                        name sitting just above the row below. */}
                        {/* text-center alone is not enough: AnimalNameWithFlag renders an inline-flex
                            box, so it aligns to the start of its line box. The wrapper carries
                            text-center so the name+flag box is centred as inline content. */}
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

                    {/* Edit is available when viewing full card; remove inline edit icon from dashboard cards */}

                    {/* Breeding line diamonds are absolute at the card's top-left corner (see above),
                        so they cost no card height here. */}
                    </div>

                    {/* Management action buttons slot */}
                    {cardActions && (
                        <div className="w-full px-1 pt-1 pb-1 border-t border-gray-100 flex flex-wrap gap-1 justify-center shrink-0" onClick={e => e.stopPropagation()}>
                            {cardActions}
                        </div>
                    )}
                    {/* Owned/Public toggles (left) and CTC ID (right). Sits directly above the
                        status bar, which carries the mt-auto that pushes the pair to the card's
                        bottom edge. */}
                    <div className="w-full px-2 pb-2 flex justify-between items-center shrink-0">
                        {/* Privacy and Owned toggles bottom-left */}
                        {!isSelectable && !hideControls && (
                            <div className="flex items-center gap-1">
                                {/* Owned toggle */}
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        e.preventDefault();
                                        onToggleOwned && onToggleOwned(animal.id_public, !animal.isOwned);
                                    }}
                                    className={`p-0.5 sm:p-1 rounded transition-colors ${
                                        animal.isOwned 
                                            ? 'bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50' 
                                            : 'bg-gray-100 dark:bg-dark-card-bg hover:bg-gray-200 dark:hover:bg-dark-border'
                                    }`}
                                    title={animal.isOwned ? t('animalHome.unownedAnimalTitle') : t('animalHome.ownedAnimalTitle')}
                                >
                                    {animal.isOwned ? (
                                        <Heart className="w-3 h-3 sm:w-4 sm:h-4 text-red-600 dark:text-red-400" />
                                    ) : (
                                        <HeartOff className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 dark:text-dark-text-muted" />
                                    )}
                                </button>
                                {/* Privacy toggle */}
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        e.preventDefault();
                                        onTogglePrivacy && onTogglePrivacy(animal.id_public, !animal.isDisplay);
                                    }}
                                    className={`p-0.5 sm:p-1 rounded transition-colors ${
                                        animal.isDisplay 
                                            ? 'bg-green-100 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-900/50' 
                                            : 'bg-gray-100 dark:bg-dark-card-bg hover:bg-gray-200 dark:hover:bg-dark-border'
                                    }`}
                                    title={animal.isDisplay ? t('animalHome.privateAnimalTitle') : t('animalHome.publicAnimalTitle')}
                                >
                                    {animal.isDisplay ? (
                                        <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-green-600 dark:text-green-400" />
                                    ) : (
                                        <EyeOff className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 dark:text-dark-text-muted" />
                                    )}
                                </button>
                            </div>
                        )}
                        {/* Spacer if no toggles */}
                        {(isSelectable || hideControls) && <div></div>}
                        {/* DNA icon (CTU2 only, ongoing check): rendered on every pass, so it
                            appears the moment an animal gains a Genetic Code and disappears when
                            it's cleared no extra wiring needed. As the middle child of this
                            justify-between row, it sits centred between the action toggles and
                            the CTC ID. */}
                        {userProfile?.id_public === 'CTU2' && !!(animal.geneticCode && animal.geneticCode.trim()) && (
                            <span className="flex items-center justify-center" title={t('animalHome.hasGeneticCode')}>
                                <Dna size={14} className="text-teal-600 dark:text-teal-400" />
                            </span>
                        )}
                        {/* Fixed-height, right-aligned CTC ID, matching the public card's
                            px-2 pb-2 / text-xs treatment. h-5 keeps the row the same height
                            whether or not the toggles to its left are shown. */}
                        <div className="h-5 flex items-center text-xs text-gray-500 dark:text-dark-text-muted">{animal.id_public}</div>
                    </div>
                    {/* Status bar row 1. Normally the reproductive state pill, but a caller can
                        pass statusSlot to take the row over instead - the Collections and Enclosures
                        views use it for their assign/unassign and remove actions, which previously
                        sit in a separate cardActions strip above the toggles. Either way it is the same fixed
                        h-6 row, so every card stays the same height. */}
                    {/* onClick stopPropagation: a caller-supplied statusSlot can hold an interactive
                        control (the Enclosures view puts an enclosure <select> here). Without this,
                        clicking it bubbles to the card's onClick and opens the animal instead. */}
                    <div className="w-full h-6 flex justify-center items-center bg-gray-100 dark:bg-dark-surface border-t border-gray-300 dark:border-dark-border shrink-0" onClick={e => e.stopPropagation()}>
                        {statusSlot || (() => {
                            // Determine reproductive state to display (prioritized)
                            let state = null;
                            if (animal.isPregnant) {
                                state = { label: t('animalList.pregnant'), color: 'bg-pink-100 dark:bg-pink-900/30 text-pink-800 dark:text-pink-300', icon: <ScanHeart size={14} className="fill-current" /> };
                            } else if (animal.isNursing) {
                                state = { label: t('animalList.nursing'), color: 'bg-violet-100 dark:bg-violet-900/30 text-violet-800 dark:text-violet-300', icon: <Droplet size={14} /> };
                            } else if (animal.isInMating) {
                                state = { label: t('animalList.inMating'), color: 'bg-sky-100 dark:bg-sky-900/30 text-sky-800 dark:text-sky-300', icon: <Hourglass size={14} /> };
                            } else if (animal.isPlannedMating) {
                                state = { label: t('animalList.plannedMating'), color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300', icon: <Calendar size={14} /> };
                            }
                            return state ? (
                                <span className={`text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap ${state.color}`}>
                                    {state.icon} {state.label}
                                </span>
                            ) : null;
                        })()}
                    </div>

                    {/* Status bar at bottom */}
                    {isDeadStatus(animal.status) ? (
                        <DeceasedBanner status={t(`animalList.${STATUS_TRANSLATION_KEYS[animal.status] || animal.status}`, { defaultValue: animal.status })} />
                    ) : (
                        <div className="w-full bg-gray-100 dark:bg-dark-surface py-1 text-center border-t border-gray-300 dark:border-dark-border mt-auto relative">
                            {/* Transfer icon on the left of the status bar. It was text-black,
                                which is invisible against this grey background in light mode, so
                                it now uses the same muted colour as the status text. */}
                            {animal.originalCreatorId && !isSelectable && (
                                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-600 dark:text-dark-text-secondary" title={t('animalHome.receivedAnimal')}>
                                    <ArrowLeftRight size={12} strokeWidth={2.5} />
                                </span>
                            )}
                            <div className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary">
                                {animal.status ? t(`animalList.${STATUS_TRANSLATION_KEYS[animal.status] || animal.status}`, { defaultValue: animal.status }) : t('animalList.unknown')}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // -- Activity log helpers -----------------------------------------------------
    const getActionColor = (action) => {
        if (!action) return 'bg-gray-300';
        if (action.includes('delete') || action.includes('failed')) return 'bg-red-400';
        if (action === 'animal_fed') return 'bg-green-400';
        if (action === 'reproduction_update') return 'bg-pink-400';
        if (action.includes('task_done')) return 'bg-amber-400';
        if (action.includes('assign') || action.includes('transfer')) return 'bg-purple-400';
        if (action.includes('create') || action.includes('login')) return 'bg-green-400';
        if (action.includes('update') || action.includes('change') || action.includes('upload')) return 'bg-blue-400';
        if (action.includes('visibility')) return 'bg-yellow-400';
        return 'bg-gray-400';
    };

    const getActionLabel = (action) => {
        const labels = {
            login: 'Logged in',
            logout: 'Logged out',
            password_change: 'Changed password',
            profile_update: 'Updated profile',
            profile_image_change: 'Changed profile image',
            privacy_settings_change: 'Changed privacy settings',
            animal_create: 'Added animal',
            animal_update: 'Updated animal',
            animal_delete: 'Deleted animal',
            animal_image_upload: 'Uploaded animal image',
            animal_image_delete: 'Deleted animal image',
            animal_visibility_change: 'Changed animal visibility',
            animal_transfer_initiate: 'Initiated animal transfer',
            animal_transfer_accept: 'Accepted animal transfer',
            animal_transfer_reject: 'Rejected animal transfer',
            litter_create: 'Created litter',
            litter_update: 'Updated litter',
            litter_delete: 'Deleted litter',
            message_send: 'Sent message',
            message_delete: 'Deleted message',
            report_submit: 'Submitted report',
            transaction_create: 'Created transaction',
            transaction_delete: 'Deleted transaction',
            // Management panel
            enclosure_create: 'Created enclosure',
            enclosure_update: 'Updated enclosure',
            enclosure_delete: 'Deleted enclosure',
            enclosure_assign: 'Assigned to enclosure',
            enclosure_unassign: 'Removed from enclosure',
            animal_fed: 'Marked as fed',
            care_task_done: 'Care task completed',
            enclosure_task_done: 'Cleaning task completed',
            reproduction_update: 'Reproductive status updated',
        };
        if (!action) return 'Unknown action';
        const key = action.replace(/_failed$/, '');
        const base = labels[key] || action.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        return action.endsWith('_failed') ? `${base} (failed)` : base;
    };

    const formatTimeAgo = (dateStr) => {
        if (!dateStr) return '';
        const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
        if (diff < 60) return `${diff}s ago`;
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
        return formatDateDisplay(dateStr);
    };

    // Fetch duplicates from API
    const fetchDuplicates = async () => {
        setDuplicatesLoading(true);
        try {
            const url = `/animals/duplicates`;
            console.log('[Duplicates] Fetching from:', url);
            console.log('[Duplicates] Auth token:', authToken ? 'Present' : 'Missing');
            const res = await apiClient.get(url);
            console.log('Duplicates response:', res.data);
            const groups = res.data.groups || [];
            
            // Validate that all animals have id_public
            groups.forEach((group, gIdx) => {
                if (!group.primary?.id_public) {
                    console.error(`Group ${gIdx} primary missing id_public:`, group.primary);
                }
                group.duplicates?.forEach((dup, dIdx) => {
                    if (!dup.animal?.id_public) {
                        console.error(`Group ${gIdx} duplicate ${dIdx} missing id_public:`, dup.animal);
                    }
                });
            });
            
            setDuplicateGroups(groups);
        } catch (err) {
            console.error('Failed to fetch duplicates:', err);
            console.error('Error response:', err.response);
            console.error('Error data:', err.response?.data);
            console.error('Error status:', err.response?.status);
            console.error('Error message:', err.response?.data?.message);
            showModalMessage('Error', err.response?.data?.message || 'Failed to load duplicates');
        } finally {
            setDuplicatesLoading(false);
        }
    };

    // -- Duplicates Screen --------------------------------------------------------
    const renderDuplicatesScreen = () => {

        const handleDismiss = async (id1, id2) => {
            // Validate IDs before proceeding
            if (!id1 || !id2) {
                showModalMessage('Error', 'Invalid animal IDs. Please refresh and try again.');
                console.error('Invalid IDs for dismiss:', { id1, id2 });
                return;
            }
            
            try {
                console.log('Dismissing duplicate pair:', { id1, id2 });
                await apiClient.post(`/animals/duplicates/dismiss`, 
                    { id1, id2 }
                );
                // Remove from UI
                setDuplicateGroups(prev => prev.map(group => ({
                    ...group,
                    duplicates: (group.duplicates || []).filter(d => 
                        !((group.primary.id_public === id1 && d.animal.id_public === id2) ||
                          (group.primary.id_public === id2 && d.animal.id_public === id1))
                    )
                })).filter(group => (group.duplicates || []).length > 0));
            } catch (err) {
                showModalMessage('Error', err.response?.data?.message || 'Failed to dismiss duplicate');
            }
        };

        const handleMerge = async (keepId, deleteId) => {
            // Validate IDs before proceeding
            if (!keepId || !deleteId) {
                showModalMessage('Error', 'Invalid animal IDs. Please refresh and try again.');
                console.error('Invalid IDs for merge:', { keepId, deleteId });
                return;
            }
            
            const keepAnimal = [...duplicateGroups.flatMap(g => [g.primary, ...((g.duplicates || []).map(d => d.animal))])].find(a => a.id_public === keepId);
            const deleteAnimal = [...duplicateGroups.flatMap(g => [g.primary, ...((g.duplicates || []).map(d => d.animal))])].find(a => a.id_public === deleteId);
            
            if (!keepAnimal || !deleteAnimal) {
                showModalMessage('Error', 'Could not find one or both animals. Please refresh and try again.');
                console.error('Animals not found:', { keepAnimal, deleteAnimal });
                return;
            }
            
            if (!window.confirm(`Merge "${deleteAnimal?.name}" into "${keepAnimal?.name}"? This will delete the duplicate and transfer all related data (logs, litters, offspring). This cannot be undone.`)) return;

            try {
                console.log('Merging animals:', { keepId, deleteId });
                const res = await apiClient.post(`/animals/duplicates/merge`,
                    { keepId, deleteId }
                );
                showModalMessage('Success', res.data.message || 'Animals merged successfully');
                // Remove merged pair from UI
                setDuplicateGroups(prev => prev.map(group => ({
                    ...group,
                    duplicates: (group.duplicates || []).filter(d => d.animal.id_public !== deleteId)
                })).filter(group => (group.duplicates || []).length > 0));
                // Refresh animal list
                fetchAnimals();
            } catch (err) {
                showModalMessage('Error', err.response?.data?.message || 'Failed to merge animals');
            }
        };

        const formatReasons = (reasons) => {
            if (!reasons) return 'Unknown reason';
            return (reasons || []).map(r => {
                if (r === 'exact_name') return 'Exact name match';
                if (r.startsWith('similar_name_')) return `Similar name (${r.split('_')[2]} match)`;
                if (r === 'same_birthdate_species') return 'Same birthdate & species';
                if (r === 'same_parents') return 'Same parents';
                return r;
            }).join(' • ');
        };

        return (
            <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => setShowDuplicatesScreen(false)}
                        className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-dark-text-secondary hover:text-gray-800 dark:hover:text-dark-text transition"
                    >
                        <ChevronLeft size={16} />
                        {animalView === 'list' ? 'Back to My Animals' : 'Back to Management'}
                    </button>
                    <button
                        onClick={fetchDuplicates}
                        disabled={duplicatesLoading}
                        className="flex items-center gap-1 text-xs text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text-secondary transition disabled:opacity-50"
                    >
                        <RefreshCw size={12} />
                        Refresh
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <Search size={18} className="text-amber-600 dark:text-amber-400" />
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">Find Duplicate Animals</h3>
                    <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-full">{duplicateGroups.length} group{duplicateGroups.length !== 1 ? 's' : ''}</span>
                </div>

                {duplicatesLoading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 size={32} className="animate-spin text-gray-400 dark:text-dark-text-muted" />
                    </div>
                ) : duplicateGroups.length === 0 ? (
                    <div className="text-center py-16 text-gray-400 dark:text-dark-text-muted">
                        <Sparkles size={48} className="text-gray-300 dark:text-dark-border mx-auto mb-3" />
                        <p className="text-sm font-medium">No duplicate animals found</p>
                        <p className="text-xs mt-1">Your collection looks clean!</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {duplicateGroups.map((group, gIdx) => (
                            <div key={gIdx} className="border border-amber-200 dark:border-amber-700/60 rounded-lg bg-amber-50/30 dark:bg-amber-900/10 p-4 space-y-3">
                                {(group.duplicates || []).map((dup, dIdx) => (
                                    <div key={dIdx} className="bg-white dark:bg-dark-card-bg rounded-lg border border-gray-200 dark:border-dark-border shadow-sm">
                                        <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-100 dark:border-amber-700/60 flex items-center justify-between">
                                            <div className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                                                {formatReasons(dup.reasons)}
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleDismiss(group.primary.id_public, dup.animal.id_public)}
                                                    className="text-xs px-2 py-1 bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover border border-gray-300 dark:border-dark-border text-gray-700 dark:text-dark-text-secondary rounded transition"
                                                >
                                                    Not a duplicate
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        const choice = window.confirm(`Which animal do you want to KEEP?\n\nOK = Keep "${group.primary.name}"\nCancel = Keep "${dup.animal.name}"`);
                                                        if (choice) {
                                                            handleMerge(group.primary.id_public, dup.animal.id_public);
                                                        } else {
                                                            handleMerge(dup.animal.id_public, group.primary.id_public);
                                                        }
                                                    }}
                                                    className="text-xs px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded transition"
                                                >
                                                    Merge
                                                </button>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-dark-border">
                                            {[group.primary, dup.animal].map((animal, aIdx) => (
                                                <div key={aIdx} className="p-3 space-y-2">
                                                    <div className="flex items-start gap-2">
                                                        <div className="w-12 h-12 bg-gray-100 dark:bg-dark-surface rounded overflow-hidden flex-shrink-0">
                                                            <AnimalImage src={animal.imageUrl || animal.photoUrl} alt={animal.name} className="w-full h-full object-cover" iconSize={20} />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-semibold text-gray-800 dark:text-dark-text text-sm truncate">{formatAnimalDisplayName(animal)}</p>
                                                            <p className="text-xs text-gray-500 dark:text-dark-text-muted">{animal.species} • {animal.gender || 'Unknown'}</p>
                                                            {animal.breederAssignedId && <p className="text-xs text-gray-400 dark:text-dark-text-muted">ID: {animal.breederAssignedId}</p>}
                                                        </div>
                                                    </div>
                                                    {animal.birthDate && (
                                                        <div className="text-xs text-gray-600 dark:text-dark-text-secondary">
                                                            <span className="text-gray-400 dark:text-dark-text-muted">Born:</span> {new Date(animal.birthDate).toLocaleDateString()}
                                                        </div>
                                                    )}
                                                    {(animal.sireId_public || animal.damId_public) && (
                                                        <div className="text-xs text-gray-600 dark:text-dark-text-secondary">
                                                            <span className="text-gray-400 dark:text-dark-text-muted">Parents:</span> {[animal.sireId_public, animal.damId_public].filter(Boolean).join(' • ')}
                                                        </div>
                                                    )}
                                                    <div className="text-xs"><span className="text-gray-400 dark:text-dark-text-muted">Status:</span> <span className={isDeadStatus(animal.status) ? 'text-gray-500 dark:text-dark-text-muted' : 'text-green-600 dark:text-green-400'}>{animal.status || 'N/A'}</span></div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    // -- Archive Screen -----------------------------------------------------------
    const renderArchiveScreen = () => {
        return (
            <ArchiveScreen
                onBack={() => setShowArchiveScreen(false)}
                soldOwnerFilter={soldOwnerFilter}
                setSoldOwnerFilter={setSoldOwnerFilter}
                collapsedMgmtSections={collapsedMgmtSections}
                setCollapsedMgmtSections={setCollapsedMgmtSections}
                navigate={navigate}
                authToken={authToken}
                API_BASE_URL={API_BASE_URL}
                showModalMessage={showModalMessage}
                fetchAnimals={fetchAnimals}
                MgmtAnimalCard={MgmtAnimalCard}
                SectionHeader={SectionHeader}
                userProfile={userProfile}
            />
        );
    };

    // -- Shared Management Components ------------------------------------------
    // All appearance fields that make up "Variety" same set as Tab 3 / Appearance section
    const VARIETY_KEYS = ['color', 'markings', 'earset', 'coat', 'eyeColor', 'carrierTraits', 'body'];
    const getAnimalVariety = (a) => VARIETY_KEYS.map(k => a[k]).filter(Boolean).join(' ');

    const MgmtAnimalCard = ({ animal, extras, middleContent }) => (
        <div
            className="flex items-center bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-border rounded-lg px-3 py-2 hover:bg-gray-50 dark:hover:bg-dark-surface-hover cursor-pointer gap-2"
            onClick={() => onViewAnimal && onViewAnimal(animal)}
        >
            <div className="flex items-center gap-2 flex-1 min-w-0 overflow-hidden">
                {animal.imageUrl ? (
                    <img src={animal.imageUrl} alt={animal.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-dark-surface flex items-center justify-center flex-shrink-0">
                        <Cat size={14} className="text-gray-400 dark:text-dark-text-muted" />
                    </div>
                )}
                <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">
                        <AnimalNameWithFlag
                            animal={animal}
                            wrapperClassName="inline-flex max-w-full items-center gap-1.5"
                            textClassName="truncate"
                            flagClassName="inline-block h-4 w-6 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden"
                        />
                    </div>
                    <div className="text-xs text-gray-500 dark:text-dark-text-secondary truncate">
                        {getSpeciesDisplayName(animal.species)}{animal.gender ? ` · ${animal.gender}` : ''}
                        {animal.dateOfBirth ? ` · ${formatDateShort(animal.dateOfBirth)}` : ''}
                    </div>
                    {(() => {
                        const variety = getAnimalVariety(animal);
                        const parts = [animal.status, variety].filter(Boolean);
                        return parts.length > 0 ? (
                            <div className="text-xs text-gray-400 dark:text-dark-text-muted truncate">{parts.join(' • ')}</div>
                        ) : null;
                    })()}
                </div>
                {middleContent && (
                    <div className="hidden sm:flex flex-1 min-w-0 justify-center px-2" title={middleContent}>
                        <span className="text-xs text-gray-500 dark:text-dark-text-secondary truncate max-w-full">{middleContent}</span>
                    </div>
                )}
            </div>
            {extras && <div className="shrink-0 flex items-center">{extras}</div>}
        </div>
    );

    const SectionHeader = ({ sectionKey, icon, title, count, bgClass, onClick, hideHeader }) => {
        const collapsed = collapsedMgmtSections[sectionKey] || false;
        if (hideHeader) return null;
        return (
            <div
                className={`relative flex items-center justify-between ${bgClass} px-3 py-2.5 sm:px-4 sm:py-3 border-b dark:border-dark-text-muted cursor-pointer`}
                onClick={onClick || (() => setCollapsedMgmtSections(prev => ({ ...prev, [sectionKey]: !prev[sectionKey] })))}
            >
                <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none">
                    {collapsed
                        ? <ChevronDown className="w-4 h-4 text-gray-400 dark:text-dark-text-muted" />
                        : <ChevronUp className="w-4 h-4 text-gray-400 dark:text-dark-text-muted" />}
                </div>
                <div className="flex items-center gap-2">
                    {icon}
                    <span className="font-semibold text-gray-800 dark:text-dark-text">{title}</span>
                    <span className="text-xs text-gray-500 dark:text-dark-text-secondary bg-white/70 dark:bg-black/20 px-2 py-0.5 rounded-full">{count}</span>
                </div>
                <div />
            </div>
        );
    };

    // -- Collections View ----------------------------------------------------------
    const renderCollectionsView = () => {
        // Use the same filtered list as the main "My Animals" view, but also exclude archived.
        const allOwnedAnimals = displayedAnimalsForList.filter(a => !a.archived);
        const enclosureMap = new Map(enclosures.map(e => [e._id, e.name]));
        return (
            <div className="space-y-4">
                {/* Collections Manager Header - button moved to filter bar */}

                {/* Collection Manager Panel */}
                {showCollectionManager && (
                    <div className="border border-gray-200 dark:border-dark-text-muted rounded-xl p-4 bg-gray-50 dark:bg-dark-card-bg space-y-3">
                        <div className="flex gap-2">
                            <div className="relative shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setShowNewCollectionPicker(v => !v)}
                                    className="p-2 h-full border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg flex items-center justify-center"
                                    style={{ color: newCollectionColor }}
                                    title={t('collections.chooseColorIcon')}
                                >
                                    {React.createElement(getCollectionIcon(newCollectionIcon), { size: 18 })}
                                </button>
                                {showNewCollectionPicker && (
                                    <div className="absolute left-0 top-11 z-30 bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-border rounded-lg shadow-lg p-3 w-64">
                                        <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary mb-1.5">{t('animalList.color')}</p>
                                        <div className="flex flex-wrap gap-1.5 mb-3">
                                            {COLLECTION_COLOR_OPTIONS.map(c => (
                                                <button key={c} type="button" onClick={() => setNewCollectionColor(c)}
                                                    className={`w-6 h-6 rounded-full border-2 ${newCollectionColor === c ? 'border-gray-800 dark:border-white' : 'border-transparent'}`}
                                                    style={{ backgroundColor: c }} title={c} />
                                            ))}
                                        </div>
                                        <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary mb-1.5">{t('animalList.icon')}</p>
                                        <div className="grid grid-cols-7 gap-1.5">
                                            {COLLECTION_ICON_OPTIONS.map(({ key, Icon, labelKey }) => (
                                                <button key={key} type="button" onClick={() => setNewCollectionIcon(key)}
                                                    className={`p-1.5 rounded-lg flex items-center justify-center ${newCollectionIcon === key ? 'bg-gray-200 dark:bg-dark-surface-hover' : 'hover:bg-gray-100 dark:hover:bg-dark-surface-hover'}`}
                                                    title={t(`animalList.${labelKey}`)}>
                                                    <Icon size={16} style={{ color: newCollectionColor }} />
                                                </button>
                                            ))}
                                        </div>
                                        <button type="button" onClick={() => setShowNewCollectionPicker(false)} className="mt-2 w-full text-xs px-2 py-1 bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary rounded-lg">{t('animalList.done')}</button>
                                    </div>
                                )}
                            </div>
                            <input
                                type="text"
                                placeholder={t('collections.newNamePlaceholder')}
                                value={newCollectionName}
                                onChange={e => setNewCollectionName(e.target.value)}
                                onKeyPress={e => { if (e.key === 'Enter' && newCollectionName.trim()) { createCollection(newCollectionName, newCollectionColor, newCollectionIcon); setNewCollectionName(''); setNewCollectionColor(DEFAULT_COLLECTION_COLOR); setNewCollectionIcon('folder'); setShowNewCollectionPicker(false); } }}
                                className="flex-grow p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted focus:ring-primary focus:border-primary"
                            />
                            <button
                                onClick={() => { createCollection(newCollectionName, newCollectionColor, newCollectionIcon); setNewCollectionName(''); setNewCollectionColor(DEFAULT_COLLECTION_COLOR); setNewCollectionIcon('folder'); setShowNewCollectionPicker(false); }}
                                disabled={!newCollectionName.trim()}
                                className="px-3 py-2 bg-accent hover:bg-accent/90 text-white text-sm font-semibold rounded-lg transition disabled:opacity-50"
                            >
                                {t('collections.create')}
                            </button>
                        </div>
                        {userCollections.length > 0 ? (
                            <ul className="space-y-1.5">
                                {userCollections.map(col => (
                                    <li key={col.id} className="flex items-center gap-2">
                                        {renamingCollectionId === col.id ? (
                                            <>
                                                <input
                                                    type="text"
                                                    value={renamingCollectionName}
                                                    onChange={e => setRenamingCollectionName(e.target.value)}
                                                    onKeyPress={e => { if (e.key === 'Enter') { renameCollection(col.id, renamingCollectionName); setRenamingCollectionId(null); } }}
                                                    className="flex-grow p-1.5 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text"
                                                    autoFocus
                                                />
                                                <button onClick={() => { renameCollection(col.id, renamingCollectionName); setRenamingCollectionId(null); }} className="text-xs px-2 py-1 bg-primary dark:bg-dark-primary text-black rounded-lg">{t('collections.save')}</button>
                                                <button onClick={() => setRenamingCollectionId(null)} className="text-xs px-2 py-1 bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary text-gray-700 dark:text-dark-text-secondary rounded-lg">{t('animalList.cancel')}</button>
                                            </>
                                        ) : (
                                            <>
                                                <div className="relative shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => setStylingCollectionId(prev => prev === col.id ? null : col.id)}
                                                        className="p-1.5 border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg flex items-center justify-center"
                                                        style={{ color: col.color || DEFAULT_COLLECTION_COLOR }}
                                                        title={t('collections.changeColorIcon')}
                                                    >
                                                        {React.createElement(getCollectionIcon(col.icon), { size: 15 })}
                                                    </button>
                                                    {stylingCollectionId === col.id && (
                                                        <div className="absolute left-0 top-9 z-30 bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-border rounded-lg shadow-lg p-3 w-64">
                                                            <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary mb-1.5">{t('animalList.color')}</p>
                                                            <div className="flex flex-wrap gap-1.5 mb-3">
                                                                {COLLECTION_COLOR_OPTIONS.map(c => (
                                                                    <button key={c} type="button" onClick={() => updateCollectionStyle(col.id, { color: c })}
                                                                        className={`w-6 h-6 rounded-full border-2 ${(col.color || DEFAULT_COLLECTION_COLOR) === c ? 'border-gray-800 dark:border-white' : 'border-transparent'}`}
                                                                        style={{ backgroundColor: c }} title={c} />
                                                                ))}
                                                            </div>
                                                            <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary mb-1.5">{t('animalList.icon')}</p>
                                                            <div className="grid grid-cols-7 gap-1.5">
                                                                {COLLECTION_ICON_OPTIONS.map(({ key, Icon, labelKey }) => (
                                                                    <button key={key} type="button" onClick={() => updateCollectionStyle(col.id, { icon: key })}
                                                                        className={`p-1.5 rounded-lg flex items-center justify-center ${(col.icon || 'folder') === key ? 'bg-gray-200 dark:bg-dark-surface-hover' : 'hover:bg-gray-100 dark:hover:bg-dark-surface-hover'}`}
                                                                        title={t(`animalList.${labelKey}`)}>
                                                                        <Icon size={16} style={{ color: col.color || DEFAULT_COLLECTION_COLOR }} />
                                                                    </button>
                                                                ))}
                                                            </div>
                                                            <button type="button" onClick={() => setStylingCollectionId(null)} className="mt-2 w-full text-xs px-2 py-1 bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary rounded-lg">{t('animalList.done')}</button>
                                                        </div>
                                                    )}
                                                </div>
                                                <span className="flex-grow text-sm font-medium text-gray-700 dark:text-dark-text">{col.name}</span>
                                                <span className="text-xs text-gray-400 dark:text-dark-text-muted">{t('collections.animalCount', { count: Object.values(animalCollections).filter(ids => Array.isArray(ids) && ids.includes(col.id)).length })}</span>
                                                <button onClick={() => { setRenamingCollectionId(col.id); setRenamingCollectionName(col.name); }} className="text-xs px-2 py-1 bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-700 dark:text-dark-text-secondary rounded-lg">{t('collections.rename')}</button>
                                                <button
                                                    type="button"
                                                    onClick={event => {
                                                        event.stopPropagation();
                                                        deleteCollection(col.id);
                                                    }}
                                                    aria-label={t('collections.deleteNamed', { name: col.name })}
                                                    className="text-xs px-2 py-1 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-lg"
                                                >
                                                    {t('animalList.delete')}
                                                </button>
                                            </>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-gray-500 dark:text-dark-text-muted text-center py-2">{t('collections.noCollections')}</p>
                        )}
                    </div>
                )}

                {loading && allOwnedAnimals.length === 0 && (
                    <div className="text-center py-8 text-gray-500 dark:text-dark-text-muted">
                        <Loader2 size={24} className="animate-spin mx-auto mb-2" />
                        Loading animals…
                    </div>
                )}

                {/* Empty state: no collections created yet */}
                {!loading && userCollections.length === 0 && (
                    <div className="text-center p-10 bg-gray-50 dark:bg-dark-surface rounded-xl border border-dashed border-gray-300 dark:border-dark-border">
                        <FolderOpen size={40} className="text-gray-300 dark:text-dark-border mx-auto mb-3" />
                        <p className="text-lg font-semibold text-gray-600 dark:text-dark-text-secondary mb-1">{t('collections.noCollectionsTitle')}</p>
                        <p className="text-sm text-gray-500 dark:text-dark-text-muted mb-4">{t('collections.noCollectionsDescription')}</p>
                        <button onClick={() => setShowCollectionManager(true)} className="px-4 py-2 bg-accent hover:bg-accent/90 text-white text-sm font-semibold rounded-lg transition">
                            {t('collections.createFirst')}
                        </button>
                    </div>
                )}

                {/* Collection sections */}
                {userCollections.length > 0 && (
                    <>
                        {userCollections.map(col => {
                            const colAnimals = allOwnedAnimals.filter(a => (animalCollections[a.id_public] || []).includes(col.id));
                            const isColCollapsed = collapsedCollections[col.id] || false;
                            return (
                                <div key={col.id} className="border border-gray-200 dark:border-dark-text-muted rounded-xl overflow-hidden shadow-sm">
                                    <div
                                        className="flex items-center justify-between bg-gray-100 dark:bg-dark-card-bg px-4 py-2.5 border-b dark:border-dark-text-muted cursor-pointer"
                                        onClick={() => setCollapsedCollections(prev => ({ ...prev, [col.id]: !prev[col.id] }))}
                                    >
                                        <div className="flex items-center gap-2">
                                            {React.createElement(getCollectionIcon(col.icon), { size: 16, style: { color: col.color || DEFAULT_COLLECTION_COLOR } })}
                                            <span className="font-bold text-gray-700 dark:text-dark-text">{col.name} ({t('collections.animalCount', { count: colAnimals.length })})</span>
                                        </div>
                                        {isColCollapsed ? <ChevronDown size={16} className="text-gray-400 dark:text-dark-text-muted" /> : <ChevronUp size={16} className="text-gray-400 dark:text-dark-text-muted" />}
                                    </div>
                                    {!isColCollapsed && (
                                        <div className="p-1.5 sm:p-4">
                                            {colAnimals.length === 0 ? (
                                                <p className="text-sm text-gray-400 dark:text-dark-text-muted text-center py-4">{t('collections.noAnimalsInCollection')}</p>
                                            ) : collectionsViewMode === 'cards' ? (
                                                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4">
                                                    {colAnimals.map(animal => (
                                                        <div key={animal.id_public} className="relative">
                                                            <AnimalCard animal={animal} onEditAnimal={onEditAnimal} species={animal.species} isSelectable={false} isSelected={false} onToggleSelect={() => {}} onTogglePrivacy={toggleAnimalPrivacy} onToggleOwned={toggleAnimalOwned}
                                                                statusSlot={
                                                                    <button onClick={e => { e.stopPropagation(); removeAnimalFromCollection(animal.id_public, col.id); }}
                                                                        className="text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full border border-red-200 dark:border-red-700/60 text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30"
                                                                        title={t('collections.removeFromCollection')}
                                                                        aria-label={t('collections.removeNamedAnimal', { name: animal.name || t('collections.unnamedAnimal') })}
                                                                    >
                                                                        {t('enclosures.remove')}
                                                                    </button>
                                                                }
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="overflow-x-auto">
                                                    <table className="min-w-full text-xs divide-y divide-gray-200 dark:divide-dark-border">
                                                        <thead className="bg-gray-50 dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-secondary uppercase text-[10px]">
                                                            <tr>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.animal')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalList.species')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.variety')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.enclosure')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.lifeStage')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalList.status')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.health')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.birthdateAge')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.lines')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.tags')}</th>
                                                                <th className="px-3 py-2 text-right w-12"></th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                                                            {colAnimals.map(animal => {
                                                                const ageStr = calculateBreedingAge(animal.birthDate, animal.deceasedDate);
                                                                const varietyStr = [animal.color, animal.coat, animal.earset, animal.markings, animal.eyeColor, animal.body].filter(Boolean).join(' ') || '✗';
                                                                const lifeStageKey = LIFE_STAGE_TRANSLATION_KEYS[animal.lifeStage];
                                                                const statusKey = STATUS_TRANSLATION_KEYS[animal.status];
                                                                const assignedIds = animalBreedingLines[animal.id_public] || [];
                                                                const activeLines = sortLinesGradientFirst(hideRedundantLegacyLines(breedingLineDefs.filter(l => assignedIds.includes(l.id) && l.name && l.enabled !== false)));
                                                                return (
                                                                    <tr key={animal.id_public} className="hover:bg-gray-50 dark:hover:bg-dark-surface-hover cursor-pointer" onClick={() => onViewAnimal(animal)}>
                                                                        <td className="px-3 py-1.5"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-md bg-gray-100 dark:bg-dark-card-bg flex-shrink-0 overflow-hidden"><AnimalImage src={animal.imageUrl || animal.photoUrl} alt={animal.name} iconSize={20} /></div><div><div className="font-medium text-gray-800 dark:text-dark-text flex items-center gap-1.5 text-sm"><AnimalNameWithFlag animal={animal} wrapperClassName="inline-flex max-w-full items-center gap-1.5" textClassName="truncate" flagClassName="inline-block h-4 w-6 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden" />{animal.gender === 'Male' ? <Mars className="w-3.5 h-3.5 text-primary" /> : animal.gender === 'Female' ? <Venus className="w-3.5 h-3.5 text-accent" /> : animal.gender === 'Intersex' ? <VenusAndMars className="w-3.5 h-3.5 text-purple-500" /> : null}</div><div className="text-xs text-gray-500 dark:text-dark-text-muted font-mono">{animal.id_public}</div></div></div></td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text"><div>{animal.species || '•'}</div>{getSpeciesLatinName(animal.species) && <div className="text-xs text-gray-400 dark:text-dark-text-muted">{getSpeciesLatinName(animal.species)}</div>}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text"><div>{varietyStr}</div>{animal.geneticCode && <div className="text-xs text-gray-400 dark:text-dark-text-muted font-mono">{animal.species === 'Ball Python' ? getBallPythonDisplayPhenotype(animal.geneticCode, animal.possibleHets) : animal.geneticCode}</div>}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text">{animal.enclosureId ? enclosureMap.get(animal.enclosureId) || 'N/A' : '•'}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text">{lifeStageKey ? t(`animalHome.lifeStages.${lifeStageKey}`) : animal.lifeStage || '•'}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text text-xs">{statusKey ? t(`animalList.${statusKey}`) : animal.status || '•'}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text text-xs">{renderHealthColumnCell(animal, t)}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text whitespace-nowrap"><div>{formatLocalDate(animal.birthDate)}</div><div className="text-xs text-gray-400 dark:text-dark-text-muted">{ageStr}</div></td>
                                                                        <td className="px-3 py-1.5">{activeLines.length > 0 ? (<div className="flex flex-wrap gap-1">{activeLines.map(l => (<span key={l.id} title={l.name} style={breedingLineTextStyle(l.color)} className="text-lg leading-none">{breedingLineGlyph(l.color)}</span>))}</div>) : <span className="text-gray-600 dark:text-dark-text">•</span>}</td>
                                                                        <td className="px-3 py-1.5 text-gray-500 dark:text-dark-text">{(animal.tags && animal.tags.length > 0) ? animal.tags.join(', ') : '•'}</td>
                                                                        <td className="px-3 py-1.5 text-right">
                                                                            <button onClick={e => { e.stopPropagation(); removeAnimalFromCollection(animal.id_public, col.id); }} className="bg-white dark:bg-dark-card-bg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 hover:text-red-600 rounded-full p-1.5 shadow-sm border border-gray-200 dark:border-dark-text-muted" title={t('collections.removeFromCollection')} aria-label={t('collections.removeFromCollection')}><X size={16} /></button>
                                                                        </td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {/* Uncategorized section */}
                        {(() => {
                            const validCollectionIds = new Set(userCollections.map(c => c.id));
                            const uncategorized = allOwnedAnimals.filter(a => {
                                const assigned = (animalCollections[a.id_public] || []).filter(cid => validCollectionIds.has(cid));
                                return assigned.length === 0;
                            });
                            if (uncategorized.length === 0) return null;
                            const isUncatCollapsed = collapsedCollections['__uncategorized'] || false;
                            return (
                                <div className="border border-dashed border-gray-300 dark:border-dark-text-muted rounded-xl">
                                    <div
                                        className="flex items-center justify-between bg-gray-50 dark:bg-dark-card-bg px-4 py-2.5 border-b dark:border-dark-text-muted cursor-pointer"
                                        onClick={() => setCollapsedCollections(prev => ({ ...prev, __uncategorized: !prev.__uncategorized }))}
                                    >
                                        <div className="flex items-center gap-2">
                                            <FolderOpen size={16} className="text-gray-400 dark:text-dark-text-muted" />
                                            <span className="font-semibold text-gray-500 dark:text-dark-text-secondary">{t('collections.uncategorizedCount', { count: uncategorized.length })}</span>
                                        </div>
                                        {isUncatCollapsed ? <ChevronDown size={16} className="text-gray-400 dark:text-dark-text-muted" /> : <ChevronUp size={16} className="text-gray-400 dark:text-dark-text-muted" />}
                                    </div>
                                    {!isUncatCollapsed && (
                                        <div className="p-1.5 sm:p-4">
                                            {collectionsViewMode === 'cards' ? (
                                                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4">
                                                    {uncategorized.map(animal => (
                                                        <div key={animal.id_public} className="relative" onClick={e => { if (assigningCollectionAnimalId === animal.id_public) e.stopPropagation(); }}>
                                                            <div className="absolute inset-0 bg-gray-400/20 rounded-xl z-10 pointer-events-none" />
                                                            <AnimalCard animal={animal} onEditAnimal={onEditAnimal} species={animal.species} isSelectable={false} isSelected={false} onToggleSelect={() => {}} onTogglePrivacy={toggleAnimalPrivacy} onToggleOwned={toggleAnimalOwned}
                                                                statusSlot={
                                                                    <button onClick={e => { e.stopPropagation(); setAssigningCollectionAnimalId(prev => prev === animal.id_public ? null : animal.id_public); }}
                                                                        className="text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-700/60 text-amber-600 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/30"
                                                                        title={t('collections.addToCollection')}
                                                                    >
                                                                        {t('collections.assign')}
                                                                    </button>
                                                                }
                                                            />
                                                            {/* The collection picker stays anchored to the card (not the button),
                                                                so moving the trigger into the card's status row doesn't
                                                                drag the dropdown with it. It opens upward from the
                                                                bottom-left of the card, clear of the status bar. */}
                                                            {assigningCollectionAnimalId === animal.id_public && (
                                                                <div className="absolute left-1 bottom-12 bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-border rounded-lg shadow-lg p-2 min-w-[150px] z-30" onClick={e => e.stopPropagation()}>
                                                                    <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary mb-1.5">{t('collections.addToCollection')}</p>
                                                                    {userCollections.map(col => (<button key={col.id} onClick={() => { assignAnimalToCollection(animal.id_public, col.id); setAssigningCollectionAnimalId(null); }} className="w-full text-left text-xs px-2 py-1 hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded flex items-center gap-1.5 text-gray-700 dark:text-dark-text-secondary">{React.createElement(getCollectionIcon(col.icon), { size: 11, style: { color: col.color || DEFAULT_COLLECTION_COLOR } })} {col.name}</button>))}
                                                                    <button onClick={() => setAssigningCollectionAnimalId(null)} className="w-full text-left text-xs px-2 py-1 hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded text-gray-400 dark:text-dark-text-muted mt-1">{t('animalList.cancel')}</button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="overflow-x-auto">
                                                    <table className="min-w-full text-xs divide-y divide-gray-200 dark:divide-dark-border">
                                                        <thead className="bg-gray-50 dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-secondary uppercase text-[10px]">
                                                            <tr>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.animal')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalList.species')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.variety')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.enclosure')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.lifeStage')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalList.status')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.health')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.birthdateAge')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.lines')}</th>
                                                                <th className="px-3 py-2 text-left font-semibold">{t('animalHome.tags')}</th>
                                                                <th className="px-3 py-2 text-right w-12"></th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                                                            {uncategorized.map(animal => {
                                                                const ageStr = calculateBreedingAge(animal.birthDate, animal.deceasedDate);
                                                                const varietyStr = [animal.color, animal.coat, animal.earset, animal.markings, animal.eyeColor, animal.body].filter(Boolean).join(' ') || '•';
                                                                const lifeStageKey = LIFE_STAGE_TRANSLATION_KEYS[animal.lifeStage];
                                                                const statusKey = STATUS_TRANSLATION_KEYS[animal.status];
                                                                const assignedIds = animalBreedingLines[animal.id_public] || [];
                                                                const activeLines = sortLinesGradientFirst(hideRedundantLegacyLines(breedingLineDefs.filter(l => assignedIds.includes(l.id) && l.name && l.enabled !== false)));
                                                                return (
                                                                    <tr key={animal.id_public} className="hover:bg-gray-50 dark:hover:bg-dark-surface-hover cursor-pointer" onClick={() => onViewAnimal(animal)}>
                                                                        <td className="px-3 py-1.5"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-md bg-gray-100 dark:bg-dark-card-bg flex-shrink-0 overflow-hidden"><AnimalImage src={animal.imageUrl || animal.photoUrl} alt={animal.name} iconSize={20} /></div><div><div className="font-medium text-gray-800 dark:text-dark-text flex items-center gap-1.5 text-sm"><AnimalNameWithFlag animal={animal} wrapperClassName="inline-flex max-w-full items-center gap-1.5" textClassName="truncate" flagClassName="inline-block h-4 w-6 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden" />{animal.gender === 'Male' ? <Mars className="w-3.5 h-3.5 text-primary" /> : animal.gender === 'Female' ? <Venus className="w-3.5 h-3.5 text-accent" /> : animal.gender === 'Intersex' ? <VenusAndMars className="w-3.5 h-3.5 text-purple-500" /> : null}</div><div className="text-xs text-gray-500 dark:text-dark-text-muted font-mono">{animal.id_public}</div></div></div></td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text"><div>{animal.species || '•'}</div>{getSpeciesLatinName(animal.species) && <div className="text-xs text-gray-400 dark:text-dark-text-muted">{getSpeciesLatinName(animal.species)}</div>}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text"><div>{varietyStr}</div>{animal.geneticCode && <div className="text-xs text-gray-400 dark:text-dark-text-muted font-mono">{animal.species === 'Ball Python' ? getBallPythonDisplayPhenotype(animal.geneticCode, animal.possibleHets) : animal.geneticCode}</div>}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text">{animal.enclosureId ? enclosureMap.get(animal.enclosureId) || 'N/A' : '•'}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text">{lifeStageKey ? t(`animalHome.lifeStages.${lifeStageKey}`) : animal.lifeStage || '•'}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text text-xs">{statusKey ? t(`animalList.${statusKey}`) : animal.status || '•'}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text text-xs">{renderHealthColumnCell(animal, t)}</td>
                                                                        <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text whitespace-nowrap"><div>{formatLocalDate(animal.birthDate)}</div><div className="text-xs text-gray-400 dark:text-dark-text-muted">{ageStr}</div></td>
                                                                        <td className="px-3 py-1.5">{activeLines.length > 0 ? (<div className="flex flex-wrap gap-1">{activeLines.map(l => (<span key={l.id} title={l.name} style={breedingLineTextStyle(l.color)} className="text-lg leading-none">{breedingLineGlyph(l.color)}</span>))}</div>) : <span className="text-gray-600 dark:text-dark-text">•</span>}</td>
                                                                        <td className="px-3 py-1.5 text-gray-500 dark:text-dark-text">{(animal.tags && animal.tags.length > 0) ? animal.tags.join(', ') : '•'}</td>
                                                                        <td className="px-3 py-1.5 text-right"><div className="relative inline-block text-left"><button aria-label={t('collections.addToThisCollection')} onClick={e => { e.stopPropagation(); setAssigningCollectionAnimalId(prev => prev === animal.id_public ? null : animal.id_public); }} className="p-1 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"><Plus size={16} /></button>{assigningCollectionAnimalId === animal.id_public && (<div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-dark-card-bg ring-1 ring-black dark:ring-dark-text-muted ring-opacity-5 z-30" onClick={e => e.stopPropagation()}><div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu"><p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary px-3 py-1">{t('collections.addToCollection')}</p>{userCollections.map(col => (<button key={col.id} onClick={() => { assignAnimalToCollection(animal.id_public, col.id); setAssigningCollectionAnimalId(null); }} className="w-full text-left text-xs px-3 py-2 hover:bg-gray-100 dark:hover:bg-dark-surface-hover flex items-center gap-1.5 text-gray-700 dark:text-dark-text">{React.createElement(getCollectionIcon(col.icon), { size: 11, style: { color: col.color || DEFAULT_COLLECTION_COLOR } })} {col.name}</button>))}</div></div>)}</div></td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })()}
                    </>
                )}
            </div>
        );
    };

    const StatCard = ({ icon, label, value, colorClass, onClick, hasDropdown, isDropdownOpen, onDropdownToggle, hideOnMobile = false }) => {
        // Icon is passed in pre-sized (size={32}); strip that so the responsive w/h classes below can take over on mobile.
        // Both modes get the same compact treatment on a phone (value over label, 48px tall)
        // the old Full card was 72px there and ate the screen. From sm up they diverge: Lite
        // stays a 36px single-line pill, Full keeps its larger card.
        const isInlinePill = isLite;                // compact layout from sm up, Lite only
        const responsiveIcon = React.isValidElement(icon)
            ? React.cloneElement(icon, {
                size: undefined,
                className: `${icon.props.className || ''} w-4 h-4 sm:w-6 sm:h-6 lg:w-8 lg:h-8 shrink-0`.trim(),
            })
            : icon;
        return (
            <div
                className={`${hideOnMobile ? 'hidden sm:flex ' : ''}relative flex flex-row items-center rounded-xl shadow-sm transition-all duration-200 ${onClick || onDropdownToggle ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''} ${isInlinePill
                    ? 'h-[48px] px-2 py-1 gap-1.5 sm:h-[36px] sm:px-2 sm:py-1 sm:gap-1.5'
                    : 'h-[48px] px-2 py-1 gap-1.5 sm:h-[104px] sm:p-4 sm:gap-0'} ${colorClass}`}
                onClick={onClick || (onDropdownToggle ? () => onDropdownToggle() : undefined)}
            >
                {responsiveIcon}
                {/* Icon stays left at every width; only the text next to it stacks on a phone
                    (value over label) to keep the card short. sm:flex-none lets it size to
                    content again in Full's wider card. */}
                <div className="flex flex-col min-w-0 flex-1 sm:flex-none sm:ml-2.5 lg:ml-4 leading-tight">
                    <span className="text-sm sm:text-2xl font-bold truncate">{value}</span>
                    <span className="text-[10px] sm:text-sm font-medium opacity-90 truncate sm:line-clamp-2">{label}</span>
                </div>
                {hasDropdown && (
                    <button onClick={(e) => { e.stopPropagation(); if (onDropdownToggle) onDropdownToggle(); }} className={`${isInlinePill ? '' : 'absolute top-1 right-1 sm:top-2 sm:right-2'} p-1 text-inherit opacity-60 hover:opacity-100 shrink-0`}>
                        <ChevronDown size={16} className={`${isInlinePill ? '' : 'sm:w-5 sm:h-5'} transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                )}
            </div>
        );
    };

    const renderEnclosureDashboard = () => {
        const occupiedEnclosuresList = enclosures.filter(enc => (enclosureAnimalMap[enc._id] || []).length > 0);
        const animalsHousedCount = Object.values(enclosureAnimalMap).flat().filter(a => a.enclosureId).length;
        
        const needsAttentionCount = enclosuresNeedingAttention.length;

        const totalCapacity = enclosures.reduce((sum, enc) => sum + (Number(enc.capacity) || 0), 0);

        return (
            <div className="mb-6">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4 items-start">
                    <div className="flex flex-col gap-2">
                        <StatCard
                            icon={<Home size={32} className="text-blue-800 dark:text-blue-200" />}
                            label={t('enclosures.totalEnclosures')}
                            value={enclosures.length}
                            colorClass="bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:bg-blue-900/30 dark:text-blue-200"
                            hasDropdown={true}
                            isDropdownOpen={showEnclosureBreakdown}
                            onDropdownToggle={() => setShowEnclosureBreakdown(prev => !prev)}
                        />
                        {showEnclosureBreakdown && (
                            <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg p-3 -mt-1 shadow-sm">
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">{t('enclosures.breakdown')}</h4>
                                {enclosureBreakdown.length > 0 ? (
                                    <ul className="text-xs space-y-2">
                                        {enclosureBreakdown.map(building => (
                                            <li key={building.name}>
                                                <div className="flex justify-between items-center font-medium text-gray-800 dark:text-dark-text">
                                                    <span className="flex items-center gap-1.5"><Building size={14} /> {building.isUnassigned ? t('enclosures.unassignedToBuilding') : building.name}</span>
                                                    <span>{building.count}</span>
                                                </div>
                                                {building.rooms.length > 0 && (
                                                    <ul className="pl-6 mt-1 space-y-1">
                                                        {building.rooms.map(room => (
                                                            <li key={room.name} className="flex justify-between items-center text-gray-600 dark:text-dark-text-secondary">
                                                                <span className="flex items-center gap-1.5"><Home size={12} /> {room.name}</span>
                                                                <span>{room.count}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-xs text-gray-400 dark:text-dark-text-muted text-center">{t('enclosures.noLocationBreakdown')}</p>
                                )}
                            </div>
                        )}
                    </div>
                    <StatCard icon={<Package size={32} className="text-green-800 dark:text-green-200" />} label={t('enclosures.occupied')} value={occupiedEnclosuresList.length} colorClass="bg-green-100 dark:bg-green-900/30 text-green-900 dark:bg-green-900/30 dark:text-green-200" />
                    <div className="flex flex-col gap-2">
                        <StatCard
                            icon={<Users size={32} className="text-purple-800 dark:text-purple-200" />}
                            label={t('enclosures.totalCapacity')}
                            value={totalCapacity}
                            colorClass="bg-purple-100 dark:bg-purple-900/30 text-purple-900 dark:bg-purple-900/30 dark:text-purple-200"
                            hasDropdown={true}
                            isDropdownOpen={showCapacityBreakdown}
                            onDropdownToggle={() => setShowCapacityBreakdown(prev => !prev)}
                        />
                        {showCapacityBreakdown && (
                            <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg p-3 -mt-1 shadow-sm max-h-60 overflow-y-auto pr-2">
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">{t('enclosures.capacityBySpecies')}</h4>
                                {enclosureSpeciesCapacityBreakdown.length > 0 ? (
                                    <ul className="text-xs space-y-1">
                                        {enclosureSpeciesCapacityBreakdown.map(species => (
                                            <li key={species.name} className="flex justify-between items-center text-gray-600 dark:text-dark-text-secondary">
                                                <span className="flex items-center gap-1.5"><PawPrint size={12} /> {species.name}</span>
                                                <span>{species.count}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-xs text-gray-400 dark:text-dark-text-muted text-center">{t('enclosures.noCapacitySpecies')}</p>
                                )}
                            </div>
                        )}
                    </div>
                    <StatCard icon={<Cat size={32} className="text-indigo-800 dark:text-indigo-200" />} label={t('enclosures.animalsHousedLabel')} value={animalsHousedCount} colorClass="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-200" />
                    <div className="flex flex-col gap-2">
                        <StatCard
                            icon={<AlertTriangle size={32} className="text-orange-800 dark:text-orange-200" />}
                            label={t('enclosures.needsAttention')}
                            value={needsAttentionCount}
                            hideOnMobile={true}
                            colorClass="bg-orange-100 dark:bg-orange-900/30 text-orange-900 dark:bg-orange-900/30 dark:text-orange-200"
                            hasDropdown={enclosuresNeedingAttention.length > 0}
                            isDropdownOpen={showNeedsAttentionBreakdown}
                            onDropdownToggle={() => setShowNeedsAttentionBreakdown(prev => !prev)}
                        />
                        {showNeedsAttentionBreakdown && enclosuresNeedingAttention.length > 0 && (
                            <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg p-3 -mt-1 shadow-sm max-h-60 overflow-y-auto">
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">
                                    {t('enclosures.dueTasks', { count: totalDueEnclosureTasks })}
                                </h4>
                                <div className="space-y-2 pr-2">
                                    {enclosuresNeedingAttention.map(enc => (
                                        <div key={enc._id} className="cursor-pointer" onClick={() => handleOpenDetail(enc)}>
                                            <p className="font-semibold text-xs text-gray-800 dark:text-dark-text">{enc.name}</p>
                                            <ul className="pl-2 text-xs text-gray-600 dark:text-dark-text-secondary space-y-0.5">
                                                {enc.dueTasks.map((task, idx) => {
                                                    const type = task.type || 'Other';
                                                    const Icon = TASK_TYPE_STYLES[type]?.icon || TASK_TYPE_STYLES['Other'].icon;
                                                    const color = TASK_TYPE_STYLES[type]?.color || TASK_TYPE_STYLES['Other'].color;
                                                    return (
                                                        <li key={idx} className={`flex items-center gap-1.5 ${color}`}>
                                                            {Icon}
                                                            <span>{task.taskName}</span>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderReproductionDashboard = () => {
        return (
            <div className="mb-6">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4 items-start">
                    <StatCard icon={<Calendar size={32} className="text-indigo-800 dark:text-indigo-200" />} label={t('reproduction.plannedMatingAnimals')} value={plannedMatingList.length} colorClass="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-200" onClick={() => setAnimalView('reproduction')} />
                    <StatCard icon={<Hourglass size={32} className="text-sky-800 dark:text-sky-200" />} label={t('reproduction.matingAnimals')} value={matingList.length} colorClass="bg-sky-100 dark:bg-sky-900/30 text-sky-900 dark:bg-sky-900/30 dark:text-sky-200" onClick={() => setAnimalView('reproduction')} />
                    <StatCard icon={<ScanHeart size={32} className="text-pink-800 dark:text-pink-200" />} label={t('reproduction.pregnantAnimals')} value={pregnantList.length} colorClass="bg-pink-100 dark:bg-pink-900/30 text-pink-900 dark:bg-pink-900/30 dark:text-pink-200" onClick={() => setAnimalView('reproduction')} />
                    <StatCard icon={<Droplet size={32} className="text-violet-800 dark:text-violet-200" />} label={t('reproduction.nursingAnimals')} value={nursingList.length} colorClass="bg-violet-100 dark:bg-violet-900/30 text-violet-900 dark:bg-violet-900/30 dark:text-violet-200" onClick={() => setAnimalView('reproduction')} />
                    <div className="flex flex-col gap-2">
                        <StatCard
                            icon={<AlertTriangle size={32} className="text-orange-800 dark:text-orange-200" />}
                            label={t('reproduction.needsAttention')}
                            value={reproNeedsAttentionList.length}
                            hideOnMobile={true}
                            colorClass="bg-orange-100 dark:bg-orange-900/30 text-orange-900 dark:bg-orange-900/30 dark:text-orange-200"
                            hasDropdown={reproNeedsAttentionList.length > 0}
                            isDropdownOpen={showReproNeedsAttentionBreakdown}
                            onDropdownToggle={() => setShowReproNeedsAttentionBreakdown(prev => !prev)}
                        />
                        {showReproNeedsAttentionBreakdown && reproNeedsAttentionList.length > 0 && (
                            <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg p-3 -mt-1 shadow-sm max-h-60 overflow-y-auto">
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">{t('reproduction.dueToday')}</h4>
                                <ul className="text-xs space-y-1.5">
                                    {reproNeedsAttentionList.map(({ animal, reasonKey, days }) => (
                                        <li key={`${animal.id_public}-${reasonKey}-${days}`} className="flex flex-col gap-0.5 p-1.5 rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover" onClick={() => onViewAnimal(animal)}>
                                            <span className="text-gray-700 dark:text-dark-text-secondary font-semibold truncate">{[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}</span>
                                            <span className="font-medium text-orange-700 dark:text-orange-400">{translateReproductionAttentionReason({ reasonKey, days })}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderHealthDashboard = () => {
        return (
            <div className="mb-6">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4 items-start">
                    <StatCard icon={<Cat size={32} className="text-indigo-800 dark:text-indigo-200" />} label={t('health.totalProgram')} value={quarantineList.length + treatmentList.length} colorClass="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-200" onClick={() => setAnimalView('health')} />
                    <StatCard icon={<AlertTriangle size={32} className="text-orange-800 dark:text-orange-200" />} label={t('animalList.quarantine')} value={quarantineList.length} colorClass="bg-orange-100 dark:bg-orange-900/30 text-orange-900 dark:bg-orange-900/30 dark:text-orange-200" onClick={() => setAnimalView('health')} />
                    <StatCard icon={<Activity size={32} className="text-red-800 dark:text-red-200" />} label={t('animalList.inTreatment')} value={treatmentList.length} colorClass="bg-red-100 dark:bg-red-900/30 text-red-900 dark:bg-red-900/30 dark:text-red-200" onClick={() => setAnimalView('health')} />
                    <StatCard icon={<Droplet size={32} className="text-teal-800 dark:text-teal-200" />} label={t('health.activeMedications')} value={activeMedicationsCount} colorClass="bg-teal-100 dark:bg-teal-900/30 text-teal-900 dark:bg-teal-900/30 dark:text-teal-200" onClick={() => setAnimalView('health')} />
                    <div className="flex flex-col gap-2">
                        <StatCard
                            icon={<AlertTriangle size={32} className="text-orange-800 dark:text-orange-200" />}
                            label={t('health.needsAttention')}
                            value={healthNeedsAttentionList.length}
                            hideOnMobile={true}
                            colorClass="bg-orange-100 dark:bg-orange-900/30 text-orange-900 dark:bg-orange-900/30 dark:text-orange-200"
                            hasDropdown={healthNeedsAttentionList.length > 0}
                            isDropdownOpen={showHealthNeedsAttentionBreakdown}
                            onDropdownToggle={() => setShowHealthNeedsAttentionBreakdown(prev => !prev)}
                        />
                        {showHealthNeedsAttentionBreakdown && healthNeedsAttentionList.length > 0 && (
                            <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg p-3 -mt-1 shadow-sm max-h-60 overflow-y-auto">
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">{t('health.dueNow')}</h4>
                                <ul className="text-xs space-y-1.5">
                                    {healthNeedsAttentionList.map(({ animal, reasonKey, status }) => (
                                        <li key={`${animal.id_public}-${reasonKey}-${status || ''}`} className="flex flex-col gap-0.5 p-1.5 rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover" onClick={() => onViewAnimal(animal)}>
                                            <span className="text-gray-700 dark:text-dark-text-secondary font-semibold truncate">{[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}</span>
                                            <span className="font-medium text-orange-700 dark:text-orange-400">{translateHealthAttentionReason({ reasonKey, status })}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderFeedingDashboard = () => {
        return (
            <div className="mb-6">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4 items-start">
                    <StatCard icon={<Utensils size={32} className="text-green-800 dark:text-green-200" />} label={t('feedingCare.feeding')} value={feedingAssignedCount} colorClass="bg-green-100 dark:bg-green-900/30 text-green-900 dark:bg-green-900/30 dark:text-green-200" onClick={() => setAnimalView('feeding')} />
                    <StatCard icon={<Scissors size={32} className="text-teal-800 dark:text-teal-200" />} label={t('feedingCare.groomingSpecialCare')} value={groomingAssignedCount} colorClass="bg-teal-100 dark:bg-teal-900/30 text-teal-900 dark:bg-teal-900/30 dark:text-teal-200" onClick={() => setAnimalView('feeding')} />
                    <StatCard icon={<Dumbbell size={32} className="text-sky-800 dark:text-sky-200" />} label={t('feedingCare.training')} value={trainingAssignedCount} colorClass="bg-sky-100 dark:bg-sky-900/30 text-sky-900 dark:bg-sky-900/30 dark:text-sky-200" onClick={() => setAnimalView('feeding')} />
                    <StatCard icon={<ClipboardList size={32} className="text-indigo-800 dark:text-indigo-200" />} label={t('feedingCare.customAnimalCare')} value={scheduledCareAssignedCount} colorClass="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-200" onClick={() => setAnimalView('feeding')} />
                    <div className="flex flex-col gap-2">
                        <StatCard
                            icon={<AlertTriangle size={32} className="text-orange-800 dark:text-orange-200" />}
                            label={t('feedingCare.needsAttention')}
                            value={feedingCareNeedsAttentionList.length}
                            hideOnMobile={true}
                            colorClass="bg-orange-100 dark:bg-orange-900/30 text-orange-900 dark:bg-orange-900/30 dark:text-orange-200"
                            hasDropdown={feedingCareNeedsAttentionList.length > 0}
                            isDropdownOpen={showFeedingCareNeedsAttentionBreakdown}
                            onDropdownToggle={() => setShowFeedingCareNeedsAttentionBreakdown(prev => !prev)}
                        />
                        {showFeedingCareNeedsAttentionBreakdown && feedingCareNeedsAttentionList.length > 0 && (
                            <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg p-3 -mt-1 shadow-sm max-h-60 overflow-y-auto">
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">{t('feedingCare.dueNow')}</h4>
                                <ul className="text-xs space-y-1.5">
                                    {feedingCareNeedsAttentionList.map(({ animal, task, reason }, idx) => (
                                        <li key={`${animal?.id_public || task?.id}-${reason}-${idx}`} className="flex flex-col gap-0.5 p-1.5 rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover" onClick={() => animal ? onViewAnimal(animal) : setAnimalView('feeding')}>
                                            <span className="text-gray-700 dark:text-dark-text-secondary font-semibold truncate">{animal ? [animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ') : task?.taskName}</span>
                                            <span className="font-medium text-orange-700 dark:text-orange-400">{reason}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const enclosureSpeciesLabels = useMemo(() => {
        const allLabels = new Set();
        enclosures.forEach(enc => {
            (enc.speciesLabels || []).forEach(label => allLabels.add(label));
        });
        return Array.from(allLabels).sort();
    }, [enclosures]);

    const handleEnclosureImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setEnclosureImageFile(file);
            const previewUrl = URL.createObjectURL(file);
            setEnclosureImagePreview(previewUrl);
            // Update imageUrl in form data so it's correctly reflected in the payload if no new upload occurs
            setNewEnclosureForm(prev => ({ ...prev, imageUrl: previewUrl }));
        }
        else {
            setEnclosureImageFile(null);
            setEnclosureImagePreview(null);
            setNewEnclosureForm(prev => ({ ...prev, imageUrl: '' })); // Clear imageUrl in form data
        }
    };

    const ReproductiveAnimalBar = ({ animal, onViewAnimal, onEditAnimal, onTransfer, handleReproStatusUpdate }) => {
        const matingDate = animal.matingDate ? formatDateShort(animal.matingDate) : '✗';
        const dueDate = animal.dueDate ? formatDateShort(animal.dueDate) : '✗';
        const birthDate = animal.birthDate ? formatDateShort(animal.birthDate) : '✗';
        const weaningDate = animal.weaningDate ? formatDateShort(animal.weaningDate) : '✗';

        let dueOrBornDate = '✗';
        if (animal.isPlannedMating || animal.isPregnant) {
            dueOrBornDate = dueDate;
        } else if (animal.isNursing) {
            dueOrBornDate = birthDate;
        }

        let statusLabel = t('animalList.unknown');
        let statusColor = 'bg-gray-100 dark:bg-dark-card-bg text-gray-800 dark:text-dark-text-secondary';
        if (animal.isPlannedMating) {
            statusLabel = t('animalList.plannedMating');
            statusColor = 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300';
        } else if (animal.isInMating) {
            statusLabel = t('animalList.inMating');
            statusColor = 'bg-sky-100 dark:bg-sky-900/30 text-sky-800 dark:text-sky-300';
        } else if (animal.isPregnant) {
            statusLabel = t('animalList.pregnant');
            statusColor = 'bg-pink-100 dark:bg-pink-900/30 text-pink-800 dark:text-pink-300';
        } else if (animal.isNursing) {
            statusLabel = t('animalList.nursing');
            statusColor = 'bg-violet-100 dark:bg-violet-900/30 text-violet-800 dark:text-violet-300';
        }

        return (
            <div className="grid grid-cols-1 sm:grid-cols-7 items-center gap-2 sm:gap-4 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover border-b border-gray-100 dark:border-dark-text-muted sm:border sm:border-b sm:border-transparent sm:hover:border-gray-200 dark:sm:hover:border-dark-border">
                {/* Animal Info (col-span-2 on sm+) */}
                <div className="sm:col-span-2 flex items-center gap-3 cursor-pointer" onClick={() => onViewAnimal(animal)}>
                    <AnimalImage src={animal.imageUrl} alt={animal.name} className="w-10 h-10 rounded-md object-cover flex-shrink-0" />
                    <div className="min-w-0">
                        <div className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">{[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}</div>
                        <div className="text-xs text-gray-500 dark:text-dark-text-muted truncate">{animal.species}</div>
                    </div>
                </div>

                {/* Mating Date */}
                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('reproduction.mating')} </span>{matingDate}</div>

                {/* Due/Birth Date */}
                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{(animal.isPregnant || animal.isInMating || animal.isPlannedMating) ? t('reproduction.due') : t('reproduction.born')} </span>{(animal.isPregnant || animal.isInMating || animal.isPlannedMating) ? dueDate : birthDate}</div>

                {/* Weaning Date */}
                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('reproduction.weaning')} </span>{weaningDate}</div>

                {/* Status */}
                <div className="text-center">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColor}`}>{statusLabel}</span>
                </div>

{/* Actions */}
<div className="sm:text-right flex items-center gap-1 justify-end">
  {animal.isPlannedMating && (
    <>
      <button
        onClick={(e) =>
          handleReproStatusUpdate(e, animal, {
            isPlannedMating: false,
            isInMating: true,
            matingDate: new Date().toISOString().slice(0, 10),
          })
        }
        className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-900/50"
      >
        <Hourglass size={12} /> {t('reproduction.matedToday')}
      </button>
      <button
        onClick={(e) =>
          handleReproStatusUpdate(e, animal, {
            isPlannedMating: false,
            isInMating: false,
            isPregnant: false,
            isNursing: false,
          })
        }
        className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"
        title={t('reproduction.clearStatus')}
        aria-label={t('reproduction.clearStatus')}
      >
        <X size={12} />
      </button>
    </>
  )}

  {animal.isInMating && (
    <>
      {animal.gender !== 'Male' && (
        <button
          onClick={(e) =>
            handleReproStatusUpdate(e, animal, {
              isInMating: false,
              isPregnant: true,
              pregnancyDate: new Date().toISOString().slice(0, 10),
            })
          }
          className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 hover:bg-pink-200 dark:hover:bg-pink-900/50"
        >
          <ScanHeart size={12} /> {t('reproduction.assignPregnant')}
        </button>
      )}
      <button
        onClick={(e) =>
          handleReproStatusUpdate(e, animal, {
            isInMating: false,
            isPregnant: false,
            isNursing: false,
          })
        }
        className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"
        title={t('reproduction.clearStatus')}
        aria-label={t('reproduction.clearStatus')}
      >
        <X size={12} />
      </button>
    </>
  )}

  {animal.isPregnant && animal.gender !== 'Male' && (
    <>
      <button
        onClick={(e) =>
          handleReproStatusUpdate(e, animal, {
            isPregnant: false,
            isNursing: true,
            birthDate: new Date().toISOString().slice(0, 10),
          })
        }
        className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 hover:bg-violet-200 dark:hover:bg-violet-900/50"
      >
        <Droplet size={12} /> {t('reproduction.bornToday')}
      </button>
      <button
        onClick={(e) =>
          handleReproStatusUpdate(e, animal, {
            isPregnant: false,
            isInMating: false,
            isNursing: false,
          })
        }
        className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"
        title={t('reproduction.clearStatus')}
        aria-label={t('reproduction.clearStatus')}
      >
        <X size={12} />
      </button>
    </>
  )}

  {/* Nursing / Weaning Actions */}
  {animal.isNursing &&
    animal.gender !== 'Male' &&
    (() => {
      const litterBirthDate = animal.litterBirthDate; // TODO: Get from actual litter data source
const daysSinceBirth = litterBirthDate 
    ? Math.floor((new Date() - new Date(litterBirthDate)) / (1000 * 60 * 60 * 24)) 
    : 0;
const showWeanedButton = animal.gender !== 'Male' && animal.isNursing && daysSinceBirth <= 90 && !animal.weaningDate;

      return (
        <>
          {showWeanedButton && (
            <button
              onClick={(e) =>
                handleReproStatusUpdate(e, animal, {
                  isNursing: false,
                  weaningDate: new Date().toISOString().slice(0, 10),
                  weaningConfirmed: true,
                })
              }
              className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900/50"
            >
              <Check size={12} /> {t('reproduction.markWeaned')}
            </button>
          )}

          <button
            onClick={(e) =>
              handleReproStatusUpdate(e, animal, {
                isNursing: false,
                isPregnant: false,
                isInMating: false,
              })
            }
            className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"
            title={t('reproduction.clearStatus')}
            aria-label={t('reproduction.clearStatus')}
          >
            <X size={12} />
          </button>
        </>
      );
    })()}

  {/* Weaned Status */}
  {!animal.isNursing &&
    animal.gender !== 'Male' &&
    animal.weaningConfirmed &&
    animal.weaningDate && (
      <span className="text-xs text-gray-400 dark:text-dark-text-muted ml-2">
        {t('reproduction.weaned')}
      </span>
    )}

  {/* Edit Animal */}
  <button
    onClick={(e) => {
      e.stopPropagation();
      onEditAnimal(animal);
    }}
    className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"
    title={t('reproduction.editAnimal')}
    aria-label={t('reproduction.editAnimal')}
  >
    <Edit size={14} />
  </button>
</div>
</div>
)}

    const HealthAnimalBar = ({ animal, type, onViewAnimal, onEditAnimal, handleUnquarantine, handleDischargeTreatment, handleMedicationAction, parseArrayField, calcNextDose, formatNextDose }) => {
        const isQuarantine = type === 'quarantine';
        const details = animal.quarantineDetails || {};
        const quarantineType = QUARANTINE_TYPES.find(option => option.value === details.type);
        const quarantineTypeLabel = quarantineType ? t(`health.quarantineTypes.${quarantineType.translationKey}`) : details.type;
        const conds = parseArrayField(animal.medicalConditions).filter(c => !c.status || c.status === 'active');
        const meds = parseArrayField(animal.medications).filter(m => !m.status || m.status === 'active');

        return (
            <div className={`grid grid-cols-1 items-center gap-2 sm:gap-4 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover border-b border-gray-100 dark:border-dark-text-muted sm:border sm:border-b sm:border-transparent sm:hover:border-gray-200 dark:sm:hover:border-dark-border ${isQuarantine ? 'sm:grid-cols-7' : 'sm:grid-cols-8'}`}>
                <div className="sm:col-span-2 flex items-center gap-3 cursor-pointer" onClick={() => onViewAnimal(animal)}>
                    <AnimalImage src={animal.imageUrl} alt={animal.name} className="w-8 h-8 rounded-md object-cover flex-shrink-0" iconSize={16} />
                    <div className="min-w-0">
                        <div className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">{[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}</div>
                        <div className="text-xs text-gray-500 dark:text-dark-text-muted truncate">{animal.species}</div>
                    </div>
                </div>

                {isQuarantine ? (
                    <>
                        <div className="text-xs text-gray-600 dark:text-dark-text-secondary truncate"><span className="sm:hidden font-semibold">{t('health.typeReason')}: </span>{[quarantineTypeLabel, details.reason].filter(Boolean).join(' ✗ ') || '✗'}</div>
                        <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('health.mobileStart')} </span>{details.startDate ? formatDateShort(details.startDate) : '✗'}</div>
                        <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('health.mobileEnd')} </span>{details.endDate ? formatDateShort(details.endDate) : '✗'}</div>
                    </>
                ) : (
                    <>
                        <div className="text-xs text-gray-600 dark:text-dark-text-secondary truncate"><span className="sm:hidden font-semibold">{t('health.reason')}: </span>{(() => {
                            const reasons = [...new Set(meds.map(m => m.reason).filter(Boolean))];
                            if (reasons.length > 0) return reasons.join(', ');
                            if (conds.length > 0) return conds.map(c => c.condition || c.name).filter(Boolean).join(', ');
                            return '✗';
                        })()}</div>
                        <div className="sm:col-span-2 text-xs space-y-0.5">
                            <span className="sm:hidden font-semibold">{t('health.medications')}: </span>
                            {meds.length > 0 ? meds.slice(0, 2).map((m, i) => {
                                const next = calcNextDose(m);
                                const nextLabel = next ? formatNextDose(next) : null;
                                const intervalLabel = m.intervalValue ? t('health.intervalEvery', { count: m.intervalValue, unit: m.intervalUnit === 'hours' ? 'h' : m.intervalUnit === 'days' ? 'd' : m.intervalUnit === 'weeks' ? 'w' : 'mo' }) : null;
                                return (
                                    <div key={i} className="leading-tight">
                                        <span className="font-medium text-gray-700 dark:text-dark-text-secondary">{m.name || m.medication}</span>
                                        <span className="text-blue-500 dark:text-blue-400"> {[m.dose, intervalLabel].filter(Boolean).join(' · ')}{nextLabel ? <span className="text-orange-500 dark:text-orange-400 ml-1">· {nextLabel}</span> : null}</span>
                                    </div>
                                );
                            }) : <span className="text-gray-400 dark:text-dark-text-muted">{t('health.noActiveMedications')}</span>}
                        </div>
                        <div className="text-xs space-y-1">
                            {meds.slice(0, 2).filter(m => m.intervalValue).map(m => (
                                <div key={m.id} className="flex items-center gap-1">
                                    <button title={t('health.confirmDoseGiven')} aria-label={t('health.confirmDoseGiven')} onClick={(e) => handleMedicationAction(e, animal, m.id, 'confirm')} className="p-1.5 border border-green-200 dark:border-green-900/50 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-md"><Check size={16} /></button>
                                    <button title={t('health.prolongStopDate')} aria-label={t('health.prolongStopDate')} onClick={(e) => handleMedicationAction(e, animal, m.id, 'prolong')} className="p-1.5 border border-blue-200 dark:border-blue-900/50 text-blue-500 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-md"><PlusCircle size={16} /></button>
                                    <button title={t('health.finishMedication')} aria-label={t('health.finishMedication')} onClick={(e) => handleMedicationAction(e, animal, m.id, 'finish')} className="p-1.5 border border-red-200 dark:border-red-900/50 text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-md"><X size={16} /></button>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                <div className="text-center">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${isQuarantine ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:bg-red-900/30 dark:text-red-300'}`}>{isQuarantine ? t('animalList.quarantine') : t('animalList.treatment')}</span>
                </div>

                <div className="sm:text-right flex items-center gap-1 justify-end">
                    {isQuarantine
                        ? <button onClick={(e) => handleUnquarantine(e, animal)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50"><LockOpen size={12} /> {t('health.release')}</button>
                        : <button onClick={(e) => handleDischargeTreatment(e, animal)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50"><LockOpen size={12} /> {t('health.endFullTreatment')}</button>
                    }
                    <button onClick={(e) => { e.stopPropagation(); onEditAnimal(animal); }} title={t('health.editAnimal')} aria-label={t('health.editAnimal')} className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"><Edit size={14} /></button>
                </div>
            </div>
        );
    };

    const FeedingAnimalBar = ({ animal, onViewAnimal, onEditAnimal, handleMarkFed, handleSkipFeeding, handleDeleteFeedingSchedule }) => {
        const due = isFeedingDue(animal.lastFedDate, animal.feedingIntervalHours);
        const fullAnimal = animals.find(a =>
            (animal.id_public && a.id_public === animal.id_public) ||
            (animal._id && a._id === animal._id)
        );
        const dietType = animal.dietType || fullAnimal?.dietType;
        const dietSupplies = getDietSupplyLabels(animal.dietSupplies);
        const displayedDietSupplies = dietSupplies.length > 0
            ? dietSupplies
            : getDietSupplyLabels(fullAnimal?.dietSupplies);
        return (
            <div className="grid grid-cols-1 sm:grid-cols-[repeat(6,minmax(0,1fr))_7.5rem_15rem] items-center gap-2 sm:gap-4 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover border-b border-gray-100 dark:border-dark-text-muted sm:border sm:border-b sm:border-transparent sm:hover:border-gray-200 dark:sm:hover:border-dark-border">
                <div className="sm:col-span-2 flex items-center gap-3 cursor-pointer" onClick={() => onViewAnimal(animal)}>
                    <AnimalImage src={animal.imageUrl} alt={animal.name} className="w-10 h-10 rounded-md object-cover flex-shrink-0" />
                    <div className="min-w-0">
                        <div className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">{[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}</div>
                        <div className="text-xs text-gray-500 dark:text-dark-text-muted truncate">{animal.species}</div>
                    </div>
                </div>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.lastFed')}: </span>{animal.lastFedDate ? formatDateShort(animal.lastFedDate) : <span className="text-orange-500 dark:text-orange-400">{t('feedingCare.never')}</span>}</div>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.frequency')}: </span>{formatFeedingInterval(animal.feedingIntervalHours)}</div>

                <div className="sm:col-span-2 text-xs text-gray-400 dark:text-dark-text-muted">
                    {dietType && <div>{dietType}</div>}
                    {displayedDietSupplies.length > 0 && (
                        <div className="mt-0.5 text-gray-600 dark:text-dark-text-secondary" title={displayedDietSupplies.join(', ')}>
                            {t('feedingCare.food')}: {displayedDietSupplies.join(', ')}
                        </div>
                    )}
                </div>

                <div className="text-center">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full whitespace-nowrap inline-block ${due ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:bg-red-900/30 dark:text-red-300' : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:bg-green-900/30 dark:text-green-300'}`}>{due ? t('feedingCare.dueOverdue') : t('feedingCare.upToDate')}</span>
                </div>

                <div className="sm:text-right flex items-center gap-1 justify-end flex-wrap">
                    <button onClick={(e) => handleMarkFed(e, animal)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50"><Utensils size={12} /> {t('feedingCare.fed')}</button>
                    {due && <button onClick={(e) => handleSkipFeeding(e, animal)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-gray-100 dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-muted hover:bg-gray-200 dark:hover:bg-dark-border border border-gray-200 dark:border-dark-text-muted"><SkipForward size={12} /> {t('feedingCare.skip')}</button>}
                    {taskUndoStack[`feed_${animal.id_public}`] && <button onClick={(e) => handleRevertTask(e, `feed_${animal.id_public}`)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900/50" title={t('feedingCare.undoLastAction')}><Undo2 size={12} /> {t('feedingCare.revert')}</button>}
                    <button onClick={(e) => handleDeleteFeedingSchedule(e, animal)} className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-red-500 rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover" title={t('feedingCare.deleteFeedingSchedule')}><Trash2 size={14} /></button>
                    <button onClick={(e) => { e.stopPropagation(); onEditAnimal(animal); }} className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"><Edit size={14} /></button>
                </div>
            </div>
        );
    };

    // Generic bar row for a single dedicated schedule task (Grooming/Special Care/Training).
    // Each row represents ONE schedule field on ONE animal tasks are never merged/shared.
    const ScheduleAnimalBar = ({ animal, label, fieldName, onViewAnimal, onEditAnimal, handleMarkScheduleDone, handleSkipScheduleTask, handleDeleteScheduleTask }) => {
        const sched = animal[fieldName] || {};
        const due = isDue(sched.lastDoneDate, sched.frequencyDays);
        return (
            <div className="grid grid-cols-1 sm:grid-cols-[repeat(6,minmax(0,1fr))_7.5rem_15rem] items-center gap-2 sm:gap-4 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover border-b border-gray-100 dark:border-dark-text-muted sm:border sm:border-b sm:border-transparent sm:hover:border-gray-200 dark:sm:hover:border-dark-border">
                <div className="sm:col-span-2 flex items-center gap-3 cursor-pointer" onClick={() => onViewAnimal(animal)}>
                    <AnimalImage src={animal.imageUrl} alt={animal.name} className="w-10 h-10 rounded-md object-cover flex-shrink-0" />
                    <div className="min-w-0">
                        <div className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">{[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}</div>
                        <div className="text-xs text-gray-500 dark:text-dark-text-muted truncate">{animal.species}</div>
                    </div>
                </div>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.lastDone')}: </span>{sched.lastDoneDate ? formatDateShort(sched.lastDoneDate) : <span className="text-orange-500 dark:text-orange-400">{t('feedingCare.never')}</span>}</div>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.frequency')}: </span>{getCareFrequencyLabel(sched.frequencyDays)}</div>

                <div className="sm:col-span-2 text-xs text-gray-400 dark:text-dark-text-muted truncate">{label}</div>

                <div className="text-center">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full whitespace-nowrap inline-block ${due ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:bg-red-900/30 dark:text-red-300' : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:bg-green-900/30 dark:text-green-300'}`}>{due ? t('feedingCare.dueOverdue') : t('feedingCare.upToDate')}</span>
                </div>

                <div className="sm:text-right flex items-center gap-1 justify-end flex-wrap">
                    <button onClick={(e) => handleMarkScheduleDone(e, animal, fieldName)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50"><Check size={12} /> {t('animalList.done')}</button>
                    {due && <button onClick={(e) => handleSkipScheduleTask(e, animal, fieldName)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-gray-100 dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-muted hover:bg-gray-200 dark:hover:bg-dark-border border border-gray-200 dark:border-dark-text-muted"><SkipForward size={12} /> {t('feedingCare.skip')}</button>}
                    {taskUndoStack[`sched_${animal.id_public}_${fieldName}`] && <button onClick={(e) => handleRevertTask(e, `sched_${animal.id_public}_${fieldName}`)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900/50" title={t('feedingCare.undoLastAction')}><Undo2 size={12} /> {t('feedingCare.revert')}</button>}
                    <button onClick={(e) => handleDeleteScheduleTask(e, animal, fieldName, label)} className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-red-500 rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover" title={t('feedingCare.deleteSchedule')}><Trash2 size={14} /></button>
                    <button onClick={(e) => { e.stopPropagation(); onEditAnimal(animal); }} className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"><Edit size={14} /></button>
                </div>
            </div>
        );
    };

    // Bar row for a single custom animal care task (one row per task per animal), matching the
    // Grooming/Special Care/Training bar layout.
    const AnimalCareTaskBar = ({ animal, taskIdx, task, onViewAnimal, onEditAnimal, handleMarkAnimalCareTaskDone, handleSkipAnimalCareTask, handleDeleteAnimalCareTask }) => {
        const due = isDue(task.lastDoneDate, task.frequencyDays);
        return (
            <div className="grid grid-cols-1 sm:grid-cols-[repeat(6,minmax(0,1fr))_7.5rem_15rem] items-center gap-2 sm:gap-4 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover border-b border-gray-100 dark:border-dark-text-muted sm:border sm:border-b sm:border-transparent sm:hover:border-gray-200 dark:sm:hover:border-dark-border">
                <div className="sm:col-span-2 flex items-center gap-3 cursor-pointer" onClick={() => onViewAnimal(animal)}>
                    <AnimalImage src={animal.imageUrl} alt={animal.name} className="w-10 h-10 rounded-md object-cover flex-shrink-0" />
                    <div className="min-w-0">
                        <div className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">{[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}</div>
                        <div className="text-xs text-gray-500 dark:text-dark-text-muted truncate">{animal.species}</div>
                    </div>
                </div>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.frequency')}: </span>{task.frequencyDays ? getCareFrequencyLabel(task.frequencyDays) : '✗'}</div>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.frequency')}: </span>{task.frequencyDays ? getCareFrequencyLabel(task.frequencyDays) : '✗'}</div>

                <div className="sm:col-span-2 text-xs text-gray-400 dark:text-dark-text-muted truncate">{task.taskName}</div>

                <div className="text-center">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full whitespace-nowrap inline-block ${due ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:bg-red-900/30 dark:text-red-300' : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:bg-green-900/30 dark:text-green-300'}`}>{due ? t('feedingCare.dueOverdue') : t('feedingCare.upToDate')}</span>
                </div>

                <div className="sm:text-right flex items-center gap-1 justify-end flex-wrap">
                    <button onClick={(e) => handleMarkAnimalCareTaskDone(e, animal, taskIdx)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50"><Check size={12} /> {t('animalList.done')}</button>
                    {due && <button onClick={(e) => handleSkipAnimalCareTask(e, animal, taskIdx)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-gray-100 dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-muted hover:bg-gray-200 dark:hover:bg-dark-border border border-gray-200 dark:border-dark-text-muted"><SkipForward size={12} /> {t('feedingCare.skip')}</button>}
                    {taskUndoStack[`care_${animal.id_public}_${taskIdx}`] && <button onClick={(e) => handleRevertTask(e, `care_${animal.id_public}_${taskIdx}`)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900/50" title={t('feedingCare.undoLastAction')}><Undo2 size={12} /> {t('feedingCare.revert')}</button>}
                    <button onClick={(e) => handleDeleteAnimalCareTask(e, animal, taskIdx)} className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-red-500 rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover" title={t('feedingCare.deleteTask')}><Trash2 size={14} /></button>
                    <button onClick={(e) => { e.stopPropagation(); onEditAnimal(animal); }} className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"><Edit size={14} /></button>
                </div>
            </div>
        );
    };

    // Enclosure task row for the Feeding & Care tab separate UI surface from the
    // enclosure cards/detail modal, but reads/writes the exact same Enclosure.cleaningTasks data.
    const EnclosureCleaningTaskBar = ({ enclosure, task, onViewEnclosure, handleMarkEnclosureCleaningTaskDone, handleDeleteEnclosureCleaningTask }) => {
        const due = isTaskDue(task);
        const freqLabel = task.frequencyDays
            ? getCareFrequencyLabel(task.frequencyDays)
            : (task.frequency ? getCareFrequencyLabel(task.frequency, task.frequencyUnit || 'days') : '✗');
        return (
            <div className="grid grid-cols-1 sm:grid-cols-[repeat(6,minmax(0,1fr))_7.5rem_15rem] items-center gap-2 sm:gap-4 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover border-b border-gray-100 dark:border-dark-text-muted sm:border sm:border-b sm:border-transparent sm:hover:border-gray-200 dark:sm:hover:border-dark-border">
                <button
                    type="button"
                    onClick={() => onViewEnclosure(enclosure)}
                    className="sm:col-span-2 flex items-center gap-3 text-left rounded-md hover:bg-gray-100 dark:hover:bg-dark-surface-hover focus:outline-none focus:ring-2 focus:ring-primary"
                    aria-label={t('feedingCare.viewEnclosureDetails', { name: enclosure.name })}
                >
                    <div className="w-10 h-10 rounded-md bg-gray-100 dark:bg-dark-card-bg flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {enclosure.imageUrl ? <img src={enclosure.imageUrl} alt="" className="w-full h-full object-cover" /> : <Home size={16} className="text-gray-400 dark:text-dark-text-muted" />}
                    </div>
                    <div className="min-w-0">
                        <div className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">{enclosure.name}</div>
                        <div className="text-xs text-gray-500 dark:text-dark-text-muted truncate">{enclosure.enclosureType || t('enclosures.enclosure')}</div>
                    </div>
                </button>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.lastDone')}: </span>{task.lastDoneDate ? formatDateShort(task.lastDoneDate) : <span className="text-orange-500 dark:text-orange-400">{t('feedingCare.never')}</span>}</div>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.frequency')}: </span>{freqLabel}</div>

                <div className="sm:col-span-2 min-w-0">
                    <div className="text-xs text-gray-700 dark:text-dark-text truncate">{task.taskName}</div>
                    <div className="text-xs text-gray-400 dark:text-dark-text-muted truncate">{t('feedingCare.type')}: {getCareTaskTypeLabel(task.type)}</div>
                    {task.assignedSupplies?.length > 0 && (
                        <div className="mt-0.5 text-xs text-gray-600 dark:text-dark-text-secondary truncate" title={task.assignedSupplies.map(supply => supply.supplyName).filter(Boolean).join(', ')}>
                            {t('feedingCare.supplies')}: {task.assignedSupplies
                                .map(supply => `${supply.quantity || 1}${supply.unit ? ` ${supply.unit}` : ''} × ${supply.supplyName || t('feedingCare.supply')}`)
                                .join(', ')}
                        </div>
                    )}
                </div>

                <div className="text-center">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full whitespace-nowrap inline-block ${due ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:bg-red-900/30 dark:text-red-300' : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:bg-green-900/30 dark:text-green-300'}`}>{due ? t('feedingCare.dueOverdue') : t('feedingCare.upToDate')}</span>
                </div>

                <div className="sm:text-right flex items-center gap-1 justify-end flex-wrap">
                    <button onClick={(e) => handleMarkEnclosureCleaningTaskDone(e, enclosure, task._id)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50"><Check size={12} /> {t('animalList.done')}</button>
                    {taskUndoStack[`enc_${enclosure._id}_${task._id}`] && <button onClick={(e) => handleRevertTask(e, `enc_${enclosure._id}_${task._id}`)} className="flex items-center gap-1 whitespace-nowrap text-xs px-2 py-1 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900/50" title={t('feedingCare.undoLastAction')}><Undo2 size={12} /> {t('feedingCare.revert')}</button>}
                    <button onClick={(e) => handleDeleteEnclosureCleaningTask(e, enclosure, task._id)} className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-red-500 rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover" title={t('feedingCare.deleteTask')}><Trash2 size={14} /></button>
                </div>
            </div>
        );
    };

    // Standalone (not animal/enclosure-linked) custom task row for the Feeding & Care tab
    // e.g. "Feed the mouse colony". Optional assignedAnimals is display-only context, not a
    // per-animal schedule (the task itself has exactly one due date/one reminder).
    const GeneralTaskBar = ({ task, onEdit, onMarkDone, onSkip, onDelete }) => {
        const due = isTaskDue(task);
        const freqLabel = task.frequency ? getCareFrequencyLabel(task.frequency, task.frequencyUnit || 'days') : '✗';
        const nextDueDate = getTaskNextDueDate(task);
        const assignedNames = (task.assignedAnimals || []).map(id => allAnimalsRaw.find(a => a.id_public === id)?.name || id);
        return (
            <div className="grid grid-cols-1 sm:grid-cols-[repeat(7,minmax(0,1fr))_7.5rem_15rem] items-center gap-2 sm:gap-4 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover border-b border-gray-100 dark:border-dark-text-muted sm:border sm:border-b sm:border-transparent sm:hover:border-gray-200 dark:sm:hover:border-dark-border">
                <div className="sm:col-span-2 flex items-center gap-3 cursor-pointer" onClick={() => onEdit(task)}>
                    <div className="w-10 h-10 rounded-md bg-gray-100 dark:bg-dark-card-bg flex items-center justify-center flex-shrink-0">
                        <ClipboardList size={16} className="text-gray-400 dark:text-dark-text-muted" />
                    </div>
                    <div className="min-w-0">
                        <div className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">{task.taskName}</div>
                        <div className="text-xs text-gray-500 dark:text-dark-text-muted truncate">
                            {getCareTaskTypeLabel(task.type)}{assignedNames.length > 0 ? ` · ${t('feedingCare.taskAnimalCount', { count: assignedNames.length })}` : ''}
                        </div>
                    </div>
                </div>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.lastDone')}: </span>{task.lastDoneDate ? formatDateShort(task.lastDoneDate) : <span className="text-orange-500 dark:text-orange-400">{t('feedingCare.never')}</span>}</div>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.nextDue')}: </span>{nextDueDate ? formatDateShort(nextDueDate) : '✗'}</div>

                <div className="text-xs text-gray-600 dark:text-dark-text-secondary"><span className="sm:hidden font-semibold">{t('feedingCare.frequency')}: </span>{freqLabel}</div>

                <div className="sm:col-span-2 text-xs text-gray-400 dark:text-dark-text-muted truncate">{task.notes || '✗'}</div>

                <div className="text-center">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full whitespace-nowrap inline-block ${due ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:bg-red-900/30 dark:text-red-300' : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:bg-green-900/30 dark:text-green-300'}`}>{due ? t('feedingCare.dueOverdue') : t('feedingCare.upToDate')}</span>
                </div>

                <div className="sm:text-right flex items-center gap-1 justify-end flex-wrap">
                    <button onClick={(e) => { e.stopPropagation(); onMarkDone(task); }} title={t('feedingCare.markDone')} aria-label={t('feedingCare.markDone')} className="p-1.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50"><Check size={14} /></button>
                    {due && <button onClick={(e) => { e.stopPropagation(); onSkip(task); }} title={t('feedingCare.skip')} aria-label={t('feedingCare.skip')} className="p-1.5 rounded-full bg-gray-100 dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-muted hover:bg-gray-200 dark:hover:bg-dark-border border border-gray-200 dark:border-dark-text-muted"><SkipForward size={14} /></button>}
                    <button onClick={(e) => { e.stopPropagation(); onDelete(task); }} className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-red-500 rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover" title={t('feedingCare.deleteTask')} aria-label={t('feedingCare.deleteTask')}><Trash2 size={14} /></button>
                    <button onClick={(e) => { e.stopPropagation(); onEdit(task); }} className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover"><Edit size={14} /></button>
                </div>
            </div>
        );
    };

    // -- Management View (view = 'enclosures' | 'reproduction' | 'health' | 'feeding') --
    const renderManagementView = (view = null) => {
        const toggleSection = (key) => setCollapsedMgmtSections(prev => ({ ...prev, [key]: !prev[key] }));
        const toggleGroup = (key) => setCollapsedMgmtGroups(prev => ({ ...prev, [key]: !prev[key] }));


        const MgmtGroup = ({ groupKey, label, groupAnimals, headerClass, renderExtras }) => {
            const isGrpCollapsed = collapsedMgmtGroups[groupKey] || false;
            return (
                <div className="border border-gray-200 dark:border-dark-border rounded-lg overflow-hidden">
                    <div
                        className={`relative flex items-center justify-between ${headerClass} px-3 py-2 cursor-pointer`}
                        onClick={() => toggleGroup(groupKey)}
                    >
                        <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none">
                            {isGrpCollapsed
                                ? <ChevronDown className="w-3.5 h-3.5 text-gray-400 dark:text-dark-text-muted" />
                                : <ChevronUp className="w-3.5 h-3.5 text-gray-400 dark:text-dark-text-muted" />}
                        </div>
                        <span className="font-medium text-sm text-gray-800 dark:text-dark-text">{label}</span>
                        <span className="text-xs text-gray-500 dark:text-dark-text-muted bg-white/70 dark:bg-black/20 px-2 py-0.5 rounded-full">{groupAnimals.length}</span>
                    </div>
                    {!isGrpCollapsed && (
                        <div className="p-2 space-y-1.5 bg-white dark:bg-dark-card-bg">
                            {groupAnimals.length === 0
                                ? <div className="text-sm text-gray-400 dark:text-dark-text-muted text-center py-2">None</div>
                                : groupAnimals.map(a => (
                                    <MgmtAnimalCard key={a._id || a.id_public} animal={a} extras={renderExtras ? renderExtras(a) : null} />
                                ))
                            }
                        </div>
                    )}
                </div>
            );
        };

        const handleAssignAnimalToEnclosure = (animalIdPublic, enclosureId) => {
            const newEnclosureId = enclosureId || null;
            // Capture old value for rollback
            const prevRaw = allAnimalsRaw;
            // Optimistic update
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animalIdPublic ? { ...a, enclosureId: newEnclosureId } : a));
            setAssigningAnimalId(null);
            apiClient.patch(`/enclosures/assign-animal`,
                { animalId_public: animalIdPublic, enclosureId: newEnclosureId })
                .catch(err => {
                    console.error('Assign enclosure failed:', err);
                    setAllAnimalsRaw(prevRaw);
                });
        };

        const handleMarkFed = (e, animal) => {
            e.stopPropagation();
            const assignedSupply = supplies.find(supply =>
                supply.category === 'Food' && getAssignedDietSupply(animal.dietSupplies, supply)
            );
            const assignment = assignedSupply ? getAssignedDietSupply(animal.dietSupplies, assignedSupply) : null;
            const inventoryUnit = getCanonicalFeedingUnit(assignedSupply?.unit);
            const assignedUnit = getCanonicalFeedingUnit(assignment?.unit || assignedSupply?.unit);
            const assignedQuantity = Number(assignment?.quantity);
            const canUseAssignedQuantity = Number.isFinite(assignedQuantity) && assignedQuantity > 0 &&
                convertFeedingQuantity(1, assignedUnit, inventoryUnit || assignedUnit) != null;
            setFeedingForm({
                supplyId: assignedSupply?._id || '',
                qty: canUseAssignedQuantity && Number.isFinite(assignedQuantity) && assignedQuantity > 0 ? String(assignedQuantity) : '1',
                qtyUnit: canUseAssignedQuantity || !inventoryUnit ? assignedUnit : inventoryUnit,
                notes: '',
                updateStock: false,
            });
            setFeedingModal({ animal });
        };

        const handleFeedingSubmit = async () => {
            if (!feedingModal) return;
            const { animal } = feedingModal;
            const selectedSupply = supplies.find(supply => supply._id === feedingForm.supplyId);
            const enteredQuantity = Number(feedingForm.qty);
            const inventoryUnit = selectedSupply?.unit || feedingForm.qtyUnit;
            const qtyUsed = feedingForm.updateStock
                ? convertFeedingQuantity(enteredQuantity, feedingForm.qtyUnit, inventoryUnit)
                : 0;
            if (feedingForm.supplyId && feedingForm.updateStock && (!selectedSupply || !feedingForm.qtyUnit || !Number.isFinite(enteredQuantity) || enteredQuantity <= 0 || qtyUsed == null)) {
                showModalMessage(t('feedingCare.invalidFeedingQuantityTitle'), t('feedingCare.invalidFeedingQuantityMessage'));
                return;
            }
            const now = new Date().toISOString();
            const prevLastFedDate = animal.lastFedDate;
            const supplyIdUsed = (feedingForm.supplyId && feedingForm.updateStock) ? feedingForm.supplyId : null;
            const previousSupplyUnit = selectedSupply?.unit || '';
            setFeedingSubmitting(true);
            // Optimistic: update lastFedDate immediately
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, lastFedDate: now } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, lastFedDate: now } }));
            try {
                const body = {};
                if (feedingForm.supplyId) {
                    body.supplyId = feedingForm.supplyId;
                    if (feedingForm.updateStock) {
                        body.quantity = enteredQuantity;
                        body.quantityUnit = feedingForm.qtyUnit;
                    }
                }
                if (feedingForm.notes.trim()) body.notes = feedingForm.notes.trim();
                const res = await apiClient.post(`/animals/${animal.id_public}/feeding`, body);
                setFeedingModal(null);
                // Update supply stock in state
                if (res.data.supply) {
                    setSupplies(prev => prev.map(s => s._id === res.data.supply._id ? res.data.supply : s));
                    window.dispatchEvent(new CustomEvent('supply-updated', { detail: res.data.supply }));
                }
                const postFeedStock = res.data.supply?.currentStock;
                setTaskUndoStack(prev => ({ ...prev, [`feed_${animal.id_public}`]: async () => {
                    setAllAnimalsRaw(p => p.map(a => a.id_public === animal.id_public ? { ...a, lastFedDate: prevLastFedDate } : a));
                    window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, lastFedDate: prevLastFedDate } }));
                    await apiClient.put(`/animals/${animal.id_public}`, { lastFedDate: prevLastFedDate })
                        .catch(err => console.error('Revert feeding date failed:', err));
                    if (supplyIdUsed && qtyUsed > 0 && postFeedStock != null) {
                        try {
                            const res2 = await apiClient.patch(`/supplies/${supplyIdUsed}`, { currentStock: postFeedStock + qtyUsed, unit: previousSupplyUnit });
                            setSupplies(p => p.map(s => s._id === supplyIdUsed ? res2.data : s));
                            window.dispatchEvent(new CustomEvent('supply-updated', { detail: res2.data }));
                        } catch (err) { console.error('Revert feeding stock failed:', err); }
                    }
                } }));
            } catch (err) {
                console.error('Feeding failed:', err);
                setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, lastFedDate: animal.lastFedDate } : a));
                window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, lastFedDate: animal.lastFedDate } }));
                showModalMessage(t('feedingCare.feedingFailedTitle'), err.response?.data?.message || t('feedingCare.feedingFailedMessage'));
            } finally {
                setFeedingSubmitting(false);
            }
        };

        const handleSkipFeeding = async (e, animal) => {
            e.stopPropagation();
            const now = new Date().toISOString();
            const prevLastFedDate = animal.lastFedDate;
            // Optimistic: advance lastFedDate so it clears the overdue state
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, lastFedDate: now } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, lastFedDate: now } }));
            try {
                await apiClient.post(`/animals/${animal.id_public}/feeding`,
                    { skipped: true });
                setTaskUndoStack(prev => ({ ...prev, [`feed_${animal.id_public}`]: async () => {
                    setAllAnimalsRaw(p => p.map(a => a.id_public === animal.id_public ? { ...a, lastFedDate: prevLastFedDate } : a));
                    window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, lastFedDate: prevLastFedDate } }));
                    await apiClient.put(`/animals/${animal.id_public}`, { lastFedDate: prevLastFedDate })
                        .catch(err => console.error('Revert skip feeding failed:', err));
                } }));
            } catch (err) {
                console.error('Skip feeding failed:', err);
                setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, lastFedDate: animal.lastFedDate } : a));
            }
        };

        // Removes the feeding schedule entirely (not just a single instance) mirrors clearing it in the Routine Care tab.
        const handleDeleteFeedingSchedule = (e, animal) => {
            e.stopPropagation();
            if (!window.confirm(t('feedingCare.deleteFeedingScheduleConfirm', { name: animal.name || t('feedingCare.thisAnimal') }))) return;
            const prevInterval = animal.feedingIntervalHours;
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, feedingIntervalHours: null } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, feedingIntervalHours: null } }));
            apiClient.put(`/animals/${animal.id_public}`, { feedingIntervalHours: null })
                .catch(err => { console.error('Delete feeding schedule failed:', err); fetchAllAnimals(); });
            setTaskUndoStack(prev => ({ ...prev, [`feed_${animal.id_public}`]: async () => {
                setAllAnimalsRaw(p => p.map(a => a.id_public === animal.id_public ? { ...a, feedingIntervalHours: prevInterval } : a));
                window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, feedingIntervalHours: prevInterval } }));
                await apiClient.put(`/animals/${animal.id_public}`, { feedingIntervalHours: prevInterval })
                    .catch(err => { console.error('Revert delete feeding schedule failed:', err); fetchAllAnimals(); });
            } }));
        };

        const handleMarkEnclosureCleaningTaskDone = (e, enclosure, taskId) => {
            e.stopPropagation();
            const prevTasks = enclosure.cleaningTasks || [];
            const prevTask = prevTasks.find(t => t._id === taskId);
            const updated = prevTasks.map(t => t._id === taskId ? { ...t, lastDoneDate: new Date().toISOString() } : t);
            setEnclosures(prev => prev.map(enc => enc._id === enclosure._id ? { ...enc, cleaningTasks: updated } : enc));
            // The /complete route marks the task done, lowers stock for the task's assigned supplies
            // (with unit conversion), records the Usage-budget entries and logs the history entry.
            apiClient.post(`/enclosures/${enclosure._id}/tasks/${taskId}/complete`, {})
                .then(res => {
                    const { usageIds = [], supplies: usedSupplies = [] } = res.data || {};
                    usedSupplies.forEach(supply => {
                        setSupplies(p => p.map(s => s._id === supply._id ? supply : s));
                        window.dispatchEvent(new CustomEvent('supply-updated', { detail: supply }));
                    });
                    setTaskUndoStack(prev => ({ ...prev, [`enc_${enclosure._id}_${taskId}`]: async () => {
                        const reverted = updated.map(t => t._id === taskId ? prevTask : t);
                        setEnclosures(p => p.map(enc => enc._id === enclosure._id ? { ...enc, cleaningTasks: reverted } : enc));
                        await apiClient.patch(`/enclosures/${enclosure._id}`, { cleaningTasks: reverted })
                            .catch(err => { console.error('Revert enclosure task failed:', err); fetchEnclosures(); });
                        // Removing the usage entries also puts the used quantity back in stock.
                        await Promise.allSettled(usageIds.map(usageId => apiClient.delete(`/supplies/usage/${usageId}`)));
                        if (usageIds.length > 0) fetchSupplies();
                    } }));
                })
                .catch(err => {
                    console.error('Mark enclosure task done failed:', err);
                    showModalMessage(t('feedingCare.taskNotCompletedTitle'), err.response?.data?.message || t('feedingCare.taskNotCompletedMessage'));
                    fetchEnclosures();
                });
        };

        const handleDeleteEnclosureCleaningTask = (e, enclosure, taskId) => {
            e.stopPropagation();
            const prevTasks = enclosure.cleaningTasks || [];
            const prevTask = prevTasks.find(t => t._id === taskId);
            if (!window.confirm(t('feedingCare.deleteEnclosureTaskConfirm', {
                task: prevTask?.taskName || t('feedingCare.thisTask'),
                enclosure: enclosure.name,
            }))) return;
            const updated = prevTasks.filter(t => t._id !== taskId);
            setEnclosures(prev => prev.map(enc => enc._id === enclosure._id ? { ...enc, cleaningTasks: updated } : enc));
            apiClient.patch(`/enclosures/${enclosure._id}`, { cleaningTasks: updated })
                .catch(err => { console.error('Delete enclosure task failed:', err); fetchEnclosures(); });
            setTaskUndoStack(prev => ({ ...prev, [`enc_${enclosure._id}_${taskId}`]: async () => {
                const reverted = [...updated, prevTask];
                setEnclosures(p => p.map(enc => enc._id === enclosure._id ? { ...enc, cleaningTasks: reverted } : enc));
                await apiClient.patch(`/enclosures/${enclosure._id}`, { cleaningTasks: reverted })
                    .catch(err => { console.error('Revert delete enclosure task failed:', err); fetchEnclosures(); });
            } }));
        };

        const handleMarkAnimalCareTaskDone = (e, animal, taskIdx) => {
            e.stopPropagation();
            const fieldName = 'animalCareTasks';
            const prevList = animal[fieldName] || [];
            const updated = [...prevList];
            updated[taskIdx] = { ...updated[taskIdx], lastDoneDate: new Date().toISOString() };
            // Optimistic update
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: updated } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: updated } }));
            apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: updated })
                .catch(err => { console.error('Mark animal care task done failed:', err); fetchAllAnimals(); });
            setTaskUndoStack(prev => ({ ...prev, [`care_${animal.id_public}_${taskIdx}`]: async () => {
                const reverted = [...updated];
                reverted[taskIdx] = prevList[taskIdx];
                setAllAnimalsRaw(p => p.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: reverted } : a));
                window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: reverted } }));
                await apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: reverted })
                    .catch(err => { console.error('Revert animal care task failed:', err); fetchAllAnimals(); });
            } }));
        };

        const handleSkipAnimalCareTask = (e, animal, taskIdx) => {
            e.stopPropagation();
            const fieldName = 'animalCareTasks';
            const prevList = animal[fieldName] || [];
            const updated = [...prevList];
            const taskName = updated[taskIdx]?.taskName || t('feedingCare.careTask');
            updated[taskIdx] = { ...updated[taskIdx], lastDoneDate: new Date().toISOString(), lastSkipped: true };
            // Optimistic update
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: updated } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: updated } }));
            apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: updated })
                .catch(err => { console.error('Skip animal care task failed:', err); fetchAllAnimals(); });
            setTaskUndoStack(prev => ({ ...prev, [`care_${animal.id_public}_${taskIdx}`]: async () => {
                const reverted = [...updated];
                reverted[taskIdx] = prevList[taskIdx];
                setAllAnimalsRaw(p => p.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: reverted } : a));
                window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: reverted } }));
                await apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: reverted })
                    .catch(err => { console.error('Revert animal care task failed:', err); fetchAllAnimals(); });
            } }));
        };

        const handleDeleteAnimalCareTask = (e, animal, taskIdx) => {
            e.stopPropagation();
            const fieldName = 'animalCareTasks';
            const prevList = animal[fieldName] || [];
            const taskName = prevList[taskIdx]?.taskName || t('feedingCare.thisTask');
            if (!window.confirm(t('feedingCare.deleteAnimalCareTaskConfirm', {
                task: taskName,
                animal: animal.name || t('feedingCare.thisAnimal'),
            }))) return;
            const updated = prevList.filter((_, i) => i !== taskIdx);
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: updated } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: updated } }));
            apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: updated })
                .catch(err => { console.error('Delete animal care task failed:', err); fetchAllAnimals(); });
            setTaskUndoStack(prev => ({ ...prev, [`care_${animal.id_public}_${taskIdx}`]: async () => {
                const reverted = [...updated];
                reverted.splice(taskIdx, 0, prevList[taskIdx]);
                setAllAnimalsRaw(p => p.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: reverted } : a));
                window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: reverted } }));
                await apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: reverted })
                    .catch(err => { console.error('Revert delete animal care task failed:', err); fetchAllAnimals(); });
            } }));
        };

        // Generic handlers for the dedicated, individually-tracked Grooming/Special Care/Training
        // schedules ({ lastDoneDate, frequencyDays } shape, one Mongoose field per task).
        const handleMarkScheduleDone = (e, animal, fieldName) => {
            e.stopPropagation();
            const prevValue = animal[fieldName] || {};
            const updated = { ...prevValue, lastDoneDate: new Date().toISOString() };
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: updated } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: updated } }));
            apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: updated })
                .catch(err => { console.error('Mark schedule done failed:', err); fetchAllAnimals(); });
            setTaskUndoStack(prev => ({ ...prev, [`sched_${animal.id_public}_${fieldName}`]: async () => {
                setAllAnimalsRaw(p => p.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: prevValue } : a));
                window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: prevValue } }));
                await apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: prevValue })
                    .catch(err => { console.error('Revert schedule task failed:', err); fetchAllAnimals(); });
            } }));
        };

        const handleSkipScheduleTask = (e, animal, fieldName) => {
            e.stopPropagation();
            const prevValue = animal[fieldName] || {};
            const updated = { ...prevValue, lastDoneDate: new Date().toISOString(), lastSkipped: true };
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: updated } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: updated } }));
            apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: updated })
                .catch(err => { console.error('Skip schedule task failed:', err); fetchAllAnimals(); });
            setTaskUndoStack(prev => ({ ...prev, [`sched_${animal.id_public}_${fieldName}`]: async () => {
                setAllAnimalsRaw(p => p.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: prevValue } : a));
                window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: prevValue } }));
                await apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: prevValue })
                    .catch(err => { console.error('Revert schedule task failed:', err); fetchAllAnimals(); });
            } }));
        };

        // Removes the schedule entirely (not just a single instance) mirrors clearing it in the animal's edit form.
        const handleDeleteScheduleTask = (e, animal, fieldName, label) => {
            e.stopPropagation();
            if (!window.confirm(t('feedingCare.deleteScheduleConfirm', {
                schedule: label || t('feedingCare.schedule'),
                animal: animal.name || t('feedingCare.thisAnimal'),
            }))) return;
            const prevValue = animal[fieldName] || null;
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: null } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: null } }));
            apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: null })
                .catch(err => { console.error('Delete schedule task failed:', err); fetchAllAnimals(); });
            setTaskUndoStack(prev => ({ ...prev, [`sched_${animal.id_public}_${fieldName}`]: async () => {
                setAllAnimalsRaw(p => p.map(a => a.id_public === animal.id_public ? { ...a, [fieldName]: prevValue } : a));
                window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, [fieldName]: prevValue } }));
                await apiClient.put(`/animals/${animal.id_public}`, { [fieldName]: prevValue })
                    .catch(err => { console.error('Revert delete schedule task failed:', err); fetchAllAnimals(); });
            } }));
        };

        const handleUnquarantine = (e, animal) => {
            e.stopPropagation();
            if (!window.confirm(t('health.confirmRelease', { name: animal.name || t('health.thisAnimal') }))) return;
            const today = new Date().toISOString().substring(0, 10);
            const patch = { isQuarantine: false, quarantineDetails: { ...(animal.quarantineDetails || {}), status: 'None', endDate: today } };
            const prev = { isQuarantine: animal.isQuarantine, quarantineDetails: animal.quarantineDetails };
            // Optimistic update
            setAllAnimalsRaw(prevArr => prevArr.map(a => a.id_public === animal.id_public ? { ...a, ...patch } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, ...patch } }));
            apiClient.put(`/animals/${animal.id_public}`, patch)
                .catch(err => { console.error('Unquarantine failed:', err); setAllAnimalsRaw(prevArr => prevArr.map(a => a.id_public === animal.id_public ? { ...a, ...prev } : a)); });
        };

        const handleDischargeTreatment = (e, animal) => {
            e.stopPropagation();
            if (!window.confirm(t('health.confirmEndTreatment', { name: animal.name || t('health.thisAnimal') }))) return;
            const today = new Date().toISOString().substring(0, 10);
            const meds = parseArrayField(animal.medications);
            const updatedMeds = meds.map(m => {
                const isActive = (!m.status || m.status === 'active') && (!m.stopDate || new Date(m.stopDate) >= new Date());
                return isActive ? { ...m, stopDate: today } : m;
            });
            // isInTreatment is derived, so ending treatment means finishing active medications above;
            // if an active critical condition remains, the animal will still show as "in treatment".
            const newIsInTreatment = computeIsInTreatment({ medications: updatedMeds, medicalConditions: animal.medicalConditions });
            if (newIsInTreatment) {
                window.alert(t('health.activeCriticalCondition', { name: animal.name || t('health.thisAnimal') }));
            }
            const patch = { isInTreatment: newIsInTreatment, medications: updatedMeds };
            const prev = { isInTreatment: animal.isInTreatment, medications: animal.medications };
            setAllAnimalsRaw(prevArr => prevArr.map(a => a.id_public === animal.id_public ? { ...a, ...patch } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, ...patch } }));
            apiClient.put(`/animals/${animal.id_public}`, patch)
                .catch(err => { console.error('End treatment failed:', err); setAllAnimalsRaw(prevArr => prevArr.map(a => a.id_public === animal.id_public ? { ...a, ...prev } : a)); });
        };

        const handleMedicationAction = (e, animal, medId, action) => {
            e.stopPropagation();
            const meds = parseArrayField(animal.medications);
            const idx = meds.findIndex(m => m.id === medId);
            if (idx === -1) return;
            const med = meds[idx];
            const updatedMed = { ...med };

            if (action === 'confirm') {
                updatedMed.administrations = [...(med.administrations || []), { date: new Date().toISOString() }];
            } else if (action === 'prolong') {
                const unitLabel = t(med.intervalUnit === 'hours' ? 'health.hours' : 'health.days');
                const input = window.prompt(t('health.extendStopDatePrompt', { name: med.name, unit: unitLabel }), med.intervalUnit === 'hours' ? '24' : '7');
                if (!input) return;
                const amount = Number(input);
                if (!amount || amount <= 0) return;
                const unitMs = med.intervalUnit === 'hours' ? 3600000 : 86400000;
                const base = med.stopDate ? new Date(med.stopDate).getTime() : Date.now();
                updatedMed.stopDate = new Date(base + amount * unitMs).toISOString().substring(0, 10);
            } else if (action === 'finish') {
                if (!window.confirm(t('health.finishMedicationConfirm', { name: med.name }))) return;
                updatedMed.stopDate = new Date().toISOString().substring(0, 10);
            } else {
                return;
            }

            const updatedMeds = [...meds];
            updatedMeds[idx] = updatedMed;
            // isInTreatment is derived from active medications/critical conditions recompute it
            // optimistically here too, so the badge updates immediately (backend recomputes on save).
            const newIsInTreatment = computeIsInTreatment({ medications: updatedMeds, medicalConditions: animal.medicalConditions });
            const patch = { medications: updatedMeds, isInTreatment: newIsInTreatment };
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, ...patch } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, ...patch } }));
            apiClient.put(`/animals/${animal.id_public}`, patch)
                .catch(err => { console.error('Medication action failed:', err); fetchAllAnimals(); });
        };

        const handleReproStatusUpdate = (e, animal, patch) => {
            e.stopPropagation();
            // Optimistic update
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, ...patch } : a));
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, ...patch } }));
            let litterPatch = null;
            const _skipLitterSync = animal.gender === 'Male';
            if (!_skipLitterSync && animal.isPlannedMating && patch.isPlannedMating === false && !patch.isInMating) {
                litterPatch = { isPlanned: false };
            } else if (!_skipLitterSync && animal.isPlannedMating && patch.isInMating) {
                litterPatch = { isPlanned: false, matingDate: patch.matingDate };
            } else if (!_skipLitterSync && animal.isInMating && patch.isPregnant) {
                litterPatch = { pregnancyDate: patch.pregnancyDate };
            } else if (!_skipLitterSync && animal.isPregnant && patch.isNursing) {
                litterPatch = { birthDate: patch.birthDate };
            } else if (!_skipLitterSync && animal.isNursing && patch.isNursing === false) {
                litterPatch = { weaningDate: patch.weaningDate };
            }

            if (litterPatch && animal._litterId) {
                apiClient.put(`/litters/${animal._litterId}`, litterPatch)
                    .then(() => fetchLitters()) // Refetch litters to update the UI
                    .catch(err => console.error('Failed to update litter record:', err));
            }

            // The animal update is always performed
            apiClient.put(`/animals/${animal.id_public}`, patch)
                .catch(err => { console.error('Repro status update failed:', err); setAllAnimalsRaw(prev => prev.map(a => a.id_public === animal.id_public ? { ...a, ...Object.fromEntries(Object.keys(patch).map(k => [k, animal[k]])) } : a)); });
        };

        return (
            <div className="space-y-3 sm:space-y-4 mt-4">

                {/* -- 1. ENCLOSURES ------------------------------------------ */}
                {(!view || view === 'enclosures') && (<div className="border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden shadow-sm">
                    {/* Section header - collapse on click, Add button on right */}
                    {!view && <div className="relative flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 px-3 py-2.5 sm:px-4 sm:py-3 border-b cursor-pointer" onClick={() => toggleSection('enclosures')}>
                        <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none">
                            {collapsedMgmtSections['enclosures']
                                ? <ChevronDown className="w-4 h-4 text-gray-400 dark:text-dark-text-muted" />
                                : <ChevronUp className="w-4 h-4 text-gray-400 dark:text-dark-text-muted" />}
                        </div>
                        <div className="flex items-center gap-2">
                            <Home size={18} className="text-blue-600 dark:text-blue-400" />
                            <span className="font-semibold text-gray-800 dark:text-dark-text">Enclosures</span>
                            <span className="text-xs text-gray-500 dark:text-dark-text-muted bg-white/70 dark:bg-black/20 px-2 py-0.5 rounded-full">{enclosures.length}</span>
                        </div>
                    </div>}                     

                    {(!collapsedMgmtSections['enclosures'] || !!view) && (
                        <div className="p-3 space-y-2">{renderEnclosuresTab()}
                            {generalEnclosures.length === 0 && unassignedAnimals.length === 0 ? (
                                <div className="text-sm text-gray-400 dark:text-dark-text-muted text-center py-4">No enclosures yet. Click Add to create your first enclosure.</div>
                            ) : (
                                <>
                                    {/* Named enclosures */}
                                    {generalEnclosures.map(enc => {
                                        const occupants = enclosureAnimalMap[enc._id] || [];
                                        const isGrpCollapsed = collapsedMgmtGroups[`enc_${enc._id}`] || false;
                                        return (
                                            <div key={enc._id} className="border border-gray-200 dark:border-dark-border rounded-lg overflow-hidden">
                                                {/* Enclosure header */}
                                                <div className="relative flex items-center bg-blue-50/60 dark:bg-blue-900/20 px-3 py-2 cursor-pointer"
                                                    onClick={() => toggleGroup(`enc_${enc._id}`)}
                                                >
                                                    <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none">
                                                        {isGrpCollapsed
                                                            ? <ChevronDown className="w-3.5 h-3.5 text-gray-400 dark:text-dark-text-muted" />
                                                            : <ChevronUp className="w-3.5 h-3.5 text-gray-400 dark:text-dark-text-muted" />}
                                                    </div>
                                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                                        <span className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">{enc.name}</span>
                                                        {enc.enclosureType && <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">{enc.enclosureType}</span>}
                                                        {enc.size && <span className="text-xs text-gray-400 dark:text-dark-text-muted whitespace-nowrap hidden sm:inline shrink-0">{enc.size}</span>}
                                                        <span className="text-xs text-gray-500 dark:text-dark-text-muted bg-white/70 dark:bg-black/20 px-1.5 py-0.5 rounded-full shrink-0">{occupants.length}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1 ml-2 shrink-0" onClick={e => e.stopPropagation()}>
                                                        <button
                                                            onClick={() => {
                                                                setNewEnclosureForm({
                                                                    name: enc.name,
                                                                    enclosureType: enc.enclosureType || '',
                                                                    location: enc.location || '',
                                                                    dimensions: enc.dimensions || enc.size || '',
                                                                    capacity: enc.capacity || '',
                                                                    tempMin: enc.tempMin || '', tempMax: enc.tempMax || '',
                                                                    humidityMin: enc.humidityMin || '', humidityMax: enc.humidityMax || '', buildingId: enc.buildingId || '', roomId: enc.roomId || '',
                                                                    lightingSchedule: enc.lightingSchedule || '',
                                                                    notes: enc.notes || '',
                                                                    showDetailsOnPublicProfile: enc.showDetailsOnPublicProfile !== false,
                                                                    tags: enc.tags || [], speciesLabels: enc.speciesLabels || [],
                                                                    cleaningTasks: enc.cleaningTasks || [],
                                                                    purpose: enc.purpose || 'general',
                                                                    imageUrl: enc.imageUrl || ''
                                                                });
                                                                setEnclosureImagePreview(enc.imageUrl || null);
                                                                setEnclosureImageFile(null);
                                                                setEditingEnclosureId(enc._id);
                                                                setEnclosureFormVisible(true);
                                                                setCollapsedMgmtSections(p => ({...p, enclosures: false}));
                                                            }}
                                                            className="p-1 text-gray-400 dark:text-dark-text-muted hover:text-blue-600 rounded" title="Edit"
                                                        ><Edit size={13} /></button>
                                                        <button type="button" onClick={() => deleteEnclosureById(enc._id)}
                                                            className="p-1 text-gray-400 dark:text-dark-text-muted hover:text-red-500 rounded" title={t('animalList.delete')}
                                                        ><Trash2 size={13} /></button>
                                                    </div>
                                                </div>
                                                {!isGrpCollapsed && enc.notes && (
                                                    <div className="px-3 py-1.5 bg-gray-50 dark:bg-dark-surface text-xs text-gray-500 dark:text-dark-text-muted border-b border-gray-100">{enc.notes}</div>
                                                )}
                                                {!isGrpCollapsed && (
                                                    <div>
                                                        {occupants.length === 0
                                                            ? <div className="text-xs text-gray-400 dark:text-dark-text-muted text-center py-2">No animals assigned yet</div>
                                                            : (
                                                                <div className="p-1.5 sm:p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
                                                                    {occupants.map(a => (
                                                                        <AnimalCard key={a._id || a.id_public} animal={a} onEditAnimal={onEditAnimal} species={a.species} isSelectable={false} isSelected={false} onToggleSelect={() => {}} onTogglePrivacy={toggleAnimalPrivacy} onToggleOwned={toggleAnimalOwned}
                                                                            hideControls hideBreedingLines
                                                                            cardActions={
                                                                                <button onClick={(e) => { e.stopPropagation(); handleAssignAnimalToEnclosure(a.id_public, ''); }}
                                                                                    className="text-[10px] text-gray-400 dark:text-dark-text-muted hover:text-red-500 border border-gray-200 dark:border-dark-border hover:border-red-200 rounded px-1.5 py-0.5 w-full">
                                                                                    Remove
                                                                                </button>
                                                                            }
                                                                        />
                                                                    ))}
                                                                </div>
                                                            )
                                                        }
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}

                                    {/* Unassigned animals */}
                                    {unassignedAnimals.length > 0 && (
                                        <div className="border border-dashed border-gray-300 dark:border-dark-border rounded-lg overflow-hidden">
                                            <div className="relative flex items-center justify-between bg-gray-50 dark:bg-dark-surface px-3 py-2 cursor-pointer"
                                                onClick={() => toggleGroup('enc_unassigned')}
                                            >
                                                <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none">
                                                    {collapsedMgmtGroups['enc_unassigned']
                                                        ? <ChevronDown className="w-3.5 h-3.5 text-gray-400 dark:text-dark-text-muted" />
                                                        : <ChevronUp className="w-3.5 h-3.5 text-gray-400 dark:text-dark-text-muted" />}
                                                </div>
                                                <span className="font-medium text-sm text-gray-500 dark:text-dark-text-muted">Unassigned</span>
                                                <span className="text-xs text-gray-400 dark:text-dark-text-muted bg-white/70 dark:bg-black/20 px-2 py-0.5 rounded-full">{unassignedAnimals.length}</span>
                                            </div>
                                            {!collapsedMgmtGroups['enc_unassigned'] && (
                                                <div className="p-1.5 sm:p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3 bg-white dark:bg-dark-card-bg">
                                                    {unassignedAnimals.map(a => (
                                                        <AnimalCard key={a._id || a.id_public} animal={a} onEditAnimal={onEditAnimal} species={a.species} isSelectable={false} isSelected={false} onToggleSelect={() => {}} onTogglePrivacy={toggleAnimalPrivacy} onToggleOwned={toggleAnimalOwned}
                                                            hideControls hideBreedingLines
                                                            cardActions={
                                                                generalEnclosures.length > 0 ? (
                                                                    assigningAnimalId === a.id_public ? (
                                                                        <select autoFocus defaultValue=""
                                                                            onChange={e => { if (e.target.value) { handleAssignAnimalToEnclosure(a.id_public, e.target.value); } setAssigningAnimalId(null); }}
                                                                            onBlur={() => setAssigningAnimalId(null)}
                                                                            className="text-[10px] border border-blue-300 rounded p-1 w-full">
                                                                            <option value="" disabled>Select enclosure...</option>
                                                                            {generalEnclosures.map(enc => <option key={enc._id} value={enc._id}>{enc.name}</option>)}
                                                                        </select>
                                                                    ) : (
                                                                        <button onClick={(e) => { e.stopPropagation(); setAssigningAnimalId(a.id_public); }}
                                                                            className="text-[10px] text-blue-500 hover:text-blue-700 border border-blue-200 dark:border-blue-700/60 rounded px-1.5 py-0.5 w-full whitespace-nowrap">
                                                                            Assign
                                                                        </button>
                                                                    )
                                                                ) : null
                                                            }
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                </div>
            )}


                {/* -- 2. FEEDING & CARE -------------------------------------- */}
                {(!view || view === 'feeding') && (<div className="border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden shadow-sm">
                    <SectionHeader sectionKey="feedingCare"
                        icon={<Utensils size={18} className="text-green-600 dark:text-green-400" />}
                        title={t('feedingCare.title')}
                        count={(feedDue.length + groomingScheduleDue.length + trainingScheduleDue.length + scheduledCareDueCount + enclosureCleaningDue.length + generalTaskDue.length) > 0
                            ? t('feedingCare.dueCount', { count: feedDue.length + groomingScheduleDue.length + trainingScheduleDue.length + scheduledCareDueCount + enclosureCleaningDue.length + generalTaskDue.length })
                            : (feedDue.length + feedOk.length + groomingScheduleDue.length + groomingScheduleOk.length + trainingScheduleDue.length + trainingScheduleOk.length + animalsWithAnimalTasks.length + enclosureCleaningDue.length + enclosureCleaningOk.length + generalTaskDue.length + generalTaskOk.length)}
                        bgClass="bg-green-50 dark:bg-green-900/20" hideHeader={!!view} />
                    {(!collapsedMgmtSections['feedingCare'] || !!view) && (
                        <div className="p-3 space-y-4">
                            {(() => {
                                const feedingCareSections = [
                                    {
                                        key: 'general', title: t('feedingCare.customTasks'), icon: <ClipboardList size={16} className="text-blue-700 dark:text-blue-300" />, headerClass: 'bg-blue-50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-900/40',
                                        list: [...generalTaskDue, ...generalTaskOk], dueCount: generalTaskDue.length, colLabels: [t('feedingCare.lastDone'), t('feedingCare.notes')], entityLabel: t('feedingCare.task'),
                                        emptyText: t('feedingCare.noCustomTasks'),
                                        renderRow: task => <GeneralTaskBar key={task.id} task={task}
                                            onEdit={t => { setEditingGeneralTask(t); setShowGeneralTaskModal(true); }}
                                            onMarkDone={t => generalTasksState?.markGeneralTaskDone(t.id)}
                                            onSkip={t => generalTasksState?.skipGeneralTask(t.id)}
                                            onDelete={taskToDelete => { if (window.confirm(t('feedingCare.deleteCustomTaskConfirm', { name: taskToDelete.taskName }))) generalTasksState?.deleteGeneralTask(taskToDelete.id); }} />,
                                    },
                                    {
                                        key: 'feeding', title: t('feedingCare.feeding'), icon: <Utensils size={16} className="text-green-700 dark:text-green-300" />, headerClass: 'bg-green-50 dark:bg-green-900/20 border-b border-green-100 dark:border-green-900/40',
                                        list: [...feedDue, ...feedOk], dueCount: feedDue.length, colLabels: [t('feedingCare.lastFed'), t('feedingCare.diet')],
                                        emptyText: t('feedingCare.noFeedingSchedules'),
                                        renderRow: a => <FeedingAnimalBar key={a.id_public} animal={a} onViewAnimal={onViewAnimal} onEditAnimal={onEditAnimal} handleMarkFed={handleMarkFed} handleSkipFeeding={handleSkipFeeding} handleDeleteFeedingSchedule={handleDeleteFeedingSchedule} />,
                                    },
                                    {
                                        key: 'grooming', title: t('feedingCare.groomingSpecialCare'), icon: <Scissors size={16} className="text-teal-700 dark:text-teal-300" />, headerClass: 'bg-teal-50 dark:bg-teal-900/20 border-b border-teal-100 dark:border-teal-900/40',
                                        list: [...groomingScheduleDue, ...groomingScheduleOk], dueCount: groomingScheduleDue.length, colLabels: [t('feedingCare.lastDone'), t('feedingCare.task')],
                                        emptyText: t('feedingCare.noRoutineCareSchedules'),
                                        renderRow: entry => <ScheduleAnimalBar key={`${entry.animal.id_public}_${entry.key}`} animal={entry.animal} label={getScheduleDisplayLabel(entry)} fieldName={entry.key} onViewAnimal={onViewAnimal} onEditAnimal={onEditAnimal} handleMarkScheduleDone={handleMarkScheduleDone} handleSkipScheduleTask={handleSkipScheduleTask} handleDeleteScheduleTask={handleDeleteScheduleTask} />,
                                    },
                                    {
                                        key: 'training', title: t('feedingCare.training'), icon: <Dumbbell size={16} className="text-teal-700 dark:text-teal-300" />, headerClass: 'bg-teal-50 dark:bg-teal-900/20 border-b border-teal-100 dark:border-teal-900/40',
                                        list: [...trainingScheduleDue, ...trainingScheduleOk], dueCount: trainingScheduleDue.length, colLabels: [t('feedingCare.lastDone'), t('feedingCare.task')],
                                        emptyText: t('feedingCare.noBehaviorSchedules'),
                                        renderRow: entry => <ScheduleAnimalBar key={`${entry.animal.id_public}_${entry.key}`} animal={entry.animal} label={getScheduleDisplayLabel(entry)} fieldName={entry.key} onViewAnimal={onViewAnimal} onEditAnimal={onEditAnimal} handleMarkScheduleDone={handleMarkScheduleDone} handleSkipScheduleTask={handleSkipScheduleTask} handleDeleteScheduleTask={handleDeleteScheduleTask} />,
                                    },
                                    {
                                        key: 'animalcare', title: t('feedingCare.customAnimalCare'), icon: <ClipboardList size={16} className="text-teal-700 dark:text-teal-300" />, headerClass: 'bg-teal-50 dark:bg-teal-900/20 border-b border-teal-100 dark:border-teal-900/40',
                                        list: [...animalCareTaskDue, ...animalCareTaskOk], dueCount: animalCareTaskDue.length, colLabels: [t('feedingCare.lastDone'), t('feedingCare.task')],
                                        emptyText: t('feedingCare.noAnimalCareTasks'),
                                        renderRow: entry => <AnimalCareTaskBar key={`${entry.animal.id_public}_${entry.taskIdx}`} animal={entry.animal} taskIdx={entry.taskIdx} task={entry.task} onViewAnimal={onViewAnimal} onEditAnimal={onEditAnimal} handleMarkAnimalCareTaskDone={handleMarkAnimalCareTaskDone} handleSkipAnimalCareTask={handleSkipAnimalCareTask} handleDeleteAnimalCareTask={handleDeleteAnimalCareTask} />,
                                    },
                                    {
                                        key: 'enclosurecleaning', title: t('feedingCare.enclosureTasks'), icon: <Wrench size={16} className="text-teal-700 dark:text-teal-300" />, headerClass: 'bg-teal-50 dark:bg-teal-900/20 border-b border-teal-100 dark:border-teal-900/40',
                                        list: [...enclosureCleaningDue, ...enclosureCleaningOk], dueCount: enclosureCleaningDue.length, colLabels: [t('feedingCare.lastDone'), t('feedingCare.task')], entityLabel: t('feedingCare.enclosure'),
                                        emptyText: t('feedingCare.noEnclosureTasks'),
                                        renderRow: entry => <EnclosureCleaningTaskBar key={`${entry.enclosure._id}_${entry.task._id}`} enclosure={entry.enclosure} task={entry.task} onViewEnclosure={handleOpenDetail} handleMarkEnclosureCleaningTaskDone={handleMarkEnclosureCleaningTaskDone} handleDeleteEnclosureCleaningTask={handleDeleteEnclosureCleaningTask} />,
                                    },
                                ];

                                return (
                                    <div className="space-y-4">
                                        {feedingCareSections.map(section => (
                                            <div key={section.key} className="border border-gray-200 dark:border-dark-text-muted rounded-lg overflow-hidden">
                                                <div className={`flex items-center justify-between p-3 cursor-pointer ${section.headerClass}`} onClick={() => toggleGroup(`feedcare_${section.key}`)}>
                                                    <div className="flex items-center gap-3">
                                                        {section.icon}
                                                        <span className="font-semibold text-gray-800 dark:text-dark-text text-base">{section.title}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-sm font-bold text-gray-500 dark:text-dark-text-secondary bg-white/80 dark:bg-black/20 px-2.5 py-1 rounded-full">{section.dueCount > 0 ? t('feedingCare.dueCount', { count: section.dueCount }) : section.list.length}</span>
                                                        {collapsedMgmtGroups[`feedcare_${section.key}`] ? <ChevronDown size={18} className="text-gray-500 dark:text-dark-text-muted" /> : <ChevronUp size={18} className="text-gray-500 dark:text-dark-text-muted" />}
                                                    </div>
                                                </div>
                                                {!collapsedMgmtGroups[`feedcare_${section.key}`] && (
                                                    <div className="p-2 space-y-1 bg-white dark:bg-dark-card-bg">
                                                        {section.list.length === 0 ? (
                                                            <div className="text-center text-sm text-gray-400 dark:text-dark-text-muted py-4">{section.emptyText}</div>
                                                        ) : (
                                                            <>
                                                                <div className={`hidden sm:grid ${section.key === 'general' ? 'grid-cols-[repeat(7,minmax(0,1fr))_7.5rem_15rem]' : 'grid-cols-[repeat(6,minmax(0,1fr))_7.5rem_15rem]'} items-center gap-4 px-[9px] py-1 text-xs font-semibold text-gray-500 dark:text-dark-text-secondary uppercase border-b border-gray-100 dark:border-dark-text-muted`}>
                                                                    <div className="col-span-2">{section.entityLabel || t('feedingCare.animal')}</div>
                                                                    <div>{section.colLabels[0]}</div>
                                                                    {section.key === 'general' && <div>{t('feedingCare.nextDue')}</div>}
                                                                    <div>{t('feedingCare.frequency')}</div>
                                                                    <div className="col-span-2">{section.colLabels[1]}</div>
                                                                    <div className="text-center">{t('feedingCare.status')}</div>
                                                                    <div className="text-right">{t('feedingCare.action')}</div>
                                                                </div>
                                                                {section.list.map(section.renderRow)}
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    )}
                </div>)}

                {/* -- 3. REPRODUCTION ---------------------------------------- */}
                {(!view || view === 'reproduction') && (<div className="border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden shadow-sm">
                    <SectionHeader sectionKey="reproduction"
                        icon={<Heart size={18} className="text-pink-600 dark:text-pink-400" />}
                        title={t('reproduction.title')} count={reproTotal} bgClass="bg-pink-50 dark:bg-pink-900/20" hideHeader={!!view} />
                    {(!collapsedMgmtSections['reproduction'] || !!view) && (
                        <div className="p-3 space-y-4">
                            <div className="border border-pink-200 dark:border-pink-900/40 rounded-lg overflow-hidden">
                                <div className="flex items-center justify-between p-3 bg-pink-50/60 dark:bg-pink-900/20">
                                    <div className="flex items-center gap-3">
                                        <Home size={16} className="text-pink-600 dark:text-pink-400" />
                                        <span className="font-semibold text-gray-800 dark:text-dark-text text-base">{t('reproduction.breedingNurseryEnclosures')}</span>
                                        <span className="text-sm font-bold text-gray-500 dark:text-dark-text-secondary bg-white/80 dark:bg-black/20 px-2.5 py-1 rounded-full">{reproEnclosures.length}</span>
                                    </div>
                                    <button onClick={() => openEnclosureModal(null, { purpose: 'reproduction' })} className="flex items-center gap-1 text-xs font-medium text-pink-600 dark:text-pink-400 hover:text-pink-800 dark:hover:text-pink-300 bg-white dark:bg-dark-card-bg border border-pink-200 dark:border-pink-900/40 px-2 py-1 rounded-lg">
                                        <Plus size={11} /> {t('reproduction.add')}
                                    </button>
                                </div>
                                <div className="p-3">
                                    {reproEnclosures.length === 0
                                        ? <div className="text-xs text-gray-400 dark:text-dark-text-muted text-center py-4">{t('reproduction.noBreedingNurseryEnclosures')}</div>
                                        : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                                {reproEnclosures.map(enclosure => (
                                                    <EnclosureCard key={enclosure._id} enclosure={enclosure} onViewAnimal={onViewAnimal} />
                                                ))}
                                            </div>
                                        )
                                    }
                            </div>
                        </div>
                        <label className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-dark-text-secondary select-none cursor-pointer w-fit">
                            <input
                                type="checkbox"
                                checked={hideReproMales}
                                onChange={toggleHideReproMales}
                                className="rounded border-gray-300 dark:border-dark-text-muted text-pink-600 focus:ring-pink-500"
                            /> {t('reproduction.hideMales')}
                        </label>
                        <label className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-dark-text-secondary select-none cursor-pointer w-fit">
                                <input
                                    type="checkbox"
                                    checked={showReproEnclosureAnimalsInLists}
                                    onChange={toggleShowReproEnclosureAnimalsInLists}
                                    className="rounded border-gray-300 dark:border-dark-text-muted text-pink-600 focus:ring-pink-500"
                                />
                                {t('reproduction.showEnclosureAnimals')}
                            </label>
                            {(() => {
                                const reproSections = [
                                    { key: 'planned', title: t('animalList.plannedMating'), list: hideReproMales ? plannedMatingList.filter(a => a.gender !== 'Male') : plannedMatingList, icon: <Calendar size={16} className="text-indigo-700 dark:text-indigo-300" />, headerClass: 'bg-indigo-50 dark:bg-indigo-900/20 border-b border-indigo-100 dark:border-indigo-900/40', emptyText: t('reproduction.noPlannedMatings') },
                                    { key: 'mating', title: t('animalList.inMating'), list: hideReproMales ? matingList.filter(a => a.gender !== 'Male') : matingList, icon: <Hourglass size={16} className="text-sky-700 dark:text-sky-300" />, headerClass: 'bg-sky-50 dark:bg-sky-900/20 border-b border-sky-100 dark:border-sky-900/40', emptyText: t('reproduction.noAnimalsMating') },
                                    { key: 'pregnant', title: t('animalList.pregnant'), list: hideReproMales ? pregnantList.filter(a => a.gender !== 'Male') : pregnantList, icon: <ScanHeart size={16} className="text-pink-700 dark:text-pink-300" />, headerClass: 'bg-pink-50 dark:bg-pink-900/20 border-b border-pink-100 dark:border-pink-900/40', emptyText: t('reproduction.noPregnantAnimals') },
                                    { key: 'nursing', title: t('animalList.nursing'), list: hideReproMales ? nursingList.filter(a => a.gender !== 'Male') : nursingList, icon: <Droplet size={16} className="text-violet-700 dark:text-violet-300" />, headerClass: 'bg-violet-50 dark:bg-violet-900/20 border-b border-violet-100 dark:border-violet-900/40', emptyText: t('reproduction.noNursingAnimals') }
                                ];

                                return (
                                    <div className="space-y-4">
                                        {reproSections.map(section => (
                                            <div key={section.key} className="border border-gray-200 dark:border-dark-text-muted rounded-lg overflow-hidden">
                                                <div className={`flex items-center justify-between p-3 cursor-pointer ${section.headerClass}`} onClick={() => toggleGroup(`repro_${section.key}`)}>
                                                    <div className="flex items-center gap-3">
                                                        {section.icon}
                                                        <span className="font-semibold text-gray-800 dark:text-dark-text text-base">{section.title}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-sm font-bold text-gray-500 dark:text-dark-text-secondary bg-white/80 dark:bg-black/20 px-2.5 py-1 rounded-full">{section.list.length}</span>
                                                        {collapsedMgmtGroups[`repro_${section.key}`] ? <ChevronDown size={18} className="text-gray-500 dark:text-dark-text-muted" /> : <ChevronUp size={18} className="text-gray-500 dark:text-dark-text-muted" />}
                                                    </div>
                                                </div>

                                                {!collapsedMgmtGroups[`repro_${section.key}`] && (
                                                    <div className="p-2 space-y-1 bg-white dark:bg-dark-card-bg">
                                                        {section.list.length === 0 ? (
                                                            <div className="text-center text-sm text-gray-400 dark:text-dark-text-muted py-4">
                                                                {section.emptyText}
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div className="hidden sm:grid grid-cols-7 items-center gap-4 px-3 py-1 text-xs font-semibold text-gray-500 dark:text-dark-text-secondary uppercase border-b border-gray-100 dark:border-dark-text-muted">
                                                                    <div className="col-span-2">{t('reproduction.animal')}</div>
                                                                    <div>{section.key === 'planned' ? t('reproduction.plannedMatingDate') : t('reproduction.matingDate')}</div>
                                                                    <div>{section.key === 'nursing' ? t('reproduction.birthDate') : t('reproduction.dueDate')}</div>
                                                                    <div>{t('reproduction.weaningDate')}</div>
                                                                    <div className="text-center">{t('reproduction.status')}</div>
                                                                    <div className="text-right pr-2">{t('reproduction.action')}</div>
                                                                </div>
                                                                {section.list.map(a => (
                                                                    <ReproductiveAnimalBar key={a.id_public} animal={a} onViewAnimal={onViewAnimal} onEditAnimal={onEditAnimal} onTransfer={onTransfer} handleReproStatusUpdate={handleReproStatusUpdate} />
                                                                ))}
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    )}
                </div>)}

                {/* -- 4. MEDICAL / QUARANTINE -------------------------------- */}
                {(!view || view === 'health') && (<div className="border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden shadow-sm">
                    <SectionHeader sectionKey="medical"
                        icon={<Activity size={18} className="text-red-600 dark:text-red-400" />}
                        title={t('health.sectionTitle')} count={quarantineList.length + treatmentList.length} bgClass="bg-red-50 dark:bg-red-900/20" hideHeader={!!view} />
                    {(!collapsedMgmtSections['medical'] || !!view) && (
                        <div className="p-3 space-y-4">
                            {/* Enclosures sub-panel */}
                            <div className="border border-orange-200 dark:border-orange-900/40 rounded-lg overflow-hidden">
                                <div className="flex items-center justify-between p-3 bg-orange-50/60 dark:bg-orange-900/20">
                                    <div className="flex items-center gap-3">
                                        <Home size={16} className="text-orange-600 dark:text-orange-400" />
                                        <span className="font-semibold text-gray-800 dark:text-dark-text text-base">{t('health.enclosures')}</span>
                                        <span className="text-sm font-bold text-gray-500 dark:text-dark-text-secondary bg-white/80 dark:bg-black/20 px-2.5 py-1 rounded-full">{healthEnclosures.length}</span>
                                    </div>
                                    <button onClick={() => openEnclosureModal(null, { purpose: 'medical' })} className="flex items-center gap-1 text-xs font-medium text-orange-600 dark:text-orange-400 hover:text-orange-800 dark:hover:text-orange-300 bg-white dark:bg-dark-card-bg border border-orange-200 dark:border-orange-900/40 px-2 py-1 rounded-lg">
                                        <Plus size={11} /> {t('health.add')}
                                    </button>
                                </div>
                                <div className="p-3">
                                    {healthEnclosures.length === 0
                                        ? <div className="text-xs text-gray-400 dark:text-dark-text-muted text-center py-4">{t('health.noEnclosures')}</div>
                                        : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                                {healthEnclosures.map(enclosure => (
                                                    <EnclosureCard key={enclosure._id} enclosure={enclosure} />
                                                ))}
                                            </div>
                                        )
                                    }
                                </div>
                            </div>
                            <label className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-dark-text-secondary select-none cursor-pointer w-fit mt-2">
                                <input
                                    type="checkbox"
                                    checked={showHealthEnclosureAnimalsInLists}
                                    onChange={toggleShowHealthEnclosureAnimalsInLists}
                                    className="rounded border-gray-300 dark:border-dark-text-muted text-orange-600 focus:ring-orange-500"
                                />
                                {t('health.showEnclosureAnimals')}
                            </label>
                            {(() => {
                                const healthSections = [
                                    { key: 'quarantine', title: t('animalList.quarantine'), list: quarantineList, icon: <AlertTriangle size={16} className="text-orange-700 dark:text-orange-300" />, headerClass: 'bg-orange-50 dark:bg-orange-900/20 border-b border-orange-100 dark:border-orange-900/40', emptyText: t('health.noQuarantineAnimals') },
                                    { key: 'treatment', title: t('animalList.inTreatment'), list: treatmentList, icon: <Activity size={16} className="text-red-700 dark:text-red-300" />, headerClass: 'bg-red-50 dark:bg-red-900/20 border-b border-red-100 dark:border-red-900/40', emptyText: t('health.noTreatmentAnimals') },
                                ];

                                return (
                                    <div className="space-y-4">
                                        {healthSections.map(section => (
                                            <div key={section.key} className="border border-gray-200 dark:border-dark-text-muted rounded-lg overflow-hidden">
                                                <div className={`flex items-center justify-between p-3 cursor-pointer ${section.headerClass}`} onClick={() => toggleGroup(`health_${section.key}`)}>
                                                    <div className="flex items-center gap-3">
                                                        {section.icon}
                                                        <span className="font-semibold text-gray-800 dark:text-dark-text text-base">{section.title}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-sm font-bold text-gray-500 dark:text-dark-text-secondary bg-white/80 dark:bg-black/20 px-2.5 py-1 rounded-full">{section.list.length}</span>
                                                        {collapsedMgmtGroups[`health_${section.key}`] ? <ChevronDown size={18} className="text-gray-500 dark:text-dark-text-muted" /> : <ChevronUp size={18} className="text-gray-500 dark:text-dark-text-muted" />}
                                                    </div>
                                                </div>

                                                {!collapsedMgmtGroups[`health_${section.key}`] && (
                                                    <div className="p-2 space-y-1 bg-white dark:bg-dark-card-bg">
                                                        {section.list.length === 0 ? (
                                                            <div className="text-center text-sm text-gray-400 dark:text-dark-text-muted py-4">
                                                                {section.emptyText}
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div className={`hidden sm:grid items-center gap-4 px-3 py-1 text-xs font-semibold text-gray-500 dark:text-dark-text-secondary uppercase border-b border-gray-100 dark:border-dark-text-muted ${section.key === 'quarantine' ? 'grid-cols-7' : 'grid-cols-8'}`}>
                                                                    <div className="col-span-2">{t('health.animal')}</div>
                                                                    {section.key === 'quarantine' ? (
                                                                        <>
                                                                            <div>{t('health.typeReason')}</div>
                                                                            <div>{t('health.startDate')}</div>
                                                                            <div>{t('health.endDate')}</div>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <div>{t('health.reason')}</div>
                                                                            <div className="col-span-2">{t('health.medications')}</div>
                                                                            <div>{t('health.doseActions')}</div>
                                                                        </>
                                                                    )}
                                                                    <div className="text-center">{t('health.status')}</div>
                                                                    <div className="text-right pr-2">{t('health.action')}</div>
                                                                </div>
                                                                {section.list.map(a => (
                                                                    <HealthAnimalBar key={a.id_public} animal={a} type={section.key} onViewAnimal={onViewAnimal} onEditAnimal={onEditAnimal} handleUnquarantine={handleUnquarantine} handleDischargeTreatment={handleDischargeTreatment} handleMedicationAction={handleMedicationAction} parseArrayField={parseArrayField} calcNextDose={calcNextDose} formatNextDose={formatNextDose} />
                                                                ))}
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    )}
                </div>)}

                {/* -- 8. ACTIVITY LOG ? now a separate screen, accessed via button in header -- */}

                {/* -- Feeding Modal ------------------------------------------------------- */}
                {feedingModal && (
                    <div className="fixed inset-0 bg-black/50 z-[300] flex items-center justify-center p-4" onClick={() => setFeedingModal(null)}>
                        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-sm p-5 space-y-4" onClick={e => e.stopPropagation()}>
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="font-bold text-gray-800 dark:text-dark-text text-base">{t('feedingCare.recordFeedingTitle')}</h3>
                                    <p className="text-sm text-gray-500 dark:text-dark-text-muted mt-0.5">{feedingModal.animal.name}</p>
                                </div>
                                <button onClick={() => setFeedingModal(null)} aria-label={t('feedingCare.close')} className="text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text-secondary p-1 rounded"><X size={18} /></button>
                            </div>

                            {/* Food / Supply selector */}
                            <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wide">{t('feedingCare.foodSupply')}</label>
                                <select
                                    value={feedingForm.supplyId}
                                    onChange={e => {
                                        const selectedSupply = supplies.find(supply => supply._id === e.target.value);
                                        const assignment = getAssignedDietSupply(feedingModal.animal.dietSupplies, selectedSupply);
                                        const supplyUnit = getCanonicalFeedingUnit(selectedSupply?.unit);
                                        const assignedUnit = getCanonicalFeedingUnit(assignment?.unit || selectedSupply?.unit);
                                        const assignedQuantity = Number(assignment?.quantity);
                                        const canUseAssignedQuantity = Number.isFinite(assignedQuantity) && assignedQuantity > 0 &&
                                            convertFeedingQuantity(1, assignedUnit, supplyUnit || assignedUnit) != null;
                                        setFeedingForm(f => ({
                                            ...f,
                                            supplyId: e.target.value,
                                            qty: canUseAssignedQuantity ? String(assignedQuantity) : '1',
                                            qtyUnit: canUseAssignedQuantity || !supplyUnit ? assignedUnit : supplyUnit,
                                        }));
                                    }}
                                    className="w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/40 focus:border-primary"
                                >
                                    <option value="">{t('feedingCare.noFoodSelected')}</option>
                                    {supplies.filter(s => s.category === 'Food').map(s => (
                                        <option key={s._id} value={s._id}>
                                            {s.name}{s.feederType ? ` (${s.feederType}${s.feederSize ? ` · ${s.feederSize}` : ''})` : ''}{s.currentStock != null ? ` · ${s.currentStock} ${s.unit || t('feedingCare.inStock')}` : ''}
                                        </option>
                                    ))}
                                    {supplies.filter(s => s.category === 'Food').length === 0 && (
                                        <option disabled>{t('feedingCare.noFoodItems')}</option>
                                    )}
                                </select>
                            </div>

                            {/* Quantity + stock deduction ? only shown when a supply is selected */}
                            {feedingForm.supplyId && (() => {
                                const s = supplies.find(x => x._id === feedingForm.supplyId);
                                const stockUnit = getCanonicalFeedingUnit(s?.unit);
                                const quantityInStockUnits = convertFeedingQuantity(feedingForm.qty, feedingForm.qtyUnit, stockUnit || feedingForm.qtyUnit);
                                const stockAfter = quantityInStockUnits == null
                                    ? null
                                    : Math.max(0, Math.round((s.currentStock - quantityInStockUnits) * 1000000) / 1000000);
                                const unitOptions = getCompatibleFeedingUnits(s?.unit);
                                const assignedSupply = getAssignedDietSupply(feedingModal.animal.dietSupplies, s);
                                const hasUnitMismatch = Boolean(assignedSupply?.unit) &&
                                    convertFeedingQuantity(1, assignedSupply.unit, stockUnit || assignedSupply.unit) == null;
                                return (
                                    <div className="space-y-2">
                                        {/* Deduct from stock toggle */}
                                        <label className="flex items-center gap-2 cursor-pointer select-none">
                                            <input
                                                type="checkbox"
                                                checked={feedingForm.updateStock}
                                                onChange={e => setFeedingForm(f => ({ ...f, updateStock: e.target.checked }))}
                                                className="w-4 h-4 rounded accent-green-500"
                                            />
                                            <span className="text-sm text-gray-700 dark:text-dark-text-secondary">{t('feedingCare.deductFromStock')}</span>
                                            {s && <span className="text-xs text-gray-400 dark:text-dark-text-muted">{t('feedingCare.currentStock', { stock: s.currentStock, unit: s.unit })}</span>}
                                        </label>
                                        {/* Quantity input ? only when deducting */}
                                        {feedingForm.updateStock && (
                                            <div className="space-y-1">
                                                <label className="block text-xs font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wide">{t('feedingCare.quantity')}</label>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="number" min="0.000001" step="any"
                                                        value={feedingForm.qty}
                                                        onChange={e => setFeedingForm(f => ({ ...f, qty: e.target.value }))}
                                                        className="min-w-0 flex-1 border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/40 focus:border-primary"
                                                    />
                                                    <select
                                                        aria-label={t('feedingCare.feedingQuantityUnit')}
                                                        value={feedingForm.qtyUnit}
                                                        onChange={e => setFeedingForm(f => ({ ...f, qtyUnit: e.target.value }))}
                                                        className="w-28 border border-gray-300 dark:border-dark-border rounded-lg px-2 py-2 text-sm bg-white dark:bg-dark-card-bg"
                                                    >
                                                        {!feedingForm.qtyUnit && <option value="">{t('feedingCare.unit')}</option>}
                                                        {unitOptions.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                                                    </select>
                                                </div>
                                                {!s?.unit && <p className="text-xs text-amber-600 dark:text-amber-400">{t('feedingCare.inventoryNoUnit')}</p>}
                                                {hasUnitMismatch && <p className="text-xs text-amber-600 dark:text-amber-400">{t('feedingCare.dietUnitMismatch')}</p>}
                                                {s && stockAfter != null && <p className="text-xs text-gray-400 dark:text-dark-text-muted">{t('feedingCare.stockAfter', {
                                                    currentStock: s.currentStock,
                                                    stockUnit: s.unit,
                                                    quantity: quantityInStockUnits,
                                                    quantityUnit: s.unit || feedingForm.qtyUnit,
                                                    stockAfter,
                                                    stockAfterUnit: s.unit || feedingForm.qtyUnit,
                                                })}</p>}
                                            </div>
                                        )}
                                    </div>
                                );
                            })()}

                            {/* Notes */}
                            <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wide">{t('feedingCare.notes')}</label>
                                <input
                                    type="text"
                                    value={feedingForm.notes}
                                    onChange={e => setFeedingForm(f => ({ ...f, notes: e.target.value }))}
                                    placeholder={t('feedingCare.feedingNotesPlaceholder')}
                                    className="w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/40 focus:border-primary"
                                />
                            </div>

                            <div className="flex gap-2 pt-1">
                                <button
                                    onClick={handleFeedingSubmit}
                                    disabled={feedingSubmitting}
                                    className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg text-sm transition"
                                >
                                    {feedingSubmitting ? t('feedingCare.recording') : t('feedingCare.recordFeeding')}
                                </button>
                                <button
                                    onClick={() => setFeedingModal(null)}
                                    className="px-4 py-2 text-sm text-gray-600 dark:text-dark-text-secondary hover:text-gray-800 dark:hover:text-dark-text border border-gray-300 dark:border-dark-border rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover transition"
                                >
                                    {t('feedingCare.cancel')}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        );
    };

    // Lite mode: compact horizontal rows (the shared LiteAnimalRow component) in place of the
    // full site's grid/table views, for My Animals as well as the animals nested inside the
    // Enclosure and Collections group cards (see docs/lite-web-toggle-brainstorm.md).
    const renderLiteEnclosuresList = () => (
        <div className="space-y-2">
            {enclosures.length === 0 ? (
                <div className="text-center py-16 text-gray-400 dark:text-dark-text-muted text-sm">{t('enclosures.liteNoEnclosures')}</div>
            ) : (
                enclosures.map(enc => {
                    const occupants = enclosureAnimalMap[enc._id] || [];
                    const capacity = parseInt(enc.capacity, 10);
                    const isExpanded = liteExpandedEnclosureId === enc._id;
                    return (
                        <div key={enc._id} className="bg-white dark:bg-dark-card-bg border-2 border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden">
                            <button
                                onClick={() => setLiteExpandedEnclosureId(prev => prev === enc._id ? null : enc._id)}
                                className="w-full flex items-center gap-3 p-2.5 text-left active:scale-[0.99] transition"
                            >
                                <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-dark-surface flex items-center justify-center text-gray-400 dark:text-dark-text-muted">
                                    {enc.imageUrl ? <img src={enc.imageUrl} alt={enc.name} className="w-full h-full object-cover" /> : <Home size={20} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-800 dark:text-dark-text truncate">{enc.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-dark-text-muted truncate">
                                        {enc.enclosureType || t('enclosures.title')} • {t('collections.animalCount', { count: occupants.length })}{capacity > 0 ? ` / ${capacity}` : ''}
                                    </p>
                                </div>
                                {/* Opens the same EnclosureDetailModal the Full enclosure view uses, which is
                                    already wired for assign/unassign Lite gets it without a second
                                    implementation. */}
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleOpenDetail(enc); }}
                                    className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-primary dark:hover:text-dark-primary rounded-full hover:bg-gray-100 dark:hover:bg-dark-surface-hover shrink-0"
                                    title={t('enclosures.assignOrRemoveAnimals')}
                                >
                                    <Users size={15} />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); openEnclosureModal(enc); }}
                                    className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-primary dark:hover:text-dark-primary rounded-full hover:bg-gray-100 dark:hover:bg-dark-surface-hover shrink-0"
                                    title={t('enclosures.editEnclosure')}
                                >
                                    <Edit size={15} />
                                </button>
                                {isExpanded ? <ChevronUp size={18} className="text-gray-300 dark:text-dark-text-muted shrink-0" /> : <ChevronDown size={18} className="text-gray-300 dark:text-dark-text-muted shrink-0" />}
                            </button>
                            {isExpanded && (
                                <div className="p-2 pt-0 space-y-2 bg-gray-50 dark:bg-dark-surface">
                                    {occupants.length === 0 ? (
                                        <p className="text-xs text-gray-400 dark:text-dark-text-muted text-center py-3">{t('enclosures.noAnimalsAssignedYet')}</p>
                                    ) : (
                                        occupants.map(a => (
                                            <LiteAnimalRow
                                                key={a.id_public || a._id}
                                                animal={a}
                                                onViewAnimal={onViewAnimal}
                                                toggleAnimalOwned={toggleAnimalOwned}
                                                onUpdateAnimal={onUpdateAnimal}
                                            />
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );

    const renderLiteCollectionsList = () => {
        const allOwnedAnimals = displayedAnimalsForList.filter(a => !a.archived);
        return (
            <div className="space-y-2">
                {userCollections.length === 0 ? (
                    <div className="text-center py-16 text-gray-400 dark:text-dark-text-muted text-sm">{t('collections.noCollectionsTitle')}</div>
                ) : (
                    userCollections.map(col => {
                        const colAnimals = allOwnedAnimals.filter(a => (animalCollections[a.id_public] || []).includes(col.id));
                        const isExpanded = liteExpandedCollectionId === col.id;
                        return (
                            <div key={col.id} className="bg-white dark:bg-dark-card-bg border-2 border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden">
                                <button
                                    onClick={() => setLiteExpandedCollectionId(prev => prev === col.id ? null : col.id)}
                                    className="w-full flex items-center gap-3 p-2.5 text-left active:scale-[0.99] transition"
                                >
                                    <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${col.color || DEFAULT_COLLECTION_COLOR}22`, color: col.color || DEFAULT_COLLECTION_COLOR }}>
                                        {React.createElement(getCollectionIcon(col.icon), { size: 20 })}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-gray-800 dark:text-dark-text truncate">{col.name}</p>
                                        <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('collections.animalCount', { count: colAnimals.length })}</p>
                                    </div>
                                    <div className="flex items-center gap-0.5 shrink-0">
                                        {/* Toggles the "add animals" picker below. stopPropagation so it
                                            doesn't also expand/collapse the group card. */}
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setLiteAssigningCollectionId(prev => prev === col.id ? null : col.id); }}
                                            className="p-1.5 text-gray-400 dark:text-dark-text-muted hover:text-primary dark:hover:text-dark-primary rounded-full hover:bg-gray-100 dark:hover:bg-dark-surface-hover"
                                            title={t('collections.addOrRemoveAnimals')}
                                            aria-expanded={liteAssigningCollectionId === col.id}
                                        >
                                            <Plus size={15} />
                                        </button>
                                        {isExpanded ? <ChevronUp size={18} className="text-gray-300 dark:text-dark-text-muted shrink-0" /> : <ChevronDown size={18} className="text-gray-300 dark:text-dark-text-muted shrink-0" />}
                                    </div>
                                </button>
                                {liteAssigningCollectionId === col.id && (
                                    // Add/remove picker. Lists every owned animal not already in the
                                    // collection, plus current members so they can be removed without
                                    // opening each one. Reuses the same helpers the Full view uses, so
                                    // localStorage + API stay in sync.
                                    <div className="px-2.5 pb-2.5">
                                        <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-border rounded-lg shadow-sm p-2 max-h-64 overflow-y-auto">
                                            {(() => {
                                                const inCol = new Set(colAnimals.map(a => a.id_public));
                                                const unassigned = allOwnedAnimals.filter(a => !inCol.has(a.id_public));
                                                if (unassigned.length === 0 && colAnimals.length === 0) {
                                                    return <p className="text-xs text-gray-400 dark:text-dark-text-muted text-center py-2">{t('collections.noAnimalsToAdd')}</p>;
                                                }
                                                return (
                                                    <>
                                                        {colAnimals.length > 0 && (
                                                            <p className="text-[11px] font-semibold text-gray-500 dark:text-dark-text-secondary px-1 pb-0.5">{t('collections.inCollectionRemoveHint')}</p>
                                                        )}
                                                        {colAnimals.map(a => (
                                                            <button
                                                                key={a.id_public}
                                                                onClick={(e) => { e.stopPropagation(); removeAnimalFromCollection(a.id_public, col.id); }}
                                                                className="w-full flex items-center gap-2 text-left text-xs px-1.5 py-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded text-gray-700 dark:text-dark-text-secondary"
                                                            >
                                                                <X size={16} className="text-red-500 shrink-0" />
                                                                <span className="truncate">{formatAnimalDisplayName({ ...a, name: a.name || t('collections.unnamedAnimal') })}</span>
                                                            </button>
                                                        ))}
                                                        {unassigned.length > 0 && (
                                                            <p className="text-[11px] font-semibold text-gray-500 dark:text-dark-text-secondary px-1 pt-1.5 pb-0.5">{t('collections.addToThisCollection')}</p>
                                                        )}
                                                        {unassigned.map(a => (
                                                            <button
                                                                key={a.id_public}
                                                                onClick={(e) => { e.stopPropagation(); assignAnimalToCollection(a.id_public, col.id); }}
                                                                className="w-full flex items-center gap-2 text-left text-xs px-1.5 py-1 hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded text-gray-700 dark:text-dark-text-secondary"
                                                            >
                                                                <Plus size={12} className="text-primary dark:text-dark-primary shrink-0" />
                                                                <span className="truncate">{formatAnimalDisplayName({ ...a, name: a.name || t('collections.unnamedAnimal') })}</span>
                                                            </button>
                                                        ))}
                                                    </>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                )}
                                {isExpanded && (
                                    <div className="p-2 pt-0 space-y-2 bg-gray-50 dark:bg-dark-surface">
                                        {colAnimals.length === 0 ? (
                                            <p className="text-xs text-gray-400 dark:text-dark-text-muted text-center py-3">{t('collections.noAnimalsInCollectionYet')}</p>
                                        ) : (
                                            colAnimals.map(a => (
                                                <LiteAnimalRow
                                                    key={a.id_public || a._id}
                                                    animal={a}
                                                    onViewAnimal={onViewAnimal}
                                                    toggleAnimalOwned={toggleAnimalOwned}
                                                    onUpdateAnimal={onUpdateAnimal}
                                                />
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        );
    };

    const renderEnclosuresTab = () => { // --- Filtering ---
        let filteredEnclosures = [...enclosures];
        if (enclosureSearch) { filteredEnclosures = filteredEnclosures.filter(e => e.name.toLowerCase().includes(enclosureSearch.toLowerCase())); }
        if (enclosureTypeFilter) { filteredEnclosures = filteredEnclosures.filter(e => e.enclosureType === enclosureTypeFilter); }
        if (enclosureStatusFilter) { if (enclosureStatusFilter === 'occupied') { filteredEnclosures = filteredEnclosures.filter(e => (enclosureAnimalMap[e._id] || []).length > 0); } else if (enclosureStatusFilter === 'empty') { filteredEnclosures = filteredEnclosures.filter(e => (enclosureAnimalMap[e._id] || []).length === 0); } }
        if (enclosureBuildingFilter) { if (enclosureRoomFilter) { filteredEnclosures = filteredEnclosures.filter(e => e.roomId === enclosureRoomFilter); } else { filteredEnclosures = filteredEnclosures.filter(e => e.buildingId === enclosureBuildingFilter); } }
        if (enclosureSpeciesFilter) { filteredEnclosures = filteredEnclosures.filter(e => (e.speciesLabels || []).includes(enclosureSpeciesFilter)); }

        const toggleEncGroup = (key) => setCollapsedMgmtGroups(prev => ({ ...prev, [key]: !prev[key] }));

        const handleAssignAnimalToEnclosureInline = (animalIdPublic, enclosureId) => {
            const newEnclosureId = enclosureId || null;
            const prevRaw = allAnimalsRaw;
            setAllAnimalsRaw(prev => prev.map(a => a.id_public === animalIdPublic ? { ...a, enclosureId: newEnclosureId } : a));
            setAssigningAnimalId(null);
            apiClient.patch(`/enclosures/assign-animal`,
                { animalId_public: animalIdPublic, enclosureId: newEnclosureId })
                .catch(err => {
                    console.error('Assign enclosure failed:', err);
                    setAllAnimalsRaw(prevRaw);
                });
        };

        return (
            <div className="space-y-4">
                {/* Search/Filter Bar */}
                <div className="p-2 bg-gray-50 dark:bg-dark-card-bg border border-transparent dark:border-dark-text-muted rounded-lg flex flex-wrap items-center gap-2">
                    {/* View mode toggle: Cards (default) vs collapsible Sections */}
                    <div className="flex border border-gray-200 dark:border-dark-text-muted rounded-lg overflow-hidden shrink-0">
                        <button onClick={() => setEnclosuresViewMode('cards')}
                            className={`p-2 transition text-xs font-medium flex items-center gap-1 ${enclosuresViewMode === 'cards' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-white dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'}`}
                            title={t('enclosures.cardView')}>
                            <LayoutGrid size={14} />
                        </button>
                        <button onClick={() => setEnclosuresViewMode('sections')}
                            className={`p-2 transition text-xs font-medium flex items-center gap-1 border-l border-gray-200 dark:border-dark-text-muted ${enclosuresViewMode === 'sections' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-white dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'}`}
                            title={t('enclosures.sectionView')}>
                            <ClipboardList size={14} />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setDefaultEnclosuresViewMode(enclosuresViewMode); }}
                            className={`p-2 transition text-xs font-medium flex items-center gap-1 border-l border-gray-200 dark:border-dark-text-muted ${defaultEnclosuresViewMode === enclosuresViewMode ? 'text-red-500' : 'text-gray-400 dark:text-dark-text-muted hover:text-red-400'}`}
                            title={t('enclosures.pinDefaultView')}>
                            <Pin size={14} fill={defaultEnclosuresViewMode === enclosuresViewMode ? 'currentColor' : 'none'} />
                        </button>
                    </div>
                    <div className="relative flex-grow">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-dark-text-muted" />
                        <input 
                            type="text"
                            placeholder={t('enclosures.searchPlaceholder')}
                            value={enclosureSearch}
                            onChange={e => setEnclosureSearch(e.target.value)}
                            className="w-full pl-10 p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted focus:ring-primary focus:border-primary"
                        />
                    </div>
                    <select value={enclosureStatusFilter} onChange={e => setEnclosureStatusFilter(e.target.value)} className={`${FILTER_SELECT_CLS} bg-white dark:bg-dark-card-bg focus:ring-primary focus:border-primary`}>
                        <option value="">{t('enclosures.statusFilter')}</option>
                        <option value="occupied">{t('enclosures.occupiedFilter')}</option>
                        <option value="empty">{t('enclosures.emptyFilter')}</option>
                    </select>
                    <select value={enclosureBuildingFilter} onChange={e => { setEnclosureBuildingFilter(e.target.value); setEnclosureRoomFilter(''); }} className={`${FILTER_SELECT_CLS} bg-white dark:bg-dark-card-bg focus:ring-primary focus:border-primary`}>
                        <option value="">{t('enclosures.buildingFilter')}</option>
                        {locations.filter(l => l.type === 'building').map(building => ( <option key={building._id} value={building._id}>{building.name}</option> ))}
                    </select>
                    <select value={enclosureRoomFilter} onChange={e => setEnclosureRoomFilter(e.target.value)} disabled={!enclosureBuildingFilter} className={`${FILTER_SELECT_CLS} bg-white dark:bg-dark-card-bg focus:ring-primary focus:border-primary disabled:bg-gray-100 dark:disabled:bg-dark-surface disabled:cursor-not-allowed`}>
                        <option value="">{t('enclosures.roomFilter')}</option>
                        {enclosureBuildingFilter && locations .filter(l => l.type === 'room' && l.parentLocationId === enclosureBuildingFilter) .map(room => ( <option key={room._id} value={room._id}>{room.name}</option> )) }
                    </select>
                    <select value={enclosureSpeciesFilter} onChange={e => setEnclosureSpeciesFilter(e.target.value)} className={`${FILTER_SELECT_CLS} bg-white dark:bg-dark-card-bg focus:ring-primary focus:border-primary`}>
                        <option value="">{t('enclosures.suitableSpeciesFilter')}</option>
                        {enclosureSpeciesLabels.map(species => ( <option key={species} value={species}>{species}</option> ))}
                    </select>
                    <button onClick={() => setShowLocationManager(true)} className="p-2 text-sm border border-gray-300 dark:border-dark-text-muted dark:bg-dark-card-bg dark:text-dark-text-secondary dark:hover:bg-dark-surface-hover rounded-lg flex items-center gap-1.5"> <Settings size={14} /> {t('enclosures.manageLocations')} </button>
                </div>

                {enclosuresViewMode === 'cards' ? (
                    <>
                        {/* Main Content */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {filteredEnclosures.map(enclosure => ( <EnclosureCard key={enclosure._id} enclosure={enclosure} /> ))}
                        </div>
                        {filteredEnclosures.length === 0 && ( <div className="text-center py-16 text-gray-500 dark:text-dark-text-secondary"> <Home size={48} className="mx-auto text-gray-300 dark:text-dark-border mb-4" /> <h3 className="font-semibold text-lg">{t('enclosures.noEnclosuresTitle')}</h3> <p className="text-sm mt-1">{t('enclosures.noEnclosuresDescription')}</p> </div> )}
                    </>
                ) : (
                    <div className="space-y-3">
                        {filteredEnclosures.length === 0 && unassignedAnimals.length === 0 ? (
                            <div className="text-center py-16 text-gray-500 dark:text-dark-text-secondary"> <Home size={48} className="mx-auto text-gray-300 dark:text-dark-border mb-4" /> <h3 className="font-semibold text-lg">{t('enclosures.noEnclosuresTitle')}</h3> <p className="text-sm mt-1">{t('enclosures.noEnclosuresDescription')}</p> </div>
                        ) : (
                            <>
                                {filteredEnclosures.map(enc => {
                                    const occupants = enclosureAnimalMap[enc._id] || [];
                                    const groupKey = `enc_${enc._id}`;
                                    const isGrpCollapsed = collapsedMgmtGroups[groupKey] || false;
                                    return (
                                        <div key={enc._id} className="border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden shadow-sm">
                                            {/* Enclosure header: thumbnail + name/info, collapsible */}
                                            <div className="flex items-center gap-3 bg-blue-50/60 dark:bg-blue-900/20 px-3 py-2 cursor-pointer"
                                                onClick={() => toggleEncGroup(groupKey)}
                                            >
                                                <div className="w-10 h-10 rounded-md overflow-hidden bg-gray-200 dark:bg-dark-card-bg flex items-center justify-center shrink-0">
                                                    {enc.imageUrl ? <img src={enc.imageUrl} alt={enc.name} className="w-full h-full object-cover" /> : <Home size={18} className="text-gray-400 dark:text-dark-text-muted" />}
                                                </div>
                                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                                    <span className="font-semibold text-sm text-gray-800 dark:text-dark-text truncate">{enc.name}</span>
                                                    {enc.enclosureType && <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">{enc.enclosureType}</span>}
                                                    <span className="text-xs text-gray-500 dark:text-dark-text-muted bg-white/70 dark:bg-black/20 px-1.5 py-0.5 rounded-full shrink-0">{occupants.length}</span>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                                                    <button onClick={() => openEnclosureModal(enc)} className="p-1 text-gray-400 dark:text-dark-text-muted hover:text-blue-600 rounded" title={t('enclosures.editEnclosure')}><Edit size={13} /></button>
                                                    <button type="button" onClick={() => deleteEnclosureById(enc._id)} className="p-1 text-gray-400 dark:text-dark-text-muted hover:text-red-500 rounded" title={t('animalList.delete')}><Trash2 size={13} /></button>
                                                </div>
                                                {isGrpCollapsed ? <ChevronDown className="w-4 h-4 text-gray-400 dark:text-dark-text-muted shrink-0" /> : <ChevronUp className="w-4 h-4 text-gray-400 dark:text-dark-text-muted shrink-0" />}
                                            </div>
                                            {!isGrpCollapsed && (
                                                occupants.length === 0 ? (
                                                    <div className="text-xs text-gray-400 dark:text-dark-text-muted text-center py-3">{t('enclosures.noAnimalsAssignedYet')}</div>
                                                ) : (
                                                    <div className="p-1.5 sm:p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
                                                        {occupants.map(a => (
                                                            <AnimalCard key={a._id || a.id_public} animal={a} onEditAnimal={onEditAnimal} species={a.species} isSelectable={false} isSelected={false} onToggleSelect={() => {}} onTogglePrivacy={toggleAnimalPrivacy} onToggleOwned={toggleAnimalOwned}
                                                                hideControls hideBreedingLines
                                                                statusSlot={
                                                                    <button onClick={(e) => { e.stopPropagation(); handleAssignAnimalToEnclosureInline(a.id_public, ''); }}
                                                                        className="text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full border border-red-200 dark:border-red-700/60 text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30">
                                                                        {t('enclosures.remove')}
                                                                    </button>
                                                                }
                                                            />
                                                        ))}
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    );
                                })}

                                {/* Unassigned animals section */}
                                {unassignedAnimals.length > 0 && (
                                    <div className="border border-dashed border-gray-300 dark:border-dark-border rounded-lg overflow-hidden">
                                        <div className="flex items-center justify-between bg-gray-50 dark:bg-dark-surface px-3 py-2 cursor-pointer"
                                            onClick={() => toggleEncGroup('enc_unassigned')}
                                        >
                                            <span className="font-medium text-sm text-gray-500 dark:text-dark-text-muted">{t('enclosures.unassigned')}</span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-400 dark:text-dark-text-muted bg-white/70 dark:bg-black/20 px-2 py-0.5 rounded-full">{unassignedAnimals.length}</span>
                                                {collapsedMgmtGroups['enc_unassigned'] ? <ChevronDown className="w-3.5 h-3.5 text-gray-400 dark:text-dark-text-muted" /> : <ChevronUp className="w-3.5 h-3.5 text-gray-400 dark:text-dark-text-muted" />}
                                            </div>
                                        </div>
                                        {!collapsedMgmtGroups['enc_unassigned'] && (
                                            <div className="p-1.5 sm:p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3 bg-white dark:bg-dark-card-bg">
                                                {unassignedAnimals.map(a => (
                                                    <AnimalCard key={a._id || a.id_public} animal={a} onEditAnimal={onEditAnimal} species={a.species} isSelectable={false} isSelected={false} onToggleSelect={() => {}} onTogglePrivacy={toggleAnimalPrivacy} onToggleOwned={toggleAnimalOwned}
                                                        hideControls hideBreedingLines
                                                        statusSlot={
                                                            enclosures.length > 0 ? (
                                                                assigningAnimalId === a.id_public ? (
                                                                    <select autoFocus defaultValue=""
                                                                        onChange={e => { if (e.target.value) { handleAssignAnimalToEnclosureInline(a.id_public, e.target.value); } setAssigningAnimalId(null); }}
                                                                        onBlur={() => setAssigningAnimalId(null)}
                                                                        className="text-[10px] leading-none h-5 max-w-full px-1 py-0 border border-blue-300 rounded align-middle">
                                                                        <option value="" disabled>{t('enclosures.selectEnclosure')}</option>
                                                                        {enclosures.map(enc => <option key={enc._id} value={enc._id}>{enc.name}</option>)}
                                                                    </select>
                                                                ) : (
                                                                    <button onClick={(e) => { e.stopPropagation(); setAssigningAnimalId(a.id_public); }}
                                                                        className="text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-700/60 text-blue-600 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 whitespace-nowrap">
                                                                        {t('enclosures.assign')}
                                                                    </button>
                                                                )
                                                            ) : null
                                                        }
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const renderDashboard = () => {
        const categoryIcons = {
            'Mammal': <Cat size={16} className="mr-1.5 text-gray-500 dark:text-dark-text-muted" />,
            'Reptile': <Turtle size={16} className="mr-1.5 text-gray-500 dark:text-dark-text-muted" />,
            'Bird': <Bird size={16} className="mr-1.5 text-gray-500 dark:text-dark-text-muted" />,
            'Amphibian': <Circle size={16} className="mr-1.5 text-gray-500 dark:text-dark-text-muted" />,
            'Fish': <Fish size={16} className="mr-1.5 text-gray-500 dark:text-dark-text-muted" />,
            'Invertebrate': <Bug size={16} className="mr-1.5 text-gray-500 dark:text-dark-text-muted" />,
            'Other': <Sparkles size={16} className="mr-1.5 text-gray-500 dark:text-dark-text-muted" />
        };

        return (
            <div className={isLite ? 'mb-4' : 'mb-6'}>
                {/* Lite: 2-up on mobile (3 columns was too tight once the value/label stack on
                    two lines) and 5-up from sm, where they collapse to a single inline pill.
                    Full is unchanged. */}
                <div className={`${isLite ? 'grid grid-cols-2 sm:grid-cols-5 gap-1.5 items-start' : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4 items-start'}`}>
                    {/* Column 1: Total Animals. order-1 on mobile so it stays first. */}
                    <div className="flex flex-col gap-2 order-1 sm:order-none">
                        <StatCard
                            icon={<Cat size={32} className="text-blue-800 dark:text-blue-200" />}
                            label={t('animalHome.totalAnimals')}
                            value={totalDashboardAnimalsCount}
                            colorClass="bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:bg-blue-900/30 dark:text-blue-200"
                            hasDropdown={true}
                            isDropdownOpen={showCategoryBreakdown}
                            onDropdownToggle={() => setShowCategoryBreakdown(prev => !prev)}
                        />
                        {showCategoryBreakdown && (
                            <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg p-3 -mt-1 shadow-sm">
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">{t('animalHome.categoryBreakdown')}</h4>
                                {categoryBreakdown.length > 0 ? (
                                    <ul className="text-xs space-y-1">
                                        {categoryBreakdown.map(cat => (
                                            <li key={cat.name} className="flex justify-between items-center">
                                                <span className="flex items-center text-gray-600 dark:text-dark-text-secondary">
                                                    {categoryIcons[cat.name]}
                                                    {getSpeciesCategoryDisplayName(cat.name, t, cat.count !== 1)}
                                                </span>
                                                <span className="font-medium text-gray-800 dark:text-dark-text">{cat.count} <span className="text-gray-400 dark:text-dark-text-muted">({cat.percentage}%)</span></span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-xs text-gray-400 dark:text-dark-text-muted text-center">{t('animalHome.noAnimalsToCategorize')}</p>
                                )}
                            </div>
                        )}
                        {!isLite && (
                        <div className="flex rounded-lg overflow-hidden shrink-0 shadow-sm w-full" data-tutorial-target="ownership-visibility-filter">
                            <button
                                onClick={() => setOwnedFilterMode('owned')}
                                className={`w-1/2 px-3 py-1.5 transition duration-150 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1 ${ownedFilterMode === 'owned' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-900/50' : 'bg-gray-100 dark:bg-dark-card-bg text-gray-700 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover'}`}
                                title={t('animalList.showOwned')}
                            >
                                <Heart size={14} /> {t('animalList.owned')}
                            </button>
                            <button
                                onClick={() => setOwnedFilterMode('all')}
                                className={`w-1/2 px-3 py-1.5 transition duration-150 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1 border-l border-gray-300 dark:border-dark-text-muted ${ownedFilterMode === 'all' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-900/50' : 'bg-gray-100 dark:bg-dark-card-bg text-gray-700 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover'}`}
                                title={t('animalList.showAll')}
                            >
                                {t('animalList.all')}
                            </button>
                        </div>
                        )}
                        {/* Hidden on mobile: it is a desktop-only clarification, and it cost a
                            whole line in the narrow phone layout. */}
                        <div className="hidden sm:block text-center text-[10px] text-gray-400 dark:text-dark-text-muted mt-1">
                            {t('animalHome.appliesToAllTabs')}
                        </div>
                    </div>

                    {/* Column 2: Owned bulk owned/unowned setter, not shown in Lite mode */}
                    {!isLite && (
                    <div className="flex flex-col gap-2 order-3 sm:order-none">
                        <StatCard
                            icon={<Heart size={32} className="text-red-800 dark:text-red-200" />}
                            label={t('animalList.owned')}
                            value={ownedDashboardCount}
                            colorClass="bg-red-100 dark:bg-red-900/30 text-red-900 dark:bg-red-900/30 dark:text-red-200"
                        />
                        <button
                            onClick={() => toggleAllAnimalsOwned(true)}
                            className="w-full px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition duration-150 shadow-sm flex items-center justify-center gap-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50"
                            title={t('animalHome.markAllAnimalsOwned')}
                        >
                            <Heart size={14} /> {t('animalHome.setAllOwned')}
                        </button>
                        <button
                            onClick={() => toggleAllAnimalsOwned(false)}
                            className="w-full px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition duration-150 shadow-sm flex items-center justify-center gap-1 bg-gray-100 dark:bg-dark-card-bg text-gray-700 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover"
                            title={t('animalHome.markAllAnimalsUnowned')}
                        >
                            <HeartOff size={14} /> {t('animalHome.setAllUnowned')}
                        </button>
                    </div>
                    )}

                    {/* Column 3: Public bulk public/private setter, not shown in Lite mode */}
                    {!isLite && (
                    <div className="flex flex-col gap-2 order-4 sm:order-none">
                        <StatCard
                            icon={<Eye size={32} className="text-green-800 dark:text-green-200" />}
                            label={t('animalList.publicAnimal')}
                            value={publicDashboardCount}
                            colorClass="bg-green-100 dark:bg-green-900/30 text-green-900 dark:bg-green-900/30 dark:text-green-200"
                        />
                        <button
                            onClick={() => toggleAllAnimalsPrivacy(true)}
                            className="w-full px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition duration-150 shadow-sm flex items-center justify-center gap-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50"
                            title={t('animalHome.makeAllAnimalsPublic')}
                        >
                            <Eye size={14} /> {t('animalHome.setAllPublic')}
                        </button>
                        <button
                            onClick={() => toggleAllAnimalsPrivacy(false)}
                            className="w-full px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition duration-150 shadow-sm flex items-center justify-center gap-1 bg-gray-100 dark:bg-dark-card-bg text-gray-700 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover"
                            title={t('animalHome.makeAllAnimalsPrivate')}
                        >
                            <EyeOff size={14} /> {t('animalHome.setAllPrivate')}
                        </button>
                    </div>
                    )}

                    {/* Column 4: Sold/Archived. order-2 on mobile second position, right after
                        Total Animals, since it's the one a keeper checks often. From sm up the
                        natural document order is restored. */}
                    <div className="flex flex-col gap-2 order-2 sm:order-none">
                        <StatCard
                            icon={<Archive size={32} className="text-purple-800 dark:text-purple-200" />}
                            label={t('animalHome.soldArchived')}
                            value={soldOrArchivedCount}
                            colorClass="bg-purple-100 dark:bg-purple-900/30 text-purple-900 dark:bg-purple-900/30 dark:text-purple-200"
                        />
                        {!isLite && !showDuplicatesScreen && (
                            <button
                                onClick={() => { setShowArchiveScreen(v => !v); }}
                                className={`w-full px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition duration-150 shadow-sm flex items-center justify-center gap-1 ${showArchiveScreen ? 'bg-purple-600 text-white hover:bg-purple-700' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900/50'}`}
                                title={t('animalList.archive')}
                            >
                                <Archive size={14} className="sm:w-4 sm:h-4" />
                                <span>{t('animalList.archive')}</span>
                            </button>
                        )}
                    </div>

                    {/* Column 5: Needs Attention mostly Feeding/Health/Reproduction alerts, dropped tabs in Lite mode.
                        The whole column (not just its StatCard) is hidden on mobile: an empty wrapper div
                        is still a grid item, and with no order class it defaulted to 0 sorting ahead of
                        Total Animals' order-1 and taking the first grid cell on mobile. */}
                    {!isLite && (
                    <div className="hidden sm:flex flex-col gap-2 order-5 sm:order-none">
                        {(() => {
                            const totalAttention = feedingCareDueDashboard.length + generalTaskDue.length + healthNeedsAttentionList.length + reproNeedsAttentionList.length + enclosureMaintenanceDueCount;
                            return (
                                <>
                                    <StatCard
                                        icon={<AlertTriangle size={32} className="text-orange-800 dark:text-orange-200" />}
                                        label={t('animalHome.needsAttention')}
                                        value={totalAttention}
                                        hideOnMobile={true}
                                        colorClass="bg-orange-100 dark:bg-orange-900/30 text-orange-900 dark:bg-orange-900/30 dark:text-orange-200"
                                        hasDropdown={totalAttention > 0}
                                        isDropdownOpen={showMainAlertsBreakdown}
                                        onDropdownToggle={() => setShowMainAlertsBreakdown(prev => !prev)}
                                    />
                                    {showMainAlertsBreakdown && totalAttention > 0 && (
                                        <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg p-3 -mt-1 shadow-sm">
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">{t('animalHome.needsAttentionBreakdown')}</h4>
                                            <ul className="text-sm space-y-1">
                                                {(feedingCareDueDashboard.length > 0 || generalTaskDue.length > 0) && (
                                                    <>
                                                        <li className="flex justify-between items-center p-1 rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover" onClick={() => setAnimalView('feeding')}>
                                                            <span className="flex items-center gap-1.5 text-red-700 dark:text-red-300"><Utensils size={14} /> {t('nav.feedingCare')}</span>
                                                            <span className="font-medium">{feedingCareDueDashboard.length + generalTaskDue.length}</span>
                                                        </li>
                                                        <ul className="pl-6 space-y-1 text-xs">
                                                            {feedingCareDueDashboard.map(({ animal, reasons }) => (
                                                                <li key={animal.id_public} className="flex justify-between items-center gap-2 text-gray-600 dark:text-dark-text-secondary p-1 rounded-md cursor-pointer hover:bg-gray-200 dark:hover:bg-dark-border" onClick={() => onViewAnimal(animal)}>
                                                                    <span className="font-semibold truncate">{[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}</span>
                                                                    <span className="whitespace-nowrap">{t('animalHome.taskCount', { count: reasons.length })}</span>
                                                                </li>
                                                            ))}
                                                            {generalTaskDue.map(task => (
                                                                <li key={task.id} className="flex justify-between items-center gap-2 text-gray-600 dark:text-dark-text-secondary p-1 rounded-md cursor-pointer hover:bg-gray-200 dark:hover:bg-dark-border" onClick={() => setAnimalView('feeding')}>
                                                                    <span className="font-semibold truncate">{task.taskName}</span>
                                                                    <span className="whitespace-nowrap">{t('animalHome.due')}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </>
                                                )}
                                                {healthNeedsAttentionList.length > 0 && (
                                                    <>
                                                        <li className="flex justify-between items-center p-1 rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover" onClick={() => setAnimalView('health')}>
                                                            <span className="flex items-center gap-1.5 text-orange-700 dark:text-orange-300"><Activity size={14} /> {t('nav.health')}</span>
                                                            <span className="font-medium">{healthNeedsAttentionList.length}</span>
                                                        </li>
                                                        <ul className="pl-6 space-y-1 text-xs">
                                                            {healthNeedsAttentionList.map(({ animal, reasonKey, status }) => (
                                                                <li key={`${animal.id_public}-${reasonKey}-${status || ''}`} className="flex flex-col gap-0.5 text-gray-600 dark:text-dark-text-secondary p-1 rounded-md cursor-pointer hover:bg-gray-200 dark:hover:bg-dark-border" onClick={() => onViewAnimal(animal)}>
                                                                    <span className="font-semibold truncate">{[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}</span>
                                                                    <span>{translateHealthAttentionReason({ reasonKey, status })}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </>
                                                )}
                                                {reproNeedsAttentionList.length > 0 && (
                                                    <>
                                                        <li className="flex justify-between items-center p-1 rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover" onClick={() => setAnimalView('reproduction')}>
                                                            <span className="flex items-center gap-1.5 text-pink-700 dark:text-pink-300"><Heart size={14} /> {t('nav.reproduction')}</span>
                                                            <span className="font-medium">{reproNeedsAttentionList.length}</span>
                                                        </li>
                                                        <ul className="pl-6 space-y-1 text-xs">
                                                            {reproNeedsAttentionList.map(({ animal, reasonKey, days }) => (
                                                                <li key={`${animal.id_public}-${reasonKey}-${days}`} className="flex flex-col gap-0.5 text-gray-600 dark:text-dark-text-secondary p-1 rounded-md cursor-pointer hover:bg-gray-200 dark:hover:bg-dark-border" onClick={() => onViewAnimal(animal)}>
                                                                    <span className="font-semibold truncate">{[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}</span>
                                                                    <span>{translateReproductionAttentionReason({ reasonKey, days })}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </>
                                                )}
                                                {enclosureMaintenanceDueCount > 0 && (
                                                    <>
                                                        <li className="flex justify-between items-center p-1 rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover" onClick={() => setAnimalView('enclosures')}>
                                                            <span className="flex items-center gap-1.5 text-blue-700 dark:text-blue-300"><Home size={14} /> {t('nav.enclosures')}</span>
                                                            <span className="font-medium">{enclosureMaintenanceDueCount}</span>
                                                        </li>
                                                        <ul className="pl-6 space-y-1 text-xs">
                                                            {enclosuresNeedingAttention.map(enc => (
                                                                <li key={enc._id} className="flex justify-between items-center text-gray-600 dark:text-dark-text-secondary p-1 rounded-md cursor-pointer hover:bg-gray-200 dark:hover:bg-dark-border" onClick={() => setAnimalView('enclosures')}>
                                                                    <span>{enc.name}</span>
                                                                    <span className="font-medium">{t('animalHome.taskCount', { count: enc.dueTasks.length })}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </>
                                                )}
                                            </ul>
                                        </div>
                                    )}
                                </>
                            );
                        })()}
                        {/* Alerts On/Off + its per-category dropdown. Hidden on mobile: it's a
                            settings control rather than something you scan, and it occupied a
                            full-width bar in the narrow phone layout. Desktop keeps it. */}
                        <div className="hidden sm:block relative w-full" ref={alertsDropdownRef}>
                            <button
                                onClick={() => setShowAlertsDropdown(prev => !prev)}
                                title={t('animalHome.configureAlerts')}
                                className={`w-full px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition duration-150 shadow-sm flex items-center justify-center gap-1 ${Object.values(alertSettings).some(Boolean) ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-900/60' : 'bg-gray-100 dark:bg-dark-card-bg text-gray-700 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover'}`}
                            >
                                <Bell size={14} className="sm:w-4 sm:h-4" />
                                <span>{t('animalHome.alerts')} {t(Object.values(alertSettings).some(Boolean) ? 'animalHome.on' : 'animalHome.off')}</span>
                                <ChevronDown size={14} className={`ml-1 transition-transform ${showAlertsDropdown ? 'rotate-180' : ''}`} />
                            </button>
                            {showAlertsDropdown && (
                                <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg shadow-xl z-10">
                                    <div className="p-3 border-b dark:border-dark-text-muted">
                                        <h4 className="font-semibold text-sm text-gray-800 dark:text-dark-text">{t('animalHome.notificationSettings')}</h4>
                                        <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalHome.selectAlertsToShow')}</p>
                                    </div>
                                    <div className="p-3 space-y-2">
                                        {Object.keys(ALERT_CATEGORIES).map(key => (
                                            <label key={key} className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-dark-text-secondary">
                                                <input
                                                    type="checkbox"
                                                    checked={!!alertSettings[key]}
                                                    onChange={() => toggleAlertCategory(key)}
                                                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                                                />
                                                {t(`animalHome.alertCategories.${key}`)}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    )}
                </div>
            </div>
        );
    };

    const toggleAllAnimalsOwned = async (makeOwned) => {
        if (animals.length === 0) {
            showModalMessage(t('animalHome.noAnimalsTitle'), t('animalHome.noAnimalsFound'));
            return;
        }

        const confirmChange = window.confirm(t(makeOwned ? 'animalHome.confirmSetOwned' : 'animalHome.confirmSetUnowned', { count: animals.length }));
        if (!confirmChange) return;

        // Update local state immediately for instant UI feedback
        const updatedAnimals = animals.map(animal => ({
            ...animal,
            isOwned: makeOwned,
        }));
        setAnimals(updatedAnimals);
        setAllAnimalsRaw(prev => prev.map(animal => ({
            ...animal,
            isOwned: makeOwned,
        })));

        // Update database in the background
        let failedUpdates = 0;
        for (const animal of animals) {
            try {
                await fetch(`${API_BASE_URL}/animals/${animal.id_public}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authToken}`
                    },
                    body: JSON.stringify({
                        isOwned: makeOwned,
                    })
                });
            } catch (error) {
                console.error(`Error updating animal ${animal.id_public}:`, error);
                failedUpdates++;
            }
        }

        // Show notification if there were failures
        if (failedUpdates > 0) {
            showModalMessage(t('animalHome.partialSuccess'), t('animalHome.partialSyncFailure', { count: failedUpdates }));
        }
    };

    const handleViewAnimalFromNotification = useCallback((animalId) => {
        const animal = allAnimalsRaw.find(a => a.id_public === animalId);
        if (animal) {
            onViewAnimal(animal);
        } else {
            // Fallback for animals not in the current list (e.g., transferred)
            showModalMessageRef.current('Info', 'Navigating to animal...');
            navigate(`/animals/${animalId}`);
        }
    }, [allAnimalsRaw, onViewAnimal, navigate, showModalMessageRef]);

    const liteViewTitle = animalView === 'list' ? t('nav.myAnimals') : animalView === 'collections' ? t('nav.collections') : animalView === 'enclosures' ? t('nav.enclosures') : animalView === 'reproduction' ? t('nav.reproduction') : animalView === 'health' ? t('nav.health') : animalView === 'feeding' ? t('nav.feedingCare') : animalView === 'supplies' ? t('animalList.suppliesInventory') : animalView === 'familyTree' ? t('animalList.familyTree') : t('nav.myAnimals');

    // The one and only definition of the animal-view tab bar. Both the mobile (sm:hidden) and
    // desktop (hidden sm:flex) bars below map over this they previously had their own hardcoded
    // copies of the list, which is how the Lite filter ended up applied to one but not the other.
    // LITE_HIDDEN_TABS is applied here, once, so both bars and both modes stay in sync.
    const viewTabs = useMemo(() => ([
        { key: 'list', icon: <ClipboardList size={14} className="shrink-0" />, label: t('nav.myAnimals') },
        { key: 'collections', icon: <FolderOpen size={14} className="shrink-0" />, label: t('nav.collections') },
        { key: 'enclosures', icon: <Home size={14} className="shrink-0" />, label: t('nav.enclosures') },
        { key: 'reproduction', icon: <Heart size={14} className="shrink-0" />, label: t('nav.reproduction') },
        { key: 'health', icon: <Activity size={14} className="shrink-0" />, label: t('nav.health') },
        { key: 'feeding', icon: <Utensils size={14} className="shrink-0" />, label: t('nav.feedingCare') },
    ].filter(tab => !isLite || !LITE_HIDDEN_TABS.includes(tab.key))), [isLite, t]);

    // Keep filters at readable widths; the filter bar scrolls horizontally rather than wrapping.
    const FILTER_SELECT_CLS = 'px-2 py-2 text-sm border border-gray-300 dark:border-dark-text-muted dark:bg-dark-card-bg dark:text-dark-text rounded-lg min-w-[7rem] flex-none lg:min-w-0 lg:flex-1';
    const SORT_SELECT_CLS = 'px-2 py-2 text-sm border rounded-lg min-w-[5.5rem] flex-none';

    const pinDefaultView = (e, viewKey) => {
        e.stopPropagation();
        setDefaultAnimalView(viewKey);
        try { localStorage.setItem('ct_default_animal_view', viewKey); } catch { /* ignore */ }
    };

    return (
        <>
            {/* Animal List section Lite mode drops the white card shell entirely so content
                sits directly on the pink page background, matching crittertrack-lite's pages. */}
            <div className={'w-full max-w-7xl bg-white dark:bg-dark-card-bg p-6 rounded-xl shadow-lg transition-colors duration-200'}>
                {/* Lite mode: header row itself becomes the gradient bar mirroring crittertrack-lite's
                    TopBar (from-accent to-primary), with title/info/refresh/action buttons all in one row. */}
                {/* One row at every width: the identity group takes the slack (flex-1 min-w-0) and
                    the action group stays at its natural width (shrink-0). Previously this was
                    flex-col below sm with w-full on both children, which stacked the action
                    group onto a second row by construction so Add Animal could never share the
                    title's row on mobile no matter how many other controls were removed. */}
                <div className="flex flex-row items-center w-full gap-2 min-w-0 mb-4">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                        {!isLite && (
                            <>
                                <ClipboardList size={20} className="sm:w-6 sm:h-6 shrink-0 text-primary-dark dark:text-dark-accent" />
                                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-dark-text truncate min-w-0" data-tutorial-target="my-animals-title">
                                    {liteViewTitle}
                                </h2>
                            </>
                        )}
                        {isLite && (
                            <>
                                <ClipboardList size={20} className="shrink-0" />
                                <h2 className="text-lg font-bold truncate shrink-0" data-tutorial-target="my-animals-title">{liteViewTitle}</h2>
                            </>
                        )}
                        {/* Hidden on mobile: the info icon is wide enough that, together with the
                            title and refresh button, it wraps and pushes the Add Animal button
                            onto its own row. Desktop keeps it. */}
                        {ANIMAL_VIEW_INFO[animalView] && (
                            <div className="hidden sm:block shrink-0">
                                <InfoButton title={animalView === 'list' ? t('nav.myAnimals') : animalView === 'collections' ? t('nav.collections') : animalView === 'enclosures' ? t('nav.enclosures') : animalView === 'reproduction' ? t('reproduction.title') : animalView === 'health' ? t('nav.health') : animalView === 'feeding' ? t('feedingCare.title') : ANIMAL_VIEW_INFO[animalView].title} lessonId={ANIMAL_VIEW_INFO[animalView].lessonId} variant="default">
                                    {animalView === 'list' ? (
                                        <>
                                            <p>{t('animalHome.infoOverview')}</p>
                                            <p><strong>{t('animalHome.infoOwnershipTitle')}:</strong> {t('animalHome.infoOwnership')}</p>
                                            <p><strong>{t('animalHome.infoVisibilityTitle')}:</strong> {t('animalHome.infoVisibility')}</p>
                                            <p>{t('animalHome.pinTabHint')}</p>
                                        </>
                                    ) : animalView === 'collections' ? (
                                        <>
                                            <p>{t('collections.infoGroups')}</p>
                                            <p>{t('collections.infoFilters')}</p>
                                            <p>{t('animalHome.pinTabHint')}</p>
                                        </>
                                    ) : animalView === 'enclosures' ? (
                                        <>
                                            <p>{t('enclosures.infoManage')}</p>
                                            <p>{t('enclosures.infoViews')}</p>
                                            <p>{t('animalHome.pinTabHint')}</p>
                                        </>
                                    ) : animalView === 'reproduction' ? (
                                        <>
                                            <p>{t('reproduction.infoOverview')}</p>
                                            <p>{t('reproduction.infoDetails')}</p>
                                            <p>{t('animalHome.pinTabHint')}</p>
                                        </>
                                    ) : animalView === 'health' ? (
                                        <>
                                            <p>{t('health.infoOverview')}</p>
                                            <p>{t('animalHome.pinTabHint')}</p>
                                        </>
                                    ) : animalView === 'feeding' ? (
                                        <>
                                            <p>{t('feedingCare.infoOverview')}</p>
                                            <p>{t('animalHome.pinTabHint')}</p>
                                        </>
                                    ) : ANIMAL_VIEW_INFO[animalView].body}
                                </InfoButton>
                            </div>
                        )}
                        {/* Refresh button */}
                        <button
                            onClick={handleRefresh}
                            disabled={loading}
                            className="text-gray-500 dark:text-dark-text-secondary hover:text-primary dark:hover:text-dark-primary transition disabled:opacity-50 flex items-center gap-1 px-1.5 py-0.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-surface-hover text-xs font-medium"
                            title={t('common.refresh')}
                        >
                            {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                            <span className="hidden sm:inline">{t('common.refresh')}</span>
                        </button>
                        {isListLikeView && hasActiveFilters && (
                            <>
                                {/* Desktop: separate badge + labeled button (unchanged) */}
                                <span className="hidden sm:inline-flex bg-pink-500 text-white text-xs font-semibold px-2 py-1 rounded-full shrink-0">
                                    {t('animalList.filtered')}
                                </span>
                                <button
                                    onClick={handleClearFilters}
                                    className="hidden sm:flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 text-xs font-medium px-2 py-1 rounded-lg transition shrink-0"
                                    title={t('animalHome.clearAllFilters')}
                                >
                                    <X size={14} />
                                    <span>{t('animalList.clearFilters')}</span>
                                </button>
                            </>
                        )}
                    </div>
                    {/* Right-aligned action buttons */}
                    <div className="flex items-center gap-1 sm:gap-1.5 flex-nowrap justify-end shrink-0 min-w-0">
                        {/* Mobile: single tappable chip, pushed left via mr-auto so action buttons stay right-aligned on the same row */}
                        {isListLikeView && hasActiveFilters && (
                            <button
                                onClick={handleClearFilters}
                                className="sm:hidden mr-auto flex items-center gap-1 bg-pink-500 hover:bg-pink-600 text-white text-xs font-semibold pl-2.5 pr-2 py-1 rounded-full transition shrink-0"
                                title={t('animalHome.clearAllFilters')}
                            >
                                <span>{t('animalList.filtered')}</span>
                                <X size={12} strokeWidth={3} />
                            </button>
                        )}
                        {/* Find Duplicates administrative tool. Hidden in Lite, and hidden on
                            mobile generally: it's icon-only there, but it still occupies a slot in
                            the wrapping header row and was pushing Add Animal onto its own line. */}
                        {!showArchiveScreen && (
                            <button
                                onClick={() => { setDuplicateGroups([]); setShowDuplicatesScreen(v => !v); }}
                                className={`${isLite ? 'hidden' : 'hidden sm:flex'} items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium rounded-lg border transition ${showDuplicatesScreen ? 'bg-amber-500 dark:bg-amber-700 text-white border-amber-500 dark:border-amber-700' : 'text-amber-600 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/20 border-amber-200 dark:border-amber-800'}`}
                                title={t('animalList.findDuplicates')}
                            >
                                <Search size={14} className="sm:w-4 sm:h-4" />
                                <span className="font-medium hidden sm:inline">{t('animalList.findDuplicates')}</span>
                            </button>
                        )}
                        {/* Lite mode: just the Owned/All toggle + Archive button, no counters, standing in for the full dashboard grid */}
                        {isLite && isListLikeView && (
                            <>
                                <div className="flex rounded-lg overflow-hidden shrink-0 shadow-sm" data-tutorial-target="ownership-visibility-filter">
                                    <button
                                        onClick={() => {
                                            if (!liteBulkTransferMode) {
                                                setLiteBulkTransferMode(true);
                                                setLiteTransferSelectedIds(new Set());
                                                return;
                                            }
                                            const selected = animals.filter(
                                                animal => liteTransferSelectedIds.has(animal.id_public)
                                                    && animal.isOwned !== false
                                                    && !animal.pendingTransferId,
                                            );
                                            if (selected.length) onBulkTransferSelected?.(selected);
                                            setLiteBulkTransferMode(false);
                                            setLiteTransferSelectedIds(new Set());
                                        }}
                                        disabled={liteBulkTransferMode && liteTransferSelectedIds.size === 0}
                                        className="btn btn-ghost btn-sm flex items-center rounded-md bg-white p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 dark:btn-ghost-active disabled:opacity-50"
                                        title={t(liteBulkTransferMode ? 'animalHome.transferSelectedAction' : 'animalList.transfer')}
                                    >
                                        <ArrowLeftRight className="h-4 w-4" />
                                        <span className="text-xs">
                                            {liteBulkTransferMode
                                                ? t('animalHome.transferSelected', { count: liteTransferSelectedIds.size })
                                                : t('animalList.transfer')}
                                        </span>
                                    </button>
                                    {liteBulkTransferMode && (
                                        <button
                                            onClick={() => {
                                                setLiteBulkTransferMode(false);
                                                setLiteTransferSelectedIds(new Set());
                                            }}
                                            className="btn btn-ghost btn-sm rounded-md p-1.5"
                                            title={t('animalHome.cancel')}
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setOwnedFilterMode('owned')}
                                        className={`px-2.5 sm:px-3 py-1 sm:py-1.5 transition duration-150 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1 ${ownedFilterMode === 'owned' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-900/50' : 'bg-gray-100 dark:bg-dark-card-bg text-gray-700 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover'}`}
                                        title={t('animalList.showOwned')}
                                    >
                                        <Heart size={14} /> {t('animalList.owned')}
                                    </button>
                                    <button
                                        onClick={() => setOwnedFilterMode('all')}
                                        className={`px-2.5 sm:px-3 py-1 sm:py-1.5 transition duration-150 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1 border-l border-gray-300 dark:border-dark-text-muted ${ownedFilterMode === 'all' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-900/50' : 'bg-gray-100 dark:bg-dark-card-bg text-gray-700 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover'}`}
                                        title={t('animalList.showAll')}
                                    >
                                        {t('animalList.all')}
                                    </button>
                                </div>
                                {!showDuplicatesScreen && (
                                    <button
                                        onClick={() => { setShowArchiveScreen(v => !v); }}
                                        className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition duration-150 shadow-sm ${showArchiveScreen ? 'bg-purple-600 text-white hover:bg-purple-700' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900/50'}`}
                                        title={t('animalList.archive')}
                                    >
                                        <Archive size={14} className="sm:w-4 sm:h-4" />
                                        <span>{t('animalList.archive')}</span>
                                    </button>
                                )}
                            </>
                        )}
                        {/* Add Enclosure button */}
                        {animalView === 'reproduction' ? (
                            <button onClick={() => routerNavigate('/litters/new')} className="flex bg-accent dark:bg-dark-accent hover:bg-accent/90 dark:hover:bg-dark-accent/90 text-white font-semibold py-1.5 sm:py-2 px-3 rounded-lg transition duration-150 shadow-md items-center justify-center gap-1 whitespace-nowrap text-xs sm:text-sm" title={t('reproduction.addPlannedMating')}>
                                <Plus size={14} className="sm:w-4 sm:h-4" /> <span>{t('reproduction.add')}</span>
                            </button>
                        ) : animalView === 'health' ? (
                            <button onClick={() => setShowAssignHealthStatusModal(true)} className="flex bg-orange-600 dark:bg-orange-800 hover:bg-orange-700 dark:hover:bg-orange-700 text-white font-semibold py-1.5 sm:py-2 px-3 rounded-lg transition duration-150 shadow-md items-center justify-center gap-1 whitespace-nowrap text-xs sm:text-sm" title={t('health.assignTitle', { quarantine: t('animalList.quarantine'), treatment: t('animalList.treatment') })}>
                                <Plus size={14} className="sm:w-4 sm:h-4" /> <span>{t('animalList.quarantine')} / {t('animalList.treatment')}</span>
                            </button>
                        ) : animalView === 'feeding' ? (
                            <button onClick={() => { setEditingGeneralTask(null); setShowGeneralTaskModal(true); }} className="flex bg-blue-600 dark:bg-dark-info-blue hover:bg-blue-700 dark:hover:bg-dark-info-blue-hover text-white font-semibold py-1.5 sm:py-2 px-3 rounded-lg transition duration-150 shadow-md items-center justify-center gap-1 whitespace-nowrap text-xs sm:text-sm" title={t('feedingCare.addCustomTask')}>
                                <Plus size={14} className="sm:w-4 sm:h-4" /> <span>{t('feedingCare.addCustomTask')}</span>
                            </button>
                        ) : animalView === 'enclosures' ? (
                            <button
                                onClick={() => openEnclosureModal()}
                                className="flex bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black font-semibold py-1.5 sm:py-2 px-3 rounded-lg transition duration-150 shadow-md items-center justify-center gap-1 whitespace-nowrap text-xs sm:text-sm"
                                title={t('enclosures.addEnclosure')}
                            >
                                <Plus size={14} className="sm:w-4 sm:h-4" /> <span><span className="hidden sm:inline">{t('enclosures.add')} </span>{t('enclosures.enclosure')}</span>
                            </button>
                        ) : null}
                        {/* Add Animal (only on list/collections views, or just list in Lite mode) desktop only, mobile is in title row */}
                        {isListLikeView && !showArchiveScreen && (
                            <button
                                onClick={() => navigate('/select-species')}
                                className="hidden sm:flex bg-accent hover:bg-accent/90 dark:bg-dark-accent dark:hover:bg-dark-accent/80 text-white font-semibold py-1.5 sm:py-2 px-3 rounded-lg transition duration-150 shadow-md items-center justify-center gap-1 whitespace-nowrap text-xs sm:text-sm"
                                data-tutorial-target="add-animal-btn"
                            >
                                <PlusCircle size={14} className="sm:w-4 sm:h-4" /> <span>{t('animalList.addAnimal')}</span>
                            </button>
                        )}
                        
                        {/* Bulk Add button (desktop) */}
                        {isListLikeView && !showArchiveScreen && (
                            <button
                                onClick={() => navigate('/add-animals')}
                                className="hidden sm:flex bg-primary hover:bg-primary/90 dark:bg-dark-primary text-black font-semibold py-1.5 sm:py-2 px-3 rounded-lg transition duration-150 shadow-md items-center justify-center gap-1 whitespace-nowrap text-xs sm:text-sm"
                                data-tutorial-target="bulk-add-btn"
                            >
                                <PlusCircle size={14} className="sm:w-4 sm:h-4" /> <span>{t('animalList.bulkAdd')}</span>
                            </button>
                        )}
                        {/* Mobile Add Animal button — icon-only on mobile, hidden on sm+ */}
                        {isListLikeView && !showArchiveScreen && (
                        <button
                            onClick={() => navigate('/select-species')}
                            className="sm:hidden bg-accent hover:bg-accent/90 dark:bg-dark-accent dark:hover:bg-dark-accent/80 text-white font-semibold py-1.5 px-2.5 rounded-lg transition duration-150 shadow-md flex items-center justify-center gap-1 shrink-0 text-xs"
                            data-tutorial-target="add-animal-btn"
                            title={t('animalList.addAnimal')}
                        >
                            <PlusCircle size={14} /> <span className="sm:hidden">{t('animalHome.animal')}</span>
                        </button>
                        )}
                    </div>
                </div>

                {/* Conditional Dashboards */}
                {animalView === 'enclosures' ? (
                    renderEnclosureDashboard()
                ) : animalView === 'reproduction' ? (
                    renderReproductionDashboard()
                ) : animalView === 'health' ? (
                    renderHealthDashboard()
                ) : animalView === 'feeding' ? (
                    renderFeedingDashboard()
                ) : (
                    renderDashboard()
                )}

                {/* View Toggle: My Animals / Collections / Enclosures / Reproduction / Health / Feeding & Care / Supplies
                    shown in both modes, trimmed to 3 tabs in Lite and 6 in Full. */}
            {!showArchiveScreen && (
            <div className="mb-4 border border-gray-200 dark:border-dark-text-muted rounded-xl overflow-hidden shadow-sm">
                {/* 3 tabs in Lite (My Animals / Collections / Enclosures), 6 in Full both fit
                    3 columns cleanly, so the grid stays grid-cols-3 either way. */}
                <div className="grid grid-cols-3 sm:hidden">
                                {viewTabs.map(tab => (
                    <button key={tab.key}
                        onClick={() => setAnimalView(tab.key)}
                                                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 text-[10px] font-semibold transition ${
                            animalView === tab.key ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-white dark:bg-dark-card-bg text-gray-600 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'
                        }`}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                        <span
                            onClick={e => { e.stopPropagation(); const next = tab.key; setDefaultAnimalView(next); try { localStorage.setItem('ct_default_animal_view', next); } catch {} }}
                            title={t(defaultAnimalView === tab.key ? 'animalHome.defaultView' : 'animalHome.setAsDefault')}
                            className={`absolute top-1 right-1.5 transition-colors ${
                                defaultAnimalView === tab.key ? 'text-red-500' : 'text-gray-300 dark:text-dark-border hover:text-gray-500'
                            }`}
                        >
                            <Pin size={13} fill={defaultAnimalView === tab.key ? 'currentColor' : 'none'} strokeWidth={2} />
                        </span>
                    </button>
                ))}
                </div>
                <div className="hidden sm:flex">
                {viewTabs.map(tab => (
                    <button key={tab.key}
                        onClick={() => setAnimalView(tab.key)}
                        className={`relative flex-1 flex flex-col items-center justify-center gap-0.5 py-2 px-4 text-sm font-semibold transition ${
                            animalView === tab.key ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-white dark:bg-dark-card-bg text-gray-600 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'
                        }`}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                        <span
                            onClick={e => { e.stopPropagation(); const next = tab.key; setDefaultAnimalView(next); try { localStorage.setItem('ct_default_animal_view', next); } catch {} }}
                            title={t(defaultAnimalView === tab.key ? 'animalHome.defaultView' : 'animalHome.setAsDefault')}
                            className={`absolute top-1 right-1.5 transition-colors ${
                                defaultAnimalView === tab.key ? 'text-red-500' : 'text-gray-300 dark:text-dark-border hover:text-gray-500'
                            }`}
                        >
                            <Pin size={18} fill={defaultAnimalView === tab.key ? 'currentColor' : 'none'} strokeWidth={2} />
                        </span>
                    </button>
                ))}
                </div>
            </div>
            )}

            {isListLikeView && !showArchiveScreen && (
                // Filter bar
                <div className="flex flex-nowrap items-center gap-2 mb-4 p-2 bg-gray-50 dark:bg-dark-card-bg border border-transparent dark:border-dark-text-muted rounded-lg overflow-x-auto">
                    <div className="flex flex-nowrap items-center gap-2 shrink-0 lg:flex-1 lg:min-w-0">
                        {/* Cards/List toggle has no effect in Lite mode it always renders its own
                            horizontal row layout (LiteAnimalRow), so showing it there would just be
                            a dead control. Hidden entirely in Lite. */}
                        {!isLite && (
                        <div className="flex border border-gray-200 dark:border-dark-text-muted rounded-lg overflow-hidden shrink-0">
                            <button onClick={() => {
                                if (isCollectionsView) { setCollectionsViewMode('cards'); } else {
                                    setMyAnimalsViewMode('cards');
                                }
                            }}
                                className={`p-2 transition text-xs font-medium flex items-center gap-1 ${(isCollectionsView ? collectionsViewMode : myAnimalsViewMode) === 'cards' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-white dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'}`}
                                title={t('animalHome.cardView')}
                            >
                                <LayoutGrid size={14} />
                            </button>
                            <button onClick={() => {
                                if (isCollectionsView) { setCollectionsViewMode('list'); } else {
                                    setMyAnimalsViewMode('list');
                                }
                            }}
                                className={`p-2 transition text-xs font-medium flex items-center gap-1 border-l border-gray-200 dark:border-dark-text-muted ${(isCollectionsView ? collectionsViewMode : myAnimalsViewMode) === 'list' ? 'bg-primary dark:bg-dark-primary text-black' : 'bg-white dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'}`}
                                title={t('animalHome.listView')}
                            >
                                <ClipboardList size={14} />
                            </button>
                            <button onClick={(e) => {
                                e.stopPropagation();
                                if (isCollectionsView) {
                                    setDefaultCollectionsViewMode(collectionsViewMode);
                                } else {
                                    setDefaultMyAnimalsViewMode(myAnimalsViewMode);
                                }
                            }}
                                className={`p-2 transition text-xs font-medium flex items-center gap-1 border-l border-gray-200 dark:border-dark-border ${
                                    (isCollectionsView && defaultCollectionsViewMode === collectionsViewMode) ||
                                    (!isCollectionsView && defaultMyAnimalsViewMode === myAnimalsViewMode)
                                    ? 'text-red-500' : 'text-gray-400 dark:text-dark-text-muted hover:text-red-400'}`}
                                title={t('animalHome.pinAsDefaultView')}
                            >
                                <Pin size={14} fill={
                                    (isCollectionsView && defaultCollectionsViewMode === collectionsViewMode) ||
                                    (!isCollectionsView && defaultMyAnimalsViewMode === myAnimalsViewMode)
                                    ? 'currentColor' : 'none'} />
                            </button>
                        </div>
                        )}
                        {isCollectionsView && (
                            <button
                                onClick={() => setShowCollectionManager(prev => !prev)}
                                className={`p-2 text-xs border rounded-lg flex items-center gap-1 transition ${showCollectionManager ? 'bg-gray-200 dark:bg-dark-card-bg border-gray-300 dark:border-dark-text-muted text-gray-800 dark:text-dark-text' : 'bg-white dark:bg-dark-card-bg border-gray-300 dark:border-dark-text-muted text-gray-600 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'}`}
                            >
                                <Wrench size={14} />
                                <span>{t(showCollectionManager ? 'animalHome.closeCollections' : 'animalHome.manageCollections')}</span>
                            </button>
                        )}
                        <div className="relative flex-shrink-0 flex items-stretch">
                            <div className="relative">
                                <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-dark-text-muted" />
                                <input
                                    type="text"
                                    placeholder={t('animalHome.search')}
                                    value={searchInput}
                                    onChange={handleSearchInputChange}
                                    onKeyDown={(e) => { if (e.key === 'Enter') triggerSearch(); }}
                                    enterKeyHint="search"
                                    inputMode="search"
                                    className="w-32 lg:w-36 pl-8 p-2 text-sm border border-gray-300 dark:border-dark-text-muted dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted rounded-l-lg border-r-0"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={triggerSearch}
                                className="px-2.5 border border-gray-300 dark:border-dark-text-muted bg-gray-100 dark:bg-dark-card-bg text-gray-600 dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-dark-surface-hover rounded-r-lg transition"
                                title={t('animalHome.search')}
                            >
                                <Search size={14} />
                            </button>
                        </div>
                        <select
                            value={categoryFilter}
                            onChange={(e) => { setCategoryFilter(e.target.value); setSpeciesFilter(''); }}
                            className={FILTER_SELECT_CLS}
                        >
                            {allSpeciesCategories.map(cat => (
                                <option key={cat} value={cat === 'All Categories' ? '' : cat}>
                                    {cat === 'All Categories' ? t('animalHome.category') : getSpeciesCategoryDisplayName(cat, t)}
                                </option>
                            ))}
                        </select>
                        <select
                            value={speciesFilter}
                            onChange={(e) => { setSpeciesFilter(e.target.value); }}
                            className={FILTER_SELECT_CLS}
                        >
                            <option value=""> {t('animalList.species')}</option>
                            {filteredSpeciesNames.map(species => (
                                <option key={species} value={species}>{getSpeciesDisplayName(species)}</option>
                            ))}
                        </select>
                        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); }}
                            className={FILTER_SELECT_CLS}
                        >
                            <option value=""> {t('animalList.status')}</option>
                            {STATUS_OPTIONS.map(status => (
                                <option key={status} value={status}>{t(`animalList.${STATUS_TRANSLATION_KEYS[status]}`)}</option>
                            ))}
                        </select>
                        <select value={genderFilter} onChange={(e) => { setGenderFilter(e.target.value); }}
                            className={FILTER_SELECT_CLS}
                        >
                            {GENDER_OPTIONS.map(gender => (
                                <option key={gender} value={gender === 'All Genders' ? '' : gender}>{gender === 'All Genders' ? t('animalList.gender') : t(`animalList.${GENDER_TRANSLATION_KEYS[gender]}`)}</option>
                            ))}
                        </select>
                        {/* Breeding-line filter is hidden in Lite: the "Lines" column it drives is
                            Full-only, and Lite's rows are too narrow to show per-animal lines. */}
                        {!isLite && breedingLineDefs && breedingLineDefs.length > 0 && (
                            <select
                                value={blFilter.length > 0 ? blFilter[0] : ''}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setBlFilter(value ? [value] : []);
                                }}
                                className={`${FILTER_SELECT_CLS} sm:max-w-48`}
                            >
                                <option value="">{t('animalHome.lines')}</option>
                                {breedingLineDefs.filter(line => line.name && line.enabled !== false).map(line => (
                                    <option key={line.id} value={line.id}>{line.name}</option>
                                ))}
                            </select>
                        )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 flex-nowrap ml-auto">
                        <span className="hidden sm:inline mx-1 text-gray-300 dark:text-dark-border">|</span>
                        <select
                            value={sortConfig.key === 'name' ? sortConfig.direction : 'ascending'}
                            onChange={(e) => setSortOption('name', e.target.value)}
                            className={`${SORT_SELECT_CLS} ${sortConfig.key === 'name' ? 'border-primary dark:border-dark-primary bg-primary/10 dark:bg-dark-primary/10 text-gray-800 dark:text-dark-text' : 'border-gray-300 dark:border-dark-text-muted dark:bg-dark-card-bg dark:text-dark-text'}`}
                        >
                            <option value="ascending">A-Z</option>
                            <option value="descending">Z-A</option>
                        </select>
                        <select
                            value={sortConfig.key === 'birthdate' ? sortConfig.direction : 'ascending'}
                            onChange={(e) => setSortOption('birthdate', e.target.value)}
                            className={`${SORT_SELECT_CLS} ${sortConfig.key === 'birthdate' ? 'border-primary dark:border-dark-primary bg-primary/10 dark:bg-dark-primary/10 text-gray-800 dark:text-dark-text' : 'border-gray-300 dark:border-dark-text-muted dark:bg-dark-card-bg dark:text-dark-text'}`}
                        >
                            <option value="ascending">{t('animalHome.oldestFirst')}</option>
                            <option value="descending">{t('animalHome.youngestFirst')}</option>
                        </select>
                    </div>
            </div>
            )}
             {showArchiveScreen ? renderArchiveScreen() : showDuplicatesScreen ? renderDuplicatesScreen() : animalView === 'enclosures' ? (isLite ? renderLiteEnclosuresList() : renderEnclosuresTab()) : animalView === 'reproduction' ? renderManagementView('reproduction') : animalView === 'health' ? renderManagementView('health') : animalView === 'feeding' ? renderManagementView('feeding') : animalView === 'collections' ? (isLite ? renderLiteCollectionsList() : renderCollectionsView()) : (animalView === 'familyTree' && isFamilyTreeEnabled) ? <FamilyTreeView animals={allAnimalsRaw} onNodeClick={onViewAnimal || onEditAnimal} authToken={authToken} /> : (loading && animals.length === 0) ? (
                <div className="space-y-3 sm:space-y-4"> {/* Skeleton grid */} </div>
            ) : displayedAnimalCount === 0 ? ( <div /> ) : isLite ? (
                // Lite: flat horizontal rows instead of the species-grouped card grid.
                <div className="space-y-2">
                    {Object.values(groupedAnimals).flat().map((animal) => (
                        <LiteAnimalRow
                            key={animal.id_public || animal._id}
                            animal={animal}
                            onViewAnimal={onViewAnimal}
                            toggleAnimalOwned={toggleAnimalOwned}
                            onUpdateAnimal={onUpdateAnimal}
                            isSelectable={liteBulkTransferMode && animal.isOwned !== false && !animal.pendingTransferId}
                            isSelected={liteTransferSelectedIds.has(animal.id_public)}
                            onToggleSelect={() => setLiteTransferSelectedIds((previous) => {
                                const next = new Set(previous);
                                if (next.has(animal.id_public)) next.delete(animal.id_public);
                                else next.add(animal.id_public);
                                return next;
                            })}
                        />
                    ))}
                </div>
            ) : myAnimalsViewMode === 'list' ? (
                <div className="relative">
                    {showColumnsDropdown && (
                        <div ref={columnsDropdownRef} className="absolute top-10 right-2 bg-white dark:bg-dark-card-bg border rounded-lg shadow-lg p-3 z-20 w-48">
                            <h4 className="text-xs font-bold mb-2">{t('animalHome.displayedColumns')}</h4>
                                            {Object.entries({
                                                animal: 'animal',
                                                species: 'species',
                                                variety: 'variety',
                                                enclosure: 'enclosure',
                                                lifeStage: 'lifeStage',
                                                status: 'status',
                                                health: 'health',
                                                birthdateAge: 'birthdateAge',
                                                breedingLines: 'lines',
                                                tags: 'tags',
                                            }).map(([key, translationKey]) => (
                                <label key={key} className="flex items-center gap-2 text-sm text-gray-700 dark:text-dark-text-secondary p-1 hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded">
                                    <input type="checkbox" checked={!!listViewColumns[key]} onChange={() => setListViewColumns(prev => ({...prev, [key]: !prev[key]}))} className="rounded" />
                                                    {t(`animalHome.${translationKey}`)}
                                </label>
                            ))}
                        </div>
                    )}
                    {onBulkTransferSelected && listSelectedIds.size > 0 && (
                        <div className="mb-2 flex justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    const selected = displayedAnimalsForList.filter(
                                        animal => listSelectedIds.has(animal.id_public)
                                            && animal.isOwned !== false
                                            && !animal.pendingTransferId,
                                    );
                                    if (selected.length) onBulkTransferSelected(selected);
                                    setListSelectedIds(new Set());
                                }}
                                disabled={!displayedAnimalsForList.some(
                                    animal => listSelectedIds.has(animal.id_public)
                                        && animal.isOwned !== false
                                        && !animal.pendingTransferId,
                                )}
                                className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {t('animalHome.transferSelected', { count: listSelectedIds.size })}
                            </button>
                        </div>
                    )}
                    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-dark-border shadow-sm">
                    <table className="min-w-full text-xs divide-y divide-gray-200 dark:divide-dark-border">
                        <thead className="bg-gray-50 dark:bg-dark-card-bg text-gray-500 dark:text-dark-text-secondary uppercase text-[10px] sticky top-0 z-10 border-b dark:border-dark-text-muted">
                            <tr>
                                <th className="px-4 py-2 text-center">
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 cursor-pointer rounded"
                                        onChange={handleListSelectAll}
                                        checked={displayedAnimalsForList.some(animal => animal.isOwned !== false && !animal.pendingTransferId)
                                            && displayedAnimalsForList.filter(animal => animal.isOwned !== false && !animal.pendingTransferId)
                                                .every(animal => listSelectedIds.has(animal.id_public))}
                                        ref={el => {
                                            if (!el) return;
                                            const eligible = displayedAnimalsForList.filter(
                                                animal => animal.isOwned !== false && !animal.pendingTransferId,
                                            );
                                            const selected = eligible.filter(animal => listSelectedIds.has(animal.id_public));
                                            el.indeterminate = selected.length > 0 && selected.length < eligible.length;
                                        }}
                                    />
                                </th>
                                {listViewColumns.animal && <th className="px-3 py-2 text-left font-semibold">{t('animalHome.animal')}</th>}
                                {listViewColumns.species && <th className="px-3 py-2 text-left font-semibold">{t('animalList.species')}</th>}
                                {listViewColumns.variety && <th className="px-3 py-2 text-left font-semibold">{t('animalHome.variety')}</th>}
                                {listViewColumns.enclosure && <th className="px-3 py-2 text-left font-semibold">{t('animalHome.enclosure')}</th>}
                                {listViewColumns.lifeStage && <th className="px-3 py-2 text-left font-semibold">{t('animalHome.lifeStage')}</th>}
                                {listViewColumns.status && <th className="px-3 py-2 text-left font-semibold">{t('animalList.status')}</th>}
                                {listViewColumns.health && <th className="px-3 py-2 text-left font-semibold">{t('animalHome.health')}</th>}
                                {listViewColumns.birthdateAge && <th className="px-3 py-2 text-left font-semibold">{t('animalHome.birthdateAge')}</th>}
                                {listViewColumns.breedingLines && <th className="px-3 py-2 text-left font-semibold">{t('animalHome.lines')}</th>}
                                {listViewColumns.tags && <th className="px-3 py-2 text-left font-semibold">{t('animalHome.tags')}</th>}
                                <th className="px-3 py-2 text-right w-12">
                                    <button onClick={() => setShowColumnsDropdown(v => !v)} className="p-1 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover">
                                        <SlidersHorizontal size={14} />
                                    </button>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {(() => {
                            const enclosureMap = new Map(enclosures.map(e => [e._id, e.name]));
                                return displayedAnimalsForList.map(animal => {
                                    const birthDateObj = animal.birthDate ? new Date(animal.birthDate) : null;
                                    const ageStr = calculateBreedingAge(animal.birthDate, animal.deceasedDate);
                                    const varietyStr = [animal.color, animal.coat, animal.earset, animal.markings, animal.eyeColor, animal.body].filter(Boolean).join(' ') || '✗';
                                    const assignedIds = animalBreedingLines[animal.id_public] || [];
                                    const activeLines = sortLinesGradientFirst(hideRedundantLegacyLines(breedingLineDefs.filter(l => assignedIds.includes(l.id) && l.name && l.enabled !== false)));

                                    return (
                                        <tr key={animal.id_public || animal._id} className="hover:bg-gray-50 dark:hover:bg-dark-surface-hover" onClick={() => onViewAnimal(animal)}>
                                        <td className="px-4 py-1.5 text-center">
                                            <input
                                                type="checkbox"
                                                checked={listSelectedIds.has(animal.id_public)}
                                                onChange={() => handleListToggle(animal.id_public)}
                                                disabled={animal.isOwned === false || Boolean(animal.pendingTransferId)}
                                                className="w-4 h-4 cursor-pointer rounded"
                                                onClick={e => e.stopPropagation()}
                                            />
                                        </td>
                                        {listViewColumns.animal && (
                                            <td className="px-3 py-1.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-md bg-gray-100 dark:bg-dark-surface flex-shrink-0 overflow-hidden cursor-pointer" onClick={(e) => {e.stopPropagation(); onViewAnimal(animal);}}>
                                                        <AnimalImage src={animal.imageUrl || animal.photoUrl} alt={animal.name} iconSize={20} />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-800 dark:text-dark-text flex items-center gap-1.5 text-sm">
                                                            <span className="cursor-pointer hover:underline" onClick={(e) => {e.stopPropagation(); onViewAnimal(animal);}}>
                                                                {[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ')}
                                                            </span>
                                                            {animal.gender === 'Male' ? <Mars className="w-3.5 h-3.5 text-primary" /> : animal.gender === 'Female' ? <Venus className="w-3.5 h-3.5 text-accent" /> : animal.gender === 'Intersex' ? <VenusAndMars className="w-3.5 h-3.5 text-purple-500" /> : null}
                                                        </div>
                                                        <div className="text-xs text-gray-500 dark:text-dark-text font-mono">{animal.id_public}</div>
                                                    </div>
                                                </div>
                                            </td>
                                        )}
                                        {listViewColumns.species && <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text"><div>{animal.species || '•'}</div>{getSpeciesLatinName(animal.species) && <div className="text-xs text-gray-400 dark:text-dark-text">{getSpeciesLatinName(animal.species)}</div>}</td>}
                                        {listViewColumns.variety && <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text"><div>{varietyStr}</div>{animal.geneticCode && <div className="text-xs text-gray-400 dark:text-dark-text font-mono">{animal.species === 'Ball Python' ? getBallPythonDisplayPhenotype(animal.geneticCode, animal.possibleHets) : animal.geneticCode}</div>}</td>}
                                        {listViewColumns.enclosure && <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text">{animal.enclosureId ? enclosureMap.get(animal.enclosureId) || 'N/A' : '•'}</td>}
                                        {listViewColumns.lifeStage && <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text">{animal.lifeStage ? getLifeStageDisplayName(animal.lifeStage, t) : '•'}</td>}
                                        {listViewColumns.status && <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text text-xs">{animal.status ? t(`animalList.${STATUS_TRANSLATION_KEYS[animal.status] || animal.status}`, { defaultValue: animal.status }) : '•'}</td>}
                                        {listViewColumns.health && <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text-secondary text-xs">{renderHealthColumnCell(animal, t)}</td>}
                                        {listViewColumns.birthdateAge && (
                                            <td className="px-3 py-1.5 text-gray-600 dark:text-dark-text whitespace-nowrap">
                                                <div>{formatLocalDate(animal.birthDate)}</div>
                                                <div className="text-xs text-gray-400 dark:text-dark-text">{ageStr}</div>
                                            </td>
                                        )}
                                        {listViewColumns.breedingLines && (
                                            <td className="px-3 py-1.5">
                                                {activeLines.length > 0 ? (
                                                    <div className="flex flex-wrap gap-1">
                                                        {activeLines.map(l => (
                                                            <span key={l.id} title={l.name} style={breedingLineTextStyle(l.color)} className="text-lg leading-none">{breedingLineGlyph(l.color)}</span>
                                                        ))}
                                                    </div>
                                                ) : '•'}
                                            </td>
                                        )}
                                        {listViewColumns.tags && (
                                            <td className="px-3 py-1.5 text-gray-500 dark:text-dark-text">
                                                {(animal.tags && animal.tags.length > 0) ? animal.tags.join(', ') : '•'}
                                            </td>
                                        )}
                                        <td className="px-3 py-1.5 text-right">
                                            <button className="p-1 text-gray-400 dark:text-dark-text-muted hover:text-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-dark-surface-hover" onClick={(e) => {e.stopPropagation(); setOpenActionMenu(animal.id_public); }}>
                                                <MoreVertical size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                    );
                                });
                            })()}
                        </tbody>
                    </table>
                    </div>
                </div>
            ) : (
                <div className="space-y-3 sm:space-y-4">
                    {speciesNames.map(species => {
                        const isTransferMode = bulkTransferMode[species] || false;
                        const isBulkMode = bulkDeleteMode[species] || bulkArchiveMode[species] || isTransferMode;
                        const isArchiveMode = bulkArchiveMode[species] || false;
                        const selected = selectedAnimals[species] || [];
                        const isCollapsed = collapsedSpecies[species] || false;
                        // Skip species that have no visible animals under current filters
                        if (!groupedAnimals[species]?.length) return null;
                        
                        return (
                        <div key={species} className="border border-gray-200 dark:border-dark-text-muted rounded-xl overflow-hidden shadow-sm">
                            <div 
                                className="relative flex items-center justify-between bg-gray-100 dark:bg-dark-card-bg px-2 py-2 sm:p-4 border-b dark:border-dark-text-muted cursor-pointer"
                                onClick={() => {
                                    if (!isBulkMode) {
                                        setCollapsedSpecies(prev => ({ ...prev, [species]: !prev[species] }));
                                    }
                                }}
                            >
                                {/* Collapse indicator ? centered, up/down chevron */}
                                {!isBulkMode && (
                                    <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none">
                                        {isCollapsed
                                            ? <ChevronDown className="w-4 h-4 text-gray-400 dark:text-dark-text-muted" />
                                            : <ChevronUp className="w-4 h-4 text-gray-400 dark:text-dark-text-muted" />
                                        }
                                    </div>
                                )}
                                <div className="flex items-center gap-1 sm:gap-2">
                                    {/* Reorder buttons ? left side, bordered pill */}
                                    {!isBulkMode && (
                                        <div className="flex items-center border border-gray-300 dark:border-dark-text-muted rounded-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); moveSpecies(species, 'up'); }}
                                                disabled={speciesNames.indexOf(species) === 0}
                                                className="p-1 sm:p-1.5 hover:bg-gray-200 dark:hover:bg-dark-surface-hover transition disabled:opacity-30 disabled:cursor-not-allowed border-r border-gray-300 dark:border-dark-text-muted"
                                                title={t('animalHome.moveUp')}
                                            >
                                                <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-600 dark:text-dark-text-secondary" />
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); moveSpecies(species, 'down'); }}
                                                disabled={speciesNames.indexOf(species) === speciesNames.length - 1}
                                                className="p-1 sm:p-1.5 hover:bg-gray-200 dark:hover:bg-dark-surface-hover transition disabled:opacity-30 disabled:cursor-not-allowed"
                                                title={t('animalHome.moveDown')}
                                            >
                                                <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-600 dark:text-dark-text-secondary" />
                                            </button>
                                        </div>
                                    )}
                                    <h3 className="text-sm sm:text-lg font-bold text-gray-700 dark:text-dark-text">
                                        {getSpeciesDisplayName(species)} ({groupedAnimals[species].length})
                                    </h3>
                                </div>
                                <div className="flex items-center gap-0.5 sm:gap-2 flex-wrap" onClick={(e) => e.stopPropagation()}>
                                    {isBulkMode && (
                                        <>
                                            <span className="text-xs sm:text-sm text-gray-600 dark:text-dark-text-secondary hidden sm:inline">
                                                {t('animalHome.selected', { count: selected.length })}
                                            </span>
                                            <span className="text-xs text-gray-600 dark:text-dark-text-secondary sm:hidden">
                                                {selected.length}
                                            </span>
                                            {isArchiveMode ? (
                                                <>
                                                    <button
                                                        onClick={() => handleBulkArchive(species)}
                                                        disabled={selected.length === 0}
                                                        className="px-2 sm:px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <span className="hidden sm:inline">{t('animalHome.archiveSelected')}</span>
                                                        <span className="sm:hidden">{t('animalList.archive')}</span>
                                                    </button>
                                                    <button
                                                        onClick={() => toggleBulkArchiveMode(species)}
                                                        className="px-2 sm:px-3 py-1 bg-gray-300 hover:bg-gray-400 text-gray-800 dark:text-dark-text text-xs sm:text-sm font-semibold rounded-lg transition"
                                                    >
                                                        {t('animalHome.cancel')}
                                                    </button>
                                                </>
                                            ) : isTransferMode ? (
                                                <>
                                                    <button
                                                        onClick={() => {
                                                            const selectedTransferAnimals = groupedAnimals[species].filter(
                                                                animal => selected.includes(animal.id_public) && animal.isOwned !== false && !animal.pendingTransferId,
                                                            );
                                                            if (selectedTransferAnimals.length) {
                                                                onBulkTransferSelected?.(selectedTransferAnimals);
                                                                toggleBulkTransferMode(species);
                                                            }
                                                        }}
                                                        disabled={selected.length === 0 || !onBulkTransferSelected}
                                                        className="px-2 sm:px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <span className="hidden sm:inline">{t('animalHome.transferSelectedAction')}</span>
                                                        <span className="sm:hidden">{t('animalList.transfer')}</span>
                                                    </button>
                                                    <button
                                                        onClick={() => toggleBulkTransferMode(species)}
                                                        className="px-2 sm:px-3 py-1 bg-gray-300 hover:bg-gray-400 text-gray-800 dark:text-dark-text text-xs sm:text-sm font-semibold rounded-lg transition"
                                                    >
                                                        {t('animalHome.cancel')}
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        onClick={() => handleBulkDelete(species)}
                                                        disabled={selected.length === 0}
                                                        className="px-2 sm:px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs sm:text-sm font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <span className="hidden sm:inline">{t('animalHome.deleteSelected')}</span>
                                                        <span className="sm:hidden">{t('animalHome.delete')}</span>
                                                    </button>
                                                    <button
                                                        onClick={() => toggleBulkDeleteMode(species)}
                                                        className="px-2 sm:px-3 py-1 bg-gray-300 hover:bg-gray-400 text-gray-800 dark:text-dark-text text-xs sm:text-sm font-semibold rounded-lg transition"
                                                    >
                                                        {t('animalHome.cancel')}
                                                    </button>
                                                </>
                                            )}
                                        </>
                                    )}
                                    {!isBulkMode && (
                                        <>
                                            <button
                                                onClick={() => toggleBulkPrivacy(species, true)}
                                                className="p-1 sm:p-2 hover:bg-gray-200 dark:hover:bg-dark-surface-hover rounded-lg transition"
                                                title={t('animalHome.makeAllPublic')}
                                            >
                                                <Eye className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] text-green-600 dark:text-green-400" />
                                            </button>
                                            <button
                                                onClick={() => toggleBulkPrivacy(species, false)}
                                                className="p-1 sm:p-2 hover:bg-gray-200 dark:hover:bg-dark-surface-hover rounded-lg transition"
                                                title={t('animalHome.makeAllPrivate')}
                                            >
                                                <EyeOff className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] text-gray-600 dark:text-dark-text-secondary" />
                                            </button>
                                            <button
                                                onClick={() => toggleBulkDeleteMode(species)}
                                                data-tutorial-target="bulk-delete-btn"
                                                className="p-1 sm:p-2 hover:bg-gray-200 dark:hover:bg-dark-surface-hover rounded-lg transition"
                                                title={t('animalHome.deleteMultiple')}
                                            >
                                                <Trash2 className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] text-red-500" />
                                            </button>
                                            <button
                                                onClick={() => toggleBulkArchiveMode(species)}
                                                className="p-1 sm:p-2 hover:bg-gray-200 dark:hover:bg-dark-surface-hover rounded-lg transition"
                                                title={t('animalHome.archiveMultiple')}
                                            >
                                                <Archive className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] text-gray-600 dark:text-dark-text-secondary" />
                                            </button>
                                            {onBulkTransferSelected && (
                                                <button
                                                    onClick={() => toggleBulkTransferMode(species)}
                                                    className="p-1 sm:p-2 hover:bg-gray-200 dark:hover:bg-dark-surface-hover rounded-lg transition"
                                                    title={t('animalHome.transferMultiple')}
                                                >
                                                    <ArrowLeftRight className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] text-blue-600 dark:text-blue-400" />
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                            {/* Collapsible content */}
                            <div className={isCollapsed ? 'hidden' : 'block'}>
                                <div className="p-1.5 sm:p-4 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4">
                                    {groupedAnimals[species].map(animal => (
                                        <AnimalCard 
                                            key={animal.id_public} 
                                            animal={animal} 
                                            onEditAnimal={onEditAnimal}
                                            species={species}
                                            isSelectable={isBulkMode && (!isTransferMode || (animal.isOwned !== false && !animal.pendingTransferId))}
                                            isSelected={selected.includes(animal.id_public)}
                                            onToggleSelect={toggleAnimalSelection}
                                            onTogglePrivacy={toggleAnimalPrivacy}
                                            onToggleOwned={toggleAnimalOwned}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                        );
                    })}
                </div>
            )}
            {showNotifications && (
                <NotificationPanel
                    authToken={authToken}
                    API_BASE_URL={API_BASE_URL}
                    onClose={() => setShowNotifications(false)}
                    showModalMessage={showModalMessage}
                    onNotificationChange={() => window.dispatchEvent(new CustomEvent('notifications-changed'))}
                    onViewAnimal={handleViewAnimalFromNotification}
                />
            )}
            {showBreedingLineManager && (
                <BreedingLineManagerModal
                    lines={breedingLineDefs}
                    onClose={() => setShowBreedingLineManager(false)}
                    onClearLine={handleClearBreedingLine}
                />
            )}
            <EnclosureModal
                isOpen={showEnclosureModal}
                onClose={handleCloseEnclosureModal}
                enclosureFormData={enclosureFormData}
                setNewEnclosureForm={setNewEnclosureForm}
                editingEnclosureId={editingEnclosureId}
                setEditingEnclosureId={setEditingEnclosureId}
                handleSaveEnclosure={handleSaveEnclosure}
                handleDeleteEnclosure={handleDeleteEnclosure}
                enclosureSaving={enclosureSaving}
                enclosureImageFile={enclosureImageFile}
                setEnclosureImageFile={setEnclosureImageFile}
                enclosureImagePreview={enclosureImagePreview}
                setEnclosureImagePreview={setEnclosureImagePreview} newEnclosureTag={newEnclosureTag} setNewEnclosureTag={setNewEnclosureTag} handleEnclosureTagAdd={handleEnclosureTagAdd} handleEnclosureTagRemove={handleEnclosureTagRemove}
                speciesOptions={speciesOptionsForEnclosureModal}
                handleEnclosureSpeciesLabelAdd={handleEnclosureSpeciesLabelAdd} handleEnclosureSpeciesLabelRemove={handleEnclosureSpeciesLabelRemove}
                locations={locations} onManageLocations={() => setShowLocationManager(true)}
                newCleaningTaskName={newCleaningTaskName} setNewCleaningTaskName={setNewCleaningTaskName} newCleaningTaskFreq={newCleaningTaskFreq} setNewCleaningTaskFreq={setNewCleaningTaskFreq}
                supplies={supplies}
            />
            {showDetailModal && selectedEnclosure && (
                <EnclosureDetailModal
                    isOpen={showDetailModal}
                    onClose={() => { setShowDetailModal(false); setSelectedEnclosure(null); setEnclosureAnimals([]); }}
                    enclosure={selectedEnclosure}
                    animals={enclosureAnimals}
                    assignableAnimals={assignableAnimals}
                    loadingAnimals={loadingAnimals}
                    authToken={authToken}
                    API_BASE_URL={API_BASE_URL}
                    showModalMessage={showModalMessage}
                    onRefresh={() => { fetchEnclosures(); fetchAllAnimals(); }}
                    onViewAnimal={onViewAnimal}
                    onEditEnclosure={(enclosureToEdit) => { setShowDetailModal(false); openEnclosureModal(enclosureToEdit); }}
                    onAssignAnimal={handleAssignAnimalInModal}
                    onLogEnclosureHistory={logEnclosureHistory}
                    onUnassignAnimal={handleUnassignAnimalInModal}
                    userProfile={userProfile}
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
            <AssignHealthStatusModal
                isOpen={showAssignHealthStatusModal}
                onClose={() => setShowAssignHealthStatusModal(false)}
                animals={activeAnimalsForDashboard}
                onSubmit={handleAssignHealthStatus}
                saving={assigningHealthStatus}
            />
            {showGeneralTaskModal && (
                <GeneralTaskModal
                    isOpen={showGeneralTaskModal}
                    onClose={() => { setShowGeneralTaskModal(false); setEditingGeneralTask(null); }}
                    task={editingGeneralTask}
                    animals={activeAnimalsForDashboard}
                    onSave={(taskData) => {
                        if (editingGeneralTask) generalTasksState?.updateGeneralTask(editingGeneralTask.id, taskData);
                        else generalTasksState?.addGeneralTask(taskData);
                    }}
                />
            )}
            {showQuickAdd && (
                <QuickAddAnimalModal
                    authToken={authToken}
                    onClose={() => setShowQuickAdd(false)}
                    onCreated={async () => { setShowQuickAdd(false); await handleRefresh(); }}
                />
            )}
            </div>
        </>
    );
};

export default AnimalList;
