import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Search, ShieldAlert, Stethoscope, Check, AlertTriangle } from 'lucide-react';
import DatePicker from '../DatePicker';

export const QUARANTINE_TYPES = [
    { value: 'Preventive - New Arrival', translationKey: 'newArrival' },
    { value: 'Preventive - Intake', translationKey: 'intake' },
    { value: 'Medical - Illness/URI', translationKey: 'illness' },
    { value: 'Medical - Contagious Disease', translationKey: 'contagiousDisease' },
    { value: 'Medical - Recovery', translationKey: 'recovery' },
    { value: 'Behavioral - Aggression', translationKey: 'aggression' },
    { value: 'Behavioral - Fear/Stress', translationKey: 'fearStress' },
    { value: 'Other', translationKey: 'other' },
];

const getAnimalDisplayName = (a, t) => [a.prefix, a.name, a.suffix].filter(Boolean).join(' ') || a.id_public || t('health.unknownAnimal');

const todayStr = () => new Date().toISOString().substring(0, 10);

const defaultDetails = (type) => ({
    status: type === 'quarantine' ? 'Quarantine' : 'Treatment',
    type: '', reason: '', startDate: todayStr(), endDate: '',
});

const defaultMedication = () => ({ name: '', dose: '', reason: '', notes: '', startDate: todayStr(), stopDate: '', intervalValue: '', intervalUnit: 'hours' });

