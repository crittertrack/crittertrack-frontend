import React, { useRef, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Home, Trash2, Save, Loader2, Search, Package, RefreshCw, Wrench, Settings, Utensils, Info } from 'lucide-react';
import { SpeciesPickerModal } from './Modals/SpeciesModals';
import { ENCLOSURE_PURPOSE_OPTIONS } from '../utils/enclosurePurpose';
import { getLocalizedSpeciesName } from '../utils/speciesUtils';

const EnclosureModal = ({
    isOpen,
    onClose,
    enclosureFormData,
    setNewEnclosureForm,
    editingEnclosureId,
    setEditingEnclosureId,
    handleSaveEnclosure,
    handleDeleteEnclosure,
    enclosureSaving,
    enclosureImageFile,
    setEnclosureImageFile,
    enclosureImagePreview,
    setEnclosureImagePreview,
    newEnclosureTag,
    setNewEnclosureTag,
    handleEnclosureTagAdd,
    handleEnclosureTagRemove,
    handleEnclosureSpeciesLabelAdd,
    handleEnclosureSpeciesLabelRemove,
    newCleaningTaskName,
    setNewCleaningTaskName,
    newCleaningTaskFreq,
    setNewCleaningTaskFreq,
    API_BASE_URL,
    authToken,
    locations = [],
    onManageLocations,
    showModalMessage,
    speciesOptions = [],
    supplies = [],
}) => {
    const { t } = useTranslation();
    const modalRef = useRef(null);
    const [isSpeciesModalOpen, setIsSpeciesModalOpen] = useState(false);
    const [newCleaningTaskFreqUnit, setNewCleaningTaskFreqUnit] = useState('days');
    const [newCleaningTaskType, setNewCleaningTaskType] = useState('Cleaning');
    const [newCleaningTaskNotes, setNewCleaningTaskNotes] = useState('');
    const [newCleaningTaskSupplies, setNewCleaningTaskSupplies] = useState([]); // [{ supplyId, quantity }]

    const TASK_TYPE_STYLES = {
        Cleaning: { icon: <Wrench size={11} />, color: 'text-amber-700' },
        Maintenance: { icon: <Settings size={11} />, color: 'text-orange-700' },
        Feeding: { icon: <Utensils size={11} />, color: 'text-red-700' },
        Other: { icon: <Info size={11} />, color: 'text-gray-600' },
    };

    if (!isOpen) return null;

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setEnclosureImageFile(file);
            setEnclosureImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSelectSpecies = (speciesName) => {
        handleEnclosureSpeciesLabelAdd(speciesName);
        setIsSpeciesModalOpen(false);
    };

    const handleAddSupplyToTask = (supply) => {
        if (!newCleaningTaskSupplies.find(s => s.supplyId === supply._id)) {
            setNewCleaningTaskSupplies([...newCleaningTaskSupplies, { supplyId: supply._id, supplyName: supply.name, quantity: 1, unit: supply.unit || '' }]);
        }
    };

    const handleRemoveSupplyFromTask = (supplyId) => {
        setNewCleaningTaskSupplies(newCleaningTaskSupplies.filter(s => s.supplyId !== supplyId));
    };
    const handleSupplyQuantityChange = (supplyId, quantity) => {
        setNewCleaningTaskSupplies(newCleaningTaskSupplies.map(s => s.supplyId === supplyId ? { ...s, quantity: quantity === '' ? '' : Number(quantity) } : s));
    };
    const handleSupplyUnitChange = (supplyId, unit) => {
        setNewCleaningTaskSupplies(newCleaningTaskSupplies.map(s => s.supplyId === supplyId ? { ...s, unit } : s));
    };
    const handleExistingTaskSupplyChange = (taskIndex, supplyIndex, field, value) => {
        setNewEnclosureForm(previous => ({
            ...previous,
            cleaningTasks: (previous.cleaningTasks || []).map((task, index) => index === taskIndex
                ? {
                    ...task,
                    assignedSupplies: (task.assignedSupplies || []).map((supply, index) => index === supplyIndex
                        ? { ...supply, [field]: field === 'quantity' ? (value === '' ? '' : Number(value)) : value }
                        : supply),
                }
                : task),
        }));
    };

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60">
            <div ref={modalRef} className="bg-white dark:bg-dark-card-bg border border-transparent dark:border-dark-text-muted rounded-lg shadow-xl p-4 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-3 pb-3 border-b dark:border-dark-text-muted">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{t(editingEnclosureId ? 'enclosures.form.editTitle' : 'enclosures.form.addTitle')}</h3>
                    <button onClick={onClose} aria-label={t('enclosures.form.cancel')} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-dark-surface-hover"><X size={20} /></button>
                </div>
                <div className="space-y-4">
                    <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.image')}</label>
                        <div className="flex items-center gap-4">
                            <div className="w-24 h-24 bg-gray-200 dark:bg-dark-card-bg rounded-lg flex items-center justify-center overflow-hidden border border-gray-300 dark:border-dark-text-muted">
                                {enclosureImagePreview ? (
                                    <img src={enclosureImagePreview} alt={t('enclosures.enclosure')} className="w-full h-full object-cover" />
                                ) : (
                                    <Home size={48} className="text-gray-400 dark:text-dark-text-muted" />
                                )}
                            </div>
                            <div className="flex flex-col gap-2">
                                <input type="file" id="enclosure-image-upload" accept="image/*" onChange={handleImageChange} className="hidden" />
                                <label htmlFor="enclosure-image-upload" className="cursor-pointer bg-white dark:bg-dark-card-bg text-xs font-semibold text-blue-600 dark:text-blue-300 px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-dark-surface-hover">
                                    {t('enclosures.form.chooseImage')}
                                </label>
                                {(enclosureImagePreview || enclosureFormData.imageUrl) && (
                                    <button onClick={() => { setEnclosureImageFile(null); setEnclosureImagePreview(null); setNewEnclosureForm(p => ({ ...p, imageUrl: '' })); }} className="text-xs text-red-500 hover:text-red-700">
                                        {t('enclosures.form.removeImage')}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="sm:col-span-2 pt-2">
                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text border-b dark:border-dark-text-muted pb-1 mb-2">{t('enclosures.form.general')}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.name')}</label>
                                <input type="text" value={enclosureFormData.name} onChange={e => setNewEnclosureForm(p => ({ ...p, name: e.target.value }))} placeholder={t('enclosures.form.nameExample')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.type')}</label>
                                <input type="text" value={enclosureFormData.enclosureType} onChange={e => setNewEnclosureForm(p => ({ ...p, enclosureType: e.target.value }))} placeholder={t('enclosures.form.typeExample')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.purpose')}</label>
                                <select
                                    value={enclosureFormData.purpose || 'general'}
                                    onChange={e => setNewEnclosureForm(p => ({ ...p, purpose: e.target.value }))}
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text">
                                    {ENCLOSURE_PURPOSE_OPTIONS.map(o => (
                                        <option key={o.value} value={o.value}>{t(`enclosures.purposes.${o.value}`)}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.purposeDescription')}</label>
                                <input type="text" value={enclosureFormData.purposeDescription || ''} onChange={e => setNewEnclosureForm(p => ({ ...p, purposeDescription: e.target.value }))} placeholder={t('enclosures.form.purposeDescriptionExample')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.building')}</label>
                                <div className="flex items-center gap-2">
                                    <select
                                        value={enclosureFormData.buildingId || ''}
                                        onChange={e => setNewEnclosureForm(p => ({ ...p, buildingId: e.target.value, roomId: '' }))}
                                        className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text">
                                        <option value="">{t('enclosures.form.noBuilding')}</option>
                                        {Array.isArray(locations) && locations.filter(l => l.type === 'building').map(building => (
                                            <option key={building._id} value={building._id}>{building.name}</option>
                                        ))}
                                    </select>
                                    <button type="button" onClick={onManageLocations} className="p-2 text-sm bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary dark:border dark:border-dark-text-muted rounded-lg" title={t('enclosures.form.manageLocations')}>...</button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.room')}</label>
                                <select
                                    value={enclosureFormData.roomId || ''}
                                    onChange={e => setNewEnclosureForm(p => ({ ...p, roomId: e.target.value }))}
                                    disabled={!enclosureFormData.buildingId}
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text disabled:bg-gray-100 dark:disabled:bg-dark-surface"
                                >
                                    <option value="">{t('enclosures.form.noRoom')}</option>
                                    {enclosureFormData.buildingId && Array.isArray(locations) && locations
                                        .filter(l => l.type === 'room' && l.parentLocationId === enclosureFormData.buildingId)
                                        .map(room => (
                                            <option key={room._id} value={room._id}>{room.name}</option>
                                        ))
                                    }
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.dimensions')}</label>
                                <div className="grid grid-cols-4 gap-2">
                                    <input type="number" value={enclosureFormData.length} onChange={e => setNewEnclosureForm(p => ({ ...p, length: e.target.value }))} placeholder={t('enclosures.form.length')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                    <input type="number" value={enclosureFormData.width} onChange={e => setNewEnclosureForm(p => ({ ...p, width: e.target.value }))} placeholder={t('enclosures.form.width')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                    <input type="number" value={enclosureFormData.height} onChange={e => setNewEnclosureForm(p => ({ ...p, height: e.target.value }))} placeholder={t('enclosures.form.height')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                    <select
                                        value={enclosureFormData.dimensionsUnit || 'in'}
                                        onChange={e => setNewEnclosureForm(p => ({ ...p, dimensionsUnit: e.target.value }))}
                                        className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text"
                                    >
                                        <option value="in">{t('enclosures.form.units.in')}</option>
                                        <option value="cm">{t('enclosures.form.units.cm')}</option>
                                        <option value="m">{t('enclosures.form.units.m')}</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.capacity')}</label>
                                <input type="number" value={enclosureFormData.capacity} onChange={e => setNewEnclosureForm(p => ({ ...p, capacity: e.target.value }))} placeholder={t('enclosures.form.maxAnimals')} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                            </div>
                        </div>
                    </div>

                    <label className="flex items-start gap-2 rounded-lg border border-blue-200 dark:border-blue-900/50 bg-blue-50/60 dark:bg-blue-900/10 p-3 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={Boolean(enclosureFormData.showDetailsOnPublicProfile)}
                            onChange={e => setNewEnclosureForm(p => ({ ...p, showDetailsOnPublicProfile: e.target.checked }))}
                            className="mt-0.5"
                        />
                        <span>
                            <span className="block text-sm font-medium text-gray-800 dark:text-dark-text">{t('enclosures.form.showPublicDetails')}</span>
                            <span className="block text-xs text-gray-500 dark:text-dark-text-muted mt-0.5">{t('enclosures.form.showPublicDetailsHelp')}</span>
                        </span>
                    </label>

                    <div className="sm:col-span-2 pt-2">
                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text border-b dark:border-dark-text-muted pb-1 mb-2">{t('enclosures.form.environment')}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="grid grid-cols-3 gap-2">
                                <div className="col-span-1">
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.tempMin')}</label>
                                    <input type="number" value={enclosureFormData.tempMin} onChange={e => setNewEnclosureForm(p => ({ ...p, tempMin: e.target.value }))} placeholder={t('enclosures.form.numericExample', { value: 22 })} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                </div>
                                <div className="col-span-1">
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.tempMax')}</label>
                                    <input type="number" value={enclosureFormData.tempMax} onChange={e => setNewEnclosureForm(p => ({ ...p, tempMax: e.target.value }))} placeholder={t('enclosures.form.numericExample', { value: 28 })} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                </div>
                                <div className="col-span-1">
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.unit')}</label>
                                    <select value={enclosureFormData.temperatureUnit || 'C'} onChange={e => setNewEnclosureForm(p => ({ ...p, temperatureUnit: e.target.value }))} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text">
                                        <option value="C">°C</option>
                                        <option value="F">°F</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.humidityMin')}</label>
                                    <input type="number" value={enclosureFormData.humidityMin} onChange={e => setNewEnclosureForm(p => ({ ...p, humidityMin: e.target.value }))} placeholder={t('enclosures.form.numericExample', { value: 40 })} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.humidityMax')}</label>
                                    <input type="number" value={enclosureFormData.humidityMax} onChange={e => setNewEnclosureForm(p => ({ ...p, humidityMax: e.target.value }))} placeholder={t('enclosures.form.numericExample', { value: 60 })} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                </div>
                            </div>
                            <div className="sm:col-span-2">
                                <div className="flex justify-between items-center mb-1">
                                    <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary">{t('enclosures.form.lightsOnOff')}</label>
                                    <div className="flex items-center gap-1 text-xs">
                                        <button type="button" onClick={() => setNewEnclosureForm(p => ({ ...p, lightTimeFormat: '12h' }))} className={`px-2 py-0.5 rounded ${enclosureFormData.lightTimeFormat === '12h' ? 'bg-blue-600 dark:bg-dark-info-blue text-white' : 'bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary dark:border dark:border-dark-text-muted'}`}> {t('enclosures.form.lightTimeFormat_12h')}</button>
                                        <button type="button" onClick={() => setNewEnclosureForm(p => ({ ...p, lightTimeFormat: '24h' }))} className={`px-2 py-0.5 rounded ${enclosureFormData.lightTimeFormat === '24h' ? 'bg-blue-600 dark:bg-dark-info-blue text-white' : 'bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary dark:border dark:border-dark-text-muted'}`}> {t('enclosures.form.lightTimeFormat_24h')}</button>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <input type="time" value={enclosureFormData.lightsOnTime} onChange={e => setNewEnclosureForm(p => ({ ...p, lightsOnTime: e.target.value }))} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text" />
                                    <input type="time" value={enclosureFormData.lightsOffTime} onChange={e => setNewEnclosureForm(p => ({ ...p, lightsOffTime: e.target.value }))} className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.lightingTypes')}</label>
                                <input
                                    type="text"
                                    value={enclosureFormData.lightingType || ''}
                                    onChange={e => setNewEnclosureForm(p => ({ ...p, lightingType: e.target.value }))}
                                    placeholder={t('enclosures.form.lightingExample')}
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.bedding')}</label>
                                <input
                                    type="text"
                                    list="bedding-supplies"
                                    value={enclosureFormData.bedding || ''}
                                    onChange={e => setNewEnclosureForm(p => ({ ...p, bedding: e.target.value }))}
                                    placeholder={t('enclosures.form.beddingExample')}
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted"
                                />
                                <datalist id="bedding-supplies">
                                    {supplies.filter(s => s.category === 'Bedding').map(s => (
                                        <option key={s._id} value={s.name} />
                                    ))}
                                </datalist>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.enrichment')}</label>
                                <textarea value={enclosureFormData.enrichment || ''} onChange={e => setNewEnclosureForm(p => ({ ...p, enrichment: e.target.value }))}
                                    placeholder={t('enclosures.form.enrichmentExample')} rows="2"
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                            </div>
                        </div>
                    </div>

                    <div className="sm:col-span-2 pt-2">
                        <h4 className="text-sm font-semibold text-gray-700 dark:text-dark-text border-b dark:border-dark-text-muted pb-1 mb-2">{t('enclosures.form.details')}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.description')}</label>
                                <input type="text" value={enclosureFormData.notes}
                                    onChange={e => setNewEnclosureForm(p => ({ ...p, notes: e.target.value }))}
                                    placeholder={t('enclosures.form.optionalNotes')}
                                    className="block w-full p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted focus:ring-blue-400 focus:border-blue-400" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.tags')}</label>
                                <div className="flex items-center gap-2">
                                    <input type="text" value={newEnclosureTag} onChange={e => setNewEnclosureTag(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleEnclosureTagAdd()} placeholder={t('enclosures.form.addTag')} className="flex-1 p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                    <button type="button" onClick={handleEnclosureTagAdd} className="px-3 py-2 text-sm bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary dark:border dark:border-dark-text-muted rounded-lg">+</button>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                    {enclosureFormData.tags.map(tag => <span key={tag} className="text-xs bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary dark:border dark:border-dark-text-muted px-2 py-1 rounded-full flex items-center gap-1">{tag} <button type="button" onClick={() => handleEnclosureTagRemove(tag)} className="text-red-400 hover:text-red-600">x</button></span>)}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.suitableSpecies')}</label>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsSpeciesModalOpen(true)}
                                        className="w-full text-left flex-1 p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg text-gray-700 dark:text-dark-text bg-white dark:bg-dark-card-bg hover:bg-gray-50 dark:hover:bg-dark-surface-hover"
                                    >
                                        {enclosureFormData.speciesLabels && enclosureFormData.speciesLabels.length > 0
                                            ? t('enclosures.form.editSpecies', { count: enclosureFormData.speciesLabels.length })
                                            : t('enclosures.form.addSuitableSpecies')}
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                    {enclosureFormData.speciesLabels && enclosureFormData.speciesLabels.map(label => (
                                        <span key={label} className="text-xs bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 px-2 py-1 rounded-full flex items-center gap-1 border border-green-300 dark:border-green-700">
                                            {getLocalizedSpeciesName(label)} <button type="button" onClick={() => handleEnclosureSpeciesLabelRemove(label)} className="text-green-500 hover:text-red-500 transition">x</button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                            {/* Cleaning Tasks */}
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.tasks')}</label>
                                <div className="space-y-2">
                                    {(enclosureFormData.cleaningTasks || []).map((task, idx) => (
                                        <div key={idx} className="bg-white dark:bg-dark-card-bg p-2 rounded-lg border border-gray-200 dark:border-dark-text-muted">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="font-medium text-sm text-gray-800 dark:text-dark-text">{task.taskName}</p>
                                                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-dark-text-muted mt-0.5 flex-wrap">
                                                        {task.type && (() => {
                                                            const type = task.type || 'Other';
                                                            const Icon = TASK_TYPE_STYLES[type]?.icon;
                                                            return (
                                                                <span className="flex items-center gap-1 font-semibold bg-gray-200 dark:bg-dark-card-bg dark:text-dark-text-secondary px-1.5 py-0.5 rounded">
                                                                    {Icon}
                                                                    {t(`enclosures.taskTypes.${type.toLowerCase()}`, { defaultValue: type })}
                                                                </span>
                                                            );
                                                        })()}
                                                        {(task.frequencyDays || task.frequency) && (
                                                            <span className="flex items-center gap-1">
                                                                <RefreshCw size={11} /> {t('enclosures.form.everyFrequency', { count: task.frequencyDays || task.frequency, unit: t(`enclosures.form.${task.frequencyUnit || 'days'}`) })}
                                                            </span>
                                                        )}
                                                        {task.notes && <p className="italic">"{task.notes}"</p>}
                                                    </div>
                                                </div>
                                                <button type="button" onClick={() => setNewEnclosureForm(p => ({ ...p, cleaningTasks: (p.cleaningTasks || []).filter((_, i) => i !== idx) }))} className="text-red-400 hover:text-red-600 p-1" title={t('enclosures.form.remove')}><Trash2 size={14} /></button>
                                            </div>
                                            {task.assignedSupplies && task.assignedSupplies.length > 0 && (
                                                <div className="mt-2 pt-2 border-t border-gray-100 dark:border-dark-text-muted">
                                                    <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary">{t('enclosures.form.supplies')}</p>
                                                    <ul className="text-xs text-gray-600 dark:text-dark-text-secondary mt-1 space-y-0.5">
                                                        {task.assignedSupplies.map((s, supplyIndex) => (
                                                            <li key={s.supplyId || `${s.supplyName}-${supplyIndex}`} className="flex items-center gap-1">
                                                                <Package size={12} />
                                                                <span className="flex-1">{s.supplyName}</span>
                                                                <input type="number" min="0.01" step="any" aria-label={t('enclosures.form.supplyQuantity', { name: s.supplyName })} value={s.quantity ?? 1} onChange={e => handleExistingTaskSupplyChange(idx, supplyIndex, 'quantity', e.target.value)} onBlur={e => handleExistingTaskSupplyChange(idx, supplyIndex, 'quantity', Math.max(0.01, Number(e.target.value) || 1))} className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text" />
                                                                <input type="text" aria-label={t('enclosures.form.supplyUnit', { name: s.supplyName })} placeholder={t('enclosures.form.unit')} value={s.unit || ''} onChange={e => handleExistingTaskSupplyChange(idx, supplyIndex, 'unit', e.target.value)} className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text" />
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div className="bg-gray-100 dark:bg-dark-card-bg p-3 mt-2 rounded-lg border border-gray-200 dark:border-dark-text-muted space-y-2">
                                    <h5 className="text-xs font-bold text-gray-700 dark:text-dark-text">{t('enclosures.form.addNewTask')}</h5>
                                    <select value={newCleaningTaskType} onChange={e => setNewCleaningTaskType(e.target.value)} className="w-full p-1.5 text-xs border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text">
                                        <option value="Cleaning">{t('enclosures.taskTypes.cleaning')}</option>
                                        <option value="Maintenance">{t('enclosures.taskTypes.maintenance')}</option>
                                        <option value="Feeding">{t('enclosures.taskTypes.feeding')}</option>
                                        <option value="Other">{t('enclosures.taskTypes.other')}</option>
                                    </select>
                                    <input type="text" value={newCleaningTaskName} onChange={e => setNewCleaningTaskName(e.target.value)} placeholder={t('enclosures.form.taskNameExample')} className="w-full p-1.5 text-xs border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                    <div className="flex gap-2">
                                        <input type="number" value={newCleaningTaskFreq} onChange={e => setNewCleaningTaskFreq(e.target.value)} placeholder={t('enclosures.form.frequency')} min="1" className="w-20 p-1.5 text-xs border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                        <select value={newCleaningTaskFreqUnit} onChange={e => setNewCleaningTaskFreqUnit(e.target.value)} className="flex-1 p-1.5 text-xs border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text">
                                            <option value="days">{t('enclosures.form.days')}</option>
                                            <option value="weeks">{t('enclosures.form.weeks')}</option>
                                            <option value="months">{t('enclosures.form.months')}</option>
                                        </select>
                                    </div>
                                    <input type="text" value={newCleaningTaskNotes} onChange={e => setNewCleaningTaskNotes(e.target.value)} placeholder={t('enclosures.form.optionalTaskNotes')} className="w-full p-1.5 text-xs border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted" />
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">{t('enclosures.form.suppliesUsed')}</label>
                                        {newCleaningTaskSupplies.length > 0 && (
                                            <div className="space-y-1 mb-1">
                                                {newCleaningTaskSupplies.map(supply => (
                                                    <div key={supply.supplyId} className="flex items-center gap-2 text-xs bg-white dark:bg-dark-card-bg dark:text-dark-text p-1 rounded border dark:border-dark-text-muted">
                                                        <span className="flex-1">{supply.supplyName}</span>
                                                        <input type="number" value={supply.quantity} onChange={e => handleSupplyQuantityChange(supply.supplyId, e.target.value)} onBlur={e => handleSupplyQuantityChange(supply.supplyId, Math.max(0.01, Number(e.target.value) || 1))} className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text" min="0.01" step="any" aria-label={t('enclosures.form.supplyQuantity', { name: supply.supplyName })} />
                                                        <input type="text" value={supply.unit || ''} onChange={e => handleSupplyUnitChange(supply.supplyId, e.target.value)} className="w-20 p-1 border dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg dark:text-dark-text" placeholder={t('enclosures.form.unit')} aria-label={t('enclosures.form.supplyUnit', { name: supply.supplyName })} />
                                                        <button type="button" onClick={() => handleRemoveSupplyFromTask(supply.supplyId)} className="text-red-500" aria-label={t('enclosures.form.removeSupply', { name: supply.supplyName })}><Trash2 size={12} /></button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        <select onChange={e => { const supply = supplies.find(s => s._id === e.target.value); if (supply) handleAddSupplyToTask(supply); e.target.value = ''; }} className="w-full p-1.5 text-xs border border-gray-300 dark:border-dark-text-muted rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text">
                                            <option value="">{t('enclosures.form.addSupply')}</option>
                                            {supplies.filter(s => !newCleaningTaskSupplies.find(nts => nts.supplyId === s._id)).map(supply => (
                                                <option key={supply._id} value={supply._id}>{supply.name} ({supply.currentStock} {supply.unit})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button type="button" onClick={() => {
                                        if (!newCleaningTaskName.trim()) {
                                            showModalMessage(t('enclosures.form.taskNameRequired'), t('enclosures.form.taskNameRequiredMessage'));
                                            return;
                                        }
                                        const newTask = { taskName: newCleaningTaskName.trim(), type: newCleaningTaskType, frequency: newCleaningTaskFreq ? Number(newCleaningTaskFreq) : null, frequencyUnit: newCleaningTaskFreq ? newCleaningTaskFreqUnit : null, notes: newCleaningTaskNotes.trim() || null, assignedSupplies: newCleaningTaskSupplies.map(supply => ({ ...supply, quantity: Math.max(0.01, Number(supply.quantity) || 1) })), lastDoneDate: null };
                                        setNewEnclosureForm(p => ({ ...p, cleaningTasks: [...(p.cleaningTasks || []), newTask] }));
                                        setNewCleaningTaskName(''); setNewCleaningTaskFreq(''); setNewCleaningTaskFreqUnit('days'); setNewCleaningTaskNotes(''); setNewCleaningTaskSupplies([]); setNewCleaningTaskType('Cleaning');
                                    }} className="w-full px-2 py-1.5 text-xs bg-blue-600 dark:bg-dark-info-blue text-white rounded font-medium hover:bg-blue-700 dark:hover:bg-dark-info-blue-hover">{t('enclosures.form.addTask')}</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-between items-center gap-2 pt-2">
                        <div>
                            {editingEnclosureId && (
                                <button
                                    type="button"
                                    onClick={handleDeleteEnclosure}
                                    className="text-xs px-3 py-1.5 border border-red-300 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-1.5"
                                >
                                    <Trash2 size={14} />
                                    {t('enclosures.form.delete')}
                                </button>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={onClose}
                                className="text-xs px-3 py-1.5 border border-gray-300 dark:border-dark-text-muted rounded-lg text-gray-600 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover">
                                {t('enclosures.form.cancel')}
                            </button>
                            <button onClick={handleSaveEnclosure} disabled={enclosureSaving || !enclosureFormData.name.trim()}
                                className="text-xs px-3 py-1.5 bg-blue-600 dark:bg-dark-info-blue hover:bg-blue-700 dark:hover:bg-dark-info-blue-hover text-white rounded-lg font-medium disabled:opacity-50 flex items-center gap-1.5">
                                {enclosureSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                {t(editingEnclosureId ? 'enclosures.form.saveChanges' : 'enclosures.form.createEnclosure')}
                            </button>
                        </div>
                    </div>
                </div>

                {isSpeciesModalOpen && (
                <SpeciesPickerModal
                    speciesOptions={speciesOptions.filter(s => !(enclosureFormData.speciesLabels || []).includes(s.name))}
                    onSelect={handleSelectSpecies}
                    onClose={() => setIsSpeciesModalOpen(false)}
                    X={X}
                    Search={Search}
                />
                )}
            </div>
        </div>
    );
};


export default EnclosureModal;
