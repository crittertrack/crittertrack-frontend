import { getDateLocale } from '../utils/dateLocale';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import apiClient from '../utils/apiClient';
import {
    X, Home, Cat, MapPin, Thermometer, Droplets, Calendar, CheckCircle, PlusCircle,
    AlertCircle, Users, Wrench, MessageSquare, Clock, Edit, Package, ClipboardList, Utensils,
    Trash2, Loader2, ChevronDown, ChevronUp, Settings, BarChart2, Search, QrCode, ListChecks,
    Lightbulb, RefreshCw, Star, Info, Activity, Plus
} from 'lucide-react';
import NotSentBadge, { RecordId, shownId } from './shared/NotSentBadge';
import AnimalImage from './shared/AnimalImage';
import SnoozeTaskControl from './shared/SnoozeTaskControl';
import { daysUntilTaskDue } from '../utils/taskDue';
import { formatDate } from '../utils/dateFormatter';
import { formatAnimalDisplayName } from '../utils/animalDisplayName';
import { getEnclosurePurposeLabel, normalizeEnclosurePurpose } from '../utils/enclosurePurpose';
import { enclosureChangeLabel } from '../utils/changeLogLabel';
import { getLocalizedSpeciesName } from '../utils/speciesUtils';
import { enclosureShareUrl } from '../utils/publicUrl';
import QRCodeLabelModal from './shared/QRCodeLabelModal';
import CareSheetButton from './shared/CareSheetButton';

const TABS = [
    { id: 'dashboard', icon: Info },
    { id: 'animals', icon: Users },
    { id: 'environment', icon: Thermometer },
    { id: 'tasks', icon: ClipboardList },
    { id: 'notes', icon: MessageSquare },
    { id: 'history', icon: Clock },
];

const translateAnimalLabel = (t, value) => value
    ? t(`animalList.${value.toLowerCase()}`, { defaultValue: value })
    : t('animalList.unknown');