// Bulk-assigns a quarantine/isolation or treatment period to one or more animals at once,
// mirroring the per-animal fields/logic in AnimalFormModalV2's Health tab.
const AssignHealthStatusModal = ({ isOpen, onClose, animals, onSubmit, saving }) => {
    const { t } = useTranslation();
    const [statusType, setStatusType] = useState('quarantine'); // 'quarantine' | 'treatment'
    const [search, setSearch] = useState('');
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [details, setDetails] = useState(defaultDetails('quarantine'));
    // Active medications are what actually make an animal "under treatment" (see healthNeedsAttentionList),
    // so treatment assignments can optionally record one alongside the treatment period itself.
    const [medication, setMedication] = useState(defaultMedication());

    const filteredAnimals = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return animals;
        return animals.filter(a =>
            getAnimalDisplayName(a, t).toLowerCase().includes(q) ||
            (a.id_public || '').toLowerCase().includes(q)
        );
    }, [animals, search, t]);

    if (!isOpen) return null;

    const toggleType = (type) => {
        setStatusType(type);
        setDetails(defaultDetails(type));
        setMedication(defaultMedication());
    };

    const toggleAnimal = (id_public) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id_public)) next.delete(id_public); else next.add(id_public);
            return next;
        });
    };

    const selectAllFiltered = () => setSelectedIds(new Set(filteredAnimals.map(a => a.id_public)));
    const clearSelection = () => setSelectedIds(new Set());

    const handleDetailChange = (e) => {
        const { name, value } = e.target;
        setDetails(prev => ({ ...prev, [name]: value }));
    };

    const handleMedicationChange = (e) => {
        const { name, value } = e.target;
        setMedication(prev => ({ ...prev, [name]: value }));
    };

    const resetState = () => {
        setSearch('');
        setSelectedIds(new Set());
        setStatusType('quarantine');
        setDetails(defaultDetails('quarantine'));
        setMedication(defaultMedication());
    };

    const handleClose = () => {
        resetState();
        onClose();
    };

    const canSubmit = selectedIds.size > 0 && !saving &&
        (statusType === 'quarantine' ? !!details.startDate : (medication.name.trim() && !!medication.startDate));

    const handleSubmit = async () => {
        if (!canSubmit) return;
        const medicationToSubmit = statusType === 'treatment' ? medication : null;
        await onSubmit([...selectedIds], statusType, statusType === 'quarantine' ? details : null, medicationToSubmit);
        resetState();
    };

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60" onClick={handleClose}>
            <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 sm:p-6 pb-4 border-b dark:border-dark-text-muted">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-dark-text flex items-center gap-2">
                        <ShieldAlert size={20} className="text-orange-600" /> {t('health.assignTitle', { quarantine: t('animalList.quarantine'), treatment: t('animalList.treatment') })}
                    </h3>
                    <button onClick={handleClose} aria-label={t('health.cancel')} className="text-gray-400 hover:text-gray-600 dark:hover:text-dark-text"><X size={20} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => toggleType('quarantine')}
                            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-sm font-semibold transition ${statusType === 'quarantine' ? 'bg-orange-100 border-orange-400 text-orange-800' : 'border-gray-200 dark:border-dark-text-muted text-gray-500 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'}`}
                        >
                            <ShieldAlert size={15} /> {t('animalList.quarantine')}
                        </button>
                        <button
                            type="button"
                            onClick={() => toggleType('treatment')}
                            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-sm font-semibold transition ${statusType === 'treatment' ? 'bg-red-100 border-red-400 text-red-800' : 'border-gray-200 dark:border-dark-text-muted text-gray-500 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover'}`}
                        >
                            <Stethoscope size={15} /> {t('animalList.treatment')}
                        </button>
                    </div>

                    {statusType === 'quarantine' ? (
                        <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg border border-gray-200 dark:border-dark-text-muted p-3 space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalList.status')}</label>
                                    <select name="status" value={details.status} onChange={handleDetailChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-md bg-white dark:bg-dark-card-bg dark:text-dark-text">
                                        <option value="Quarantine">{t('animalList.quarantine')}</option>
                                        <option value="Isolation">{t('health.isolation')}</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.typeReason')}</label>
                                    <select name="type" value={details.type} onChange={handleDetailChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-md bg-white dark:bg-dark-card-bg dark:text-dark-text">
                                        <option value="">{t('health.selectType')}</option>
                                        {QUARANTINE_TYPES.map(type => <option key={type.value} value={type.value}>{t(`health.quarantineTypes.${type.translationKey}`)}</option>)}
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.additionalNotes')}</label>
                                    <input type="text" name="reason" value={details.reason} onChange={handleDetailChange} placeholder={t('health.additionalNotesPlaceholder')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-md bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.startDate')} <span className="text-red-500">*</span></label>
                                    <DatePicker name="startDate" value={details.startDate} onChange={handleDetailChange} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.endDateOptional')}</label>
                                    <DatePicker name="endDate" value={details.endDate} onChange={handleDetailChange} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg border border-gray-200 dark:border-dark-text-muted p-3 space-y-3">
                            <div className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-md p-2">
                                <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
                                <span>{t('health.treatmentDefinition')}</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.name')}</label>
                                    <input type="text" name="name" value={medication.name} onChange={handleMedicationChange} placeholder={t('health.medicationNamePlaceholder')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-md bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.dose')}</label>
                                    <input type="text" name="dose" value={medication.dose} onChange={handleMedicationChange} placeholder={t('health.dosePlaceholder')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-md bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.reason')}</label>
                                    <input type="text" name="reason" value={medication.reason} onChange={handleMedicationChange} placeholder={t('health.reasonPlaceholder')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-md bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.startDate')} <span className="text-red-500">*</span></label>
                                    <DatePicker name="startDate" value={medication.startDate} onChange={handleMedicationChange} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.stopDate')}</label>
                                    <DatePicker name="stopDate" value={medication.stopDate} onChange={handleMedicationChange} className="mt-1 block w-full py-1.5 px-2 text-sm" />
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.doseInterval')}</label>
                                        <input type="number" min="0" name="intervalValue" value={medication.intervalValue} onChange={handleMedicationChange} placeholder={t('health.intervalValuePlaceholder')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-md bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                    </div>
                                    <div className="flex-1">
                                        <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.unit')}</label>
                                        <select name="intervalUnit" value={medication.intervalUnit} onChange={handleMedicationChange} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-md bg-white dark:bg-dark-card-bg dark:text-dark-text">
                                            <option value="hours">{t('health.intervalHours')}</option>
                                            <option value="days">{t('health.intervalDays')}</option>
                                            <option value="weeks">{t('health.intervalWeeks')}</option>
                                            <option value="months">{t('health.intervalMonths')}</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 dark:text-dark-text-secondary">{t('health.medicationNotes')}</label>
                                    <input type="text" name="notes" value={medication.notes} onChange={handleMedicationChange} placeholder={t('health.medicationNotesPlaceholder')} className="mt-1 block w-full py-1.5 px-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-md bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                </div>
                            </div>
                        </div>
                    )}

                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <label className="text-xs font-medium text-gray-700 dark:text-dark-text-secondary">
                                {t('health.animalsSelected', { count: selectedIds.size })}
                            </label>
                            <div className="flex items-center gap-2 text-xs">
                                <button type="button" onClick={selectAllFiltered} className="text-primary-dark hover:underline">{t('health.selectAll')}{search ? ` ${t('health.filtered')}` : ''}</button>
                                <span className="text-gray-300">|</span>
                                <button type="button" onClick={clearSelection} className="text-gray-500 hover:underline">{t('health.clear')}</button>
                            </div>
                        </div>
                        <div className="relative mb-2">
                            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={t('health.searchAnimals')}
                                className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-300 dark:border-dark-text-muted rounded-md bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted"
                            />
                        </div>
                        <div className="border border-gray-200 dark:border-dark-text-muted rounded-lg max-h-56 overflow-y-auto divide-y divide-gray-100 dark:divide-dark-text-muted">
                            {filteredAnimals.length === 0 && (
                                <div className="p-3 text-sm text-gray-400 text-center">{t('health.noAnimalsFound')}</div>
                            )}
                            {filteredAnimals.map(a => {
                                const checked = selectedIds.has(a.id_public);
                                return (
                                    <label key={a.id_public} className={`flex items-center gap-2 px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-surface-hover ${checked ? 'bg-primary/5' : ''}`}>
                                        <input type="checkbox" checked={checked} onChange={() => toggleAnimal(a.id_public)} className="rounded border-gray-300 dark:border-dark-text-muted" />
                                        <span className="flex-1 truncate dark:text-dark-text">{getAnimalDisplayName(a, t)}</span>
                                        <span className="text-xs text-gray-400 dark:text-dark-text-muted">{a.id_public}</span>
                                        {a.isQuarantine && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-700">{t('animalList.quarantine')}</span>}
                                        {a.isInTreatment && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-red-100 text-red-700">{t('animalList.treatment')}</span>}
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-2 p-4 sm:p-6 pt-4 border-t dark:border-dark-text-muted">
                    <button onClick={handleClose} className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-dark-text-secondary hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded-lg">{t('health.cancel')}</button>
                    <button
                        onClick={handleSubmit}
                        disabled={!canSubmit}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
                    >
                        <Check size={15} /> {saving ? t('health.assigning') : selectedIds.size ? t('health.assignToAnimal', { count: selectedIds.size }) : t('health.assignToAnimals')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AssignHealthStatusModal;
