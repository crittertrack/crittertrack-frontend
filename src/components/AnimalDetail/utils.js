import React, { useState, useEffect, useCallback, useRef } from 'react';
import apiClient from '../../utils/apiClient';
import { Heart, Cat, EyeOff, Eye, Hourglass, ScanHeart, Droplet, Loader2, ChevronDown, ChevronRight, Mars, Venus, VenusAndMars, Circle } from 'lucide-react';
import { formatDate, formatDateShort, litterAge } from '../../utils/dateFormatter';
import { getCurrencySymbol, getCountryFlag, getCountryName } from '../../utils/locationUtils';
import { getSpeciesLatinName } from '../../utils/speciesUtils';
import { getCachedParent, setCachedParent } from '../../utils/animalDataCache';
import { AnimalNameWithFlag, formatAnimalDisplayName } from '../../utils/animalDisplayName';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';

const LIFE_STAGE_TRANSLATION_KEYS = {
    Newborn: 'newborn',
    Juvenile: 'juvenile',
    'Sub-adult': 'subAdult',
    Adult: 'adult',
    Senior: 'senior',
    Mixed: 'mixed',
    Unknown: 'unknown',
};

const ANIMAL_STATUS_TRANSLATION_KEYS = {
    'In Treatment': 'inTreatment',
    Growout: 'growout',
};

const RELATIONSHIP_TRANSLATION_KEYS = {
    'Sire (Father)': 'sireFather',
    'Dam (Mother)': 'damMother',
    Parent: 'parent',
    Brother: 'brother',
    Sister: 'sister',
    Sibling: 'sibling',
    Nephew: 'nephew',
    Niece: 'niece',
    'Niece / Nephew': 'nieceNephew',
    'Paternal Uncle': 'paternalUncle',
    'Maternal Uncle': 'maternalUncle',
    'Paternal Aunt': 'paternalAunt',
    'Maternal Aunt': 'maternalAunt',
    'Paternal Aunt / Uncle': 'paternalAuntUncle',
    'Maternal Aunt / Uncle': 'maternalAuntUncle',
    'Paternal Grandfather': 'paternalGrandfather',
    'Maternal Grandfather': 'maternalGrandfather',
    'Paternal Grandmother': 'paternalGrandmother',
    'Maternal Grandmother': 'maternalGrandmother',
    'Paternal Grandparent': 'paternalGrandparent',
    'Maternal Grandparent': 'maternalGrandparent',
    'Paternal Great-Grandfather': 'paternalGreatGrandfather',
    'Maternal Great-Grandfather': 'maternalGreatGrandfather',
    'Paternal Great-Grandmother': 'paternalGreatGrandmother',
    'Maternal Great-Grandmother': 'maternalGreatGrandmother',
    'Paternal Great-Grandparent': 'paternalGreatGrandparent',
    'Maternal Great-Grandparent': 'maternalGreatGrandparent',
    Cousin: 'cousin',
    Uncle: 'uncle',
    Aunt: 'aunt',
    'Aunt / Uncle': 'auntUncle',
    Grandfather: 'grandfather',
    Grandmother: 'grandmother',
    Grandparent: 'grandparent',
    'Great-Grandfather': 'greatGrandfather',
    'Great-Grandmother': 'greatGrandmother',
    'Great-Grandparent': 'greatGrandparent',
};

export const getLocalizedLifeStage = (lifeStage, t) => {
    const key = LIFE_STAGE_TRANSLATION_KEYS[lifeStage];
    return key ? t(`animalHome.lifeStages.${key}`, { defaultValue: lifeStage }) : lifeStage;
};

export const getLocalizedAnimalStatus = (status, t) => {
    const key = ANIMAL_STATUS_TRANSLATION_KEYS[status] || status?.toLowerCase();
    return key ? t(`animalList.${key}`, { defaultValue: status }) : status;
};