const AnimalPickerModal = ({ animals, onSelect, onClose, title, X, Search }) => {
    const { t } = useTranslation();
    const [search, setSearch] = useState('');
    const [genderFilter, setGenderFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const filteredAnimals = animals.filter(animal => {
        if (genderFilter && animal.gender !== genderFilter) return false;
        if (statusFilter && animal.status !== statusFilter) return false;

        if (!search) return true;

        const searchTerm = search.toLowerCase();
        return (
            animal.name?.toLowerCase().includes(searchTerm) ||
            animal.id_public?.toLowerCase().includes(searchTerm) ||
            animal.species?.toLowerCase().includes(searchTerm) ||
            animal.status?.toLowerCase().includes(searchTerm)
        );
    });

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-[450]">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center border-b dark:border-dark-text-muted p-4 flex-shrink-0">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-dark-text">{title || t('enclosures.detail.selectAnimal')}</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:text-dark-text-muted dark:hover:text-dark-text"><X size={22} /></button>
                </div>

                {/* Search & Filters */}
                <div className="p-4 border-b dark:border-dark-text-muted flex-shrink-0">
                    <div className="flex flex-col sm:flex-row gap-2">
                        <div className="relative flex-grow">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder={t('enclosures.detail.searchAnimals')}
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                autoFocus
                                className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-dark-text-muted rounded-lg text-sm bg-white dark:bg-dark-card-bg focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                        </div>
                        <div className="flex gap-2">
                            <select value={genderFilter} onChange={e => setGenderFilter(e.target.value)} className="w-full sm:w-32 px-3 py-2 border border-gray-300 dark:border-dark-text-muted rounded-lg text-sm bg-white dark:bg-dark-card-bg focus:ring-2 focus:ring-primary focus:border-transparent">
                                <option value="">{t('enclosures.detail.allGenders')}</option>
                                <option value="Male">{t('animalList.male')}</option>
                                <option value="Female">{t('animalList.female')}</option>
                                <option value="Intersex">{t('animalList.intersex')}</option>
                                <option value="Mixed">{t('animalList.mixed')}</option>
                                <option value="Unknown">{t('animalList.unknown')}</option>
                            </select>
                            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-full sm:w-32 px-3 py-2 border border-gray-300 dark:border-dark-text-muted rounded-lg text-sm bg-white dark:bg-dark-card-bg focus:ring-2 focus:ring-primary focus:border-transparent">
                                <option value="">{t('enclosures.detail.allStatuses')}</option>
                                <option value="Available">{t('animalList.available')}</option>
                                <option value="Pet">{t('animalList.pet')}</option>
                                <option value="Growout">{t('animalList.growout')}</option>
                                <option value="Breeder">{t('animalList.breeder')}</option>
                                <option value="Booked">{t('animalList.booked')}</option>
                                <option value="Retired">{t('animalList.retired')}</option>
                                <option value="Unknown">{t('animalList.unknown')}</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Animal List */}
                <div className="flex-grow overflow-y-auto p-2">
                    {filteredAnimals.length === 0 ? (
                        <p className="text-center text-gray-500 dark:text-dark-text-muted py-8">{t('enclosures.detail.noUnassignedAnimals')}</p>
                    ) : (
                        <div className="space-y-1">
                            {filteredAnimals.map(animal => (
                                <button
                                    key={animal.id_public}
                                    onClick={() => onSelect(animal)}
                                    className="w-full flex items-center gap-3 p-2 rounded-lg text-left transition hover:bg-gray-100 dark:hover:bg-dark-surface-hover"
                                >
                                    <div className="w-10 h-10 bg-gray-200 dark:bg-dark-card-bg rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center">
                                        <AnimalImage src={animal.imageUrl || animal.photoUrl} alt={animal.name} className="w-full h-full object-cover" iconSize={18} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-800 dark:text-dark-text truncate">
                                            {formatAnimalDisplayName(animal)}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-dark-text-muted">
                                            {[getLocalizedSpeciesName(animal.species), translateAnimalLabel(t, animal.gender), shownId(animal.id_public)].filter(Boolean).join(' • ')}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const EnclosureDetailModal = ({
    isOpen,
    onClose,
    enclosure,
    animals,
    loadingAnimals,
    authToken,
    API_BASE_URL,
    onRefresh,
    onViewAnimal,
    onEditEnclosure,
    assignableAnimals,
    onAssignAnimal,
    onUnassignAnimal,
    showModalMessage,
    onLogEnclosureHistory,
    userProfile,
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [newNote, setNewNote] = useState('');
    const [notes, setNotes] = useState([]);
    const [savingNote, setSavingNote] = useState(false);
    const [updatingTask, setUpdatingTask] = useState(null);
    const modalRef = useRef(null);
    const [showAnimalPicker, setShowAnimalPicker] = useState(false);
    const [showQRCode, setShowQRCode] = useState(false);
    const enclosureId = enclosure?._id || enclosure?.id;

    const TASK_TYPE_STYLES = {
        Cleaning: { icon: <Wrench size={12} className="text-amber-700" />, color: 'text-amber-700' },
        Maintenance: { icon: <Settings size={12} className="text-orange-700" />, color: 'text-orange-700' },
        Feeding: { icon: <Utensils size={12} className="text-red-700" />, color: 'text-red-700' },
        Other: { icon: <Info size={12} className="text-gray-600" />, color: 'text-gray-600' },
    };

    const formatValue = (val) => {
        if (val === null || val === undefined || val === '') return t('enclosures.detail.empty');
        if (Array.isArray(val)) {
            if (val.length === 0) return t('enclosures.detail.empty');
            return val.map(v => (v && typeof v === 'object' ? v.taskName || JSON.stringify(v) : v)).join(', ');
        }
        if (typeof val === 'object') {
            try { return JSON.stringify(val); } catch { return t('enclosures.detail.empty'); }
        }
        return String(val);
    };

    const HistoryItem = ({ item }) => {
        const { action, details, userName, timestamp, text } = item;
    
        const ICONS = { // NOSONAR
            create: <Plus size={14} className="text-green-500" />,
            update: <Edit size={14} className="text-blue-500" />,
            assign_animal: <Plus size={14} className="text-green-500" />,
            unassign_animal: <Trash2 size={14} className="text-red-500" />,
            task_complete: <CheckCircle size={14} className="text-teal-500" />,
            task_added: <Plus size={14} className="text-green-500" />,
            task_removed: <Trash2 size={14} className="text-red-500" />,
            note: <MessageSquare size={14} className="text-gray-500" />,
            note_removed: <Trash2 size={14} className="text-red-500" />,
            default: <Info size={14} className="text-gray-500" />
        };
    
        let content;
        let icon;
    
        if (item.type === 'note') {
            icon = ICONS.note;
            content = (
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 dark:text-dark-text-secondary">{t('enclosures.detail.noteAdded')}</p>
                    <p className="text-sm text-gray-700 dark:text-dark-text mt-1">{text}</p>
                </div>
            );
        } else {
            let normalizedAction = action;
            if (action === 'enclosure_create') normalizedAction = 'create';
            else if (action === 'enclosure_update') normalizedAction = 'update';
            else if (action === 'enclosure_assign') normalizedAction = 'assign_animal';
            else if (action === 'enclosure_unassign') normalizedAction = 'unassign_animal';
            else if (action === 'enclosure_task_done') normalizedAction = 'task_complete';
 
            icon = ICONS[normalizedAction] || ICONS.default;
            let actionText;
            switch (normalizedAction) {
                case 'create':
                    actionText = <>{t('enclosures.detail.history.enclosureCreated')}</>;
                    break;
                case 'update':
                    if (item._singleChange) {
                        const change = item._singleChange;
                        const formatChange = (val) => (change.field === 'purpose' && val ? getEnclosurePurposeLabel(val) : formatValue(val));
                        actionText = <>{t('enclosures.detail.history.updatedField', { field: enclosureChangeLabel(change), oldValue: formatChange(change.oldValue), newValue: formatChange(change.newValue) })}</>;
                    } else {
                        actionText = <>{t('enclosures.detail.history.updatedEnclosure')}</>;
                    }
                    break;
                case 'assign_animal':
                    const assignedAnimalName = [details.prefix, details.animalName, details.suffix].filter(Boolean).join(' ');
                    actionText = <>{t('enclosures.detail.history.assignedAnimal', { name: assignedAnimalName, id: details.animalId })}</>;
                    break;
                case 'unassign_animal':
                    const unassignedAnimalName = [details.prefix, details.animalName, details.suffix].filter(Boolean).join(' ');
                    actionText = <>{t('enclosures.detail.history.unassignedAnimal', { name: unassignedAnimalName, id: details.animalId })}</>;
                    break;
                case 'task_complete':
                    actionText = <>{t('enclosures.detail.history.completedTask', { name: details.taskName })}</>;
                    break;
                case 'task_added':
                    actionText = <>{t('enclosures.detail.history.addedTask', { name: details.taskName })}</>;
                    break;
                case 'task_removed':
                    actionText = <>{t('enclosures.detail.history.removedTask', { name: details.taskName })}</>;
                    break;
                case 'note_removed':
                    actionText = <>{t('enclosures.detail.history.noteRemoved')}</>;
                    break;
                default:
                    const formattedAction = action.replace(/_/g, ' ');
                    actionText = <>{formattedAction.charAt(0).toUpperCase() + formattedAction.slice(1)}</>;
            }
            content = ( <div className="flex-1"> <p className="text-sm text-gray-700 dark:text-dark-text">{actionText}</p> </div> );
        }
    
        return ( <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-dark-card-bg rounded-lg border border-gray-100 dark:border-dark-text-muted"> <div className="mt-1">{icon}</div> {content} <div className="text-xs text-gray-400 dark:text-dark-text-muted flex-shrink-0 mt-1">{formatDate(timestamp)}</div> </div> );
    };

    const sortedCleaningTasks = useMemo(() => {
        const tasks = enclosure.cleaningTasks || [];
        if (tasks.length === 0) return [];

        const order = (task) => daysUntilTaskDue(task) ?? Infinity; // no schedule: last
        return [...tasks].sort((a, b) => (order(a) === order(b) ? 0 : order(a) - order(b)));
    }, [enclosure.cleaningTasks]);

    const combinedHistory = useMemo(() => {
        const ALLOWED_ENCLOSURE_ACTIONS = [
            'create',
            'enclosure_create',
            'update',
            'enclosure_update',
            'assign_animal',
            'enclosure_assign',
            'unassign_animal',
            'enclosure_unassign',
            'task_added',
            'task_removed',
            'task_complete',
            'enclosure_task_done',
            'note_removed',
        ];
        const activity = (enclosure.history || []).flatMap(h => {
            if (!ALLOWED_ENCLOSURE_ACTIONS.includes(h.action)) return [];
            // Expand update entries: create one entry per field change
            if ((h.action === 'update' || h.action === 'enclosure_update') && h.details?.changes?.length > 0) {
                return h.details.changes.map(change => ({
                    ...h,
                    type: 'activity',
                    _singleChange: change,
                }));
            }
            return [{ ...h, type: 'activity' }];
        });
        const notes = (enclosure.notesHistory || []).map(n => ({ ...n, type: 'note' }));
        
        return [...activity, ...notes].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }, [enclosure.history, enclosure.notesHistory]);

    useEffect(() => {
        // Load notes from enclosure data
        setNotes(enclosure.notesHistory || []);
    }, [enclosure]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            // The QR dialog renders outside modalRef; don't treat clicks in it as outside clicks.
            if (showQRCode) return;
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, onClose, showQRCode]);

    if (!isOpen) return null;

    // Derived values
    const capacity = enclosure.capacity || 0;
    const currentAnimals = animals.length;
    const occupancyPct = capacity > 0 ? Math.round((currentAnimals / capacity) * 100) : 0;
    const cleaningTasks = enclosure.cleaningTasks || [];
    const speciesLabels = enclosure.speciesLabels || [];

    // Handle delete a single note from notesHistory via PATCH $pull
    const handleDeleteNote = async (noteId) => {
        if (!window.confirm(t('enclosures.detail.deleteNoteConfirm'))) return;
        try {
            await apiClient.patch(`/enclosures/${enclosure._id || enclosure.id}`, {
                $pull: { notesHistory: { id: noteId } }
            });
            setNotes(notes.filter(n => n.id !== noteId));
        } catch (err) {
            console.error('Failed to delete note:', err);
        }
    };

// Handle add note  uses PATCH $push to append to notesHistory
    const handleAddNote = async () => {
        if (!newNote.trim()) return;
        const noteEntry = {
            id: `note-${Date.now()}`,
            text: newNote.trim(),
            category: 'General',
            timestamp: new Date().toISOString(),
        };
        setSavingNote(true);
        try {
            // Use PATCH with $push so only the notesHistory array is updated
            // (PUT would replace all fields and miss notesHistory entirely)
            await apiClient.patch(`/enclosures/${enclosure._id || enclosure.id}`, {
                $push: { notesHistory: noteEntry }
            });
            setNotes([...notes, noteEntry]);
            setNewNote('');
            onRefresh?.();
        } catch (err) {
            console.error('Failed to add note:', err);
            // Optimistically add note even if save fails
            setNotes([...notes, { ...noteEntry, pending: true }]);
            setNewNote('');
        } finally {
            setSavingNote(false);
        }
    };

    // Handle cleaning task completion
    const handleCompleteTask = async (task) => {
        if (!task || !task._id || !userProfile) return;
        setUpdatingTask(task._id);
        try {
            const taskIndex = enclosure.cleaningTasks.findIndex(t => t._id === task._id);
            if (taskIndex === -1) {
                showModalMessage?.(t('enclosures.detail.error'), t('enclosures.detail.taskNotFound'));
                setUpdatingTask(null);
                return;
            }

            // The /complete route marks the task done, lowers stock for the task's assigned supplies
            // (with unit conversion), records the Usage-budget entries and logs the history entry.
            const res = await apiClient.post(`/enclosures/${enclosure._id}/tasks/${task._id}/complete`, {});
            (res.data?.supplies || []).forEach(supply => {
                window.dispatchEvent(new CustomEvent('supply-updated', { detail: supply }));
            });
            onRefresh?.();
        } catch (err) {
            console.error('Failed to update task:', err);
            showModalMessage?.(t('enclosures.detail.error'), err.response?.data?.message || t('enclosures.detail.taskUpdateFailed'));
        } finally {
            setUpdatingTask(null);
        }
    };

    const getTaskStatus = (task) => {
        const days = daysUntilTaskDue(task);
        if (days === null) return { color: 'text-gray-400', label: t('enclosures.detail.noSchedule'), overdue: false };
        if (days < 0) return { color: 'text-red-600', label: t('enclosures.detail.daysOverdue', { count: -days }), overdue: true };
        if (days === 0) return { color: 'text-red-600', label: t('enclosures.detail.dueNow'), overdue: true };
        return { color: 'text-green-600', label: t('enclosures.detail.daysRemaining', { count: days }), overdue: false };
    };

    const handleSnoozeTask = async (task, snoozedUntil) => {
        setUpdatingTask(task._id);
        try {
            await apiClient.patch(`/enclosures/${enclosure._id}`, {
                cleaningTasks: enclosure.cleaningTasks.map(item => item._id === task._id ? { ...item, snoozedUntil } : item),
            });
            onRefresh?.();
        } catch (err) {
            console.error('Failed to postpone task:', err);
            showModalMessage?.(t('enclosures.detail.error'), err.response?.data?.message || t('enclosures.detail.taskUpdateFailed'));
        } finally {
            setUpdatingTask(null);
        }
    };

    const formatTaskFrequency = (task) => {
        const count = Number(task.frequencyDays || task.frequency);
        const unit = !task.frequencyDays && ['weeks', 'months', 'years'].includes(task.frequencyUnit) ? task.frequencyUnit : 'days';
        return t('feedingCare.everyFrequency', { count, unit: t(`feedingCare.periods.${count === 1 ? unit.slice(0, -1) : unit}`) });
    };

    return (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/60" onClick={onClose}>
            <div
                ref={modalRef}
                className="bg-white dark:bg-dark-card-bg rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="h-56 bg-gray-200 dark:bg-dark-card-bg flex items-center justify-center relative rounded-t-xl overflow-hidden">
                    {enclosure.imageUrl ? (
                        <img src={enclosure.imageUrl} alt={enclosure.name} className="w-full h-full object-cover" />
                    ) : (
                        <Home size={64} className="text-gray-400 dark:text-dark-text-muted" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h2 className="text-2xl font-bold text-white" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>{enclosure.name}</h2>
                        <NotSentBadge record={enclosure} />
                        <p className="text-sm text-gray-200" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>
                            {enclosure.enclosureType && `${enclosure.enclosureType} • `}
                            {enclosure.locationName || enclosure.location || t('enclosures.detail.noLocation')}
                        </p>
                    </div>
                    <div className="absolute top-2 right-2 flex items-center gap-2 bg-black/20 p-1 rounded-lg">
                        <CareSheetButton type="enclosure" enclosure={enclosure} animals={animals} compact />
                        <button
                            type="button"
                            onClick={() => navigate(`/enclosures?open=${encodeURIComponent(enclosureId)}`)}
                            disabled={!enclosureId}
                            className="p-2 rounded-md hover:bg-white/20 text-white disabled:opacity-50"
                            title={t('enclosures.care.open')}
                            aria-label={t('enclosures.care.open')}
                        >
                            <ListChecks size={18} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowQRCode(true)}
                            disabled={!enclosureId}
                            className="p-2 rounded-md hover:bg-white/20 text-white disabled:opacity-50"
                            title={t('enclosures.detail.downloadQr')}
                            aria-label={t('enclosures.detail.downloadQr')}
                        >
                            <QrCode size={18} />
                        </button>
                        <button
                            onClick={() => { onEditEnclosure(enclosure); onClose(); }}
                            className="p-2 rounded-md hover:bg-white/20 text-white"
                            title={t('enclosures.detail.editEnclosure')}
                        >
                            <Edit size={18} />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-md hover:bg-white/20 text-white"
                            title={t('enclosures.detail.close')}
                            aria-label={t('enclosures.detail.close')}
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex-shrink-0 flex flex-wrap gap-0.5 px-4 pt-2 pb-0 bg-gray-50 dark:bg-dark-card-bg border-b dark:border-dark-text-muted">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg border-t border-l border-r transition-colors whitespace-nowrap ${
                                activeTab === tab.id
                                    ? 'bg-white dark:bg-dark-card-bg text-primary dark:text-dark-text border-gray-200 dark:border-dark-text-muted -mb-[1px]'
                                    : 'bg-transparent text-gray-500 dark:text-dark-text-muted border-transparent hover:text-gray-700 dark:hover:text-dark-text'
                            }`}
                        >
                            {React.createElement(tab.icon, { size: 14 })}
                            {t(`enclosures.detail.tabs.${tab.id}`)}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-3">
                    {/* ===== DASHBOARD TAB ===== */}
                    {activeTab === 'dashboard' && (
                        <div className="space-y-3">
                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-2 border border-gray-100 dark:border-dark-text-muted">
                                    <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.status')}</p>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <div className={`w-2.5 h-2.5 rounded-full ${currentAnimals > 0 ? 'bg-green-500' : 'bg-gray-400'}`} />
                                        <span className="font-semibold text-sm text-gray-800 dark:text-dark-text">
                                            {currentAnimals > 0 ? t('enclosures.detail.occupied') : t('enclosures.detail.empty')}
                                        </span>
                                    </div>
                                </div>
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-2 border border-gray-100 dark:border-dark-text-muted">
                                    <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.occupancy')}</p>
                                    <p className={`text-base font-bold ${
                                        occupancyPct > 90 ? 'text-red-600' : occupancyPct > 70 ? 'text-yellow-600' : 'text-green-600'
                                    }`}>
                                        {currentAnimals}/{capacity} ({occupancyPct}%)
                                    </p>
                                </div>
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-2 border border-gray-100 dark:border-dark-text-muted">
                                    <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.temperature')}</p>
                                    <p className="text-lg font-bold mt-0.5 text-gray-800 dark:text-dark-text">
                                        {enclosure.tempMin ? `${enclosure.tempMin}°` : '?'} - {enclosure.tempMax ? `${enclosure.tempMax}°` : '?'}
                                    </p>
                                </div>
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-2 border border-gray-100 dark:border-dark-text-muted">
                                    <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.humidity')}</p>
                                    <p className="text-lg font-bold mt-0.5 text-gray-800 dark:text-dark-text">
                                        {enclosure.humidityMin ? `${enclosure.humidityMin}%` : '?'} - {enclosure.humidityMax ? `${enclosure.humidityMax}%` : '?'}
                                    </p>
                                </div>
                            </div>

                            {/* Occupancy Bar */}
                            <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-3 border border-gray-100 dark:border-dark-text-muted">
                                <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-muted uppercase tracking-wider mb-1">{t('enclosures.detail.occupancy')}</h4>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-600 dark:text-dark-text"><Cat size={12} className="inline mr-1" />{t('enclosures.detail.occupancyCount', { current: currentAnimals, capacity })}</span>
                                    <span className={`font-bold ${occupancyPct > 90 ? 'text-red-600' : occupancyPct > 70 ? 'text-yellow-600' : 'text-green-600'}`}>
                                        {occupancyPct}%
                                    </span>
                                </div>
                                <div className="w-full h-3 bg-gray-200 dark:bg-dark-border rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${
                                            occupancyPct > 90 ? 'bg-red-500' : occupancyPct > 70 ? 'bg-yellow-500' : 'bg-green-500'
                                        }`}
                                        style={{ width: `${Math.min(occupancyPct, 100)}%` }}
                                    />
                                </div>
                            </div>

                            {/* General Info */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-3 border border-gray-100 dark:border-dark-text-muted">
                                    <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-muted uppercase tracking-wider mb-1">{t('enclosures.detail.details')}</h4>
                                      <div className="text-xs">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.type')}</span>
                                            <span className="text-gray-800 dark:text-dark-text">{enclosure.enclosureType || '•'}</span>
                                        </div>
                                         <div className="flex justify-between pt-1 mt-1 border-t dark:border-dark-text-muted">
                                            <span className="text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.purpose')}</span>
                                            <span className="text-gray-800 dark:text-dark-text">{t(`enclosures.purposes.${normalizeEnclosurePurpose(enclosure.purpose)}`)}</span>
                                        </div>
                                        {enclosure.purposeDescription && (
                                            <div className="flex justify-between items-start pt-1 mt-1 border-t dark:border-dark-text-muted">
                                                <span className="text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.description')}</span>
                                                <span className="text-gray-800 dark:text-dark-text text-right ml-2">{enclosure.purposeDescription}</span>
                                            </div>
                                        )}
                                         <div className="flex justify-between pt-1 mt-1 border-t dark:border-dark-text-muted">
                                            <span className="text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.location')}</span>
                                              <span className="text-gray-800 dark:text-dark-text">{enclosure.locationName || enclosure.location || '•'}</span>
                                        </div>
                                        {enclosure.location?.address && (
                                            <div className="flex justify-between items-start pt-1 mt-1 border-t dark:border-dark-text-muted">
                                                <span className="text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.address')}</span>
                                                <span className="text-gray-800 dark:text-dark-text text-right ml-2 text-xs">
                                                    {Object.values(enclosure.location.address).filter(Boolean).join(', ')}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between pt-1 mt-1 border-t dark:border-dark-text-muted">
                                            <span className="text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.dimensions')}</span>
                                            <span className="text-gray-800 dark:text-dark-text">
                                                {(() => {
                                                    const dims = enclosure.dimensions;
                                                    if (typeof dims === 'object' && dims !== null) {
                                                        return `${dims.length || '?'}x${dims.width || '?'}x${dims.height || '?'} ${dims.unit || 'in'}`;
                                                    }
                                                    return dims || '•';
                                                })()}
                                            </span>
                                        </div>
                                        <div className="flex justify-between pt-1 mt-1 border-t dark:border-dark-text-muted">
                                            <span className="text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.lighting')}</span>
                                               <span className="text-gray-800 dark:text-dark-text">
                                                {enclosure.lightsOnTime && enclosure.lightsOffTime ? (
                                                    enclosure.lightTimeFormat === '12h'
                                                        ? `${new Date('1970-01-01T' + enclosure.lightsOnTime).toLocaleTimeString(getDateLocale(), { hour: 'numeric', minute: '2-digit' })} - ${new Date('1970-01-01T' + enclosure.lightsOffTime).toLocaleTimeString(getDateLocale(), { hour: 'numeric', minute: '2-digit' })}`
                                                        : `${enclosure.lightsOnTime} - ${enclosure.lightsOffTime}`
                                                ) : (enclosure.lightingSchedule || enclosure.lighting || '•')}
                                                </span>
                                        </div>
                                        {enclosure.lightingType && (
                                            <div className="flex justify-between items-start pt-1 mt-1 border-t dark:border-dark-text-muted">
                                                <span className="text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.lightingType')}</span>
                                                <span className="text-gray-800 dark:text-dark-text text-right ml-2">{enclosure.lightingType}</span>
                                            </div>
                                        )}
                                        {enclosure.bedding && (
                                            <div className="flex justify-between items-start pt-1 mt-1 border-t dark:border-dark-text-muted">
                                                <span className="text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.bedding')}</span>
                                                <span className="text-gray-800 dark:text-dark-text text-right ml-2">{enclosure.bedding}</span>
                                            </div>
                                        )}
                                        {enclosure.enrichment && (
                                            <div className="flex justify-between items-start pt-1 mt-1 border-t dark:border-dark-text-muted"><span className="text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.enrichment')}</span><span className="text-gray-800 dark:text-dark-text text-right ml-2">{enclosure.enrichment}</span></div>
                                        )}
                                    </div>
                                </div>

                                {/* Cleaning Schedule */}
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-3 border border-gray-100 dark:border-dark-text-muted col-span-1 sm:col-span-1">
                                    <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-muted uppercase tracking-wider mb-2">{t('enclosures.detail.upcomingTasks')}</h4>
                                    <div className="space-y-3">
                                        {sortedCleaningTasks.length > 0 ? sortedCleaningTasks.slice(0, 3).map((task, idx) => {
                                            const status = getTaskStatus(task);
                                            return (
                                                <div key={task._id || idx}>
                                                    <div className="flex justify-between items-center">
                                                        <p className="text-sm font-medium text-gray-800 dark:text-dark-text">{task.taskName}</p>
                                                        <p className={`text-xs font-semibold ${status.color}`}>{status.label}</p>
                                                    </div>
                                                    <div className="text-xs text-gray-500 dark:text-dark-text-muted flex items-center gap-3 flex-wrap mt-0.5">                                                        {task.type && (() => {
                                                            const type = task.type || 'Other';
                                                            const Icon = TASK_TYPE_STYLES[type]?.icon || TASK_TYPE_STYLES['Other'].icon;
                                                            return (
                                                                <span className={`flex items-center gap-1 font-semibold ${TASK_TYPE_STYLES[type]?.color || TASK_TYPE_STYLES['Other'].color}`}>
                                                                    {Icon}
                                                                    {t(`enclosures.taskTypes.${type.toLowerCase()}`)}
                                                                </span>
                                                            );
                                                        })()}
                                                        {(task.frequencyDays || task.frequency) && (
                                                            <span className="flex items-center gap-1">
                                                                <RefreshCw size={11} /> {formatTaskFrequency(task)}
                                                            </span>
                                                        )}
                                                        {task.assignedSupplies && task.assignedSupplies.length > 0 && (
                                                            <span className="flex items-center gap-1" title={task.assignedSupplies.map(s => `${s.quantity}${s.unit ? ` ${s.unit}` : ''} x ${s.supplyName}`).join(', ')}>
                                                                <Package size={12} />
                                                                {task.assignedSupplies.length === 1
                                                                    ? `${task.assignedSupplies[0].quantity}${task.assignedSupplies[0].unit ? ` ${task.assignedSupplies[0].unit}` : ''} x ${task.assignedSupplies[0].supplyName}`
                                                                    : t('enclosures.detail.supplies', { count: task.assignedSupplies.length })
                                                                }
                                                            </span>
                                                        )}
                                                    </div>
                                                    {task.lastDoneDate && (
                                                        <p className="text-[10px] text-gray-400 mt-0.5">
                                                            {t('enclosures.detail.last')} {formatDate(task.lastDoneDate)}
                                                        </p>
                                                    )}
                                                </div>
                                            );
                                        }) : (
                                            <div className="text-center text-gray-400 py-2 text-xs">
                                                {t('enclosures.detail.noScheduledTasks')}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Species */}
                            {speciesLabels.length > 0 && (
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-3 border border-gray-100 dark:border-dark-text-muted">
                                    <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-muted uppercase tracking-wider mb-1">{t('enclosures.detail.suitableSpecies')}</h4>
                                    <div className="flex flex-wrap gap-1.5">
                                        {speciesLabels.map(label => (
                                            <span key={label} className="text-xs bg-primary/10 text-primary-dark px-2 py-1 rounded-full font-medium">
                                                {getLocalizedSpeciesName(label)}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Description */}
                            {enclosure.notes && (
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-3 border border-gray-100 dark:border-dark-text-muted">
                                    <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-muted uppercase tracking-wider mb-1">{t('enclosures.detail.description')}</h4>
                                    <p className="text-xs text-gray-700 dark:text-dark-text leading-relaxed">{enclosure.notes}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ===== ANIMALS TAB ===== */}
                    {activeTab === 'animals' && (
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <h3 className="font-semibold text-gray-800 dark:text-dark-text">
                                    {t('enclosures.detail.occupants', { count: animals.length })}
                                </h3>
                                <button
                                    onClick={() => setShowAnimalPicker(true)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-primary dark:bg-dark-primary rounded-lg hover:bg-primary/90"
                                >
                                    <PlusCircle size={14} />
                                    {t('enclosures.detail.assignAnimal')}
                                </button>
                            </div>
                            {loadingAnimals ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 size={24} className="animate-spin text-primary" />
                                </div>
                            ) : animals.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 dark:text-dark-text-muted">
                                    <Cat size={32} className="mx-auto mb-2 opacity-50" />
                                    <p>{t('enclosures.detail.noAnimalsAssigned')}</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {animals.map(animal => (
                                        <div
                                            key={animal._id || animal.id_public}
                                            className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-dark-card-bg rounded-lg border border-gray-100 dark:border-dark-text-muted group"
                                        >
                                            <div className="w-10 h-10 bg-gray-200 dark:bg-dark-card-bg rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center cursor-pointer" onClick={() => onViewAnimal?.(animal)}>
                                                <AnimalImage src={animal.imageUrl || animal.photoUrl} alt={animal.name} className="w-full h-full object-cover" iconSize={18} />
                                            </div>
                                            <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onViewAnimal?.(animal)}>
                                                <p className="text-sm font-medium text-gray-800 dark:text-dark-text truncate">
                                                    {animal.prefix ? `${animal.prefix} ` : ''}{animal.name}{animal.suffix ? ` ${animal.suffix}` : ''}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-dark-text-muted">
                                                    {getLocalizedSpeciesName(animal.species)} • {translateAnimalLabel(t, animal.gender)} • {translateAnimalLabel(t, animal.status)}
                                                </p>
                                            </div>
                                            <span className="text-[11px] text-gray-400 dark:text-dark-text-muted"><RecordId record={animal} /></span>
                                            {/* Always visible, not hover-only: touch devices have no
                                                hover, so an opacity-0 group-hover:opacity-100 button
                                                was completely unreachable on mobile - and even on
                                                desktop nothing signalled it was there. */}
                                            <button
                                                onClick={() => onUnassignAnimal(animal)}
                                                className="p-2 rounded-lg text-gray-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors shrink-0"
                                                title={t('enclosures.detail.removeFromEnclosure')}
                                                aria-label={t('enclosures.detail.removeAnimal', { name: animal.name })}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ===== ENVIRONMENT TAB ===== */}
                    {activeTab === 'environment' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* Temperature */}
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-4 border border-gray-100 dark:border-dark-text-muted">
                                    <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-muted uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                        <Thermometer size={14} /> {t('enclosures.detail.temperatureRange')}
                                    </h4>
                                    <div className="flex items-center gap-3">
                                        <div className="text-center">
                                            <p className="text-2xl font-bold text-blue-600">{enclosure.tempMin || '?'}</p>
                                            <p className="text-[11px] text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.minCelsius')}</p>
                                        </div>
                                        <span className="text-gray-300 dark:text-dark-text-muted text-xl">•</span>
                                        <div className="text-center">
                                            <p className="text-2xl font-bold text-red-600">{enclosure.tempMax || '?'}</p>
                                            <p className="text-[11px] text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.maxCelsius')}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Humidity */}
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-4 border border-gray-100 dark:border-dark-text-muted">
                                    <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-muted uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                        <Droplets size={14} /> {t('enclosures.detail.humidityRange')}
                                    </h4>
                                    <div className="flex items-center gap-3">
                                        <div className="text-center">
                                            <p className="text-2xl font-bold text-blue-600">{enclosure.humidityMin || '?'}</p>
                                            <p className="text-[11px] text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.minPercent')}</p>
                                        </div>
                                        <span className="text-gray-300 dark:text-dark-text-muted text-xl">•</span>
                                        <div className="text-center">
                                            <p className="text-2xl font-bold text-red-600">{enclosure.humidityMax || '?'}</p>
                                            <p className="text-[11px] text-gray-500 dark:text-dark-text-muted">{t('enclosures.detail.maxPercent')}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Lighting */}
                            <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-4 border border-gray-100 dark:border-dark-text-muted">
                                <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                    <Lightbulb size={14} /> {t('enclosures.detail.lighting')}
                                </h4>
                                <div className="space-y-1 text-sm">
                                    <p className="text-gray-700 dark:text-dark-text">
                                        <span className="font-semibold">{t('enclosures.detail.schedule')} </span>
                                        {enclosure.lightsOnTime && enclosure.lightsOffTime
                                            ? t('enclosures.detail.onAtOffAt', { on: enclosure.lightsOnTime, off: enclosure.lightsOffTime })
                                            : (enclosure.lightingSchedule || enclosure.lighting || t('enclosures.detail.notSpecified'))}
                                    </p>
                                    {enclosure.lightingType && (
                                        <p className="text-gray-700 dark:text-dark-text">
                                            <span className="font-semibold">{t('enclosures.detail.typeLabel')} </span>{enclosure.lightingType}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Bedding / Substrate */}
                            {enclosure.bedding && (
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-4 border border-gray-100 dark:border-dark-text-muted">
                                    <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-muted uppercase tracking-wider mb-2 flex items-center gap-1.5"><Package size={14} /> {t('enclosures.detail.beddingSubstrate')}</h4>
                                    <p className="text-sm text-gray-700 dark:text-dark-text">{enclosure.bedding}</p>
                                </div>
                            )}

                            {/* Enrichment */}
                            {enclosure.enrichment && (
                                <div className="bg-gray-50 dark:bg-dark-card-bg rounded-lg p-4 border border-gray-100 dark:border-dark-text-muted">
                                    <h4 className="text-xs font-semibold text-gray-600 dark:text-dark-text-muted uppercase tracking-wider mb-2 flex items-center gap-1.5"><Activity size={14} /> {t('enclosures.detail.enrichment')}</h4>
                                    <p className="text-sm text-gray-700 dark:text-dark-text">{enclosure.enrichment}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ===== TASKS TAB ===== */}
                    {activeTab === 'tasks' && (
                        <div className="space-y-3">
                            <h3 className="font-semibold text-gray-800 dark:text-dark-text">{t('enclosures.detail.tasksTitle')}</h3>
                            {cleaningTasks.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 dark:text-dark-text-muted">
                                    <Wrench size={32} className="mx-auto mb-2 opacity-50" />
                                    <p>{t('enclosures.detail.noTasks')}</p>
                                    <p className="text-xs mt-1">{t('enclosures.detail.addTasksHint')}</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {cleaningTasks.map((task, idx) => {
                                        const status = getTaskStatus(task);
                                        return (
                                            <div
                                                key={task._id || idx}
                                                className={`flex flex-wrap sm:flex-nowrap items-center gap-3 p-3 rounded-lg border ${
                                                    status.overdue
                                                        ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                                                        : 'bg-gray-50 dark:bg-dark-card-bg border-gray-100 dark:border-dark-text-muted'
                                                }`}
                                            >
                                                <div className="basis-full sm:basis-0 sm:flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-gray-800 dark:text-dark-text">{task.taskName}</p>
                                                    <div className="text-xs text-gray-500 dark:text-dark-text-muted flex items-center gap-3 flex-wrap mt-1">                                                        {task.type && (() => {
                                                            const type = task.type || 'Other';
                                                            const Icon = TASK_TYPE_STYLES[type]?.icon || TASK_TYPE_STYLES['Other'].icon;
                                                            return (
                                                                <span className={`flex items-center gap-1 font-semibold ${TASK_TYPE_STYLES[type]?.color || TASK_TYPE_STYLES['Other'].color}`}>
                                                                    {Icon}
                                                                    {t(`enclosures.taskTypes.${type.toLowerCase()}`)}
                                                                </span>
                                                            );
                                                        })()}
                                                        {(task.frequencyDays || task.frequency) && (
                                                            <span className="flex items-center gap-1">
                                                                <RefreshCw size={11} /> {formatTaskFrequency(task)}
                                                            </span>
                                                        )}
                                                        {task.assignedSupplies && task.assignedSupplies.length > 0 && (
                                                            <span className="flex items-center gap-1" title={task.assignedSupplies.map(s => `${s.quantity}${s.unit ? ` ${s.unit}` : ''} x ${s.supplyName}`).join(', ')}>
                                                                <Package size={12} />
                                                                {task.assignedSupplies.length === 1
                                                                    ? `${task.assignedSupplies[0].quantity}${task.assignedSupplies[0].unit ? ` ${task.assignedSupplies[0].unit}` : ''} x ${task.assignedSupplies[0].supplyName}`
                                                                    : t('enclosures.detail.supplies', { count: task.assignedSupplies.length })
                                                                }
                                                            </span>
                                                        )}
                                                    </div>
                                                    {task.notes && <p className="text-xs text-gray-400 italic mt-1">{task.notes}</p>}
                                                </div>
                                                <div className="mr-auto sm:mr-0 sm:text-right flex-shrink-0">
                                                    <p className={`text-xs font-semibold ${status.color}`}>{status.label}</p>
                                                    {task.lastDoneDate && (
                                                        <p className="text-[10px] text-gray-400">
                                                            {t('enclosures.detail.last')} {formatDate(task.lastDoneDate)}
                                                        </p>
                                                    )}
                                                </div>
                                                <SnoozeTaskControl task={task} disabled={updatingTask === task._id} onSnooze={until => handleSnoozeTask(task, until)} />
                                                <button
                                                    onClick={() => handleCompleteTask(task)}
                                                    disabled={updatingTask === task._id}
                                                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                                                        status.overdue
                                                            ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50'
                                                            : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300 dark:hover:bg-green-900/50'
                                                    }`}
                                                    title={t('enclosures.detail.markDone')}
                                                >
                                                    {updatingTask === task._id
                                                        ? <Loader2 size={14} className="animate-spin" />
                                                        : <CheckCircle size={14} />
                                                    }
                                                    {t('enclosures.detail.done')}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ===== NOTES TAB ===== */}
                    {activeTab === 'notes' && (
                        <div className="space-y-4">
                            {/* Add note */}
                            <div className="flex gap-2">
                                <textarea
                                    value={newNote}
                                    onChange={e => setNewNote(e.target.value)}
                                    placeholder={t('enclosures.detail.addNotePlaceholder')}
                                    rows={2}
                                    className="flex-1 p-2 text-sm border border-gray-300 dark:border-dark-text-muted rounded-lg resize-none bg-white dark:bg-dark-card-bg text-gray-800 dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent"
                                />
                                <button
                                    onClick={handleAddNote}
                                    disabled={savingNote || !newNote.trim()}
                                    className="self-end px-3 py-2 bg-primary dark:bg-dark-primary hover:bg-primary/90 text-black font-medium rounded-lg text-sm disabled:opacity-50 flex items-center gap-1"
                                >
                                    {savingNote ? <Loader2 size={14} className="animate-spin" /> : <PlusCircle size={14} />}
                                    {t('enclosures.detail.add')}
                                </button>
                            </div>

                            {/* Notes list */}
                            {notes.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 dark:text-dark-text-muted">
                                    <MessageSquare size={32} className="mx-auto mb-2 opacity-50" />
                                    <p>{t('enclosures.detail.noNotes')}</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {[...notes].reverse().map((note, idx) => (
                                        <div
                                            key={note.id || idx}
                                            className="p-3 bg-gray-50 dark:bg-dark-card-bg rounded-lg border border-gray-100 dark:border-dark-text-muted group"
                                        >
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="text-[11px] font-medium text-gray-500 dark:text-dark-text-muted bg-gray-200 dark:bg-dark-border px-1.5 py-0.5 rounded">
                                                    {note.category === 'General' || !note.category ? t('enclosures.form.general') : note.category}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[11px] text-gray-400">
                                                        {note.timestamp ? formatDate(note.timestamp) : ''}
                                                        {note.pending && ` ${t('enclosures.detail.pendingSave')}`}
                                                    </span>
                                                    {!note.pending && (
                                                        <button
                                                            onClick={() => handleDeleteNote(note.id)}
                                                            className="p-1 rounded text-gray-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors shrink-0"
                                                            title={t('enclosures.detail.deleteNote')}
                                                            aria-label={t('enclosures.detail.deleteNote')}
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-700 dark:text-dark-text">{note.text}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ===== HISTORY TAB ===== */}
                    {activeTab === 'history' && (
                        <div className="space-y-3">
                            <h3 className="font-semibold text-gray-800 dark:text-dark-text">{t('enclosures.detail.activityLog')}</h3>
                            {combinedHistory.length === 0 ? (
                                <div className="text-center py-12 text-gray-500 dark:text-dark-text-muted">
                                    <Clock size={40} className="mx-auto mb-3 opacity-50" />
                                    <p>{t('enclosures.detail.noActivity')}</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {combinedHistory.map(item => <HistoryItem key={item.id || item.timestamp} item={item} />)}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-3 border-t dark:border-dark-text-muted flex justify-between items-center bg-gray-50 dark:bg-dark-card-bg">
                    <button
                        onClick={() => { onEditEnclosure(enclosure); onClose(); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-dark-text-muted bg-white dark:bg-dark-card-bg border border-gray-300 dark:border-dark-text-muted rounded-lg hover:bg-gray-50 dark:hover:bg-dark-surface-hover"
                    >
                        <Edit size={14} />
                        {t('enclosures.detail.editEnclosure')}
                    </button>
                    <button
                        onClick={onClose}
                        className="px-4 py-1.5 text-xs font-medium bg-gray-200 dark:bg-dark-card-bg text-gray-600 dark:text-dark-text rounded-lg hover:bg-gray-300 dark:hover:bg-dark-border"
                    >
                        {t('enclosures.detail.close')}
                    </button>
                </div>

                {showAnimalPicker && (
                    <AnimalPickerModal
                        animals={assignableAnimals}
                        onSelect={(animal) => {
                            const willExceedCapacity = capacity > 0 && currentAnimals + 1 > capacity;
                            const confirmed = !willExceedCapacity || window.confirm(t('enclosures.detail.capacityConfirm', { capacity, count: currentAnimals + 1 }));

                            if (confirmed) {
                                onAssignAnimal(animal, enclosure);
                            }

                            setShowAnimalPicker(false);
                        }}
                        onClose={() => setShowAnimalPicker(false)}
                        title={t('enclosures.detail.assignAnimal')}
                        X={X}
                        Search={Search}
                    />
                )}
            </div>
            {showQRCode && enclosureId && (
                <div onClick={event => event.stopPropagation()}>
                    <QRCodeLabelModal
                        value={enclosureShareUrl(enclosureId)}
                        title={enclosure.name || t('enclosures.enclosure')}
                        subtitle={enclosure.enclosureType || t('enclosures.enclosure')}
                        details={[
                            (() => {
                                const dims = enclosure.dimensions;
                                if (dims && typeof dims === 'object') {
                                    if (!(dims.length || dims.width || dims.height)) return null;
                                    return t('enclosures.detail.qrSize', { dimensions: `${dims.length || '?'} x ${dims.width || '?'} x ${dims.height || '?'} ${dims.unit || 'in'}` });
                                }
                                return dims ? t('enclosures.detail.qrSize', { dimensions: dims }) : null;
                            })(),
                            enclosure.capacity ? t('enclosures.detail.qrCapacity', { count: enclosure.capacity }) : null,
                            t('enclosures.detail.qrId', { id: enclosureId }),
                            enclosure.locationName || enclosure.location
                        ].filter(Boolean)}
                        onClose={() => setShowQRCode(false)}
                    />
                </div>
            )}
        </div>
    );
};

export default EnclosureDetailModal;
