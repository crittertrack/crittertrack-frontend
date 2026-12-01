import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import apiClient from '../../utils/apiClient';
import { Loader2, ScrollText, Mars, Venus } from 'lucide-react';
import { PedigreeChart } from '../AnimalForm';
import DirectParentTree from '../FamilyTree/DirectParentTree';
import { formatDate } from '../../utils/dateFormatter';
import { AnimalNameWithFlag, formatAnimalDisplayName } from '../../utils/animalDisplayName';

export const PedigreeTabContent = ({ animal, API_BASE_URL, authToken, onViewAnimal }) => {
    const { t } = useTranslation();
    const [generations, setGenerations] = useState(4); // Default to 4 generations for inline view
    const [isVerticalView, setIsVerticalView] = useState(false); // Default to horizontal
    const [mpLoading, setMpLoading] = useState(false); // State for manual pedigree data loading
    const [mpEnrichedData, setMpEnrichedData] = useState(null); // Enriched manual pedigree data
    const [showHorizCert, setShowHorizCert] = useState(false);
    const [showVertCert, setShowVertCert] = useState(false);
    const [showFamilyTree, setShowFamilyTree] = useState(false);
    const [treeFocusId, setTreeFocusId] = useState(animal.id_public);
    // Track the animal to navigate to when clicking nodes in DirectParentTree
    const [navigateAnimalId, setNavigateAnimalId] = useState(null);

    // Wrapper for onViewAnimal that coordinates opening AnimalModalV2 with Pedigree tab
    // and keeping the DirectParentTree in sync with the new focus animal
    const handleViewAnimal = (clickedAnimal) => {
        // Open AnimalModalV2 for the clicked animal and ensure Pedigree tab is selected
        // Pass true as second argument to indicate this is from DirectParentTree navigation
        // This sets animalToView in the hook, which AnimalModalV2 reads
        onViewAnimal?.(clickedAnimal, true);
        // Update DirectParentTree focus to the clicked animal ID
        // This causes the tree to re-fetch with the new focusAnimalId, keeping it in sync
        setTreeFocusId(clickedAnimal.id_public);
        // Store the navigated animal ID for tracking
        setNavigateAnimalId(clickedAnimal.id_public);
        // Ensure the DirectParentTree modal is shown with the new focus animal as root
        // and AnimalModalV2 stays open showing the new root animal
        setShowFamilyTree(true);
    };

    useEffect(() => {
        if (!animal?.id_public) return;

        let cancelled = false;
        setMpLoading(true);

        const fetchAncestry = async () => {
            const manual = animal?.manualPedigree || {};
            
            const toSlot = (a) => {
                if (!a) return null;
                const variety = ['color','coat','earset','markings'].map(k => a[k]).filter(Boolean).join(' ');
                return { 
                    mode: 'ctc', 
                    ctcId: a.id_public || '', 
                    prefix: a.prefix || '', 
                    name: a.name || '', 
                    suffix: a.suffix || '', 
                    variety, 
                    genCode: a.geneticCode || '', 
                    birthDate: a.birthDate ? String(a.birthDate).slice(0,10) : '', 
                    deceasedDate: a.deceasedDate ? String(a.deceasedDate).slice(0,10) : '', 
                    breederName: a.breederName || a.manualBreederName || '', 
                    gender: a.gender || '', 
                    imageUrl: a.imageUrl || a.photoUrl || '', 
                    notes: '' 
                };
            };

            const fetchOne = async (id) => {
                if (!id) return null;
                try {
                    const r = await apiClient.get(`/animals/any/${encodeURIComponent(id)}`);
                    return r.data || null;
                } catch {
                    return null;
                }
            };

            // Fetch up to 3 generations
            const [sire, dam] = await Promise.all([
                fetchOne(animal?.sireId_public),
                fetchOne(animal?.damId_public),
            ]);
            if (cancelled) return;

            const [ss, sd, ds, dd] = await Promise.all([
                fetchOne(sire?.sireId_public),
                fetchOne(sire?.damId_public),
                fetchOne(dam?.sireId_public),
                fetchOne(dam?.damId_public),
            ]);
            if (cancelled) return;

            const [sss, ssd, sds, sdd, dss, dsd, dds, ddd] = await Promise.all([
                fetchOne(ss?.sireId_public), fetchOne(ss?.damId_public),
                fetchOne(sd?.sireId_public), fetchOne(sd?.damId_public),
                fetchOne(ds?.sireId_public), fetchOne(ds?.damId_public),
                fetchOne(dd?.sireId_public), fetchOne(dd?.damId_public),
            ]);
            if (cancelled) return;

            const seeded = {
                ...(sire && { sire: toSlot(sire) }), ...(dam && { dam: toSlot(dam) }),
                ...(ss && { sireSire: toSlot(ss) }), ...(sd && { sireDam: toSlot(sd) }),
                ...(ds && { damSire: toSlot(ds) }), ...(dd && { damDam: toSlot(dd) }),
                ...(sss && { sireSireSire: toSlot(sss) }), ...(ssd && { sireSireDam: toSlot(ssd) }),
                ...(sds && { sireDamSire: toSlot(sds) }), ...(sdd && { sireDamDam: toSlot(sdd) }),
                ...(dss && { damSireSire: toSlot(dss) }), ...(dsd && { damSireDam: toSlot(dsd) }),
                ...(dds && { damDamSire: toSlot(dds) }), ...(ddd && { damDamDam: toSlot(ddd) }),
            };

            const merged = { ...manual, ...seeded };

            if (!cancelled) {
                setMpEnrichedData(merged);
                setMpLoading(false);
            }
        };

        fetchAncestry();

        return () => { cancelled = true; };
    }, [animal, API_BASE_URL, authToken]);

    if (mpLoading) {
        return (
            <div className="flex items-center justify-center h-64 bg-gray-50 dark:bg-dark-surface rounded-lg">
                <div className="flex items-center gap-2 text-gray-400 dark:text-dark-text-muted">
                    <Loader2 size={18} className="animate-spin" />
                    <span className="text-sm">{t('animalDetail.pedigree.loadingAncestry')}</span>
                </div>
            </div>
        );
    }

    const emptySlot = () => ({ mode: 'manual', ctcId: '', prefix: '', name: '', suffix: '', variety: '', genCode: '', birthDate: '', breederName: '', gender: '', imageUrl: '', notes: '' });
    const getSlot = (slotKey) => mpEnrichedData?.[slotKey] || animal?.manualPedigree?.[slotKey] || emptySlot();

    const renderSlot = (slotKey, label) => {
        const d = getSlot(slotKey);
        const hasData = d && (d.ctcId || Object.entries(d).some(([fk, v]) => fk !== 'mode' && v && String(v).trim()));
        const fullName = formatAnimalDisplayName(d);
        const slotGender = (slotKey === 'sire' || slotKey.endsWith('Sire')) ? 'Male' : 'Female';
        const isSire = slotGender === 'Male';
        const GIcon = isSire ? Mars : Venus;
        const gColor = isSire ? 'text-blue-400' : 'text-pink-400';
        const handleSlotClick = d.ctcId && onViewAnimal ? async () => {
            try {
                const res = await apiClient.get(`/animals/any/${encodeURIComponent(d.ctcId)}`);
                if (res.data) onViewAnimal(res.data);
            } catch { /* not accessible */ }
        } : undefined;
        return (
            <div key={slotKey} onClick={handleSlotClick} className={`rounded-lg border-2 p-3 h-full relative ${handleSlotClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} ${hasData ? (isSire ? 'border-blue-200 dark:border-blue-700/60 bg-blue-50/40 dark:bg-blue-900/20' : 'border-pink-200 dark:border-pink-700/60 bg-pink-50/40 dark:bg-pink-900/20') : 'border-dashed border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-surface'}`}>
                <div className={`flex items-center gap-1 mb-1.5 ${isSire ? 'text-blue-400' : 'text-pink-400'}`}>
                    <GIcon size={11} className={`flex-shrink-0 ${gColor}`} />
                    <p className="text-[10px] font-bold uppercase tracking-widest">{label}</p>
                </div>
                {hasData ? (
                    <div className="flex gap-2.5">
                        {d.imageUrl && <img src={d.imageUrl} alt={fullName} className="w-10 h-10 sm:w-16 sm:h-16 rounded-lg object-cover flex-shrink-0 border border-gray-200 dark:border-dark-border self-start" />}
                        <div className="flex-1 min-w-0 space-y-0.5 pb-4">
                            {fullName && (
                                <div className="w-full text-left text-[10px] sm:text-xs font-semibold text-gray-800 dark:text-dark-text leading-tight">
                                    <AnimalNameWithFlag
                                        animal={d}
                                        wrapperClassName="inline-flex max-w-full items-start justify-start gap-1 text-left"
                                        wrapperStyle={{ display: 'inline-flex', alignItems: 'flex-start', justifyContent: 'flex-start', gap: '0.25rem', textAlign: 'left' }}
                                        textClassName="leading-tight"
                                        flagClassName="inline-block h-3.5 w-5 shrink-0 align-middle rounded-sm border border-slate-200 dark:border-slate-700 overflow-hidden mt-[1px]"
                                    />
                                </div>
                            )}
                            {d.variety && <p className="text-[9px] sm:text-[11px] text-gray-500 dark:text-dark-text-muted">{d.variety}</p>}
                            {d.genCode && <p className="text-[9px] sm:text-[11px] font-mono text-indigo-600 dark:text-indigo-400">{d.genCode}</p>}
                            {d.birthDate && <p className="text-[9px] sm:text-[11px] text-gray-400 dark:text-dark-text-muted">{formatDate(d.birthDate)}</p>}
                            {d.deceasedDate && <p className="text-[9px] sm:text-[11px] text-red-600 dark:text-red-400 font-semibold">† {formatDate(d.deceasedDate)}</p>}
                            {d.breederName && <p className="text-[9px] sm:text-[11px] text-gray-500 dark:text-dark-text-muted italic">{d.breederName}</p>}
                        </div>
                    </div>
                ) : (
                    <div className="flex gap-2.5">
                        <div className="flex-1 min-w-0 space-y-0.5 pb-4">
                            <p className="text-[11px] text-gray-300 dark:text-dark-border italic">•</p>
                        </div>
                    </div>
                )}
                {d.ctcId && <p className="absolute bottom-1.5 right-2 text-[10px] font-mono text-gray-800 dark:text-dark-text">{d.ctcId}</p>}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 flex-wrap">
                <button onClick={() => setShowHorizCert(true)} className="px-4 py-2 text-sm rounded-lg bg-primary dark:bg-dark-primary text-black border border-primary/40 hover:bg-primary/90 transition flex items-center gap-1.5 font-semibold shadow-sm">
                    <ScrollText size={16} /> {t('animalDetail.pedigree.openHorizontalCertificate')}
                </button>
                <button onClick={() => setShowVertCert(true)} className="px-4 py-2 text-sm rounded-lg bg-accent hover:bg-accent/90 text-white border border-accent/40 transition flex items-center gap-1.5 font-semibold shadow-sm">
                    <ScrollText size={16} /> {t('animalDetail.pedigree.openVerticalCertificate')}
                </button>
                <button onClick={() => setShowFamilyTree(true)} className="px-4 py-2 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-400 transition flex items-center gap-1.5 font-semibold shadow-sm">
                    <ScrollText size={16} /> {t('animalDetail.pedigree.openFamilyTree')}
                </button>
                </div>
            {showHorizCert && <PedigreeChart animalId={animal.id_public} API_BASE_URL={API_BASE_URL} authToken={authToken} onClose={() => setShowHorizCert(false)} manualData={mpEnrichedData} onViewAnimal={onViewAnimal} />}
            {showVertCert && <PedigreeChart vertical animalId={animal.id_public} API_BASE_URL={API_BASE_URL} authToken={authToken} onClose={() => setShowVertCert(false)} manualData={mpEnrichedData} onViewAnimal={onViewAnimal} />}
            {showFamilyTree && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-dark-surface rounded-xl w-full max-w-6xl h-[80vh] relative overflow-auto">
                        {/* Zero-height sticky row keeps the Close button pinned to the top-right
                            without pushing the tree down. */}
                        <div className="sticky top-2 z-20 h-0 flex justify-end pr-2">
                            <button onClick={() => { setShowFamilyTree(false); setTreeFocusId(animal.id_public); }} className="px-3 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300">{t('animalDetail.pedigree.close')}</button>
                        </div>
                        <DirectParentTree focusAnimalId={treeFocusId} authToken={authToken} onNodeClick={setTreeFocusId} onViewAnimal={handleViewAnimal} />
                    </div>
                </div>
            )}
            <div className="mt-6 space-y-4">
                <div>
                    <p className="text-sm font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wider mb-2">{t('animalDetail.pedigree.parentsGen1')}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {renderSlot('sire', t('animalDetail.pedigree.sire'))}
                        {renderSlot('dam', t('animalDetail.pedigree.dam'))}
                    </div>
                </div>
                <div>
                    <p className="text-sm font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wider mb-2">{t('animalDetail.pedigree.grandparentsGen2')}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        {renderSlot('sireSire', t('animalDetail.pedigree.paternalGrandsire'))}
                        {renderSlot('sireDam', t('animalDetail.pedigree.paternalGranddam'))}
                        {renderSlot('damSire', t('animalDetail.pedigree.maternalGrandsire'))}
                        {renderSlot('damDam', t('animalDetail.pedigree.maternalGranddam'))}
                    </div>
                </div>
                <div>
                    <p className="text-sm font-semibold text-gray-500 dark:text-dark-text-muted uppercase tracking-wider mb-2">{t('animalDetail.pedigree.greatGrandparentsGen3')}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                            {renderSlot('sireSireSire', t('animalDetail.pedigree.pgsGreatGrandsire'))}
                            {renderSlot('sireDamSire', t('animalDetail.pedigree.pgdGreatGrandsire'))}
                            {renderSlot('damSireSire', t('animalDetail.pedigree.mgsGreatGrandsire'))}
                            {renderSlot('damDamSire', t('animalDetail.pedigree.mgdGreatGrandsire'))}
                            {renderSlot('sireSireDam', t('animalDetail.pedigree.pgsGreatGranddam'))}
                            {renderSlot('sireDamDam', t('animalDetail.pedigree.pgdGreatGranddam'))}
                            {renderSlot('damSireDam', t('animalDetail.pedigree.mgsGreatGranddam'))}
                            {renderSlot('damDamDam', t('animalDetail.pedigree.mgdGreatGranddam'))}
                    </div>
                </div>
            </div>
        </div>
    );
};