export const getLocalizedRelationshipLabel = (label, t) => {
    const key = RELATIONSHIP_TRANSLATION_KEYS[label];
    return key ? t(`animalDetail.relationships.${key}`, { defaultValue: label }) : label;
};

// Utility to safely parse JSON fields
export const parseJsonField = (data) => {
    if (!data) return [];
    if (typeof data === 'string') {
        try {
            return JSON.parse(data);
        } catch (e) {
            return [];
        }
    }
    return Array.isArray(data) ? data : [];
};

// Formats a dedicated, individually-tracked schedule field ({ lastDoneDate, frequencyDays }) for display.
// Returns null if no frequency has been set (schedule not assigned yet).
export const formatScheduleValue = (schedule, t) => {
    if (!schedule || !schedule.frequencyDays) return null;
    const last = schedule.lastDoneDate ? formatDate(schedule.lastDoneDate) : t('feedingCare.never');
    const frequency = t
        ? t('feedingCare.everyFrequency', {
            count: schedule.frequencyDays,
            unit: t(`feedingCare.periods.${schedule.frequencyDays === 1 ? 'day' : 'days'}`),
        })
        : null;
    return t('scheduleValue', { frequency, lastDone: last });
};

// Component to render lists of items from parsed JSON
export const DetailJsonList = ({ label, data, renderItem }) => {
    const parsed = parseJsonField(data);
    if (!parsed || parsed.length === 0) return null;
    
    return (
        <div>
            <span className="text-gray-600 dark:text-dark-text-secondary text-sm font-semibold">{label}:</span>
            <ul className="text-sm mt-1 list-disc list-inside space-y-1">
                {parsed.map((item, i) => (
                    <li key={i} className="text-gray-700 dark:text-dark-text-secondary">
                        {renderItem(item)}
                    </li>
                ))}
            </ul>
        </div>
    );
};

// Function to compute relationships from animal collection
export const computeRelationships = (animal, collection = []) => {
    if (!animal) return [];
    
    const relationships = [];
    const uniqueIds = new Set();
    
    // Find all animals that mention this animal as a relative
    collection.forEach(a => {
        if (a.id_public === animal.id_public) return;
        if (uniqueIds.has(a.id_public)) return;
        
        let rel = null;
        
        // Parent-level relationships
        if (a.id_public === animal.sireId_public) {
            rel = `${a.gender === 'Male' ? 'Sire' : 'Father'}`;
        } else if (a.id_public === animal.damId_public) {
            rel = `${a.gender === 'Female' ? 'Dam' : 'Mother'}`;
        }
        
        // Offspring relationships
        else if (a.sireId_public === animal.id_public) {
            rel = `${a.gender === 'Female' ? 'Daughter' : 'Son'}`;
        } else if (a.damId_public === animal.id_public) {
            rel = `${a.gender === 'Female' ? 'Daughter' : 'Son'}`;
        }
        
        if (rel) {
            relationships.push({ animal: a, rel });
            uniqueIds.add(a.id_public);
        }
    });
    
    return relationships.sort((a, b) => {
        const relOrder = { 'Sire': 0, 'Father': 0, 'Dam': 1, 'Mother': 1, 'Son': 2, 'Daughter': 2 };
        const orderA = relOrder[a.rel] ?? 999;
        const orderB = relOrder[b.rel] ?? 999;
        return orderA - orderB;
    });
};

