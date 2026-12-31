import React, { useState, useEffect, useMemo, useRef } from 'react';
import { DonationBadge } from '../../utils/donationUtils';
import { MemberIcon } from '../shared/MemberBadge';
import { formatAgeParts } from '../../utils/ageLabel';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import {
    X, Cat, Mars, Venus, Edit, Archive, Users, Heart, Tag, Dna, Ruler, Palette, Hash, FolderOpen, Globe, Sprout,
    Shield, Stethoscope, UtensilsCrossed, Droplets, Thermometer, Scissors, MessageSquare, Brain, HeartPulse, Feather,
    Activity, AlertTriangle, Medal, Target, Key, Ban, Check, RefreshCw, Leaf, BookOpen, FileText, Calendar, Trophy, Loader2, ClipboardList, Hourglass,
    Clock, User, Camera, ChevronDown, ChevronUp, ChevronRight, Image as ImageIcon, FileJson, ArrowLeftRight, Share, Info, Network, Star,
    Scale, HeartOff, Eye, EyeOff, RotateCcw, PlusCircle, Trash2, Hospital, Droplet, ScanHeart, Cake, Baby, Dumbbell,
    UserPlus,
} from 'lucide-react';
import NotSentBadge, { shownId } from '../shared/NotSentBadge';
import { formatDate, litterAge } from '../../utils/dateFormatter';
import { DeceasedCornerBadge } from '../shared/DeceasedBanner';
import { isAgeUnknown, isDeadStatus } from '../../utils/constants';
import { getCurrencySymbol } from '../../utils/locationUtils';
import { openExternalLink } from '../../utils/externalLink';
import { animalShareUrl } from '../../utils/publicUrl';
import { isFieldHiddenForSpecies } from '../../utils/speciesFieldTemplates';
import { getOrderedLitterImages } from '../../utils/litterGallery';
import { remapLegacyHealthStatus } from '../../utils/medicalStatus';
import { breedingLineTextStyle, breedingLineGlyph, sortLinesGradientFirst, hideRedundantLegacyLines } from '../../utils/breedingLineColor';
import { getBallPythonDisplayPhenotype } from '../../data/ballPythonPhenotypeRules';
import apiClient from '../../utils/apiClient';
import { ViewOnlyParentCard, computeRelationships, getLocalizedAnimalStatus, getLocalizedLifeStage, getLocalizedRelationshipLabel } from './utils';
import { CareTabContent } from './CareTabContent';
import { PedigreeTabContent } from './PedigreeTabContent';
import { HealthTabContent } from './HealthTabContent'; // This component is used in AnimalModalV2.jsx
import { GalleryTabContent } from './GalleryTabContent';
import { getLocalizedOrigin, IdentificationTabContent } from './IdentificationTabContent';
import { AppearanceTabContent } from './AppearanceTabContent';
import { TimelineTabContent, useAnimalTimelineEvents, getEventIcon, renderBoldText } from './TimelineTabContent';
import { BehaviorTabContent } from './BehaviorTabContent'; // This component is used in AnimalModalV2.jsx
import { BreedingTabContent } from './BreedingTabContent';
import { InfoCard, InfoItem, TimelineItem } from './DashboardComponents'; // This component is used in AnimalModalV2.jsx
import { EnclosureCard } from './EnclosureCard';
import { RecordsTabContent } from './RecordsTabContent';
import OwnershipCard from './OwnershipCard';
import { AnimalContracts } from '../contracts/ContractList';
import CoOwnerModal from '../Modals/CoOwnerModal';
import SharedBadge from '../shared/SharedBadge';
import useOwnership from '../../hooks/useOwnership';
import InfoButton from '../shared/InfoButton';
import QRCodeLabelModal from '../shared/QRCodeLabelModal';
import CareSheetButton from '../shared/CareSheetButton';
import { resolveLiteMode } from '../../utils/liteMode';
import { LiteRecordsTabContent } from './LiteRecordsTabContent';
import { getCachedInbreeding, setCachedInbreeding } from '../../utils/animalDataCache';
import { AnimalNameWithFlag, formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';
import { valueLabel } from '../../utils/valueLabel';

const parseJsonArrayField = (data) => {
    if (!data) return [];
    if (typeof data === 'string') {
        try {
            const parsed = JSON.parse(data);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }
    return Array.isArray(data) ? data : [];
};

// Most recent weight entry for the header: latest dated growth record wins,
// falling back to the snapshot fields for records entered the old way.
const getLatestWeightValue = (animal) => {
    const latest = parseJsonArrayField(animal.growthRecords)
        .filter(r => r && r.date && r.weight)
        .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
    const weight = latest?.weight ?? animal.weight ?? animal.bodyWeight ?? null;
    return weight ? `${weight}${animal.measurementUnits?.weight || 'g'}` : null;
};

const StatusIndicator = ({ status, icon }) => {
    const { t } = useTranslation();
    const statusStyles = {
        'Healthy': 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300',
        'Monitoring': 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
        'Concern': 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
        'Under Observation': 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
        'Under Treatment': 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
        'Quarantined': 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300',
        'Critical': 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
        'Unknown': 'bg-gray-100 dark:bg-dark-surface text-gray-800 dark:text-dark-text',
    };
    const style = statusStyles[status] || statusStyles['Unknown'];
    const statusKey = {
        Healthy: 'healthy',
        Monitoring: 'monitoring',
        Concern: 'concern',
        'Under Observation': 'underObservation',
        'Under Treatment': 'underTreatment',
        Quarantined: 'quarantined',
        Critical: 'critical',
        Unknown: 'unknown',
    }[status];
    return <span className={`px-2 py-1 text-xs font-bold rounded-full flex items-center gap-1.5 ${style}`}>{icon}{statusKey ? t(`animalDetail.healthStatuses.${statusKey}`) : status}</span>;
};

const getReproductionState = (animal) => {
    // Females can be pregnant or nursing
    if (animal.gender === 'Female') {
        if (animal.isPregnant) return { labelKey: 'pregnant', color: 'bg-pink-100 dark:bg-pink-900/30 text-pink-800 dark:text-pink-300', icon: <ScanHeart size={14} className="fill-current" /> };
        if (animal.isNursing) return { labelKey: 'nursing', color: 'bg-violet-100 dark:bg-violet-900/30 text-violet-800 dark:text-violet-300', icon: <Droplet size={14} /> };
    }
    // Both genders can be in mating or have planned mating
    if (animal.isInMating) return { labelKey: 'inMating', color: 'bg-sky-100 dark:bg-sky-900/30 text-sky-800 dark:text-sky-300', icon: <Hourglass size={14} /> };
    if (animal.isPlannedMating) return { labelKey: 'plannedMating', color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300', icon: <Calendar size={14} /> };
    return null;
};

const AnimalModalV2 = ({
    animal,
    onClose,
    onEdit,
    onOpenShow,
    onOpenShared,
    onArchive,
    onAddSibling,
    onTransfer,
    API_BASE_URL,
    authToken,
    onViewAnimal,
    onUpdateAnimal,
    onToggleOwned,
    userProfile,
    handleReturnTransferredAnimal,
    handleAcceptTransfer,
    handleRejectTransfer,
    breedingLineDefs = [], 
    animalBreedingLines = {},
    toggleAnimalBreedingLine,
    setAnimalBreedingLinesDirect,
    setShowImageModal,
    setEnlargedImageUrl,
    // Optional tab override. Omit it and the modal shows the full tab set; Lite passes a
    // trimmed list (Dashboard / Gallery / Pedigree / Records) see LiteAnimalModal.jsx.
    tabs: tabsOverride
}) => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);
    const [mainImage, setMainImage] = useState(animal?.imageUrl || animal?.photoUrl);
    const [animalCOI, setAnimalCOI] = useState(null);
    const [commonAncestorCount, setCommonAncestorCount] = useState(null);
    const [avgKinship, setAvgKinship] = useState(null);
    const [avkPopulationSize, setAvkPopulationSize] = useState(null);
    const [loadingCOI, setLoadingCOI] = useState(false);
    const [breederInfo, setBreederInfo] = useState(null);
    const [ownedAnimals, setOwnedAnimals] = useState([]); // Placeholder for owned animals
    const [ownedAnimalsLoaded, setOwnedAnimalsLoaded] = useState(false);
    const ownedAnimalsLoadedRef = useRef(false);
    const [globalRels, setGlobalRels] = useState(null);
    const [globalRelsLoading, setGlobalRelsLoading] = useState(false);
    const [ownerInfo, setOwnerInfo] = useState(null);
    const [enclosureInfo, setEnclosureInfo] = useState(null);
    // Share sheet (QR + copy link), mirroring ViewAnimalModalV2's so the private modal has the
    // same one-tap access to an animal's public link.
    const [showQR, setShowQR] = useState(false);
    // Absolute public link, resolved against the real site origin (see utils/publicUrl.js
    // the native WebView's own origin is "https://localhost", which is not shareable).
    const shareUrl = animalShareUrl(animal?.id_public);
    const [relInsightsOpen, setRelInsightsOpen] = useState(true);
    const [offspringOpen, setOffspringOpen] = useState(true);
    const [animalLitters, setAnimalLitters] = useState(null);
    const [pedigreeOffspring, setPedigreeOffspring] = useState(null);
    const [expandedBreedingRecords, setExpandedBreedingRecords] = useState({});
    const [expandedPedigreeRecords, setExpandedPedigreeRecords] = useState({});
    const [breedingRecordOffspring, setBreedingRecordOffspring] = useState({});
    // Same aggregated event list as the Timeline tab Recent Activity is just its top 5.
    const ownership = useOwnership(animal, authToken);
    const [sharing, setSharing] = useState(false);
    const [shareSentTo, setShareSentTo] = useState('');
    const animalTimelineEvents = useAnimalTimelineEvents(animal, API_BASE_URL, authToken);

    useEffect(() => {
        if (!animal) return;
        setMainImage(animal.imageUrl || animal.photoUrl);
    }, [animal?.imageUrl, animal?.photoUrl]);

    useEffect(() => {
        const fetchBreeder = async () => {
            if (animal?.breederId_public) {
                try {
                    const response = await apiClient.get(`/public/profiles/search?query=${animal.breederId_public}&limit=1`);
                    if (response.data && response.data.length > 0) setBreederInfo(response.data[0]);
                } catch (error) { setBreederInfo(null); }
            } else { setBreederInfo(null); }
        };
        fetchBreeder();
    }, [animal?.breederId_public, API_BASE_URL]);

    useEffect(() => {
        const fetchOwner = async () => {
            if (animal?.ownerId_public) {
                try {
                    const response = await apiClient.get(`/public/profiles/search?query=${animal.ownerId_public}&limit=1`);
                    if (response.data && response.data.length > 0) setOwnerInfo(response.data[0]);
                    else setOwnerInfo(null);
                } catch { setOwnerInfo(null); }
            } else { setOwnerInfo(null); }
        };
        fetchOwner();
    }, [animal?.ownerId_public, API_BASE_URL]);

    useEffect(() => {
        const fetchEnclosure = async () => {
            if (animal?.enclosureId && authToken) {
                try {
                    const response = await apiClient.get(`/enclosures/${animal.enclosureId}`);
                    setEnclosureInfo(response.data);
                } catch { setEnclosureInfo(null); }
            } else { setEnclosureInfo(null); }
        };
        fetchEnclosure();
    }, [animal?.enclosureId, API_BASE_URL, authToken]);

    useEffect(() => {
        const fetchCOI = async () => {
            const sireId = animal?.sireId_public;
            const damId = animal?.damId_public;
            
            if (animal?.id_public && sireId && damId) {
                const cached = getCachedInbreeding(animal.id_public);
                if (cached) {
                    setAnimalCOI(cached.inbreedingCoefficient ?? null);
                    setCommonAncestorCount(cached.commonAncestorCount || null);
                    setAvgKinship(cached.avgKinship ?? null);
                    setAvkPopulationSize(cached.avkPopulationSize || null);
                    return;
                }
                setLoadingCOI(true);
                try {
                    const response = await apiClient.get(`/animals/${animal.id_public}/inbreeding`);
                    if (response.data && response.data.inbreedingCoefficient != null) {
                        setAnimalCOI(response.data.inbreedingCoefficient);
                        setCommonAncestorCount(response.data.commonAncestorCount || null);
                    }
                    if (response.data && response.data.avgKinship != null) {
                        setAvgKinship(response.data.avgKinship);
                        setAvkPopulationSize(response.data.avkPopulationSize || null);
                    } else {
                        setAvgKinship(null);
                        setAvkPopulationSize(null);
                    }
                    if (response.data) {
                        setCachedInbreeding(animal.id_public, response.data);
                    }
                } catch (error) {
                    setAnimalCOI(null);
                    setCommonAncestorCount(null);
                    setAvgKinship(null);
                    setAvkPopulationSize(null);
                } finally {
                    setLoadingCOI(false);
                }
            } else {
                setAnimalCOI(null);
                setAvgKinship(null);
            }
        };
        fetchCOI();
    }, [animal?.id_public, animal?.sireId_public, animal?.damId_public, API_BASE_URL, authToken]);

    useEffect(() => {
        ownedAnimalsLoadedRef.current = false;
        setOwnedAnimalsLoaded(false);
        setOwnedAnimals([]);
        setGlobalRels(null);
    }, [animal?.id_public]);

    // Fetch own collection first, then global relationships sequentially
    useEffect(() => {
        if (!authToken || !animal?.id_public) {
            return;
        }
        if (ownedAnimalsLoadedRef.current) return;
        ownedAnimalsLoadedRef.current = true;

        const run = async () => {
            setGlobalRelsLoading(true);
            try {
                const animalsRes = await apiClient.get('/animals');
                setOwnedAnimals(animalsRes.data || []);
                setOwnedAnimalsLoaded(true);

                const relsRes = await apiClient.get(`/animals/${animal.id_public}/relationships`);
                setGlobalRels(relsRes.data || null);
            } catch { /* no-op */ }
            finally { setGlobalRelsLoading(false); }
        };
        run();
    }, [authToken, API_BASE_URL, animal?.id_public]);

    // Fetch litters where this animal is sire or dam includes litters registered by
    // OTHER users using this animal, not just ones this user created themselves.
    useEffect(() => {
        if (!animal?.id_public || !authToken) return;
        let cancelled = false;
        apiClient.get(`/litters/for-animal/${animal.id_public}`)
            .then(res => {
                if (cancelled) return;
                const linked = res.data || [];
                setAnimalLitters(linked);
                linked.forEach(litter => {
                    const lid = litter.litter_id_public;
                    if (!lid) return;
                    if (!litter.offspringIds_public?.length) {
                        setBreedingRecordOffspring(prev => ({ ...prev, [lid]: [] }));
                        return;
                    }
                    apiClient.get(`/litters/${lid}/offspring`)
                        .then(r => { if (!cancelled) setBreedingRecordOffspring(prev => ({ ...prev, [lid]: r.data })); })
                        .catch(() => { if (!cancelled) setBreedingRecordOffspring(prev => ({ ...prev, [lid]: [] })); });
                });
            })
            .catch(() => { if (!cancelled) setAnimalLitters([]); });
        return () => { cancelled = true; };
    }, [animal?.id_public, authToken, API_BASE_URL]);

    // Fetch all known offspring.
// Litter Management is handled separately by animalLitters.
// This endpoint also returns managed offspring because the Family Tree
// needs to know about every relative. The display logic below consolidates
// managed offspring into their existing Litter Management record.
useEffect(() => {
    if (!animal?.id_public || !authToken) return;

    let cancelled = false;

    apiClient.get(`/animals/${animal.id_public}/offspring?includeManaged=true`)
        .then(res => {
            if (cancelled) return;

            const offspring = Array.isArray(res.data) ? res.data : [];
            setPedigreeOffspring(offspring);
        })
        .catch(() => {
            if (!cancelled) setPedigreeOffspring([]);
        });

    return () => {
        cancelled = true;
    };
}, [animal?.id_public, authToken, API_BASE_URL]);

    // Listen for animal updates and refetch litters and pedigree data
    useEffect(() => {
        const handleAnimalUpdated = (event) => {
            const updatedAnimal = event.detail; // detail IS the animal object
            if (!updatedAnimal?.id_public || !animal) return;

            const shouldRefetch = updatedAnimal.id_public === animal.id_public || updatedAnimal.id_public === animal.sireId_public || updatedAnimal.id_public === animal.damId_public;

            if (shouldRefetch) {
                setAnimalLitters(null);
                setPedigreeOffspring(null);
                setBreedingRecordOffspring({});
            }
        };
        window.addEventListener('animal-updated', handleAnimalUpdated);
        return () => window.removeEventListener('animal-updated', handleAnimalUpdated);
    }, [animal]);

    const allImages = useMemo(() => [animal?.imageUrl || animal?.photoUrl, ...(animal?.extraImages || [])].filter(Boolean), [animal]);

    // Full tab set. The modal filters this by the optional `tabs` prop, so Lite can show a
    // trimmed list while every tab's content below stays defined exactly once.
    const ALL_TABS = [
        { id: 'dashboard', label: t('animalDetail.tabs.dashboard'), icon: <Info size={14} /> },
        { id: 'identification', label: t('animalDetail.tabs.identification'), icon: <Hash size={14} /> },
        { id: 'appearance', label: t('animalDetail.tabs.appearance'), icon: <Palette size={14} /> },
        { id: 'health', label: t('animalDetail.tabs.health'), icon: <HeartPulse size={14} /> },
        { id: 'care', label: t('animalDetail.tabs.care'), icon: <Droplets size={14} /> },
        { id: 'behavior', label: t('animalDetail.tabs.behavior'), icon: <Brain size={14} /> },
        { id: 'breeding', label: t('animalDetail.tabs.breeding'), icon: <Users size={14} /> },
        { id: 'pedigree', label: t('animalDetail.tabs.pedigree'), icon: <Dna size={14} /> },
        { id: 'gallery', label: t('animalDetail.tabs.gallery'), icon: <ImageIcon size={14} /> },
        { id: 'timeline', label: t('animalDetail.tabs.timeline'), icon: <Clock size={14} /> },
        { id: 'records', label: t('animalDetail.tabs.records'), icon: <FileText size={14} /> },
    ];

    // Lite trims the tab set (see LiteAnimalModal) and swaps the Records tab content for the
    // Lite variant; the rest of this modal is identical to the Full frontend.
    const isLite = resolveLiteMode(userProfile);

    // `tabs` may be ids ('gallery') or objects ({ id, label }). The caller's ORDER wins mapping
    // over the override rather than filtering ALL_TABS is what lets Lite put Records before
    // Gallery. Omit the prop and the full tab set shows in its natural order.
    const TABS = tabsOverride
        ? tabsOverride
            .map((o) => {
                const id = typeof o === 'string' ? o : o?.id;
                const found = ALL_TABS.find((t) => t.id === id);
                if (!found) return null;
                const label = typeof o === 'string' ? null : o.label;
                const translatedOverride = label?.toLowerCase() === 'records' ? t('animalDetail.tabs.records') : label;
                return translatedOverride ? { ...found, label: translatedOverride } : found;
            })
            .filter(Boolean)
        : ALL_TABS;

    const relationships = useMemo(() => computeRelationships(animal, ownedAnimals), [animal, ownedAnimals]);

    const getRelLabel = (groupKey, rel) => {
        const isMale = rel.gender === 'Male';
        const isFemale = rel.gender === 'Female';
        const side = rel._side === 'paternal' ? 'paternal' : rel._side === 'maternal' ? 'maternal' : '';
        switch (groupKey) {
            case 'parents':
                if (rel.id_public === animal?.sireId_public) return t('animalDetail.relationships.sireFather');
                if (rel.id_public === animal?.damId_public) return t('animalDetail.relationships.damMother');
                return t('animalDetail.relationships.parent');
            case 'siblings':
                return t(`animalDetail.relationships.${isMale ? 'brother' : isFemale ? 'sister' : 'sibling'}`);
            case 'nephewsNieces':
                return t(`animalDetail.relationships.${isMale ? 'nephew' : isFemale ? 'niece' : 'nieceNephew'}`);
            case 'auntsUncles':
                return t(`animalDetail.relationships.${side ? (isMale ? `${side}Uncle` : isFemale ? `${side}Aunt` : `${side}AuntUncle`) : (isMale ? 'uncle' : isFemale ? 'aunt' : 'auntUncle')}`);
            case 'grandparents':
                return t(`animalDetail.relationships.${side ? (isMale ? `${side}Grandfather` : isFemale ? `${side}Grandmother` : `${side}Grandparent`) : (isMale ? 'grandfather' : isFemale ? 'grandmother' : 'grandparent')}`);
            case 'greatGrandparents':
                return t(`animalDetail.relationships.${side ? (isMale ? `${side}GreatGrandfather` : isFemale ? `${side}GreatGrandmother` : `${side}GreatGrandparent`) : (isMale ? 'greatGrandfather' : isFemale ? 'greatGrandmother' : 'greatGrandparent')}`);
            case 'cousins': return t('animalDetail.relationships.cousin');
            default: return groupKey;
        }
    };

    const allRelGroups = useMemo(() => {
        const groupDefs = [
            { key: 'parents',           label: t('animalDetail.relationshipGroups.parents'),            ownRelTypes: ['Sire (Father)', 'Dam (Mother)'] },
            { key: 'siblings',          label: t('animalDetail.relationshipGroups.siblings'),           ownRelTypes: ['Full Sibling', 'Full Brother', 'Full Sister', 'Half-Sibling (via Sire)', 'Half-Brother (via Sire)', 'Half-Sister (via Sire)', 'Half-Sibling (via Dam)', 'Half-Brother (via Dam)', 'Half-Sister (via Dam)'] },
            { key: 'nephewsNieces',     label: t('animalDetail.relationshipGroups.nephewsNieces'),      ownRelTypes: ['Niece / Nephew', 'Niece', 'Nephew'] },
            { key: 'auntsUncles',       label: t('animalDetail.relationshipGroups.auntsUncles'),        ownRelTypes: ['Aunt / Uncle', 'Aunt', 'Uncle', 'Paternal Aunt / Uncle', 'Paternal Aunt', 'Paternal Uncle', 'Maternal Aunt / Uncle', 'Maternal Aunt', 'Maternal Uncle'] },
            { key: 'grandparents',      label: t('animalDetail.relationshipGroups.grandparents'),       ownRelTypes: ['Paternal Grandparent', 'Paternal Grandfather', 'Paternal Grandmother', 'Maternal Grandparent', 'Maternal Grandfather', 'Maternal Grandmother'] },
            { key: 'greatGrandparents', label: t('animalDetail.relationshipGroups.greatGrandparents'),  ownRelTypes: ['Paternal Great-Grandparent', 'Paternal Great-Grandfather', 'Paternal Great-Grandmother', 'Maternal Great-Grandparent', 'Maternal Great-Grandfather', 'Maternal Great-Grandmother'] },
            { key: 'cousins',           label: t('animalDetail.relationshipGroups.cousins'),            ownRelTypes: ['Cousin'] },
        ];
        const seenAcrossGroups = new Set();
        return groupDefs.map(({ key, label, ownRelTypes }) => {
            const items = [];
            relationships.filter(r => ownRelTypes.includes(r.rel)).forEach(({ animal: rel, rel: relLabel }) => {
                if (!seenAcrossGroups.has(rel.id_public)) { seenAcrossGroups.add(rel.id_public); items.push({ rel, relLabel }); }
            });
            if (globalRels) {
                (globalRels[key] || []).filter(a => a.id_public !== animal?.id_public).forEach(rel => {
                    if (!seenAcrossGroups.has(rel.id_public)) { seenAcrossGroups.add(rel.id_public); items.push({ rel, relLabel: getRelLabel(key, rel) }); }
                });
            }
            return { key, label, items };
        }).filter(g => g.items.length > 0);
    }, [relationships, globalRels, animal?.id_public, animal?.sireId_public, animal?.damId_public]);

    if (!animal) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-0 sm:p-4 z-[80] backdrop-blur-sm">
            <div className="bg-[#e1f2f5] dark:bg-dark-card-bg rounded-none sm:rounded-xl shadow-2xl w-full max-w-7xl h-full sm:h-[95vh] flex flex-col overflow-y-auto">
                {/* Header */}
                <div className={`flex flex-col md:flex-row md:items-stretch p-3 md:p-6 pb-2 md:pb-4 border-b border-gray-200 dark:border-dark-border gap-3 md:gap-6`}>
                    {/* Left: Gallery */}
                    <div className={`w-full md:w-1/4 h-64 sm:h-72 md:h-80 flex-col gap-2 ${isHeaderCollapsed ? 'hidden' : 'flex'}`}>
                        <div className={`relative flex-grow rounded-lg flex items-center justify-center ${mainImage ? '' : 'bg-gray-100 dark:bg-dark-surface border border-gray-300 dark:border-dark-border'}`}>
                            {mainImage ? (
                                // Shrink-wrapped to the rendered (letterboxed) image size, not the tile, so the corner badge anchors to the actual photo edge instead of empty tile space.
                                // Cap also subtracts the badge's own overhang (half its height) so it never crosses the reserved image area's bottom edge.
                                <div className={`relative inline-block max-w-full ${allImages.length > 1 ? 'max-h-[180px] sm:max-h-[196px] md:max-h-[228px]' : 'max-h-[236px] sm:max-h-[268px] md:max-h-[300px]'}`}>
                                    <img 
                                        src={mainImage} 
                                        alt={animal.name} 
                                        className={`block max-w-full w-auto h-auto object-contain cursor-pointer rounded-lg ${allImages.length > 1 ? 'max-h-[180px] sm:max-h-[196px] md:max-h-[228px]' : 'max-h-[236px] sm:max-h-[268px] md:max-h-[300px]'}`}
                                        onClick={() => {
                                            if (setShowImageModal && setEnlargedImageUrl) {
                                                setEnlargedImageUrl(mainImage);
                                                setShowImageModal(true);
                                            }
                                        }}
                                    />
                                    {isDeadStatus(animal.status) && <DeceasedCornerBadge iconClassName="w-10 h-10" />}
                                </div>
                            ) : (
                                <>
                                    <Cat size={64} className="text-gray-300 dark:text-dark-border" />
                                    {isDeadStatus(animal.status) && <DeceasedCornerBadge iconClassName="w-10 h-10" />}
                                </>
                            )}
                        </div>
                        {allImages.length > 1 && (
                            <div className="flex-shrink-0 flex gap-2">
                                {allImages.slice(0, 3).map((img, idx) => (
                                    <button key={idx} onClick={() => setMainImage(img)} className={`w-12 h-12 sm:w-16 sm:h-16 shrink-0 rounded-md overflow-hidden border-2 ${mainImage === img ? 'border-primary' : 'border-gray-300 dark:border-dark-border'}`}>
                                        <img src={img} alt={t('audit.animalDetail.thumbnail', { n: idx + 1 })} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right: Info & Actions */}
                    <div className="flex-1 flex flex-col min-w-0">
                        <div className="bg-white/70 dark:bg-dark-card-bg/70 backdrop-blur-sm rounded-lg border border-gray-300 dark:border-dark-border shadow-sm p-3 md:p-4 h-full flex flex-col">
                            <div className="flex flex-col-reverse sm:flex-row sm:justify-between sm:items-start gap-2">
                                <div className="min-w-0">
                                    <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-dark-text flex items-start justify-start gap-2 flex-wrap break-words text-left">
    <AnimalNameWithFlag
        animal={animal}
        wrapperClassName="inline-flex max-w-full items-start justify-start gap-1"
        textClassName="break-words leading-tight text-left"
    />
    {animal.gender === 'Male' && (
        <Mars className="text-blue-500 shrink-0" size={24} />
    )}
    {animal.gender === 'Female' && (
        <Venus className="text-pink-500 shrink-0" size={24} />
    )}
    <NotSentBadge record={animal} />
    <SharedBadge animal={animal} />
                                    </h2>
                                    {!isHeaderCollapsed && (
                                        <>
                                            <p className="text-xs text-gray-700 dark:text-dark-text-secondary">
                                                {[getLocalizedSpeciesName(animal.species), animal.strain, animal.breed, animal.origin, (animal.conservationStatus && animal.conservationStatus !== 'Not Evaluated' ? animal.conservationStatus : null)].filter(Boolean).join(' • ')}
                                            </p>
                                            <div className="flex items-center gap-2 mt-2 sm:mt-3 flex-wrap">
                                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1.5 ${animal.isOwned ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300' : 'bg-gray-200 dark:bg-dark-surface text-gray-800 dark:text-dark-text'}`}>
                                                    {animal.isOwned ? <Heart size={12} /> : <HeartOff size={12} />}
                                                    {animal.isOwned ? t('animalDetail.owned') : t('animalDetail.notOwned')}
                                                </span>
                                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1.5 ${animal.isDisplay ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' : 'bg-gray-200 dark:bg-dark-surface text-gray-800 dark:text-dark-text'}`}>
                                                    {animal.isDisplay ? <Eye size={12} /> : <EyeOff size={12} />}
                                                    {animal.isDisplay ? t('animalDetail.public') : t('animalDetail.private')}
                                                </span>
                                                {animal.status && (isDeadStatus(animal.status) ? (
                                                    <span className="bg-gray-800 dark:bg-black/70 text-white text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1.5">{getLocalizedAnimalStatus(animal.status, t)}</span>
                                                ) : (
                                                    <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1.5"><ClipboardList size={12} />{getLocalizedAnimalStatus(animal.status, t)}</span>
                                                ))}
                                                {animal.lifeStage && <span className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1.5"><Sprout size={12} />{animal.lifeStage}</span>}
                                                <StatusIndicator status={remapLegacyHealthStatus(animal.healthStatusOverride || animal.healthStatus) || 'Healthy'} icon={<HeartPulse size={12} />} />
                                                {(() => {
                                                    const reproState = getReproductionState(animal);
                                                    return reproState ? <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1.5 ${reproState.color}`}>{reproState.icon} {reproState.label}</span> : null;
                                                })()}
                                                {animal.isForSale && (
                                                    <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                                                        <Tag size={12} />
                                                        {({
                                                            pet: t('animalForm.pet', 'Pet only'),
                                                            breeder: t('animalForm.breeder', 'Breeder only'),
                                                            petBreeder: t('animalForm.petBreeder', 'Pet & breeder'),
                                                        })[animal.salePlacementType] || t('animalDetail.forSale')}
                                                        {animal.salePriceCurrency !== 'Negotiable' && animal.salePriceAmount
                                                            ? ` · ${getCurrencySymbol(animal.salePriceCurrency)}${animal.salePriceAmount}`
                                                            : ''}
                                                    </span>
                                                )}
                                                {animal.availableForBreeding && <span className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1"><Heart size={12} /> {t('animalDetail.stud')}{animal.studFeeCurrency !== 'Negotiable' && animal.studFeeAmount ? ` · ${getCurrencySymbol(animal.studFeeCurrency)}${animal.studFeeAmount}` : ''}</span>}
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 flex-wrap justify-end sm:flex-nowrap">
                                    {onToggleOwned && <button onClick={() => onToggleOwned(animal.id_public, !animal.isOwned)} className={`p-2 rounded-lg transition ${animal.isOwned ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary'}`} title={animal.isOwned ? t('animalDetail.markNotOwned') : t('animalDetail.markOwned')}>{animal.isOwned ? <Heart size={16} /> : <HeartOff size={16} />}</button>}
                                    {onUpdateAnimal && !animal.isCoOwner && <button onClick={() => {
                                        const newIsDisplay = !animal.isDisplay;
                                        onUpdateAnimal({ ...animal, isDisplay: newIsDisplay });
                                        apiClient.put(`/animals/${animal.id_public}`, { isDisplay: newIsDisplay }).catch(() => onUpdateAnimal({ ...animal, isDisplay: !newIsDisplay }));
                                    }} className={`p-2 rounded-lg transition ${animal.isDisplay ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary'}`} title={animal.isDisplay ? t('animalDetail.makePrivate') : t('animalDetail.makePublic')}>{animal.isDisplay ? <Eye size={16} /> : <EyeOff size={16} />}</button>}
                                    {onEdit && <button onClick={() => onEdit(animal)} className="p-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition"><Edit size={16} /></button>}
                                    {(() => {
                                        // Determine transfer state for this animal
                                        const currentUserId = userProfile?._id;

                                        // CASE 1: Animal has been transferred (soldStatus === 'sold') and current user was the original creator
                                        // => Show NOTHING (view-only for the original sender)
                                        const isOriginalCreator = animal.originalCreatorId &&
                                            currentUserId &&
                                            animal.originalCreatorId === currentUserId;
                                        const isCurrentOwner = currentUserId && animal.creatorId_public === userProfile?.id_public;
                                        const isTransferredAway = animal.soldStatus === 'sold' && isOriginalCreator;

                                        if (isTransferredAway) {
                                            return null; // View-only, no transfer buttons
                                        }

                                        // CASE 2: a request is open: OwnershipCard shows it, with the buttons to answer or withdraw it.
                                        if (ownership ? ownership.pending : animal.pendingTransferId) return null;

                                        // CASE 3: the owner can pass the animal on, and give back an animal that was received.
                                        const isNewOwner = animal.originalCreatorId && !isOriginalCreator && isCurrentOwner;
                                        return (
                                            <>
                                                {onTransfer && (
                                                    <button onClick={() => onTransfer(animal)} className="p-2 bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary rounded-lg hover:bg-gray-300 dark:hover:bg-dark-surface-hover transition" title={t('animalDetail.transferAnimal')} aria-label={t('animalDetail.transferAnimal')}>
                                                        <ArrowLeftRight size={16} />
                                                    </button>
                                                )}
                                                {ownership && !ownership.owners?.length && (
                                                    <button onClick={() => { setShareSentTo(''); setSharing(true); }} className="p-2 bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary rounded-lg hover:bg-gray-300 dark:hover:bg-dark-surface-hover transition" title={t('shared.add')} aria-label={t('shared.add')}>
                                                        <UserPlus size={16} />
                                                    </button>
                                                )}
                                                {isNewOwner && handleReturnTransferredAnimal && (
                                                    <button onClick={() => handleReturnTransferredAnimal(animal.id_public)} className="p-2 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded-lg hover:bg-amber-200 transition" title={t('animalDetail.returnToOriginalBreeder')} aria-label={t('animalDetail.returnToOriginalBreeder')}>
                                                        <RotateCcw size={16} />
                                                    </button>
                                                )}
                                            </>
                                        );
                                    })()}
                                    {onAddSibling && <button onClick={() => onAddSibling(animal)} className="p-2 bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary rounded-lg hover:bg-gray-300 dark:hover:bg-dark-surface-hover transition" title={t('animalDetail.addSibling')} aria-label={t('animalDetail.addSibling')}><Users size={16} /></button>}
                                    {onArchive && (
                                        <button
                                            onClick={() => onArchive(animal)}
                                            title={animal.archived ? t('animalDetail.archived') : t('animalDetail.archive')}
                                            className={`p-2 rounded-lg transition ${
                                                animal.archived
                                                    ? 'bg-amber-500 dark:bg-amber-600 text-white hover:bg-amber-600 dark:hover:bg-amber-700'
                                                    : 'bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-gray-300 dark:hover:bg-dark-surface-hover'
                                            }`}
                                        >
                                            <Archive size={16} />
                                        </button>
                                    )}
                                    <CareSheetButton
                                        type="animal"
                                        animal={animal}
                                        enclosureInfo={enclosureInfo}
                                        compact
                                    />
                                    {/* Share - same QR + copy-link sheet as ViewAnimalModalV2, so the
                                        private modal has one-tap access to the animal's public link.
                                        The URL is the public /animal/:id_public route, which is what
                                        other people can actually open. Styled to match the archive /
                                        sibling / transfer icon buttons beside it. */}
                                    <button
                                        onClick={() => setShowQR(true)}
                                        className="p-2 bg-gray-200 dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary rounded-lg hover:bg-gray-300 dark:hover:bg-dark-surface-hover transition"
                                        title={t('animalDetail.shareAnimalLink')}
                                        aria-label={t('animalDetail.shareAnimalLink')}
                                    >
                                        <Share size={16} />
                                    </button>
                                    <button onClick={onClose} className="p-2 text-gray-500 dark:text-dark-text-muted hover:text-gray-800 dark:hover:text-dark-text"><X size={20} /></button>
                                </div>
                            </div>

                            {!isHeaderCollapsed && (
                                <>
                                    <div className="mt-3 flex flex-col gap-3">
                                        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_260px] gap-4">
                                            <div className="min-w-0 space-y-4">
                                                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-2 sm:gap-y-4 text-xs">
                                                    {/* Row 1 */}
                                                    <InfoItem compact label={t('animalDetail.variety')}>
                                                        {[animal.color, animal.markings, animal.earset, animal.coat, animal.eyeColor, animal.body].filter(Boolean).join(' ') || <span className="text-gray-400 dark:text-dark-text-muted">{t('animalDetail.notAvailable')}</span>}
                                                    </InfoItem>
                                                    {animal.carrierTraits && (
  <InfoItem compact label={t('animalDetail.carriedGenes')} value={animal.carrierTraits} />
)}
                                                    {animal.geneticCode && (
  <InfoItem compact label={t('animalDetail.genetics')}>
    {animal.species === 'Ball Python'
      ? <span>{getBallPythonDisplayPhenotype(animal.geneticCode, animal.possibleHets)}</span>
      : <code className="font-mono">{animal.geneticCode}</code>}
  </InfoItem>
)}

                                                    {/* Row 2 */}
                                                    {getLatestWeightValue(animal) && (
  <InfoItem compact label={t('animalDetail.weight')} value={getLatestWeightValue(animal)} />
)}
                                                    <InfoItem compact label={t('animalDetail.birthdate')}>
                                                        {animal.birthDate ? (
                                                            <>
                                                                {formatDate(animal.birthDate)}
                                                                <span className="text-gray-500 dark:text-dark-text-muted ml-1">
                                                                    {!isAgeUnknown(animal) && (() => {
                                                                        const birth = new Date(animal.birthDate);
                                                                        const endDate = animal.deceasedDate ? new Date(animal.deceasedDate) : new Date();
                                                                        let years = endDate.getFullYear() - birth.getFullYear();
                                                                        let months = endDate.getMonth() - birth.getMonth();
                                                                        let days = endDate.getDate() - birth.getDate();
                                                                        if (days < 0) { months--; days += new Date(endDate.getFullYear(), endDate.getMonth(), 0).getDate(); }
                                                                        if (months < 0) { years--; months += 12; }
                                                                        const age = formatAgeParts({ years, months, days });
                                                                        return `(${animal.deceasedDate ? `${t('common.livedAge', { age })} † ${formatDate(animal.deceasedDate)}` : `~${age}`})`;
                                                                    })()}
                                                                </span>
                                                            </>
                                                        ) : null}
                                                    </InfoItem>
                                                    {animal.purchaseDate && (
  <InfoItem compact label={t('animalDetail.purchaseDate')} value={animal.purchaseDate ? formatDate(animal.purchaseDate) : null} />
)}

                                                    {/* Row 3 */}
                                                    {enclosureInfo?.name && (
  <InfoItem compact label={t('animalDetail.enclosure')} value={enclosureInfo?.name} />
)} 
                                                    {/* Owner and Breeder link to the linked user's public
                                                        profile whenever breederId_public/ownerId_public
                                                        is set. breederInfo/ownerInfo are the resolved
                                                        profile rows; the *_id_public field is the link
                                                        target, so the name only becomes clickable once
                                                        it actually resolved to a real profile. Falls
                                                        back to the manual/free-text name otherwise. */}
                                                    <InfoItem compact label={t('animalDetail.owner')}>
                                                        {animal.ownerId_public ? (
                                                            <RouterLink
                                                                to={`/user/${animal.ownerId_public}`}
                                                                className="text-accent hover:underline break-words"
                                                                title={t('audit.animalDetail.viewProfile', { name: ownerInfo ? (ownerInfo.breederName || ownerInfo.personalName) : animal.manualownerName || t('animalDetail.owner') })}
                                                            >
                                                                <MemberIcon user={ownerInfo} />{ownerInfo ? ownerInfo.breederName || ownerInfo.personalName : animal.manualownerName || animal.ownerId_public} <DonationBadge user={ownerInfo} size="xs" />
                                                            </RouterLink>
                                                        ) : (
                                                            <span>{animal.manualownerName || t('animalDetail.notAvailable')}</span>
                                                        )}
                                                        {animal.coOwnership && <span className="text-gray-500 dark:text-dark-text-muted ml-1">({animal.coOwnership})</span>}
                                                    </InfoItem>
                                                    <InfoItem compact label={t('animalDetail.breeder')}>
                                                        {animal.breederId_public ? (
                                                            <RouterLink
                                                                to={`/user/${animal.breederId_public}`}
                                                                className="text-accent hover:underline break-words"
                                                                title={t('audit.animalDetail.viewProfile', { name: breederInfo ? (breederInfo.breederName || breederInfo.personalName) : animal.manualBreederName || t('animalDetail.breeder') })}
                                                            >
                                                                <MemberIcon user={breederInfo} />{breederInfo ? breederInfo.breederName || breederInfo.personalName : animal.manualBreederName || animal.breederId_public} <DonationBadge user={breederInfo} size="xs" />
                                                            </RouterLink>
                                                        ) : (
                                                            <span>{animal.manualBreederName || t('animalDetail.notAvailable')}</span>
                                                        )}
                                                    </InfoItem>
                                                </dl>
                                            </div>
                                            <div className="hidden md:flex flex-col">
                                                <InfoCard title={t('animalDetail.tabs.notes')} icon={<FileText size={16} className="text-gray-400 dark:text-dark-text-muted" />} className="h-[104px]" contentClassName="overflow-y-auto py-1">
                                                    <p className="text-xs text-gray-700 dark:text-dark-text-secondary whitespace-pre-wrap leading-relaxed">{animal.remarks || t('animalDetail.noRemarks')}</p>
                                                </InfoCard>
                                            </div>
                                        </div>

                                        <div className="w-full">
                                            <div className="flex flex-row items-center gap-3 w-full">
                                                <div className="w-full md:w-1/4 min-w-0 flex items-center justify-center rounded-lg border border-gray-200 dark:border-dark-border bg-white/60 dark:bg-dark-surface/60 p-2.5 h-[56px]">
    <div className="text-center leading-none">
        <div className="text-[8px] uppercase tracking-[0.2em] text-gray-500 dark:text-dark-text-muted">
            {t('animalDetail.totalOffspring')}
        </div>

        <div className="mt-1 text-sm font-bold text-gray-900 dark:text-dark-text">
{(() => {
    const seenIds = new Set();
    let computedTotal = 0;

    for (const group of pedigreeOffspring || []) {
        const offspring = Array.isArray(group?.offspring)
            ? group.offspring
            : [];

        for (const child of offspring) {
            if (!child) continue;

            const isThisAnimalParent =
                child.sireId_public === animal.id_public ||
                child.damId_public === animal.id_public;

            if (!isThisAnimalParent) {
                continue;
            }

            if (child.id_public) {
                if (seenIds.has(child.id_public)) {
                    continue;
                }

                seenIds.add(child.id_public);
            }

            computedTotal += 1;
        }
    }

    return computedTotal;
})()}
        </div>
    </div>
</div>
                                                <div className="w-full md:w-3/4 min-w-0 rounded-lg border border-gray-200 dark:border-dark-border bg-white/60 dark:bg-dark-surface/60 px-3 py-2 h-[56px]">
                                                    <p className="text-xs text-gray-700 dark:text-dark-text-secondary text-center flex justify-center items-center gap-x-2 flex-wrap">
                                                        {(() => {
                                                            const lines = sortLinesGradientFirst(hideRedundantLegacyLines((animalBreedingLines[animal.id_public] || []).map(lineId => breedingLineDefs.find(l => l.id === lineId)).filter(l => l && l.name && l.enabled !== false)));
                                                            const idParts = [
                                                                shownId(animal.id_public),
                                                                animal.breederAssignedId,
                                                                animal.microchipNumber,
                                                                animal.pedigreeRegistrationId,
                                                                animal.colonyId,
                                                                animal.tattooId,
                                                                animal.ringId,
                                                                animal.eartagNumber,
                                                                ...parseJsonArrayField(animal.identifiers).map(id => id.value)
                                                            ];
                                                            const idString = idParts.filter(Boolean).join(' • ');
                                                            const linesComponent = lines.length > 0 ? (
                                                                <span className="flex items-center gap-1">
                                                                    {lines.map(line => (
                                                                        <span key={line.id} title={line.name} style={breedingLineTextStyle(line.color)} className="text-sm leading-none">{breedingLineGlyph(line.color)}</span>
                                                                    ))}
                                                                </span>
                                                            ) : null;
                                                            const idComponent = idString ? <span>{idString}</span> : null;
                                                            return (
                                                                <>
                                                                    {linesComponent}
                                                                    {linesComponent && idComponent && <span className="text-gray-300 dark:text-dark-border mx-1">•</span>}
                                                                    {idComponent}
                                                                </>
                                                            );
                                                        })()}
                                                    </p>
                                                    {animal.tags && animal.tags.length > 0 && (
                                                        <div className="text-center mt-2">
                                                            <div className="flex flex-wrap gap-2 justify-center">
                                                                {animal.tags.map(tag => (
                                                                    <span key={tag} className="bg-gray-200 dark:bg-dark-surface text-gray-800 dark:text-dark-text text-xs font-medium px-1.5 py-0.5 rounded-full">{tag}</span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <OwnershipCard animal={animal} authToken={authToken} onMovedAway={onClose} onChangeShares={() => { setShareSentTo(''); setSharing(true); }} onOpenShared={onOpenShared} sentTo={shareSentTo} />
                {sharing && <CoOwnerModal animal={animal} owners={ownership?.owners || []} onClose={() => setSharing(false)} onSent={(name) => { setSharing(false); setShareSentTo(name); }} />}

                {/* Tabs sticky so it's still reachable when the header (image/info) is taller than the viewport */}
                <div className="sticky top-0 z-10 bg-white dark:bg-dark-card-bg border-b border-gray-200 dark:border-dark-border">
                    <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-4 -mb-px px-2 sm:px-4">
                        <button
                            onClick={() => setIsHeaderCollapsed(!isHeaderCollapsed)}
                            className="p-1.5 text-gray-500 dark:text-dark-text-muted hover:text-gray-800 dark:hover:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded-full transition-colors border border-gray-300 dark:border-dark-border shrink-0"
                            title={isHeaderCollapsed ? t('animalDetail.expandHeader') : t('animalDetail.collapseHeader')}
                        >
                            {isHeaderCollapsed ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                        </button>
                        <div className="h-6 w-px bg-gray-200 dark:bg-dark-surface shrink-0"></div>
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-1.5 sm:gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-xs sm:text-sm transition-colors shrink-0 ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-gray-700 dark:text-dark-text-secondary hover:text-gray-800 dark:hover:text-dark-text hover:border-gray-400 dark:hover:border-dark-text-muted'}`}
                            >
                                {tab.icon} {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content the modal box itself scrolls now, so this no longer needs its own scroll region */}
                <div className="p-3 sm:p-6 rounded-b-xl flex-1">
                    {activeTab === 'dashboard' && (
                        <div className="space-y-6">
                            <div className="md:hidden">
                                <InfoCard title={t('animalDetail.tabs.notes')} icon={<FileText size={16} className="text-gray-400 dark:text-dark-text-muted" />}>
                                    <p className="text-xs text-gray-700 dark:text-dark-text-secondary whitespace-pre-wrap leading-relaxed">{animal.remarks || t('animalDetail.noRemarks')}</p>
                                </InfoCard>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Sire Card */}
                            <div className="bg-white dark:bg-dark-card-bg rounded-lg border border-gray-200 dark:border-dark-border shadow-sm h-[260px]">
                                <ViewOnlyParentCard parentId={animal.sireId_public} parentType="Sire" API_BASE_URL={API_BASE_URL} onViewAnimal={onViewAnimal} authToken={authToken} manualData={animal.manualPedigree?.sire} />
                            </div>
                            {/* Dam Card */}
                            <div className="bg-white dark:bg-dark-card-bg rounded-lg border border-gray-200 dark:border-dark-border shadow-sm h-[260px]">
                                <ViewOnlyParentCard parentId={animal.damId_public} parentType="Dam" API_BASE_URL={API_BASE_URL} onViewAnimal={onViewAnimal} authToken={authToken} manualData={animal.manualPedigree?.dam} />
                            </div>
                            {(animalCOI != null || loadingCOI) && (
                                <div className="h-[260px]">
                                    <div className="bg-white dark:bg-dark-card-bg rounded-lg border border-gray-200 dark:border-dark-border shadow-sm h-full flex flex-col divide-y divide-gray-200 dark:divide-dark-border">
                                        <div className="flex-1 p-3">
                                            <div className="border-b border-gray-200 dark:border-dark-border pb-2 mb-2 flex items-center gap-1">
                                                <h3 className="text-xs font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wide">{t('animalDetail.coefficientOfInbreeding')}</h3>
                                                <InfoButton title={t('animalDetail.coefficientOfInbreedingInfoTitle')} lessonId="animal-tab-view-only">
                                                    <p>{t('animalDetail.coefficientOfInbreedingInfo')}</p>
                                                    <p>{t('animalDetail.coefficientOfInbreedingCalculatorInfo')}</p>
                                                </InfoButton>
                                            </div>
                                            {loadingCOI && <p className="text-xs text-gray-400 dark:text-dark-text-muted">{t('animalDetail.calculating')}</p>}
                                            {!loadingCOI && (
                                                <p className="text-sm text-gray-700 dark:text-dark-text-secondary">
                                                    {animalCOI != null ? `${animalCOI.toFixed(2)}%` : <span className="text-gray-400 dark:text-dark-text-muted">{t('animalDetail.notAvailable')}</span>}
                                                    {commonAncestorCount != null && <span className="block text-xs text-gray-600 dark:text-dark-text-secondary">{t('animalDetail.commonAncestorCount', { count: commonAncestorCount })}</span>}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex-1 p-3">
                                            <div className="border-b border-gray-200 dark:border-dark-border pb-2 mb-2 flex items-center gap-1">
                                                <h3 className="text-xs font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wide">{t('animalDetail.averageKinship')}</h3>
                                                <InfoButton title={t('animalDetail.averageKinshipInfoTitle')} lessonId="average-kinship">
                                                    <p>{t('animalDetail.averageKinshipInfo')}</p>
                                                    <p>{t('animalDetail.averageKinshipInterpretation')}</p>
                                                </InfoButton>
                                            </div>
                                            {loadingCOI && <p className="text-xs text-gray-400 dark:text-dark-text-muted">{t('animalDetail.calculating')}</p>}
                                            {!loadingCOI && (
                                                <p className="text-sm text-gray-700 dark:text-dark-text-secondary">
                                                    {avgKinship != null ? `${avgKinship.toFixed(2)}%` : <span className="text-gray-400 dark:text-dark-text-muted">{t('animalDetail.notAvailable')}</span>}
                                                    {avkPopulationSize != null && <span className="block text-xs text-gray-600 dark:text-dark-text-secondary">{t('animalDetail.populationSize', { count: avkPopulationSize })}</span>}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                            {/* Health Summary Card */}
                            <div className="h-[260px]">
                                <InfoCard title={t('animalDetail.healthSummary')} icon={<Heart size={18} className="text-gray-400 dark:text-dark-text-muted" />} className="h-full">
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-dark-text-secondary">{t('animalDetail.healthStatus')}</label>
                                            <div className="mt-1">
                                                <StatusIndicator status={remapLegacyHealthStatus(animal.healthStatusOverride || animal.healthStatus) || 'Healthy'} />
                                            </div>
                                        </div>
                                        {animal.lastVetCheck && (
                                            <div>
                                                <label className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-dark-text-secondary">{t('animalDetail.lastVetCheck')}</label>
                                                <p className="mt-1 text-sm text-gray-700 dark:text-dark-text-secondary">{formatDate(animal.lastVetCheck)}</p>
                                            </div>
                                        )}
                                        {(() => {
                                            const conditions = parseJsonArrayField(animal.medicalConditions).filter(Boolean);
                                            return conditions.length > 0 ? (
                                                <div>
                                                    <label className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-dark-text-secondary">{t('animalDetail.medicalConditions')}</label>
                                                    <p className="mt-1 text-sm text-gray-700 dark:text-dark-text-secondary">{conditions.map(c => c.condition || c.name).join(', ')}</p>
                                                </div>
                                            ) : null;
                                        })()}
                                    </div>
                                </InfoCard>
                            </div>
                            </div>
                            
                            <InfoCard title={t('animalDetail.offspringAndLitters')} icon={<Users size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
    {(animalLitters === null || pedigreeOffspring === null) ? (
        <div className="text-sm text-gray-500 dark:text-dark-text-muted animate-pulse">
            {t('animalDetail.loadingOffspringAndLitters')}
        </div>
    ) : (() => {
        /*
         * LITTER MANAGEMENT IS THE PRIMARY SOURCE
         *
         * Every litter returned by /litters/for-animal is rendered first.
         * Pedigree offspring are only rendered separately when they are not
         * already represented by one of those managed litters.
         */

        const litterItems = (animalLitters || []).map(litter => ({
            ...litter,
            _recordType: 'litter'
        }));

        /*
         * Build a set containing every offspring already represented by
         * Litter Management.
         *
         * We use both:
         *   1. litter.offspringIds_public
         *   2. breedingRecordOffspring[litterId]
         *
         * This makes the consolidation work even if one of those sources
         * is populated while the other is not.
         */
        const managedOffspringIds = new Set();

        (animalLitters || []).forEach(litter => {
            // IDs stored directly on the litter
            (litter.offspringIds_public || []).forEach(id => {
                if (id) {
                    managedOffspringIds.add(id);
                }
            });

            // IDs returned by the litter offspring endpoint
            const lid = litter.litter_id_public;

            if (lid && breedingRecordOffspring?.[lid]) {
                breedingRecordOffspring[lid].forEach(offspring => {
                    if (offspring?.id_public) {
                        managedOffspringIds.add(offspring.id_public);
                    }
                });
            }
        });

        /*
         * PEDIGREE-ONLY RECORDS
         *
         * The backend returns pedigree offspring grouped by:
         *     birthDate + otherParent
         *
         * Do NOT throw away an entire pedigree group just because part of
         * it belongs to a managed litter.
         *
         * Instead, remove only the individual offspring already represented
         * by Litter Management.
         *
         * Anything left over remains visible as a pedigree-only record.
         */
        const pedItems = (pedigreeOffspring || [])
            .map(group => {
                const offspring = Array.isArray(group.offspring)
                    ? group.offspring
                    : [];

                const remainingOffspring = offspring.filter(offspring => {
                    /*
                     * FIRST: exact offspring ID match.
                     *
                     * If this animal is already linked to a managed litter,
                     * it must not appear again in the pedigree-only section.
                     */
                    if (
                        offspring?.id_public &&
                        managedOffspringIds.has(offspring.id_public)
                    ) {
                        return false;
                    }

                    /*
                     * SECOND: fallback matching.
                     *
                     * If the ID isn't linked, check whether the offspring
                     * belongs to a managed litter with the same:
                     *
                     *     birth date
                     *     +
                     *     other parent
                     *
                     * This handles cases where the pedigree contains the
                     * offspring but the litter's offspringIds_public does
                     * not contain its ID.
                     */
                    const offspringBirthDate = offspring?.birthDate
                        ? new Date(offspring.birthDate).toISOString().slice(0, 10)
                        : null;

                    /*
                     * Without a birth date we cannot safely perform the
                     * fallback consolidation, so keep the pedigree record.
                     */
                    if (!offspringBirthDate) {
                        return true;
                    }

                    const offspringOtherParentId =
                        offspring.sireId_public === animal.id_public
                            ? offspring.damId_public
                            : offspring.sireId_public;

                    const belongsToManagedLitter = (animalLitters || []).some(litter => {
                        const litterBirthDate = litter?.birthDate
                            ? new Date(litter.birthDate).toISOString().slice(0, 10)
                            : null;

                        if (
                            !litterBirthDate ||
                            litterBirthDate !== offspringBirthDate
                        ) {
                            return false;
                        }

                        const litterOtherParentId =
                            litter.sireId_public === animal.id_public
                                ? litter.damId_public
                                : litter.sireId_public;

                        return (
                            litterOtherParentId &&
                            offspringOtherParentId &&
                            litterOtherParentId === offspringOtherParentId
                        );
                    });

                    return !belongsToManagedLitter;
                });

                /*
                 * If all offspring in this pedigree group are already
                 * represented by Litter Management, don't render an empty
                 * pedigree-only record.
                 */
                if (remainingOffspring.length === 0) {
                    return null;
                }

                return {
                    ...group,
                    offspring: remainingOffspring,
                    _recordType: 'pedigree'
                };
            })
            .filter(Boolean);

        /*
         * COMBINED DISPLAY
         *
         * Litter Management records remain the authoritative records.
         * Any genuinely unlinked pedigree records are displayed after them.
         */
        const allRecords = [...litterItems, ...pedItems].sort((a, b) => {
            // isPlanned only clears via the explicit "Mated Today" action,
            // so a past matingDate alone must not be treated as "mated".
            const aIsMated =
                !a.isPlanned &&
                !!a.matingDate &&
                !a.pregnancyDate &&
                !a.birthDate;

            const bIsMated =
                !b.isPlanned &&
                !!b.matingDate &&
                !b.pregnancyDate &&
                !b.birthDate;

            const aRank = aIsMated ? 0 : a.isPlanned ? 1 : 2;
            const bRank = bIsMated ? 0 : b.isPlanned ? 1 : 2;

            if (aRank !== bRank) {
                return aRank - bRank;
            }

            const aDate = a.birthDate || a.matingDate;
            const bDate = b.birthDate || b.matingDate;

            if (!aDate) {
                return 1;
            }

            if (!bDate) {
                return -1;
            }

            return new Date(bDate) - new Date(aDate);
        });

        if (allRecords.length === 0) {
            return (
                <p className="text-center text-sm text-gray-400 dark:text-dark-text-muted">
                    {t('animalDetail.noKnownOffspringLitters')}
                </p>
            );
        }

        return (
            <div className="space-y-2">
                {allRecords.map((litter) => {
                    if (litter._recordType === 'litter') {
                        const lid = litter.litter_id_public;
                        const isSire = litter.sireId_public === animal.id_public;
                        const mate = isSire ? litter.dam : litter.sire;
                        const isExpanded = expandedBreedingRecords[lid];
                        const displayName = litter.breedingPairCodeName;

                        // isPlanned only clears via the explicit "Mated Today"
                        // action, so a past matingDate alone must not be treated
                        // as "mated".
                        const lIsMated =
                            !litter.isPlanned &&
                            !!litter.matingDate &&
                            !litter.pregnancyDate &&
                            !litter.birthDate &&
                            !litter.birthDateUnknown;

                        const lIsPlannedOnly =
                            !!litter.isPlanned &&
                            !litter.pregnancyDate &&
                            !litter.birthDate &&
                            !litter.birthDateUnknown;

                        const lIsPregnant =
                            !!litter.pregnancyDate &&
                            !litter.birthDate &&
                            !litter.birthDateUnknown;

                        return (
                            <div
                                key={lid}
                                className={`bg-white dark:bg-dark-card-bg rounded border transition-all ${
                                    isExpanded
                                        ? 'border-purple-300 shadow-md'
                                        : 'border-purple-100 dark:border-purple-700/60'
                                }`}
                            >
                                <div
                                    onClick={() =>
                                        setExpandedBreedingRecords({
                                            ...expandedBreedingRecords,
                                            [lid]: !isExpanded
                                        })
                                    }
                                    className="p-2 sm:p-3 cursor-pointer flex items-center justify-between hover:bg-gray-50 dark:hover:bg-dark-surface-hover transition rounded"
                                >
                                    {/* Mobile: stacked */}
                                    <div className="flex-1 sm:hidden">
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="font-bold text-gray-800 dark:text-dark-text text-sm">
                                                {displayName || (
                                                    <span className="text-gray-400 dark:text-dark-text-muted font-normal">
                                                        {t('animalDetail.unnamedLitter')}
                                                    </span>
                                                )}
                                            </p>

                                            <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                                                {lid && (
                                                    <span className="text-xs font-mono bg-purple-100 dark:bg-purple-900/30 px-1.5 py-0.5 rounded text-purple-700 dark:text-purple-300">
                                                        {lid}
                                                    </span>
                                                )}

                                                {lIsPlannedOnly && (
                                                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700/60 rounded px-1.5 py-0.5">
                                                        <Calendar size={12} className="inline-block align-middle mr-0.5" />
                                                        {t('animalDetail.planned')}
                                                    </span>
                                                )}

                                                {lIsMated && (
                                                    <span className="text-xs font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-700/60 rounded px-1.5 py-0.5">
                                                        <Hourglass size={12} className="inline-block align-middle mr-0.5" />
                                                        {t('animalDetail.mated')}
                                                    </span>
                                                )}

                                                {lIsPregnant && (
                                                    <span className="text-xs font-semibold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-900/20 border border-pink-200 dark:border-pink-700/60 rounded px-1.5 py-0.5">
                                                        <ScanHeart size={12} className="inline-block align-middle mr-0.5 fill-current" />
                                                        {t('animalList.pregnant')}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="text-xs text-gray-600 dark:text-dark-text-secondary flex gap-2 flex-wrap items-center">
                                            {!litter.isPlanned && litter.birthDate && (
                                                <span>
                                                    {formatDate(litter.birthDate)}
                                                    {litterAge(litter.birthDate) && (
                                                        <span className="ml-1 font-semibold text-blue-600 dark:text-blue-400">
                                                            ~ {litterAge(litter.birthDate)}
                                                        </span>
                                                    )}
                                                </span>
                                            )}

                                            {lIsMated && (
                                                <span className="text-sky-600 dark:text-sky-400">
                                                    {formatDate(litter.matingDate)}
                                                </span>
                                            )}

                                            {lIsPregnant && (
                                                <span className="text-pink-600 dark:text-pink-400">
                                                    {formatDate(litter.pregnancyDate)}
                                                </span>
                                            )}

                                            {lIsPlannedOnly && litter.matingDate && (
                                                <span className="text-indigo-600 dark:text-indigo-400">
                                                    {formatDate(litter.matingDate)}
                                                </span>
                                            )}

                                            {mate?.name && (
                                                <span className="truncate max-w-[120px]">
                                                    {formatAnimalDisplayName(mate)}
                                                </span>
                                            )}

                                            {litter.inbreedingCoefficient != null && (
                                                <span className="text-gray-500 dark:text-dark-text-muted">
                                                    {litter.inbreedingCoefficient.toFixed(2)}%
                                                </span>
                                            )}

                                            {!litter.isPlanned &&
                                                (litter.litterSizeBorn != null ||
                                                    litter.maleCount != null ||
                                                    litter.femaleCount != null ||
                                                    litter.unknownCount != null) && (
                                                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                                        {litter.litterSizeBorn != null && (
                                                            <span className="font-bold text-gray-900 dark:text-dark-text">
                                                                {litter.litterSizeBorn}
                                                            </span>
                                                        )}

                                                        {litter.litterSizeBorn != null &&
                                                            (litter.maleCount != null ||
                                                                litter.femaleCount != null ||
                                                                litter.unknownCount != null) && (
                                                                <span className="text-gray-400 dark:text-dark-text-muted">
                                                                    •
                                                                </span>
                                                            )}

                                                        {(litter.maleCount != null ||
                                                            litter.femaleCount != null ||
                                                            litter.unknownCount != null) && (
                                                            <span className="inline-flex gap-0.5 font-semibold">
                                                                <span className="text-blue-500">
                                                                    {litter.maleCount ?? 0}M
                                                                </span>
                                                                <span className="text-gray-400 dark:text-dark-text-muted">
                                                                    /
                                                                </span>
                                                                <span className="text-pink-500">
                                                                    {litter.femaleCount ?? 0}F
                                                                </span>
                                                                <span className="text-gray-400 dark:text-dark-text-muted">
                                                                    /
                                                                </span>
                                                                <span className="text-purple-500">
                                                                    {litter.unknownCount ?? 0}U
                                                                </span>
                                                            </span>
                                                        )}
                                                    </span>
                                                )}
                                        </div>
                                    </div>

                                    {/* Desktop: 6-column grid */}
                                    <div className="hidden sm:grid flex-1 grid-cols-6 gap-3 items-center min-w-0">
                                        <div className="min-w-0">
                                            <p className="font-bold text-gray-800 dark:text-dark-text text-sm truncate">
                                                {displayName || (
                                                    <span className="text-gray-400 dark:text-dark-text-muted font-normal text-xs">
                                                        {t('animalDetail.unnamed')}
                                                    </span>
                                                )}
                                            </p>

                                            {lIsPlannedOnly && (
                                                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700/60 rounded px-1.5 py-0.5 inline-block mt-0.5">
                                                    <Calendar size={12} className="inline-block align-middle mr-0.5" />
                                                    {t('animalDetail.planned')}
                                                </span>
                                            )}

                                            {lIsMated && (
                                                <span className="text-xs font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-700/60 rounded px-1.5 py-0.5 inline-block mt-0.5">
                                                    <Hourglass size={12} className="inline-block align-middle mr-0.5" />
                                                    {t('animalDetail.mated')}
                                                </span>
                                            )}

                                            {lIsPregnant && (
                                                <span className="text-xs font-semibold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-900/20 border border-pink-200 dark:border-pink-700/60 rounded px-1.5 py-0.5 inline-block mt-0.5">
                                                    <ScanHeart size={12} className="inline-block align-middle mr-0.5 fill-current" />
                                                    {t('animalList.pregnant')}
                                                </span>
                                            )}
                                        </div>

                                        <div className="min-w-0">
                                            {lid ? (
                                                <span className="text-xs font-mono bg-purple-100 dark:bg-purple-900/30 px-2 py-0.5 rounded text-purple-700 dark:text-purple-300 block w-fit">
                                                    {lid}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-gray-400 dark:text-dark-text-muted">
                                                    •
                                                </span>
                                            )}
                                        </div>

                                        <div>
                                            {lIsPlannedOnly ? (
                                                <>
                                                    <span className="text-indigo-400 text-[10px] uppercase tracking-wide font-semibold block">
                                                        {t('animalDetail.planned')}
                                                    </span>
                                                    <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                                                        {formatDate(litter.matingDate) || '?'}
                                                    </span>
                                                </>
                                            ) : lIsMated ? (
                                                <>
                                                    <span className="text-sky-400 text-[10px] uppercase tracking-wide font-semibold block">
                                                        {t('animalDetail.mated')}
                                                    </span>
                                                    <span className="text-sm font-semibold text-sky-700 dark:text-sky-300">
                                                        {formatDate(litter.matingDate) || '?'}
                                                    </span>
                                                </>
                                            ) : lIsPregnant ? (
                                                <>
                                                    <span className="text-pink-400 text-[10px] uppercase tracking-wide font-semibold block">
                                                        {t('animalList.pregnant')}
                                                    </span>
                                                    <span className="text-sm font-semibold text-pink-700 dark:text-pink-300">
                                                        {formatDate(litter.pregnancyDate) || '?'}
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <span className="text-gray-500 dark:text-dark-text-muted text-[10px] uppercase tracking-wide font-semibold block">
                                                        {t('animalDetail.birth')}
                                                    </span>
                                                    <span className="text-sm font-semibold text-gray-800 dark:text-dark-text">
                                                        {formatDate(litter.birthDate) || '?'}
                                                        {litter.birthDate &&
                                                            litterAge(litter.birthDate) && (
                                                                <span className="ml-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                                                                    • {litterAge(litter.birthDate)}
                                                                </span>
                                                            )}
                                                    </span>
                                                </>
                                            )}
                                        </div>

                                        <div className="min-w-0">
                                            <span className="text-gray-500 dark:text-dark-text-muted text-[10px] uppercase tracking-wide font-semibold block">
                                                {t('animalDetail.mate')}
                                            </span>
                                            <span className="text-sm font-semibold text-gray-800 dark:text-dark-text truncate block">
                                                {mate
                                                    ? formatAnimalDisplayName(mate)
                                                    : '•'}
                                            </span>
                                        </div>

                                        <div>
                                            <span className="text-gray-500 dark:text-dark-text-muted text-[10px] uppercase tracking-wide font-semibold block">
                                                {t('animalDetail.coi')}
                                            </span>
                                            <span className="text-sm font-semibold text-gray-800 dark:text-dark-text">
                                                {litter.inbreedingCoefficient != null
                                                    ? `${litter.inbreedingCoefficient.toFixed(2)}%`
                                                    : '•'}
                                            </span>
                                        </div>

                                        <div>
                                            {lIsPlannedOnly ? (
                                                <>
                                                    <span className="text-indigo-400 text-[10px] uppercase tracking-wide font-semibold block">
                                                        {t('animalDetail.due')}
                                                    </span>
                                                    <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                                                        {formatDate(litter.expectedDueDate) || '•'}
                                                    </span>
                                                </>
                                            ) : lIsMated ? (
                                                <>
                                                    <span className="text-sky-400 text-[10px] uppercase tracking-wide font-semibold block">
                                                        {t('animalDetail.status')}
                                                    </span>
                                                    <span className="text-xs font-semibold text-sky-500">
                                                        {t('animalDetail.awaitingPregnancy')}
                                                    </span>
                                                </>
                                            ) : lIsPregnant ? (
                                                <>
                                                    <span className="text-pink-400 text-[10px] uppercase tracking-wide font-semibold block">
                                                        {t('animalDetail.status')}
                                                    </span>
                                                    <span className="text-xs font-semibold text-pink-500">
                                                        <ScanHeart
                                                            size={12}
                                                            className="inline-block align-middle mr-0.5 fill-current"
                                                        />
                                                        {t('animalDetail.awaitingBirth')}
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <span className="text-gray-500 dark:text-dark-text-muted text-[10px] uppercase tracking-wide font-semibold block">
                                                        {t('animalDetail.born')}
                                                    </span>
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-sm font-bold text-gray-800 dark:text-dark-text">
                                                            {litter.litterSizeBorn ??
                                                                litter.numberBorn ??
                                                                0}
                                                        </span>

                                                        {(litter.maleCount != null ||
                                                            litter.femaleCount != null ||
                                                            litter.unknownCount != null) && (
                                                            <span className="text-xs ml-1">
                                                                <span className="text-blue-500 font-semibold">
                                                                    {litter.maleCount ?? 0}M
                                                                </span>
                                                                <span className="text-gray-400 dark:text-dark-text-muted mx-0.5">
                                                                    /
                                                                </span>
                                                                <span className="text-pink-500 font-semibold">
                                                                    {litter.femaleCount ?? 0}F
                                                                </span>
                                                                <span className="text-gray-400 dark:text-dark-text-muted mx-0.5">
                                                                    /
                                                                </span>
                                                                <span className="text-purple-500 font-semibold">
                                                                    {litter.unknownCount ?? 0}U
                                                                </span>
                                                            </span>
                                                        )}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    <ChevronDown
                                        size={18}
                                        className={`text-gray-400 dark:text-dark-text-muted transition-transform flex-shrink-0 ml-2 ${
                                            isExpanded ? 'rotate-180' : ''
                                        }`}
                                    />
                                </div>

                                {isExpanded && (
                                    <div className="border-t border-purple-100 dark:border-purple-700/60 p-3 bg-purple-50 dark:bg-purple-900/20 space-y-3">

                                        {/* Name + CTL | COI | Mate */}
                                        <div className="flex flex-col sm:grid sm:grid-cols-[1fr_auto_1fr] gap-2 items-start sm:items-center">
                                            <div className="bg-white dark:bg-dark-card-bg rounded-xl border border-gray-200 dark:border-dark-border p-3 shadow-sm h-full grid grid-cols-2 divide-x divide-gray-200 dark:divide-dark-border gap-3">
                                                <div>
                                                    <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-1">
                                                        {t('animalDetail.litterName')}
                                                    </div>

                                                    {displayName ? (
                                                        <div className="text-sm font-bold text-gray-800 dark:text-dark-text">
                                                            {displayName}
                                                        </div>
                                                    ) : (
                                                        <div className="text-sm text-gray-400 dark:text-dark-text-muted italic">
                                                            ?
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="pl-3">
                                                    <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-1">
                                                        {t('animalDetail.ctlId')}
                                                    </div>

                                                    {lid ? (
                                                        <div className="font-mono text-sm font-bold text-purple-700 dark:text-purple-300">
                                                            {lid}
                                                        </div>
                                                    ) : (
                                                        <div className="text-sm text-gray-400 dark:text-dark-text-muted italic">
                                                            ?
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-center px-2">
                                                <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-1">
                                                    {t('animalDetail.coi')}
                                                </div>

                                                {litter.inbreedingCoefficient != null ? (
                                                    <div className="text-base font-medium text-gray-800 dark:text-dark-text">
                                                        {litter.inbreedingCoefficient.toFixed(2)}%
                                                    </div>
                                                ) : (
                                                    <div className="text-base font-medium text-gray-300 dark:text-dark-border">
                                                        •
                                                    </div>
                                                )}
                                            </div>

                                            {mate ? (
                                                <div
                                                    onClick={() =>
                                                        onViewAnimal &&
                                                        onViewAnimal(mate)
                                                    }
                                                    className="bg-white dark:bg-dark-card-bg rounded-xl border border-gray-200 dark:border-dark-border p-3 flex items-center gap-3 cursor-pointer hover:shadow-md transition shadow-sm"
                                                >
                                                    <div className="w-10 h-10 bg-gray-100 dark:bg-dark-surface rounded-lg overflow-hidden flex-shrink-0">
                                                        {mate.imageUrl ||
                                                        mate.photoUrl ? (
                                                            <img
                                                                src={
                                                                    mate.imageUrl ||
                                                                    mate.photoUrl
                                                                }
                                                                alt={mate.name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-dark-text-muted">
                                                                <Cat size={18} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                            {t('animalDetail.mate')}
                                                        </div>
                                                        <p className="font-bold text-gray-800 dark:text-dark-text truncate text-sm">
                                                            {formatAnimalDisplayName(
                                                                mate
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-gray-500 dark:text-dark-text-muted">
                                                            {getLocalizedSpeciesName(mate.species)}
                                                        </p>
                                                        <p className="text-[10px] text-gray-400 dark:text-dark-text-muted font-mono">
                                                            {mate.id_public}
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div />
                                            )}
                                        </div>

                                        {/* Breeding & Birth */}
                                        {(litter.matingDate ||
                                            litter.pairingDate ||
                                            litter.breedingMethod ||
                                            litter.breedingConditionAtTime ||
                                            litter.outcome ||
                                            litter.birthDate ||
                                            litter.birthMethod ||
                                            litter.expectedDueDate ||
                                            litter.weaningDate) && (
                                            <div className="bg-white dark:bg-dark-card-bg rounded-xl border border-gray-200 dark:border-dark-border p-3 shadow-sm">
                                                <h4 className="text-[10px] font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wide mb-2">
                                                    {t('animalDetail.breeding.breedingAndBirth')}
                                                </h4>

                                                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 text-sm">
                                                    {(litter.matingDate ||
                                                        litter.pairingDate) && (
                                                        <div>
                                                            <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                {t('animalDetail.matingDate')}
                                                            </div>
                                                            <div className="font-semibold text-gray-800 dark:text-dark-text">
                                                                {formatDate(
                                                                    litter.matingDate ||
                                                                    litter.pairingDate
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {litter.expectedDueDate && (
                                                        <div>
                                                            <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                {t('animalDetail.expectedDueDate')}
                                                            </div>
                                                            <div className="font-semibold text-gray-800 dark:text-dark-text">
                                                                {formatDate(
                                                                    litter.expectedDueDate
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {litter.breedingMethod && (
                                                        <div>
                                                            <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                {t('animalDetail.breedingMethod')}
                                                            </div>
                                                            <div className="font-semibold text-gray-800 dark:text-dark-text">
                                                                {valueLabel(litter.breedingMethod)}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {litter.breedingConditionAtTime && (
                                                        <div>
                                                            <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                {t('animalDetail.breedingCondition')}
                                                            </div>
                                                            <div className="font-semibold text-gray-800 dark:text-dark-text">
                                                                {valueLabel(litter.breedingConditionAtTime)}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {litter.outcome &&
                                                        !(
                                                            litter.isPlanned &&
                                                            litter.outcome ===
                                                                'Unknown'
                                                        ) && (
                                                            <div>
                                                                <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                    {t('animalDetail.outcome')}
                                                                </div>
                                                                <div
                                                                    className={`font-semibold ${
                                                                        litter.outcome ===
                                                                        'Successful'
                                                                            ? 'text-green-600 dark:text-green-400'
                                                                            : litter.outcome ===
                                                                              'Unsuccessful'
                                                                            ? 'text-red-500'
                                                                            : 'text-gray-800 dark:text-dark-text'
                                                                    }`}
                                                                >
                                                                    {valueLabel(litter.outcome)}
                                                                </div>
                                                            </div>
                                                        )}

                                                    {!litter.isPlanned &&
                                                        litter.birthMethod && (
                                                            <div>
                                                                <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                    {t('animalDetail.birthMethod')}
                                                                </div>
                                                                <div className="font-semibold text-gray-800 dark:text-dark-text">
                                                                    {litter.birthMethod}
                                                                </div>
                                                            </div>
                                                        )}

                                                    {!litter.isPlanned &&
                                                        litter.birthDate && (
                                                            <div>
                                                                <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                    {t('animalDetail.birthDate')}
                                                                </div>
                                                                <div className="font-semibold text-gray-800 dark:text-dark-text">
                                                                    {formatDate(
                                                                        litter.birthDate
                                                                    )}
                                                                    {litterAge(
                                                                        litter.birthDate
                                                                    ) && (
                                                                        <span className="ml-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                                                                            {litterAge(
                                                                                litter.birthDate
                                                                            )}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}

                                                    {!litter.isPlanned &&
                                                        litter.weaningDate && (
                                                            <div>
                                                                <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                    {t('animalDetail.weaningDate')}
                                                                </div>
                                                                <div className="font-semibold text-gray-800 dark:text-dark-text">
                                                                    {formatDate(
                                                                        litter.weaningDate
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                </div>
                                            </div>
                                        )}

                                        {/* Stats bar */}
                                        {!litter.isPlanned && (
                                            <div className="bg-white dark:bg-dark-card-bg rounded-xl border border-gray-200 dark:border-dark-border p-3 shadow-sm">
                                                <div className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-dark-border">
                                                    <div className="grid grid-cols-3 pr-3">
                                                        <div>
                                                            <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                {t('animalDetail.born')}
                                                            </div>
                                                            <div className="text-lg font-bold text-gray-800 dark:text-dark-text">
                                                                {litter.litterSizeBorn ??
                                                                    litter.numberBorn ??
                                                                    0}
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                {t('animalDetail.stillborn')}
                                                            </div>
                                                            <div className="text-lg font-bold text-gray-400 dark:text-dark-text-muted">
                                                                {litter.stillbornCount ??
                                                                    litter.stillborn ??
                                                                    0}
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                {t('animalDetail.weaned')}
                                                            </div>
                                                            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                                                {litter.litterSizeWeaned ??
                                                                    litter.numberWeaned ??
                                                                    0}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-3 pl-3">
                                                        <div>
                                                            <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                {t('animalDetail.males')}
                                                            </div>
                                                            <div className="text-lg font-bold text-blue-500">
                                                                {litter.maleCount ??
                                                                    0}
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                {t('animalDetail.females')}
                                                            </div>
                                                            <div className="text-lg font-bold text-pink-500">
                                                                {litter.femaleCount ??
                                                                    0}
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                                {t('animalDetail.unknown')}
                                                            </div>
                                                            <div className="text-lg font-bold text-purple-500">
                                                                {litter.unknownCount ??
                                                                    0}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Notes */}
                                        {litter.notes && (
                                            <div className="bg-white dark:bg-dark-card-bg rounded-xl border border-gray-200 dark:border-dark-border p-3 shadow-sm">
                                                <h4 className="text-[10px] font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wide mb-1">
                                                    {t('animalDetail.tabs.notes')}
                                                </h4>
                                                <p className="text-sm text-gray-700 dark:text-dark-text-secondary italic leading-relaxed">
                                                    {litter.notes}
                                                </p>
                                            </div>
                                        )}

                                        {/* Photos */}
                                        {!litter.isPlanned &&
                                            litter.images &&
                                            litter.images.length > 0 && (
                                                <div className="bg-white dark:bg-dark-card-bg rounded-xl border border-gray-200 dark:border-dark-border p-3 shadow-sm">
                                                    <h4 className="text-[10px] font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wide mb-2">
                                                        {t('animalDetail.photos')}
                                                    </h4>

                                                    <div className="flex flex-wrap gap-2">
                                                        {getOrderedLitterImages(litter.images).map(
                                                            ({ image: img, index: idx, isCover }) => (
                                                                <div
                                                                    key={
                                                                        img.r2Key ||
                                                                        img.url ||
                                                                        idx
                                                                    }
                                                                    className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200 dark:border-dark-border"
                                                                >
                                                                    <img
                                                                        src={img.url}
                                                                        alt={img.caption || t('audit.animalDetail.galleryImage', { n: idx + 1 })}
                                                                        title={[
                                                                            isCover ? t('animalDetail.breeding.coverImage') : '',
                                                                            img.caption,
                                                                            img.captureDate ? t('audit.animalDetail.captured', { date: img.captureDate }) : '',
                                                                            img.offspringId_public ? t('audit.animalDetail.offspringId', { id: img.offspringId_public }) : '',
                                                                        ].filter(Boolean).join(' · ')}
                                                                        className="w-full h-full object-cover cursor-pointer"
                                                                        onClick={() => openExternalLink(img.url)}
                                                                    />
                                                                </div>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                        {/* Linked Offspring loading */}
                                        {lid &&
                                            breedingRecordOffspring[lid] ===
                                                undefined && (
                                                <div className="bg-white dark:bg-dark-card-bg p-3 rounded border border-purple-100 dark:border-purple-700/60">
                                                    <div className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-3">
                                                        {t('animalDetail.offspring')}
                                                    </div>

                                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                                        {[...Array(3)].map(
                                                            (_, i) => (
                                                                <div
                                                                    key={i}
                                                                    className="rounded-lg border-2 border-gray-200 dark:border-dark-border h-52 animate-pulse bg-gray-50 dark:bg-dark-surface flex flex-col items-center pt-2"
                                                                >
                                                                    <div className="flex-1 flex items-center justify-center w-full px-2 mt-1">
                                                                        <div className="w-20 h-20 bg-gray-200 dark:bg-dark-surface rounded-md" />
                                                                    </div>

                                                                    <div className="w-full px-2 pb-2">
                                                                        <div className="h-3 bg-gray-200 dark:bg-dark-surface rounded w-3/4 mx-auto mb-1" />
                                                                        <div className="h-2 bg-gray-200 dark:bg-dark-surface rounded w-1/2 mx-auto" />
                                                                    </div>

                                                                    <div className="w-full bg-gray-100 dark:bg-dark-surface py-1 border-t border-gray-200 dark:border-dark-border mt-auto" />
                                                                </div>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                        {/* Linked Offspring loaded */}
                                        {lid &&
                                            breedingRecordOffspring[lid] &&
                                            breedingRecordOffspring[lid].length >
                                                0 && (
                                                <div className="bg-white dark:bg-dark-card-bg p-3 rounded border border-purple-100 dark:border-purple-700/60">
                                                    <div className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-3">
                                                        {t('animalDetail.offspringCount', { count: breedingRecordOffspring[lid].length })}
                                                    </div>

                                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                                        {breedingRecordOffspring[
                                                            lid
                                                        ].map(offspring =>
                                                            offspring.isPrivate ? (
                                                                <div
                                                                    key={
                                                                        offspring.id_public
                                                                    }
                                                                    className="relative bg-gray-50 dark:bg-dark-surface rounded-lg border-2 border-gray-200 dark:border-dark-border h-52 flex flex-col items-center overflow-hidden pt-2"
                                                                >
                                                                    <div className="flex-1 flex items-center justify-center w-full px-2 mt-1">
                                                                        <div className="w-20 h-20 bg-gray-100 dark:bg-dark-surface rounded-md flex items-center justify-center text-2xl">
                                                                            •
                                                                        </div>
                                                                    </div>

                                                                    <div className="w-full text-center px-2 pb-1">
                                                                        <div className="text-sm font-semibold text-gray-500 dark:text-dark-text-muted truncate">
                                                                            {t('animalList.privateAnimal')}
                                                                        </div>
                                                                    </div>

                                                                    <div className="w-full px-2 pb-2 flex justify-end">
                                                                        <div className="text-xs text-gray-400 dark:text-dark-text-muted font-mono">
                                                                            {
                                                                                offspring.id_public
                                                                            }
                                                                        </div>
                                                                    </div>

                                                                    <div className="w-full bg-gray-100 dark:bg-dark-surface py-1 text-center border-t border-gray-300 dark:border-dark-border mt-auto">
                                                                        <div className="text-xs font-medium text-gray-500 dark:text-dark-text-muted">
                                                                            {valueLabel(offspring.gender) || '•'}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div
                                                                    key={
                                                                        offspring.id_public
                                                                    }
                                                                    onClick={() =>
                                                                        onViewAnimal &&
                                                                        onViewAnimal(
                                                                            offspring
                                                                        )
                                                                    }
                                                                    className="relative bg-white dark:bg-dark-card-bg rounded-lg shadow-sm h-52 flex flex-col items-center overflow-hidden cursor-pointer hover:shadow-md transition border-2 border-gray-200 dark:border-dark-border pt-2"
                                                                >
                                                                    {offspring.gender && (
                                                                        <div className="absolute top-1.5 right-1.5">
                                                                            {offspring.gender ===
                                                                            'Male' ? (
                                                                                <Mars
                                                                                    size={
                                                                                        14
                                                                                    }
                                                                                    strokeWidth={
                                                                                        2.5
                                                                                    }
                                                                                    className="text-primary"
                                                                                />
                                                                            ) : (
                                                                                <Venus
                                                                                    size={
                                                                                        14
                                                                                    }
                                                                                    strokeWidth={
                                                                                        2.5
                                                                                    }
                                                                                    className="text-accent"
                                                                                />
                                                                            )}
                                                                        </div>
                                                                    )}

                                                                    <div className="flex-1 flex items-center justify-center w-full px-2 mt-1">
                                                                        {offspring.imageUrl ||
                                                                        offspring.photoUrl ? (
                                                                            <img
                                                                                src={
                                                                                    offspring.imageUrl ||
                                                                                    offspring.photoUrl
                                                                                }
                                                                                alt={
                                                                                    offspring.name
                                                                                }
                                                                                className="w-20 h-20 object-cover rounded-md"
                                                                            />
                                                                        ) : (
                                                                            <div className="w-20 h-20 bg-gray-100 dark:bg-dark-surface rounded-md flex items-center justify-center text-gray-400 dark:text-dark-text-muted">
                                                                                <Cat
                                                                                    size={
                                                                                        32
                                                                                    }
                                                                                />
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    <div className="w-full text-center px-2 pb-1">
                                                                        <div className="text-sm font-semibold text-gray-800 dark:text-dark-text truncate">
                                                                            {formatAnimalDisplayName(
                                                                                offspring
                                                                            )}
                                                                        </div>
                                                                    </div>

                                                                    <div className="w-full px-2 pb-2 flex justify-end">
                                                                        <div className="text-xs text-gray-500 dark:text-dark-text-muted">
                                                                            {
                                                                                offspring.id_public
                                                                            }
                                                                        </div>
                                                                    </div>

                                                                    <div className="w-full bg-gray-100 dark:bg-dark-surface py-1 text-center border-t border-gray-300 dark:border-dark-border mt-auto">
                                                                        <div className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary">
                                                                            {valueLabel(offspring.status || offspring.gender || 'Unknown')}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                    </div>
                                )}
                            </div>
                        );
                    } else {
                        /*
                         * PEDIGREE-ONLY RECORD
                         *
                         * At this point every offspring in this record is
                         * genuinely not represented by a managed litter.
                         */
                        const recKey = `${litter.birthDate || 'unknown'}_${litter.otherParent?.id_public || 'none'}`;
                        const mate = litter.otherParent;
                        const isExpanded = expandedPedigreeRecords[recKey];
                        const offspringList = litter.offspring || [];

                        const maleCount = offspringList.filter(
                            o => o.gender === 'Male'
                        ).length;

                        const femaleCount = offspringList.filter(
                            o => o.gender === 'Female'
                        ).length;

                        const unknownCount = offspringList.filter(
                            o =>
                                o.gender !== 'Male' &&
                                o.gender !== 'Female'
                        ).length;

                        const coi =
                            offspringList.find(
                                o => o.inbreedingCoefficient != null
                            )?.inbreedingCoefficient ?? null;

                        return (
                            <div
                                key={recKey}
                                className={`bg-white dark:bg-dark-card-bg rounded border transition-all ${
                                    isExpanded
                                        ? 'border-purple-300 shadow-md'
                                        : 'border-purple-100 dark:border-purple-700/60'
                                }`}
                            >
                                <div
                                    onClick={() =>
                                        setExpandedPedigreeRecords({
                                            ...expandedPedigreeRecords,
                                            [recKey]: !isExpanded
                                        })
                                    }
                                    className="p-2 sm:p-3 cursor-pointer flex items-center justify-between hover:bg-gray-50 dark:hover:bg-dark-surface-hover transition rounded"
                                >
                                    {/* Mobile: stacked */}
                                    <div className="flex-1 sm:hidden">
                                        <div className="text-xs text-gray-600 dark:text-dark-text-secondary flex gap-2 flex-wrap items-center">
                                            {litter.birthDate && (
                                                <span>
                                                    {formatDate(
                                                        litter.birthDate
                                                    )}
                                                </span>
                                            )}

                                            {mate?.name && (
                                                <span className="truncate max-w-[120px]">
                                                    {formatAnimalDisplayName(
                                                        mate
                                                    )}
                                                </span>
                                            )}

                                            <span>
                                                {offspringList.length} {t('audit.animalDetail.born')}
                                            </span>

                                            {coi != null && (
                                                <span className="text-gray-500 dark:text-dark-text-muted">
                                                    COI {coi.toFixed(2)}%
                                                </span>
                                            )}

                                            {offspringList.length > 0 && (
                                                <span className="inline-flex gap-0.5 font-semibold">
                                                    <span className="text-blue-500">
                                                        {maleCount}M
                                                    </span>
                                                    <span className="text-gray-400 dark:text-dark-text-muted">
                                                        /
                                                    </span>
                                                    <span className="text-pink-500">
                                                        {femaleCount}F
                                                    </span>
                                                    <span className="text-gray-400 dark:text-dark-text-muted">
                                                        /
                                                    </span>
                                                    <span className="text-purple-500">
                                                        {unknownCount}U
                                                    </span>
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Desktop: 4-column grid */}
                                    <div className="hidden sm:grid flex-1 grid-cols-4 gap-3 items-center min-w-0">
                                        <div>
                                            <span className="text-gray-500 dark:text-dark-text-muted text-[10px] uppercase tracking-wide font-semibold block">
                                                {t('animalDetail.birth')}
                                            </span>
                                            <span className="text-sm font-semibold text-gray-800 dark:text-dark-text">
                                                {formatDate(
                                                    litter.birthDate
                                                ) || '•'}
                                            </span>
                                        </div>

                                        <div className="min-w-0">
                                            <span className="text-gray-500 dark:text-dark-text-muted text-[10px] uppercase tracking-wide font-semibold block">
                                                {t('animalDetail.mate')}
                                            </span>
                                            <span className="text-sm font-semibold text-gray-800 dark:text-dark-text truncate block">
                                                {mate
                                                    ? formatAnimalDisplayName(
                                                          mate
                                                      )
                                                    : '•'}
                                            </span>
                                        </div>

                                        <div>
                                            <span className="text-gray-500 dark:text-dark-text-muted text-[10px] uppercase tracking-wide font-semibold block">
                                                {t('animalDetail.coi')}
                                            </span>
                                            <span className="text-sm font-semibold text-gray-800 dark:text-dark-text">
                                                {coi != null
                                                    ? `${coi.toFixed(2)}%`
                                                    : '•'}
                                            </span>
                                        </div>

                                        <div>
                                            <span className="text-gray-500 dark:text-dark-text-muted text-[10px] uppercase tracking-wide font-semibold block">
                                                {t('animalDetail.born')}
                                            </span>

                                            <div className="flex items-center gap-1.5">
                                                <span className="text-sm font-bold text-gray-800 dark:text-dark-text">
                                                    {offspringList.length}
                                                </span>

                                                {offspringList.length > 0 && (
                                                    <span className="text-xs ml-1">
                                                        <span className="text-blue-500 font-semibold">
                                                            {maleCount}M
                                                        </span>
                                                        <span className="text-gray-400 dark:text-dark-text-muted mx-0.5">
                                                            /
                                                        </span>
                                                        <span className="text-pink-500 font-semibold">
                                                            {femaleCount}F
                                                        </span>
                                                        <span className="text-gray-400 dark:text-dark-text-muted mx-0.5">
                                                            /
                                                        </span>
                                                        <span className="text-purple-500 font-semibold">
                                                            {unknownCount}U
                                                        </span>
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <ChevronDown
                                        size={18}
                                        className={`text-gray-400 dark:text-dark-text-muted transition-transform flex-shrink-0 ml-2 ${
                                            isExpanded ? 'rotate-180' : ''
                                        }`}
                                    />
                                </div>

                                {isExpanded && (
                                    <div className="border-t border-purple-100 dark:border-purple-700/60 p-3 bg-purple-50 dark:bg-purple-900/20 space-y-3">

                                        {/* Birthdate | COI | Mate */}
                                        <div className="flex flex-col sm:grid sm:grid-cols-[1fr_auto_1fr] gap-2 items-start sm:items-center">
                                            <div className="bg-white dark:bg-dark-card-bg rounded-xl border border-gray-200 dark:border-dark-border p-3 shadow-sm h-full">
                                                <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-1">
                                                    {t('animalDetail.birthDate')}
                                                </div>

                                                {litter.birthDate ? (
                                                    <div className="text-sm font-bold text-gray-800 dark:text-dark-text">
                                                        {formatDate(
                                                            litter.birthDate
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="text-sm text-gray-400 dark:text-dark-text-muted italic">
                                                        •
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex flex-col items-center px-2">
                                                <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-1">
                                                    {t('animalDetail.coi')}
                                                </div>

                                                {coi != null ? (
                                                    <div className="text-base font-medium text-gray-800 dark:text-dark-text">
                                                        {coi.toFixed(2)}%
                                                    </div>
                                                ) : (
                                                    <div className="text-base font-medium text-gray-300 dark:text-dark-border">
                                                        •
                                                    </div>
                                                )}
                                            </div>

                                            {mate ? (
                                                <div
                                                    onClick={() =>
                                                        onViewAnimal &&
                                                        onViewAnimal(mate)
                                                    }
                                                    className="bg-white dark:bg-dark-card-bg rounded-xl border border-gray-200 dark:border-dark-border p-3 flex items-center gap-3 cursor-pointer hover:shadow-md transition shadow-sm"
                                                >
                                                    <div className="w-10 h-10 bg-gray-100 dark:bg-dark-surface rounded-lg overflow-hidden flex-shrink-0">
                                                        {mate.imageUrl ||
                                                        mate.photoUrl ? (
                                                            <img
                                                                src={
                                                                    mate.imageUrl ||
                                                                    mate.photoUrl
                                                                }
                                                                alt={mate.name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-dark-text-muted">
                                                                <Cat size={18} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                            {t('animalDetail.mate')}
                                                        </div>

                                                        <p className="font-bold text-gray-800 dark:text-dark-text truncate text-sm">
                                                            {formatAnimalDisplayName(
                                                                mate
                                                            )}
                                                        </p>

                                                        <p className="text-xs text-gray-500 dark:text-dark-text-muted">
                                                            {getLocalizedSpeciesName(mate.species)}
                                                        </p>

                                                        <p className="text-[10px] text-gray-400 dark:text-dark-text-muted font-mono">
                                                            {mate.id_public}
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="text-base font-medium text-gray-300 dark:text-dark-border">
                                                    •
                                                </div>
                                            )}
                                        </div>

                                        {/* Stats */}
                                        <div className="bg-white dark:bg-dark-card-bg rounded-xl border border-gray-200 dark:border-dark-border p-3 shadow-sm">
                                            <div className="grid grid-cols-4 gap-3">
                                                <div>
                                                    <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                        {t('animalDetail.born')}
                                                    </div>
                                                    <div className="text-lg font-bold text-gray-800 dark:text-dark-text">
                                                        {offspringList.length}
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                        {t('animalDetail.males')}
                                                    </div>
                                                    <div className="text-lg font-bold text-blue-500">
                                                        {maleCount}
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                        {t('animalDetail.females')}
                                                    </div>
                                                    <div className="text-lg font-bold text-pink-500">
                                                        {femaleCount}
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="text-[10px] font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-0.5">
                                                        {t('animalDetail.unknown')}
                                                    </div>
                                                    <div className="text-lg font-bold text-purple-500">
                                                        {unknownCount}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Offspring cards */}
                                        {offspringList.length > 0 && (
                                            <div className="bg-white dark:bg-dark-card-bg p-3 rounded border border-purple-100 dark:border-purple-700/60">
                                                <div className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-3">
                                                    {t('animalDetail.offspring')} (
                                                    {offspringList.length})
                                                </div>

                                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                                    {offspringList.map(
                                                        offspring => (
                                                            <div
                                                                key={
                                                                    offspring.id_public ||
                                                                    offspring._id
                                                                }
                                                                onClick={() =>
                                                                    onViewAnimal &&
                                                                    onViewAnimal(
                                                                        offspring
                                                                    )
                                                                }
                                                                className="relative bg-white dark:bg-dark-card-bg rounded-lg shadow-sm h-52 flex flex-col items-center overflow-hidden cursor-pointer hover:shadow-md transition border-2 border-gray-200 dark:border-dark-border pt-2"
                                                            >
                                                                {offspring.gender && (
                                                                    <div className="absolute top-1.5 right-1.5">
                                                                        {offspring.gender ===
                                                                        'Male' ? (
                                                                            <Mars
                                                                                size={
                                                                                    14
                                                                                }
                                                                                strokeWidth={
                                                                                    2.5
                                                                                }
                                                                                className="text-primary"
                                                                            />
                                                                        ) : (
                                                                            <Venus
                                                                                size={
                                                                                    14
                                                                                }
                                                                                strokeWidth={
                                                                                    2.5
                                                                                }
                                                                                className="text-accent"
                                                                            />
                                                                        )}
                                                                    </div>
                                                                )}

                                                                <div className="flex-1 flex items-center justify-center w-full px-2 mt-1">
                                                                    {offspring.imageUrl ||
                                                                    offspring.photoUrl ? (
                                                                        <img
                                                                            src={
                                                                                offspring.imageUrl ||
                                                                                offspring.photoUrl
                                                                            }
                                                                            alt={
                                                                                offspring.name
                                                                            }
                                                                            className="w-20 h-20 object-cover rounded-md"
                                                                        />
                                                                    ) : (
                                                                        <div className="w-20 h-20 bg-gray-100 dark:bg-dark-surface rounded-md flex items-center justify-center text-gray-400 dark:text-dark-text-muted">
                                                                            <Cat
                                                                                size={
                                                                                    32
                                                                                }
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="w-full text-center px-2 pb-1">
                                                                    <div className="text-sm font-semibold text-gray-800 dark:text-dark-text truncate">
                                                                        {formatAnimalDisplayName(
                                                                            offspring
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                <div className="w-full px-2 pb-2 flex justify-end">
                                                                    <div className="text-xs text-gray-500 dark:text-dark-text-muted">
                                                                        {
                                                                            offspring.id_public
                                                                        }
                                                                    </div>
                                                                </div>

                                                                <div className="w-full bg-gray-100 dark:bg-dark-surface py-1 text-center border-t border-gray-300 dark:border-dark-border mt-auto">
                                                                    <div className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary">
                                                                        {valueLabel(offspring.status || offspring.gender || 'Unknown')}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    }
                })}
            </div>
        );
    })()}
</InfoCard>
<div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700/60">
                                <button
                                    type="button"
                                    onClick={() => setRelInsightsOpen(o => !o)}
                                    className="w-full flex items-center justify-between p-4 text-left"
                                >
                                    <h3 className="text-lg font-semibold text-gray-700 dark:text-dark-text-secondary flex items-center">
                                        <Network size={20} className="text-blue-600 dark:text-blue-400 mr-2" />
                                        {t('animalDetail.relationshipInsights')}
                                        {ownedAnimalsLoaded && allRelGroups.length > 0 && (
                                            <span className="ml-2 text-xs font-normal text-gray-500 dark:text-dark-text-muted bg-white dark:bg-dark-card-bg border border-blue-200 dark:border-blue-700/60 rounded-full px-2 py-0.5">
                                                {t('animalDetail.relativeCount', { count: allRelGroups.reduce((s, g) => s + g.items.length, 0) })}
                                            </span>
                                        )}
                                        {globalRelsLoading && (
                                            <Loader2 size={13} className="animate-spin text-blue-400 ml-2" />
                                        )}
                                    </h3>
                                    {relInsightsOpen
                                        ? <ChevronUp size={18} className="text-blue-400 flex-shrink-0" />
                                        : <ChevronDown size={18} className="text-blue-400 flex-shrink-0" />}
                                </button>
                                {relInsightsOpen && (
                                    <div className="px-4 pb-4 space-y-3">
                                        {!ownedAnimalsLoaded ? (
                                            <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-dark-text-muted py-2">
                                                <Loader2 size={13} className="animate-spin" />
                                                {t('animalDetail.loadingRelationships')}
                                            </div>
                                            ) : allRelGroups.length === 0 && !globalRelsLoading ? (
                                                <div className="text-xs text-gray-400 dark:text-dark-text-muted py-1">{t('animalDetail.noKnownRelatives')}</div>
                                            ) : (
                                                <>
                                                    {allRelGroups.map(({ key, items }) => (
                                                        <div key={key}>
                                                            <h4 className="text-xs font-semibold text-gray-400 dark:text-dark-text-muted uppercase tracking-wide mb-2">{t(`animalDetail.relationshipGroups.${key}`)}</h4>
                                                            <div className="space-y-2">
                                                                {items.map(({ rel, relLabel }) => (
                                                                    <div
                                                                        key={rel.id_public}
                                                                        className="flex items-center justify-between p-2.5 bg-white dark:bg-dark-card-bg rounded-lg border border-blue-100 dark:border-blue-700/60 hover:border-blue-300 transition-colors cursor-pointer"
                                                                        onClick={() => onViewAnimal && onViewAnimal(rel)}
                                                                    >
                                                                        <div className="flex items-center gap-2 min-w-0">
                                                                            {(rel.imageUrl || rel.photoUrl) ? (
                                                                                <img src={rel.imageUrl || rel.photoUrl} alt={rel.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0 border border-gray-200 dark:border-dark-border" />
                                                                            ) : (
                                                                                <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0 text-sm text-blue-600 dark:text-blue-400 font-semibold">
                                                                                    {rel.species?.charAt(0).toUpperCase()}
                                                                                </div>
                                                                            )}
                                                                            <div className="min-w-0">
                                                                                <div className="text-sm font-medium text-gray-800 dark:text-dark-text truncate min-w-0">
                                                                                    <AnimalNameWithFlag
                                                                                        animal={rel}
                                                                                        wrapperClassName="inline-flex max-w-full items-start gap-1 text-left"
                                                                                        textClassName="truncate leading-tight text-left"
                                                                                        flagClassName="inline-block h-4 w-6 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden"
                                                                                    />
                                                                                </div>
                                                                                <div className="text-xs text-gray-500 dark:text-dark-text-muted">{rel.gender}{[rel.color, rel.markings, rel.coat].filter(Boolean).join(' ') ? ` · ${[rel.color, rel.markings, rel.coat].filter(Boolean).join(' ')}` : ''}{rel.birthDate ? ` · ${formatDate(rel.birthDate)}` : ''}</div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                                                            <span className="text-xs text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/30 rounded-full px-2 py-0.5 font-medium whitespace-nowrap">{getLocalizedRelationshipLabel(relLabel, t)}</span>
                                                                            <ChevronRight size={14} className="text-gray-400 dark:text-dark-text-muted" />
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {globalRelsLoading && (
                                                        <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-dark-text-muted py-1">
                                                            <Loader2 size={13} className="animate-spin" />
                                                            {t('animalDetail.loadingMore')}
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                    </div>
                                )}
                            </div>
                            
                        </div>
                    )}
                    {activeTab === 'identification' && (
                        <IdentificationTabContent
                            animal={animal}
                            breedingLineDefs={breedingLineDefs}
                            animalBreedingLines={animalBreedingLines}
                            toggleAnimalBreedingLine={toggleAnimalBreedingLine}
                            setAnimalBreedingLinesDirect={setAnimalBreedingLinesDirect}
                        />
                    )}
                    {activeTab === 'appearance' && (
                        <AppearanceTabContent 
                            animal={animal} 
                            onUpdateAnimal={onUpdateAnimal}
                            authToken={authToken}
                            API_BASE_URL={API_BASE_URL}
                        />
                    )}
                    {activeTab === 'health' && (
                        <HealthTabContent animal={animal} API_BASE_URL={API_BASE_URL} />
                    )}
                    {activeTab === 'care' && (
                        <CareTabContent
                            animal={animal}
                            enclosureInfo={enclosureInfo}
                        />
                    )}
                    {activeTab === 'behavior' && (
                        <BehaviorTabContent
                            animal={animal}
                            API_BASE_URL={API_BASE_URL}
                        />
                    )}
                    {activeTab === 'breeding' && (
                        <div className="space-y-6">
                            <BreedingTabContent
                                animal={animal} // This tab no longer contains Relationship Insights
                                API_BASE_URL={API_BASE_URL}
                            />
                        </div>
                    )}
                    {activeTab === 'pedigree' && (
                        <PedigreeTabContent
                            animal={animal}
                            API_BASE_URL={API_BASE_URL}
                            authToken={authToken}
                            onViewAnimal={onViewAnimal}
                        />
                    )}
                    {activeTab === 'gallery' && (
                        <GalleryTabContent animal={animal} />
                    )}
                    {activeTab === 'timeline' && (
                        <TimelineTabContent animal={animal} API_BASE_URL={API_BASE_URL} authToken={authToken} />
                    )}
                    {activeTab === 'records' && (
                        <div className="space-y-6">
                            <AnimalContracts animal={animal} />
                            {isLite ? (
                                <LiteRecordsTabContent
                                    animal={animal}
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                />
                            ) : (
                                <RecordsTabContent animal={animal} API_BASE_URL={API_BASE_URL} onOpenShow={onOpenShow} />
                            )}
                        </div>
                    )}
                    {/* Placeholder for other tabs */}
                    {activeTab !== 'dashboard' &&
                        activeTab !== 'identification' &&
                        activeTab !== 'appearance' &&
                        activeTab !== 'health' &&
                        activeTab !== 'care' &&
                        activeTab !== 'behavior' &&
                        activeTab !== 'breeding' &&
                        activeTab !== 'pedigree' &&
                        activeTab !== 'gallery' &&
                        activeTab !== 'timeline' &&
                        activeTab !== 'records' && (
                        <div className="flex items-center justify-center h-64 bg-gray-50 dark:bg-dark-surface rounded-lg">
                            <p className="text-gray-500 dark:text-dark-text-muted">{t('animalDetail.tabs.contentPlaceholder', { tab: activeTab })}</p>
                        </div>
                    )}
                </div>
            </div>
        {/* QR Code Share Modal - mirrors ViewAnimalModalV2's, with inline "Copied" feedback
            instead of an alert() so it does not block the UI. */}
        {showQR && (
            <QRCodeLabelModal
                value={shareUrl}
                title={[animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ') || t('animalDetail.animal')}
                subtitle={shownId(animal.id_public)}
                details={[
                    [
                        getLocalizedSpeciesName(animal.species),
                        !isFieldHiddenForSpecies('breed', animal.species) ? animal.breed : null,
                        !isFieldHiddenForSpecies('strain', animal.species) ? animal.strain : null
                    ].filter(Boolean).join(' - '),
                    (() => {
                        const variety = [animal.color, animal.markings, animal.earset, animal.coat, animal.eyeColor, animal.body].filter(Boolean).join(' ');
                        return variety ? `${t('animalDetail.variety')}: ${variety}` : null;
                    })(),
                    enclosureInfo?.name ? `${t('animalDetail.enclosure')}: ${enclosureInfo.name}` : null,
                    [animal.gender, animal.status].filter(Boolean).join(' · ')
                ]}
                onClose={() => setShowQR(false)}
            />
        )}
        </div>

        );
};

export default AnimalModalV2;