// View-Only Parent Card Component
// manualData: the animal.manualPedigree.sire/dam slot, used as a fallback display when there's no
// linked CTC parent (sireId_public/damId_public) so free-text pedigree entries still show up here.
export const ViewOnlyParentCard = ({ parentId, parentType, API_BASE_URL, onViewAnimal, authToken, manualData }) => {
    const { t } = useTranslation();
    const parentTypeKey = parentType.toLowerCase();
    const localizedParentType = t(`animalDetail.parentTypes.${parentTypeKey}`);
    const [parentData, setParentData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [foundViaOwned, setFoundViaOwned] = useState(false);

    useEffect(() => {
        if (!parentId) {
            setParentData(null);
            setNotFound(false);
            setFoundViaOwned(false);
            return;
        }

        const fetchParent = async () => {
            const cached = getCachedParent(parentId);
            if (cached) {
                setParentData(cached.data);
                setFoundViaOwned(cached.foundViaOwned);
                setNotFound(cached.notFound);
                return;
            }
            setLoading(true);
            setNotFound(false);
            setFoundViaOwned(false);
            try {
                // /animals/any/:id already checks ownership (and view-only access) before
                // falling back to public data, so it covers the owned case too — calling the
                // owned-only endpoint first would just guarantee a noisy 404 for non-owned
                // parents (e.g. sold/transferred animals) with no benefit.
                if (authToken) {
                    try {
                        const anyResponse = await apiClient.get(`/animals/any/${parentId}`);
                        if (anyResponse.data) {
                            setParentData(anyResponse.data);
                            setFoundViaOwned(!!anyResponse.data._viewerHasAccess);
                            setLoading(false);
                            setCachedParent(parentId, { data: anyResponse.data, foundViaOwned: !!anyResponse.data._viewerHasAccess, notFound: false });
                            return;
                        }
                    } catch (anyError) {
                        console.log(`${parentType} not in owned or related animals, checking public database`);
                    }
                }

                // Try fetching from global public animals database
                const publicResponse = await apiClient.get(`/public/global/animals?id_public=${parentId}`);
                if (publicResponse.data && publicResponse.data.length > 0) {
                    setParentData(publicResponse.data[0]);
                    setCachedParent(parentId, { data: publicResponse.data[0], foundViaOwned: false, notFound: false });
                } else {
                    setNotFound(true);
                    setParentData(null);
                    setCachedParent(parentId, { data: null, foundViaOwned: false, notFound: true });
                }
            } catch (error) {
                console.error(`Error fetching ${parentType}:`, error);
                setNotFound(true);
                setParentData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchParent();
    }, [parentId, parentType, API_BASE_URL, authToken]);

    if (!parentId) {
        const hasManual = manualData && manualData.mode !== 'ctc' && Object.entries(manualData).some(([fk, v]) => fk !== 'mode' && v && String(v).trim());
        if (!hasManual) {
            return (
                <div className="border-2 border-dashed border-gray-300 dark:border-dark-border rounded-lg p-4 text-center">
                    <p className="text-gray-500 dark:text-dark-text-muted text-sm">{t(`animalDetail.parentCard.noRecorded.${parentTypeKey}`)}</p>
                </div>
            );
        }
        const fullName = formatAnimalDisplayName(manualData) || t(`animalDetail.parentCard.unnamed.${parentTypeKey}`);
        return (
            <div className="border-2 border-dashed border-gray-300 dark:border-dark-border rounded-lg overflow-hidden">
                <div className="bg-gray-50 dark:bg-dark-surface px-3 py-2 border-b border-dashed border-gray-300 dark:border-dark-border flex items-center justify-between">
                    <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary">{localizedParentType}</p>
                    <p className="text-[10px] text-gray-400 dark:text-dark-text-muted italic">{t('animalDetail.parentCard.manualEntry')}</p>
                </div>
                <div className="p-4">
                    <div className="flex items-start space-x-3">
                        {manualData.imageUrl ? (
                            <img src={manualData.imageUrl} alt={fullName || parentType} className="w-16 h-16 rounded-lg object-cover" />
                        ) : (
                            <div className="w-16 h-16 bg-gray-200 dark:bg-dark-surface rounded-lg flex items-center justify-center">
                                <Cat size={32} className="text-gray-400 dark:text-dark-text-muted" />
                            </div>
                        )}
                        <div className="flex-grow min-w-0">
                            <AnimalNameWithFlag
    animal={manualData}
    wrapperClassName="inline-flex max-w-full items-start justify-start gap-1 text-left"
    textClassName="font-semibold text-gray-800 dark:text-dark-text text-left"
    flagClassName="inline-block h-4 w-6 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden mt-0.5"
/>
                            {manualData.variety && <p className="text-xs text-gray-500 dark:text-dark-text-muted mt-0.5">{manualData.variety}</p>}
                            {manualData.genCode && <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mt-0.5">{manualData.genCode}</p>}
                            {manualData.birthDate && <p className="text-xs text-gray-400 dark:text-dark-text-muted mt-0.5">{formatDate(manualData.birthDate)}</p>}
                            {manualData.breederName && <p className="text-xs text-gray-500 dark:text-dark-text-muted italic mt-0.5">{manualData.breederName}</p>}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="border-2 border-gray-300 dark:border-dark-border rounded-lg p-4 flex justify-center items-center">
                <Loader2 size={24} className="animate-spin text-gray-400 dark:text-dark-text-muted" />
            </div>
        );
    }

    if (notFound || (parentData && !foundViaOwned && !authToken && !parentData.isDisplay)) {
        return (
            <div className="border-2 border-dashed border-gray-300 dark:border-dark-border rounded-lg p-4 text-center">
                <div className="w-12 h-12 bg-gray-100 dark:bg-dark-surface rounded-lg flex items-center justify-center mx-auto mb-2">
                    <EyeOff size={24} className="text-gray-400 dark:text-dark-text-muted" />
                </div>
                <p className="text-gray-600 dark:text-dark-text-secondary text-sm font-semibold">{t(`animalDetail.parentCard.private.${parentTypeKey}`)}</p>
                <p className="text-xs text-gray-400 dark:text-dark-text-muted mt-0.5">{t('animalDetail.parentCard.notPublic')}</p>
            </div>
        );
    }

    if (!parentData) {
        return (
            <div className="border-2 border-dashed border-gray-300 dark:border-dark-border rounded-lg p-4 text-center">
                <p className="text-gray-500 dark:text-dark-text-muted text-sm">{t(`animalDetail.parentCard.loading.${parentTypeKey}`)}</p>
            </div>
        );
    }

    const imgSrc = parentData.imageUrl || parentData.photoUrl || null;

    return (
        <div 
            className="border-2 border-gray-300 dark:border-dark-border rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => onViewAnimal && onViewAnimal(parentData)}
        >
            <div className="bg-gray-50 dark:bg-dark-surface px-3 py-2 border-b border-gray-300 dark:border-dark-border">
                <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary">{localizedParentType}</p>
            </div>
            <div className="p-4">
                <div className="flex items-center space-x-3">
                    {imgSrc ? (
                        <img src={imgSrc} alt={parentData.name} className="w-16 h-16 rounded-lg object-cover" />
                    ) : (
                        <div className="w-16 h-16 bg-gray-200 dark:bg-dark-surface rounded-lg flex items-center justify-center">
                            <Cat size={32} className="text-gray-400 dark:text-dark-text-muted" />
                        </div>
                    )}
                    <div className="flex-grow min-w-0">
                        <AnimalNameWithFlag
    animal={parentData}
    wrapperClassName="flex w-full items-start justify-start gap-1"
    textClassName="font-semibold text-gray-800 dark:text-dark-text"
    textStyle={{
        flex: '1 1 auto',
        width: '100%',
        textAlign: 'left'
    }}
    flagClassName="inline-block h-4 w-6 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden mt-0.5"
/>
                        {[parentData.color, parentData.markings, parentData.coat, parentData.earset].filter(Boolean).join(' ') && (
                            <p className="text-xs text-gray-500 dark:text-dark-text-muted mt-0.5">{[parentData.color, parentData.markings, parentData.coat, parentData.earset].filter(Boolean).join(' ')}</p>
                        )}
                        <p className="text-xs text-gray-600 dark:text-dark-text-secondary font-mono mt-0.5">{parentData.id_public}</p>
                        {parentData.isPrivate && <span className="inline-flex items-center gap-1 text-[10px] font-medium text-gray-500 dark:text-dark-text-muted whitespace-nowrap" title={t('animalDetail.privateBasics')}><EyeOff size={10} /> {t('animalList.privateAnimal')}</span>}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Parent Mini Card Component for Offspring Section
export const ParentMiniCard = ({ parent, label, onViewAnimal }) => {
    const { t } = useTranslation();
    if (!parent) {
        return (
            <div className="flex items-center space-x-2 bg-gray-50 dark:bg-dark-surface rounded-lg p-2 border border-gray-200 dark:border-dark-border" style={{ width: 'auto', minWidth: '180px' }}>
                <div className="w-10 h-10 bg-gray-200 dark:bg-dark-surface rounded-md flex items-center justify-center flex-shrink-0">
                    <Cat size={20} className="text-gray-400 dark:text-dark-text-muted" />
                </div>
                <div className="flex-grow">
                    <p className="text-xs text-gray-500 dark:text-dark-text-muted italic">{t('animalDetail.offspringSection.parentUnknown', { label })}</p>
                </div>
            </div>
        );
    }

    // Determine if the parent is clickable (owned by user or public)
    const isClickable = !parent.isHidden;

    return (
        <div 
            className={`flex items-center space-x-2 bg-gray-50 dark:bg-dark-surface rounded-lg p-2 border border-gray-200 dark:border-dark-border ${isClickable ? 'cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-surface-hover' : 'opacity-75'} transition`}
            style={{ width: 'auto', minWidth: '180px' }}
            onClick={isClickable ? (() => onViewAnimal && onViewAnimal(parent)) : undefined}
        >
            <div className="w-10 h-10 bg-gray-200 dark:bg-dark-surface rounded-md overflow-hidden flex items-center justify-center flex-shrink-0">
                {parent.imageUrl || parent.photoUrl ? (
                    <img 
                        src={parent.imageUrl || parent.photoUrl} 
                        alt={parent.name}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <Cat size={20} className="text-gray-400 dark:text-dark-text-muted" />
                )}
            </div>
            <div className="flex items-center space-x-1 flex-grow">
                {parent.gender && (
                    <div>
                        {parent.gender === 'Male' 
                            ? <Mars size={12} strokeWidth={2.5} className="text-primary" /> 
                            : <Venus size={12} strokeWidth={2.5} className="text-accent" />
                        }
                    </div>
                )}
                <div className="flex-grow min-w-0">
                    <AnimalNameWithFlag animal={parent} className="w-full justify-start" wrapperClassName="inline-flex items-start justify-start gap-0.125rem text-left" wrapperStyle={{ display: 'inline-flex', alignItems: 'flex-start', justifyContent: 'flex-start', gap: '0.125rem', textAlign: 'left' }} textClassName="text-xs font-semibold text-gray-800 dark:text-dark-text text-left leading-[1.1]" textStyle={{ textAlign: 'left' }} flagClassName="inline-block h-3.5 w-5 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden mt-[2px] self-start shrink-0" />
                    <p className="text-xs text-gray-600 dark:text-dark-text-secondary font-mono">
                        {parent.id_public}
                    </p>
                </div>
            </div>
        </div>
    );
};

// Offspring Section Component - shows offspring grouped by litter
export const OffspringSection = ({ animalId, API_BASE_URL, authToken = null, onViewAnimal }) => {
    const { t } = useTranslation();
    const [offspring, setOffspring] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentAnimal, setCurrentAnimal] = useState(null);

    // Fetch offspring data
    const fetchOffspringData = useCallback(async () => {
        if (!animalId) return;
        
        setLoading(true);
        try {
            // Fetch offspring - only available for authenticated users
            if (authToken) {
                const offspringResponse = await apiClient.get(`/animals/${animalId}/offspring`);
                setOffspring(offspringResponse.data || []);
                
                // Fetch current animal to know which parent we are
                try {
                    const animalResponse = await apiClient.get(`/animals/any/${animalId}`);
                    setCurrentAnimal(animalResponse.data);
                } catch (err) {
                    console.error('Error fetching current animal:', err);
                }
            } else {
                // For unauthenticated users, offspring data is not available via API
                // The backend doesn't expose a public offspring endpoint for privacy reasons
                setOffspring([]);
                
                // Still fetch the current animal for display
                try {
                    const publicResponse = await apiClient.get(`/public/global/animals?id_public=${animalId}`);
                    setCurrentAnimal(publicResponse.data?.[0] || null);
                } catch (err) {
                    console.error('Error fetching current animal:', err);
                }
            }
        } catch (error) {
            console.error('Error fetching offspring:', error);
            setOffspring([]);
        } finally {
            setLoading(false);
        }
    }, [animalId, API_BASE_URL, authToken]);

    // Initial fetch on mount
    useEffect(() => {
        fetchOffspringData();
    }, [fetchOffspringData]);

    // Listen for animal updates and refetch offspring
    useEffect(() => {
        const handleAnimalUpdated = (event) => {
            // Refetch offspring when any animal is updated
            // This ensures offspring cards reflect changes to names, images, etc.
            fetchOffspringData();
        };

        window.addEventListener('animal-updated', handleAnimalUpdated);
        return () => window.removeEventListener('animal-updated', handleAnimalUpdated);
    }, [fetchOffspringData]);

    return (
        <div className="bg-white dark:bg-dark-card-bg border-2 border-gray-300 dark:border-dark-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-4">{t('animalDetail.offspringSection.title')}</h3>
            {loading ? (
                <div className="flex justify-center py-8">
                    <Loader2 size={24} className="animate-spin text-gray-400 dark:text-dark-text-muted" />
                </div>
            ) : (!offspring || offspring.length === 0) ? (
                <p className="text-gray-500 dark:text-dark-text-muted text-sm italic">{t('animalDetail.offspringSection.none')}</p>
            ) : (
                <div className="space-y-6">
                    {offspring.map((litter, index) => (
                    <div key={litter.litterId || index} className="border-2 border-gray-200 dark:border-dark-border rounded-lg p-4">
                        {/* Parent Cards at Top - Centered on desktop, stacked on mobile */}
                        <div className="flex flex-col sm:flex-row items-center gap-3 mb-3 justify-center">
                            {/* Father Card */}
                            {(litter.sireId_public || litter.otherParentType === 'sire') && (
                                <ParentMiniCard 
                                    parent={litter.otherParentType === 'sire' ? litter.otherParent : currentAnimal}
                                    label={t('animalDetail.offspringSection.father')}
                                    onViewAnimal={onViewAnimal}
                                />
                            )}
                            
                            {/* Mother Card */}
                            {(litter.damId_public || litter.otherParentType === 'dam') && (
                                <ParentMiniCard 
                                    parent={litter.otherParentType === 'dam' ? litter.otherParent : currentAnimal}
                                    label={t('animalDetail.offspringSection.mother')}
                                    onViewAnimal={onViewAnimal}
                                />
                            )}
                        </div>

                        {/* Litter Info - Centered */}
                        <div className="flex justify-center mb-4">
                            <div className="bg-gray-50 dark:bg-dark-surface rounded-lg px-4 py-2 border border-gray-200 dark:border-dark-border inline-block">
                                {litter.litter_id_public && (
                                    <p className="text-xs font-mono bg-gray-300 text-gray-800 dark:text-dark-text px-2 py-1 rounded mb-2 text-center">
                                        {litter.litter_id_public}
                                    </p>
                                )}
                                {litter.litterName && (
                                    <p className="text-sm font-semibold text-gray-800 dark:text-dark-text text-center mb-1">
                                        {litter.litterName}
                                    </p>
                                )}
                                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-dark-text-secondary">
                                    <span>{t('animalDetail.offspringSection.birthDate', { date: formatDate(litter.birthDate) })}</span>
                                    {litter.numberBorn && (
                                        <>
                                            <span></span>
                                            <span>{litter.numberBorn} {t('audit.animalDetail.born')}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Offspring Animals */}
                        {litter.offspring && litter.offspring.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                {litter.offspring.map((animal) => (
                                    <div
                                        key={animal.id_public}
                                        onClick={() => onViewAnimal && onViewAnimal(animal)}
                                        className="relative bg-white dark:bg-dark-card-bg rounded-lg shadow-sm h-52 flex flex-col items-center overflow-hidden cursor-pointer hover:shadow-md transition border border-gray-300 dark:border-dark-border pt-2"
                                    >
                                        {/* Birthdate top-left */}
                                        {animal.birthDate && (
                                            <div className="absolute top-1.5 left-1.5 text-xs text-gray-600 dark:text-dark-text-secondary bg-white/80 dark:bg-dark-card-bg/80 px-1.5 py-0.5 rounded">
                                                {formatDate(animal.birthDate)}
                                            </div>
                                        )}

                                        {/* Gender badge top-right */}
                                        {animal.gender && (
                                            <div className="absolute top-1.5 right-1.5">
                                                {animal.gender === 'Male' 
                                                    ? <Mars size={14} strokeWidth={2.5} className="text-primary" /> 
                                                    : <Venus size={14} strokeWidth={2.5} className="text-accent" />
                                                }
                                            </div>
                                        )}

                                        {/* Profile image */}
                                        <div className="flex-1 flex items-center justify-center w-full px-2 mt-1">
                                            {animal.imageUrl || animal.photoUrl ? (
                                                <img 
                                                    src={animal.imageUrl || animal.photoUrl} 
                                                    alt={animal.name} 
                                                    className="w-20 h-20 object-cover rounded-md" 
                                                />
                                            ) : (
                                                <div className="w-20 h-20 bg-gray-100 dark:bg-dark-surface rounded-md flex items-center justify-center text-gray-400 dark:text-dark-text-muted">
                                                    <Cat size={32} />
                                                </div>
                                            )}
                                        </div>
                                        
                                        {/* Icon row - only show if authenticated (local view) */}
                                        {authToken && (
                                            <div className="w-full flex justify-center items-center space-x-2 py-1">
                                                {animal.isOwned ? (
                                                    <Heart size={12} className="text-black" />
                                                ) : (
                                                    <Heart size={12} className="text-black" stroke="currentColor" fill="none" />
                                                )}
                                                {(animal.isDisplay !== undefined ? animal.isDisplay : true) ? (
                                                    <Eye size={12} className="text-black" />
                                                ) : (
                                                    <EyeOff size={12} className="text-black" />
                                                )}
                                                {animal.isInMating && <Hourglass size={12} className="text-black" />}
                                                {animal.isPregnant && <ScanHeart size={12} className="text-black" />}
                                                {animal.isNursing && <Droplet size={12} className="text-black" />}
                                            </div>
                                        )}
                                        
                                        {/* Name */}
                                        <div className="w-full text-center px-2 pb-1">
                                            <div className="text-sm font-semibold text-gray-800 dark:text-dark-text truncate">
                                                {formatAnimalDisplayName(animal)}
                                            </div>
                                        </div>

                                        {/* ID bottom-right */}
                                        <div className="w-full px-2 pb-2 flex justify-end">
                                            <div className="text-xs text-gray-500 dark:text-dark-text-muted">{animal.id_public}</div>
                                        </div>
                                        
                                        {/* Status bar */}
                                        <div className="w-full bg-gray-100 dark:bg-dark-surface py-1 text-center border-t border-gray-300 dark:border-dark-border mt-auto">
                                            <div className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{animal.status ? getLocalizedAnimalStatus(animal.status, t) : t('animalDetail.offspringSection.unknownStatus')}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500 dark:text-dark-text-muted italic">{t('animalDetail.offspringSection.noneInLitter')}</p>
                        )}
                    </div>
                ))}
                </div>
            )}
        </div>
    );
};
