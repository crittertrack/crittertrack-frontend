import { getDateLocale } from '../../utils/dateLocale';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../utils/apiClient';
import {
    Calendar, ChevronLeft, ChevronRight, Search, X,
    CalendarPlus, Hourglass, BellRing, Cake, Rainbow,
    PartyPopper, UtensilsCrossed, Wrench, HandCoins, Package, Bell,
    Scissors, Dumbbell, HeartPulse, Filter, ChevronDown, Trophy,
} from 'lucide-react';
import { parseLocalDate } from '../../utils/dateFormatter';
import { GROOMING_SCHEDULE_DEFS, TRAINING_SCHEDULE_DEFS, getScheduleLabel } from '../../utils/scheduleFieldDefs';
import { getUserKey } from '../../utils/userKey';
import InfoButton from '../shared/InfoButton';
import { useTranslation } from 'react-i18next';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';

const CalendarPage = ({ authToken, API_BASE_URL }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [calendarMonth, setCalendarMonth] = useState(() => { const d = new Date(); d.setDate(1); return d; });
    const [calendarTooltip, setCalendarTooltip] = useState(null);
    const [calendarQuery, setCalendarQuery] = useState('');
    const [showEventTypesDropdown, setShowEventTypesDropdown] = useState(false);
    const eventTypesDropdownRef = useRef(null);

    const userKey = useMemo(() => getUserKey(authToken), [authToken]);
    const DEFAULT_EVENT_FILTERS = {
        planned: true, mated: true, due: true, born: true, weaned: true, birthday: true,
        feeding: true, grooming: true, training: true, health: true, maintenance: true,
        caretask: true, supply: true, milestone: true, show: true,
    };
    const [calendarEventFilters, setCalendarEventFilters] = useState(() => {
        try {
            const saved = localStorage.getItem(`ct_calendar_event_filters_${userKey}`);
            return saved ? { ...DEFAULT_EVENT_FILTERS, ...JSON.parse(saved) } : DEFAULT_EVENT_FILTERS;
        } catch { return DEFAULT_EVENT_FILTERS; }
    });
    const toggleEventFilter = (key) => {
        setCalendarEventFilters(prev => {
            const next = { ...prev, [key]: !prev[key] };
            try { localStorage.setItem(`ct_calendar_event_filters_${userKey}`, JSON.stringify(next)); } catch {}
            return next;
        });
    };
    const setAllEventFilters = (value) => {
        const next = Object.keys(DEFAULT_EVENT_FILTERS).reduce((acc, k) => ({ ...acc, [k]: value }), {});
        setCalendarEventFilters(next);
        try { localStorage.setItem(`ct_calendar_event_filters_${userKey}`, JSON.stringify(next)); } catch {}
    };

    // Close the event-types dropdown when clicking outside it
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (eventTypesDropdownRef.current && !eventTypesDropdownRef.current.contains(event.target)) {
                setShowEventTypesDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const [litters, setLitters] = useState([]);
    const [animals, setAnimals] = useState([]);
    const [supplies, setSupplies] = useState([]);
    const [enclosures, setEnclosures] = useState([]);
    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authToken) return;
        setLoading(true);
        Promise.all([
            apiClient.get(`/litters`),
            // No isOwned filter matches the Dashboard's Needs Attention widgets, which include
            // every non-archived, non-view-only animal regardless of ownership.
            apiClient.get(`/animals`),
            apiClient.get(`/supplies`),
            apiClient.get(`/enclosures`),
            // The rest of the calendar must keep working without the shows.
            apiClient.get(`/shows`).catch(() => ({ data: [] })),
        ]).then(([l, a, s, e, sh]) => {
            setLitters(Array.isArray(l.data) ? l.data : []);
            setAnimals((Array.isArray(a.data) ? a.data : []).filter(x => !x.isViewOnly && !x.archived));
            setSupplies(Array.isArray(s.data) ? s.data : []);
            setEnclosures(Array.isArray(e.data) ? e.data : []);
            setShows(Array.isArray(sh.data) ? sh.data : []);
        }).catch(() => {}).finally(() => setLoading(false));
    }, [authToken, API_BASE_URL]);

    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;

    const localeFirstDay = (() => {
        try {
            const loc = new Intl.Locale(getDateLocale());
            const fw = loc.weekInfo?.firstDay ?? (loc.getWeekInfo?.()?.firstDay ?? 7);
            return fw % 7;
        } catch(e) { return 0; }
    })();

    const typeStyles = {
        planned:     { bg: 'bg-indigo-100 dark:bg-indigo-900/30 hover:bg-indigo-200 dark:hover:bg-indigo-900/50 text-indigo-800 dark:text-indigo-300 border border-dashed border-indigo-400 dark:border-indigo-700/60', dot: 'bg-indigo-400', label: t('calendar.types.planned'), Icon: CalendarPlus },
        mated:       { bg: 'bg-sky-100 dark:bg-sky-900/30 hover:bg-sky-200 dark:hover:bg-sky-900/50 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-700/60', dot: 'bg-sky-400', label: t('calendar.types.mated'), Icon: Hourglass },
        due:         { bg: 'bg-amber-100 dark:bg-amber-900/30 hover:bg-amber-200 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60', dot: 'bg-amber-400', label: t('calendar.types.due'), Icon: BellRing },
        born:        { bg: 'bg-violet-100 dark:bg-violet-900/30 hover:bg-violet-200 dark:hover:bg-violet-900/50 text-violet-800 dark:text-violet-300 border border-violet-500 dark:border-violet-700/60', dot: 'bg-violet-500', label: t('calendar.types.born'), Icon: Cake },
        weaned:      { bg: 'bg-blue-100 dark:bg-blue-900/30 hover:bg-blue-200 dark:hover:bg-blue-900/50 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-700/60', dot: 'bg-blue-400', label: t('calendar.types.weaned'), Icon: Rainbow },
        birthday:    { bg: 'bg-pink-100 dark:bg-pink-900/30 hover:bg-pink-200 dark:hover:bg-pink-900/50 text-pink-800 dark:text-pink-300 border border-pink-300 dark:border-pink-700/60', dot: 'bg-pink-400', label: t('calendar.types.birthday'), Icon: PartyPopper },
        feeding:     { bg: 'bg-orange-100 dark:bg-orange-900/30 hover:bg-orange-200 dark:hover:bg-orange-900/50 text-orange-800 dark:text-orange-300 border border-orange-300 dark:border-orange-700/60', dot: 'bg-orange-400', label: t('calendar.types.feeding'), Icon: UtensilsCrossed },
        grooming:    { bg: 'bg-teal-100 dark:bg-teal-900/30 hover:bg-teal-200 dark:hover:bg-teal-900/50 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-700/60', dot: 'bg-teal-400', label: t('calendar.types.grooming'), Icon: Scissors },
        training:    { bg: 'bg-emerald-100 dark:bg-emerald-900/30 hover:bg-emerald-200 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60', dot: 'bg-emerald-400', label: t('calendar.types.training'), Icon: Dumbbell },
        health:      { bg: 'bg-rose-100 dark:bg-rose-900/30 hover:bg-rose-200 dark:hover:bg-rose-900/50 text-rose-800 dark:text-rose-300 border border-rose-400 dark:border-rose-700/60', dot: 'bg-rose-500', label: t('calendar.types.health'), Icon: HeartPulse },
        maintenance: { bg: 'bg-yellow-100 dark:bg-yellow-900/30 hover:bg-yellow-200 dark:hover:bg-yellow-900/50 text-yellow-800 dark:text-yellow-300 border border-yellow-400 dark:border-yellow-700/60', dot: 'bg-yellow-400', label: t('calendar.types.maintenance'), Icon: Wrench },
        caretask:    { bg: 'bg-cyan-100 dark:bg-cyan-900/30 hover:bg-cyan-200 dark:hover:bg-cyan-900/50 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-700/60', dot: 'bg-cyan-400', label: t('calendar.types.caretask'), Icon: HandCoins },
        supply:      { bg: 'bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-700/60', dot: 'bg-red-400', label: t('calendar.types.supply'), Icon: Package },
        milestone:   { bg: 'bg-lime-100 dark:bg-lime-900/30 hover:bg-lime-200 dark:hover:bg-lime-900/50 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700/60', dot: 'bg-lime-400', label: t('calendar.types.milestone'), Icon: Bell },
        show:        { bg: 'bg-fuchsia-100 dark:bg-fuchsia-900/30 hover:bg-fuchsia-200 dark:hover:bg-fuchsia-900/50 text-fuchsia-800 dark:text-fuchsia-300 border border-fuchsia-300 dark:border-fuchsia-700/60', dot: 'bg-fuchsia-400', label: t('calendar.types.show'), Icon: Trophy },
    };

    const fmtD = (v) => {
        if (!v) return null;
        try { const d = new Date(v); if (isNaN(d)) return null; return d.toLocaleDateString(getDateLocale(), { day: 'numeric', month: 'short', year: 'numeric' }); } catch(e) { return null; }
    };
    const getAnimalDisplayName = (a) => [a.prefix, a.name, a.suffix].filter(Boolean).join(' ') || a.id_public || t('calendar.unknown');
    const getParentDisplayName = (parentObj, parentIdPublic) => {
        if (parentObj && (parentObj.prefix || parentObj.name || parentObj.suffix)) {
            return [parentObj.prefix, parentObj.name, parentObj.suffix].filter(Boolean).join(' ');
        }
        return parentObj?.name || parentIdPublic || '?';
    };
    const getPairDisplayForPill = (litter) => {
        if (litter?.breedingPairCodeName) return litter.breedingPairCodeName;
        const sireName = getParentDisplayName(litter?.sire, litter?.sireId_public);
        const damName = getParentDisplayName(litter?.dam, litter?.damId_public);
        return `${sireName} × ${damName}`;
    };
    const getAgeShort = (birthDate) => {
        if (!birthDate) return null;
        const born = new Date(String(birthDate).substring(0, 10) + 'T00:00:00');
        if (isNaN(born)) return null;
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const ageDays = Math.max(0, Math.round((now - born) / 86400000));
        const years = Math.floor(ageDays / 365);
        const months = Math.floor((ageDays % 365) / 30);
        const days = ageDays % 30;
        if (years > 0) return t('calendar.ageYMD', { years, months, days });
        if (months > 0) return t('calendar.ageMD', { months, days });
        return t('calendar.ageD', { days });
    };
    const getDueStatusText = (expectedDueDate) => {
        if (!expectedDueDate) return t('calendar.dueLabel');
        const due = parseLocalDate(expectedDueDate);
        if (isNaN(due)) return t('calendar.dueLabel');
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        due.setHours(0, 0, 0, 0);
        const diff = Math.round((due - now) / 86400000);
        if (diff > 0) return t('calendar.dueIn', { count: diff });
        if (diff === 0) return t('calendar.dueToday');
        return t('calendar.overdueD', { count: Math.abs(diff) });
    };
    const getLitterName = (l) => l.breedingPairCodeName || l.litter_id_public || t('calendar.unnamedLitter');
    const getSireDam = (l) => `${getParentDisplayName(l.sire, l.sireId_public)} · ${getParentDisplayName(l.dam, l.damId_public)}`;
    const nextDueDate = (lastDate, freqDays) => {
        if (!freqDays) return null;
        const base = lastDate ? new Date(lastDate.substring(0,10) + 'T00:00:00') : new Date();
        if (isNaN(base.getTime())) return null;
        const next = new Date(base);
        next.setDate(next.getDate() + Number(freqDays));
        return `${next.getFullYear()}-${String(next.getMonth()+1).padStart(2,'0')}-${String(next.getDate()).padStart(2,'0')}`;
    };
    // Feeding uses an hours-based interval (supports multiple feedings/day); needs full
    // timestamp precision rather than the midnight-truncated day math nextDueDate() uses above.
    const nextFeedingDueDate = (lastDate, intervalHours) => {
        if (!intervalHours) return null;
        const base = lastDate ? new Date(lastDate) : new Date();
        if (isNaN(base.getTime())) return null;
        const next = new Date(base.getTime() + Number(intervalHours) * 3600000);
        return `${next.getFullYear()}-${String(next.getMonth()+1).padStart(2,'0')}-${String(next.getDate()).padStart(2,'0')}`;
    };
    const formatFeedingInterval = (hours) => {
        const h = Number(hours);
        if (!h) return '';
        if (h % 24 === 0) return t('calendar.everyDays', { count: h / 24 });
        if (h < 24) return t('calendar.everyHours', { count: h });
        return t('calendar.everyDaysHours', { days: Math.floor(h / 24), hours: h % 24 });
    };

    const parseArrayField = (val) => {
        if (!val) return [];
        if (Array.isArray(val)) return val;
        try { return JSON.parse(val); } catch { return [{ name: String(val) }]; }
    };
    // Mirrors AnimalList/index.jsx's calcNextDose anchors to the most recent administration
    // (falling back to the medication's start date) and projects the next dose from there.
    const calcNextDose = (med) => {
        if (!med.intervalValue || !med.intervalUnit) return null;
        if (med.stopDate && new Date(med.stopDate) <= new Date()) return null;
        const v = Number(med.intervalValue);
        const unitMs = med.intervalUnit === 'hours' ? 3600000
            : med.intervalUnit === 'days' ? 86400000
            : med.intervalUnit === 'weeks' ? 604800000
            : med.intervalUnit === 'months' ? 2592000000 : null;
        if (!unitMs) return null;
        const lastAdmin = med.administrations?.length > 0 ? med.administrations[med.administrations.length - 1].date : null;
        const anchor = lastAdmin || med.startDate;
        if (!anchor) return null;
        const start = new Date(anchor).getTime();
        if (isNaN(start)) return null;
        const intervalMs = v * unitMs;
        const now = Date.now();
        const elapsed = now - start;
        if (elapsed < 0) return new Date(start);
        return new Date(start + (Math.floor(elapsed / intervalMs) + 1) * intervalMs);
    };

    const getEventIcon = (type, size = 12, className = '') => {
        const IconComp = typeStyles[type]?.Icon;
        return IconComp ? <IconComp size={size} className={className} /> : null;
    };

    // Build event map
    const eventMap = {};
    const q = calendarQuery.trim().toLowerCase();

    const addLitterEvent = (dateVal, type, litter) => {
        if (!dateVal || !calendarEventFilters[type]) return;
        try {
            const s = typeof dateVal === 'string' ? dateVal.substring(0,10) : null;
            const d = s ? new Date(s + 'T00:00:00') : new Date(dateVal);
            if (isNaN(d.getTime())) return;
            const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            if (!eventMap[k]) eventMap[k] = [];
            if (eventMap[k].some(e => e.litter?._id === litter._id && e.type === type)) return;
            eventMap[k].push({ type, litter });
        } catch(e) {}
    };

    const addAnimalEvent = (dateVal, type, animal) => {
        if (!dateVal || !calendarEventFilters[type]) return;
        try {
            const s = typeof dateVal === 'string' ? dateVal.substring(0,10) : null;
            let d = s ? new Date(s + 'T00:00:00') : new Date(dateVal);
            if (isNaN(d.getTime())) return;
            // For birthdays, show the anniversary in the current viewed year/month
            if (type === 'birthday') {
                // A birthday is only celebrated from the first anniversary onward
                // never on (or before) the birth year itself.
                if (year <= d.getFullYear()) return;
                d = new Date(year, d.getMonth(), d.getDate());
            }
            const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            if (!eventMap[k]) eventMap[k] = [];
            if (eventMap[k].some(e => e.animal?._id === animal._id && e.type === type)) return;
            eventMap[k].push({ type, animal });
        } catch(e) {}
    };

    // Litter events planned litters get their own 'planned' type
    const filteredLitters = litters.filter(l => {
        if (!q) return true;
        return [l.breedingPairCodeName, l.litter_id_public,
            getParentDisplayName(l.sire, l.sireId_public),
            getParentDisplayName(l.dam, l.damId_public)]
            .filter(Boolean).join(' ').toLowerCase().includes(q);
    });
    filteredLitters.forEach(l => {
        if (l.isPlanned) {
            if (l.matingDate) {
                // Mated but not yet a full litter: show mated on matingDate + due on expectedDueDate
                addLitterEvent(l.matingDate, 'mated', l);
                addLitterEvent(l.expectedDueDate, 'due', l);
            } else {
                // Planned mating only: show under 'planned' using expectedDueDate
                const dateToShow = l.expectedDueDate;
                addLitterEvent(dateToShow, 'planned', l);
            }
        } else {
            addLitterEvent(l.matingDate, 'mated', l);
            if (!l.birthDateUnknown) addLitterEvent(l.expectedDueDate, 'due', l);
            addLitterEvent(l.birthDate, 'born', l);
            addLitterEvent(l.weaningDate, 'weaned', l);
        }
    });

    // Animal events also searchable via the filter box, not just litters
    const filteredAnimals = animals.filter(a => {
        if (!q) return true;
        return [a.prefix, a.name, a.suffix, a.id_public].filter(Boolean).join(' ').toLowerCase().includes(q);
    });
    filteredAnimals.forEach(a => {
        addAnimalEvent(a.birthDate, 'birthday', a);
        const feedNext = nextFeedingDueDate(a.lastFedDate, a.feedingIntervalHours);
        if (feedNext) addAnimalEvent(feedNext, 'feeding', {
            ...a,
            _calLabel: a.name || a.id_public,
            _calDetail: t('calendar.feedDetail', { interval: formatFeedingInterval(a.feedingIntervalHours) }),
            _calFeedType: a.dietType || '',
        });
        (a.animalCareTasks || []).forEach(task => {
            const dn = nextDueDate(task.lastDoneDate, task.frequencyDays);
            if (dn) addAnimalEvent(dn, 'caretask', {
                ...a,
                _calLabel: task.taskName || task.name || t('calendar.animalTask'),
                _calDetail: a.name || a.id_public,
                _calSubject: '',
            });
        });
        // Dedicated, individually-tracked Grooming/Special Care schedules
        GROOMING_SCHEDULE_DEFS.forEach(def => {
            const dn = nextDueDate(a[def.key]?.lastDoneDate, a[def.key]?.frequencyDays);
            if (dn) addAnimalEvent(dn, 'grooming', {
                ...a,
                _calLabel: getScheduleLabel(def),
                _calDetail: a.name || a.id_public,
                _calSubject: '',
            });
        });
        // Dedicated, individually-tracked Training schedules
        TRAINING_SCHEDULE_DEFS.forEach(def => {
            const dn = nextDueDate(a[def.key]?.lastDoneDate, a[def.key]?.frequencyDays);
            if (dn) addAnimalEvent(dn, 'training', {
                ...a,
                _calLabel: getScheduleLabel(def),
                _calDetail: a.name || a.id_public,
                _calSubject: '',
            });
        });
        // Health: upcoming medication doses (active treatment) + quarantine end date reached
        parseArrayField(a.medications).filter(m => !m.status || m.status === 'active').forEach(m => {
            const nextDose = calcNextDose(m);
            if (!nextDose) return;
            addAnimalEvent(nextDose.toISOString().substring(0, 10), 'health', {
                ...a,
                _calLabel: t('calendar.medication', { name: m.name || t('calendar.dose') }),
                _calDetail: a.name || a.id_public,
                _calSubject: '',
            });
        });
        if (a.isQuarantine && a.quarantineDetails?.endDate) {
            addAnimalEvent(a.quarantineDetails.endDate, 'health', {
                ...a,
                _calLabel: t('calendar.quarantineEnds'),
                _calDetail: a.name || a.id_public,
                _calSubject: '',
            });
        }
    });

    // Enclosure cleaningTasks store frequency+frequencyUnit, not frequencyDays convert so nextDueDate works.
    const cleaningTaskFreqDays = (task) => {
        if (task.frequencyDays) return task.frequencyDays;
        if (!task.frequency) return null;
        const mult = task.frequencyUnit === 'weeks' ? 7 : task.frequencyUnit === 'months' ? 30 : task.frequencyUnit === 'years' ? 365 : 1;
        return task.frequency * mult;
    };

    // Enclosure cleaning/maintenance tasks filterable by enclosure name
    const filteredEnclosures = enclosures.filter(enc => {
        if (!q) return true;
        return (enc.name || '').toLowerCase().includes(q);
    });
    filteredEnclosures.forEach(enc => {
        (enc.cleaningTasks || []).forEach(task => {
            const dn = nextDueDate(task.lastDoneDate, cleaningTaskFreqDays(task));
            if (dn && calendarEventFilters.maintenance) {
                if (!eventMap[dn]) eventMap[dn] = [];
                eventMap[dn].push({
                    type: 'maintenance',
                    animal: {
                        _id: enc._id,
                        _calLabel: task.taskName || task.name || t('calendar.cleaningTask'),
                        _calDetail: enc.name || t('calendar.enclosure'),
                        _calSubject: enc.name || t('calendar.enclosure'),
                        _calAnimalName: enc.name || t('calendar.enclosure'),
                        id_public: enc._id,
                    },
                });
            }
        });
    });

    // Supplies filterable by item name/category
    const filteredSupplies = supplies.filter(s => {
        if (!q) return true;
        return [s.name, s.category].filter(Boolean).join(' ').toLowerCase().includes(q);
    });
    filteredSupplies.forEach(s => {
        if (s.nextOrderDate) addAnimalEvent(s.nextOrderDate.substring(0,10), 'supply', {
            _id: s._id,
            _calLabel: s.name || t('calendar.supply'),
            _calDetail: s.category || '',
            _calAmount: s.reorderThreshold,
            _calUnit: s.unit,
            id_public: s._id,
        });
    });

    // Shows: every day of the show, plus the day entries close
    shows.filter(s => !q || [s.name, s.location].filter(Boolean).join(' ').toLowerCase().includes(q)).forEach(s => {
        const event = { _calLabel: s.name, _calDetail: s.location || '', _showId: s._id };
        const last = parseLocalDate(s.endDate || s.startDate);
        for (const day = parseLocalDate(s.startDate); day <= last; day.setDate(day.getDate() + 1)) {
            addAnimalEvent(new Date(day), 'show', { ...event, _id: s._id });
        }
        addAnimalEvent(s.entryDeadline, 'show', { ...event, _id: `${s._id}-deadline`, _isDeadline: true });
    });

    // Animal milestones
    if (calendarEventFilters.milestone) {
        filteredAnimals.forEach(a => {
            (a.milestones || []).forEach(m => {
                if (!m.startDate || !m.label) return;
                try {
                    const start = new Date(String(m.startDate).substring(0, 10) + 'T00:00:00');
                    if (isNaN(start.getTime())) return;
                    const animalName = getAnimalDisplayName(a);
                    if (m.interval && m.intervalUnit) {
                        // Recurring: find occurrences that land in viewed month
                        const intervalMs = (() => {
                            const n = Number(m.interval);
                            if (m.intervalUnit === 'day')   return n * 86400000;
                            if (m.intervalUnit === 'week')  return n * 7 * 86400000;
                            if (m.intervalUnit === 'month') return null; // handle separately
                            if (m.intervalUnit === 'year')  return null; // handle separately
                            return null;
                        })();
                        if (intervalMs) {
                            // Fast path for day/week intervals
                            const mStart = new Date(year, month, 1);
                            const mEnd = new Date(year, month + 1, 0);
                            let cur = new Date(start);
                            // advance to first occurrence on or after start of month
                            if (cur < mStart) {
                                const steps = Math.ceil((mStart - cur) / intervalMs);
                                cur = new Date(cur.getTime() + steps * intervalMs);
                            }
                            while (cur <= mEnd) {
                                const k = `${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,'0')}-${String(cur.getDate()).padStart(2,'0')}`;
                                if (!eventMap[k]) eventMap[k] = [];
                                eventMap[k].push({ type: 'milestone', animal: { ...a, _calLabel: m.label, _calDetail: animalName, _milestoneInterval: m.interval, _milestoneUnit: m.intervalUnit } });
                                cur = new Date(cur.getTime() + intervalMs);
                            }
                        } else {
                            // Month/year intervals
                            const n = Number(m.interval);
                            let cur = new Date(start);
                            while (cur.getFullYear() < year || (cur.getFullYear() === year && cur.getMonth() <= month)) {
                                if (cur.getFullYear() === year && cur.getMonth() === month) {
                                    const k = `${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,'0')}-${String(cur.getDate()).padStart(2,'0')}`;
                                    if (!eventMap[k]) eventMap[k] = [];
                                    eventMap[k].push({ type: 'milestone', animal: { ...a, _calLabel: m.label, _calDetail: animalName, _milestoneInterval: m.interval, _milestoneUnit: m.intervalUnit } });
                                }
                                const nextMonth = cur.getMonth() + (m.intervalUnit === 'year' ? n * 12 : n);
                                cur = new Date(cur.getFullYear(), nextMonth, cur.getDate());
                                if (cur.getFullYear() > year + 1) break; // safety guard
                            }
                        }
                    } else {
                        // One-time: only show in the exact month/year
                        if (start.getFullYear() === year && start.getMonth() === month) {
                            const k = `${start.getFullYear()}-${String(start.getMonth()+1).padStart(2,'0')}-${String(start.getDate()).padStart(2,'0')}`;
                            if (!eventMap[k]) eventMap[k] = [];
                            eventMap[k].push({ type: 'milestone', animal: { ...a, _calLabel: m.label, _calDetail: animalName } });
                        }
                    }
                } catch(e) {}
            });
        });
    }

    const monthStart = new Date(year, month, 1);
    const monthEnd = new Date(year, month + 1, 0);
    const monthEventList = Object.entries(eventMap)
        .flatMap(([dateKey, events]) => events.map(ev => ({ dateKey, ...ev })))
        .filter(ev => { const d = new Date(`${ev.dateKey}T00:00:00`); return d >= monthStart && d <= monthEnd; })
        .sort((a, b) => {
            if (a.dateKey < b.dateKey) return -1;
            if (a.dateKey > b.dateKey) return 1;
            const order = { planned: 0, mated: 1, due: 2, born: 3, weaned: 4, birthday: 5, feeding: 6, grooming: 7, training: 8, health: 9, maintenance: 10, caretask: 11, supply: 12, milestone: 13, show: 14 };
            return (order[a.type] ?? 99) - (order[b.type] ?? 99);
        });

    const monthNames = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleString(getDateLocale(), { month: 'long' }));
    // 2000-01-02 was a Sunday, so index 0 = Sunday. Weekend columns are tracked by weekday number, not by name.
    const allDayIdx = [0, 1, 2, 3, 4, 5, 6];
    const dayOrder = [...allDayIdx.slice(localeFirstDay), ...allDayIdx.slice(0, localeFirstDay)];
    const dayNames = dayOrder.map(i => new Date(2000, 0, 2 + i).toLocaleString(getDateLocale(), { weekday: 'short' }));
    const isWeekendCol = dayOrder.map(i => i === 0 || i === 6);
    const rawFirstDay = new Date(year, month, 1).getDay();
    const firstDayOffset = (rawFirstDay - localeFirstDay + 7) % 7;
    const cells = [];
    for (let i = 0; i < firstDayOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);

    // Returns { bold, rest } bold is the primary name, rest is the descriptor
    const getPillParts = (ev) => {
        if (ev.animal) {
            const a = ev.animal;
            const animalName = a._calAnimalName || getAnimalDisplayName(a);
            if (ev.type === 'birthday') {
                const birthYear = new Date(String(a.birthDate).substring(0,10) + 'T00:00:00').getFullYear();
                const turning = year - birthYear;
                return { prefix: t('calendar.pill.birthdate'), bold: animalName, rest: turning > 0 ? t('calendar.pill.years', { count: turning }) : '', restBold: true };
            }
            if (ev.type === 'feeding') {
                const feedType = (a._calFeedType || '').trim();
                return { prefix: t('calendar.pill.feed'), bold: animalName, rest: feedType };
            }
            if (ev.type === 'maintenance') return { prefix: t('calendar.pill.maintenance'), bold: animalName, rest: a._calLabel || '' };
            if (ev.type === 'grooming' || ev.type === 'training') {
                const taskName = a._calLabel || t('calendar.task');
                return { prefix: ev.type === 'grooming' ? t('calendar.pill.grooming') : t('calendar.pill.training'), bold: animalName, rest: taskName };
            }
            if (ev.type === 'health') {
                return { prefix: t('calendar.pill.health'), bold: animalName, rest: a._calLabel || '' };
            }
            if (ev.type === 'caretask') {
                const taskName = a._calLabel || t('calendar.task');
                const subject = (a._calSubject || '').trim();
                return { prefix: t('calendar.pill.task'), bold: animalName, rest: subject ? `${taskName} · ${subject}` : taskName };
            }
            if (ev.type === 'supply') {
                const amount = (a._calAmount != null && a._calAmount !== '')
                    ? `${a._calAmount}${a._calUnit ? ` ${a._calUnit}` : ''}`
                    : '';
                return { prefix: t('calendar.pill.order'), bold: a._calLabel || t('calendar.supply'), rest: amount };
            }
            if (ev.type === 'show') {
                return { prefix: a._isDeadline ? t('calendar.pill.entriesClose') : t('calendar.pill.show'), bold: a._calLabel, rest: a._isDeadline ? '' : a._calDetail };
            }
            if (ev.type === 'milestone') {
                return { prefix: t('calendar.pill.milestone'), bold: a._calLabel || t('calendar.types.milestone'), rest: a._calDetail || '' };
            }
            return { bold: getAnimalDisplayName(a), rest: '' };
        }
        const l = ev.litter;
        const pairBase = getPairDisplayForPill(l);
        const codeName = l?.breedingPairCodeName;
        if (ev.type === 'planned') return { prefix: t('calendar.pill.mate'), bold: pairBase, rest: '' };
        if (ev.type === 'mated') return { prefix: t('calendar.pill.mated'), bold: pairBase, rest: '' };
        if (ev.type === 'due') {
            let dueText;
            if (l.birthDate && l.expectedDueDate) {
                const due = parseLocalDate(l.expectedDueDate); due.setHours(0,0,0,0);
                const born = parseLocalDate(l.birthDate); born.setHours(0,0,0,0);
                const diff = Math.round((born - due) / 86400000);
                dueText = diff > 0 ? t('calendar.overdueD', { count: diff }) : diff === 0 ? t('calendar.onTime') : t('calendar.earlyD', { count: Math.abs(diff) });
            } else {
                dueText = getDueStatusText(l.expectedDueDate);
            }
            if (codeName) return { prefix: t('calendar.pill.birth'), bold: codeName, rest: dueText };
            return { prefix: t('calendar.pill.birth'), bold: pairBase, rest: dueText };
        }
        if (ev.type === 'born') {
            const total = l.litterSizeBorn ?? l.numberBorn ?? 0;
            return { bold: codeName || pairBase, rest: t('calendar.pill.bornCount', { count: total }) };
        }
        if (ev.type === 'weaned') {
            const total = l.litterSizeWeaned ?? l.numberWeaned ?? (l.litterSizeBorn ?? l.numberBorn ?? 0);
            const wd = l.weaningDate ? parseLocalDate(l.weaningDate) : null;
            const now = new Date();
            now.setHours(0, 0, 0, 0);
            let weanedPastOrToday = false;
            if (wd && !isNaN(wd)) { wd.setHours(0, 0, 0, 0); weanedPastOrToday = wd <= now; }
            const weanText = weanedPastOrToday ? t('calendar.pill.weanedCount', { count: total }) : t('calendar.pill.toWeanCount', { count: total });
            return { prefix: t('calendar.pill.wean'), bold: codeName || pairBase, rest: weanText };
        }
        return { bold: pairBase, rest: '' };
    };
    const PillLabel = ({ ev }) => {
        const { prefix, bold, rest, restBold } = getPillParts(ev);
        return <div className="overflow-hidden"><div className="truncate">{prefix && <span className="font-normal">{prefix} </span>}<span className="font-bold">{bold}</span></div>{rest && <div className={`truncate ${restBold ? 'font-bold' : 'font-normal'}`}>{rest}</div>}</div>;
    };

    const TooltipRow = ({ label, value }) => value ? (
        <div className="flex gap-2 text-sm"><span className="text-gray-500 dark:text-dark-text-muted w-36 flex-shrink-0">{label}</span><span className="text-gray-800 dark:text-dark-text font-medium">{value}</span></div>
    ) : null;

    return (
        <div className="w-full max-w-7xl bg-white dark:bg-dark-card-bg p-3 sm:p-6 rounded-xl shadow-lg">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-3 mb-4">
                <h2 className="text-xl sm:text-3xl font-bold text-gray-800 dark:text-dark-text flex items-center gap-2">
                    <Calendar className="w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3 text-primary-dark" />
                    {t('calendar.title')}
                    <InfoButton title={t('calendar.title')} lessonId="calendar-overview">
                        <p>{t('calendar.info1')}</p>
                        <p>{t('calendar.info2')}</p>
                    </InfoButton>
                </h2>
            </div>

            {/* Calendar widget */}
            <div className="bg-white dark:bg-dark-card-bg rounded-xl border-2 border-gray-200 dark:border-dark-text shadow-sm overflow-hidden">
                {/* Month Navigation */}
                <div className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-dark-card-bg border-b border-gray-200 dark:border-dark-text">
                    <button onClick={() => setCalendarMonth(new Date(year, month - 1, 1))} aria-label={t('calendar.prevMonth')} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-surface-hover transition">
                        <ChevronLeft size={20} className="text-gray-600 dark:text-dark-text" />
                    </button>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-dark-text">{monthNames[month]} {year}</h3>
                    <button onClick={() => setCalendarMonth(new Date(year, month + 1, 1))} aria-label={t('calendar.nextMonth')} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-surface-hover transition">
                        <ChevronRight size={20} className="text-gray-600 dark:text-dark-text" />
                    </button>
                </div>

                {/* Filters */}
                <div className="px-4 py-3 bg-white dark:bg-dark-card-bg border-b border-gray-200 dark:border-dark-text space-y-3">
                    <div className="flex flex-col md:flex-row md:items-center gap-2">
                        <div className="flex items-center gap-2 w-full md:w-auto flex-1">
                            <Search size={14} className="text-gray-400 dark:text-dark-text-muted" />
                            <input
                                value={calendarQuery}
                                onChange={e => setCalendarQuery(e.target.value)}
                                placeholder={t('calendar.filterPlaceholder')}
                                className="w-full md:flex-1 md:max-w-2xl p-2 text-sm border border-gray-300 dark:border-dark-text rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text dark:placeholder-dark-text-muted"
                            />
                        </div>
                        <div className="relative" ref={eventTypesDropdownRef}>
                            <button
                                onClick={() => setShowEventTypesDropdown(prev => !prev)}
                                title={t('calendar.eventTypesTitle')}
                                className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition duration-150 shadow-sm flex items-center justify-center gap-1 ${Object.values(calendarEventFilters).some(Boolean) ? 'bg-primary/10 dark:bg-dark-primary/20 text-primary-dark dark:text-dark-primary hover:bg-primary/20 dark:hover:bg-dark-primary/30' : 'bg-gray-100 dark:bg-dark-surface text-gray-700 dark:text-dark-text hover:bg-gray-200 dark:hover:bg-dark-surface-hover'}`}
                            >
                                <Filter size={14} />
                                <span>{Object.values(calendarEventFilters).some(Boolean) ? t('calendar.eventTypesOn') : t('calendar.eventTypesOff')}</span>
                                <ChevronDown size={14} className={`ml-1 transition-transform ${showEventTypesDropdown ? 'rotate-180' : ''}`} />
                            </button>
                            {showEventTypesDropdown && (
                                <div className="absolute top-full right-0 mt-2 w-72 bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text rounded-lg shadow-xl z-10">
                                    <div className="p-3 border-b dark:border-dark-text flex items-center justify-between">
                                        <div>
                                            <h4 className="font-semibold text-sm text-gray-800 dark:text-dark-text">{t('calendar.eventTypesHeading')}</h4>
                                            <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('calendar.eventTypesHint')}</p>
                                        </div>
                                        <div className="flex flex-col gap-1 text-xs flex-shrink-0">
                                            <button onClick={() => setAllEventFilters(true)} className="text-primary-dark dark:text-dark-primary hover:underline text-left">{t('calendar.all')}</button>
                                            <button onClick={() => setAllEventFilters(false)} className="text-gray-400 dark:text-dark-text-muted hover:underline text-left">{t('calendar.none')}</button>
                                        </div>
                                    </div>
                                    <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
                                        {Object.entries(typeStyles).map(([key, style]) => (
                                            <label key={key} className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-dark-text-secondary">
                                                <input
                                                    type="checkbox"
                                                    checked={!!calendarEventFilters[key]}
                                                    onChange={() => toggleEventFilter(key)}
                                                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                                                />
                                                <style.Icon size={13} className="flex-shrink-0" />
                                                {style.label}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <div className="min-w-full sm:min-w-[42rem]">
                        {/* Day-of-week headers */}
                        <div className="grid grid-cols-7 border-b-2 border-gray-300 dark:border-dark-text bg-gray-50 dark:bg-dark-card-bg">
                            {dayNames.map((d, i) => (
                                <div key={d} className={`py-1 sm:py-2 text-center text-[10px] sm:text-xs font-bold uppercase tracking-wide ${isWeekendCol[i] ? 'text-rose-400' : 'text-gray-500 dark:text-dark-text-muted'}`}>{d}</div>
                            ))}
                        </div>

                        {/* Day Cells */}
                        <div className="relative">
                            {loading && (
                                <div className="absolute inset-0 z-10 bg-white/70 dark:bg-dark-card-bg/70 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 rounded-b-xl">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                    <span className="text-sm text-gray-500 dark:text-dark-text-muted font-medium">{t('calendar.loadingEvents')}</span>
                                </div>
                            )}
                            <div className="grid grid-cols-7 divide-x divide-y divide-gray-300 dark:divide-dark-text">
                                {cells.map((day, idx) => {
                                    const colIdx = idx % 7;
                                    const isWeekend = isWeekendCol[colIdx];
                                    if (day === null) return <div key={`blank-${idx}`} className={`min-h-[64px] sm:min-h-[96px] ${isWeekend ? 'bg-rose-50/40 dark:bg-rose-950/20' : 'bg-gray-50/60 dark:bg-dark-card-bg/60'}`} />;
                                    const dateKey = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                                    const events = eventMap[dateKey] || [];
                                    const isToday = dateKey === todayStr;
                                    return (
                                        <div key={dateKey} className={`min-h-[64px] sm:min-h-[96px] p-1 sm:p-1.5 overflow-hidden ${isToday ? 'bg-blue-50 dark:bg-blue-900/20' : isWeekend ? 'bg-rose-50/30 dark:bg-rose-950/10 hover:bg-rose-50/60 dark:hover:bg-rose-950/20' : 'hover:bg-gray-50/80 dark:hover:bg-dark-surface-hover'}`}>
                                            <span className={`inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 text-xs sm:text-sm rounded-full font-medium ${isToday ? 'bg-primary text-black ring-2 ring-primary/40 font-bold' : 'text-gray-700 dark:text-dark-text-secondary'}`}>
                                                {day}
                                            </span>
                                            <div className="mt-0.5 space-y-0.5">
                                                {events.map((ev, i) => {
                                                    const st = (ev.type === 'due' && ev.litter?.birthDate)
                                                        ? { ...typeStyles.due, bg: 'bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-500 dark:text-dark-text-muted border border-gray-300 dark:border-dark-text-muted', label: t('calendar.types.dueBorn') }
                                                        : (typeStyles[ev.type] || typeStyles.born);
                                                    return (
                                                        <button
                                                            key={i}
                                                            onClick={() => setCalendarTooltip(prev => (prev?.key === `${dateKey}-${i}`) ? null : { key: `${dateKey}-${i}`, litter: ev.litter, animal: ev.animal, type: ev.type })}
                                                            className={`w-full text-left px-1 py-0.5 sm:px-1.5 sm:py-1 rounded text-[9px] sm:text-[11px] leading-tight font-medium overflow-hidden transition-colors ${st.bg}`}
                                                            title={ev.animal ? `${st.label}: ${ev.type === 'show' ? ev.animal._calLabel : getAnimalDisplayName(ev.animal)}` : `${st.label}: ${getLitterName(ev.litter)} (${getSireDam(ev.litter)})`}
                                                        >
                                                            <span className="flex items-start gap-1 min-w-0 w-full">
                                                                {getEventIcon(ev.type, 11, 'mt-[1px] flex-shrink-0')}
                                                                <span className="min-w-0 overflow-hidden"><PillLabel ev={ev} /></span>
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Selected event detail */}
                {calendarTooltip && (() => {
                    if (calendarTooltip.animal) {
                        const a = calendarTooltip.animal;
                        const st = typeStyles[calendarTooltip.type] || typeStyles.born;
                        return (
                            <div className="mx-3 mb-3 mt-2 p-3 bg-gray-50 dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text rounded-lg">
                                <div className="flex justify-between items-start gap-2 mb-2">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${st.bg}`}>{st.label}</span>
                                        <span className="font-bold text-gray-800 dark:text-dark-text text-sm">{a._calLabel || getAnimalDisplayName(a)}</span>
                                    </div>
                                    <button onClick={() => setCalendarTooltip(null)} aria-label={t('calendar.closeDetails')} className="text-gray-400 hover:text-gray-600 flex-shrink-0"><X size={16} /></button>
                                </div>
                                <div className="space-y-1">
                                    {calendarTooltip.type === 'birthday' && (<>
                                        {a.id_public && <TooltipRow label={t('calendar.detail.id')} value={a.id_public} />}
                                        {a.species && <TooltipRow label={t('calendar.detail.species')} value={getLocalizedSpeciesName(a.species)} />}
                                        {a.gender && <TooltipRow label={t('calendar.detail.gender')} value={a.gender} />}
                                        {a.birthDate && (() => {
                                            const born = new Date(String(a.birthDate).substring(0,10) + 'T00:00:00');
                                            const now = new Date(); now.setHours(0,0,0,0);
                                            const ageDays = Math.round((now - born) / 86400000);
                                            const years = Math.floor(ageDays / 365);
                                            const months = Math.floor((ageDays % 365) / 30);
                                            const days = ageDays % 30;
                                            const ageStr = years > 0 ? t('calendar.ageYMD', { years, months, days }) : (months > 0 ? t('calendar.ageMD', { months, days }) : t('calendar.ageD', { days }));
                                            return (<>
                                                <TooltipRow label={t('calendar.detail.birthday')} value={fmtD(a.birthDate)} />
                                                <TooltipRow label={t('calendar.detail.ageToday')} value={ageStr} />
                                            </>);
                                        })()}
                                    </>)}
                                    {(calendarTooltip.type === 'feeding' || calendarTooltip.type === 'maintenance') && (<>
                                        {a.id_public && <TooltipRow label={t('calendar.detail.animal')} value={getAnimalDisplayName(a)} />}
                                        {a.species && <TooltipRow label={t('calendar.detail.species')} value={getLocalizedSpeciesName(a.species)} />}
                                        <TooltipRow label={t('calendar.detail.schedule')} value={a._calDetail} />
                                    </>)}
                                    {(calendarTooltip.type === 'grooming' || calendarTooltip.type === 'training') && (<>
                                        <TooltipRow label={t('calendar.detail.task')} value={a._calLabel} />
                                        {a.id_public && <TooltipRow label={t('calendar.detail.animal')} value={getAnimalDisplayName(a)} />}
                                        {a.species && <TooltipRow label={t('calendar.detail.species')} value={getLocalizedSpeciesName(a.species)} />}
                                    </>)}
                                    {calendarTooltip.type === 'health' && (<>
                                        <TooltipRow label={t('calendar.detail.item')} value={a._calLabel} />
                                        {a.id_public && <TooltipRow label={t('calendar.detail.animal')} value={getAnimalDisplayName(a)} />}
                                        {a.species && <TooltipRow label={t('calendar.detail.species')} value={getLocalizedSpeciesName(a.species)} />}
                                    </>)}
                                    {calendarTooltip.type === 'caretask' && (<>
                                        <TooltipRow label={t('calendar.detail.task')} value={a._calLabel} />
                                        <TooltipRow label={t('calendar.detail.animalOrEnclosure')} value={a._calDetail} />
                                    </>)}
                                    {calendarTooltip.type === 'supply' && (<>
                                        <TooltipRow label={t('calendar.detail.supply')} value={a._calLabel} />
                                        <TooltipRow label={t('calendar.detail.category')} value={a._calDetail} />
                                    </>)}
                                    {calendarTooltip.type === 'show' && (<>
                                        {a._isDeadline && <p className="text-sm text-gray-800 dark:text-dark-text">{t('calendar.detail.lastEntryDay')}</p>}
                                        <TooltipRow label={t('calendar.detail.location')} value={a._calDetail} />
                                        <button onClick={() => navigate(`/shows/${a._showId}`)} className="mt-1 px-3 py-1 text-sm bg-primary hover:bg-primary/90 text-black rounded">{t('shows.open')}</button>
                                    </>)}
                                    {calendarTooltip.type === 'milestone' && (<>
                                        <TooltipRow label={t('calendar.detail.animal')} value={a._calDetail} />
                                        {a._milestoneInterval && a._milestoneUnit && (
                                            <TooltipRow label={t('calendar.detail.repeats')} value={t('calendar.detail.everyInterval', { count: Number(a._milestoneInterval), unit: t(`calendar.unit.${a._milestoneUnit}`, { count: Number(a._milestoneInterval), defaultValue: a._milestoneUnit }) })} />
                                        )}
                                        {!a._milestoneInterval && <TooltipRow label={t('calendar.detail.type')} value={t('calendar.detail.oneTime')} />}
                                    </>)}
                                </div>
                            </div>
                        );
                    }

                    const l = calendarTooltip.litter;
                    const type = calendarTooltip.type;
                    const sn = getParentDisplayName(l.sire, l.sireId_public);
                    const dn = getParentDisplayName(l.dam, l.damId_public);
                    const pairName = l.breedingPairCodeName || l.litter_id_public || t('calendar.unnamedLitter');
                    const callId = l.litter_id_public;

                    const daysStatus = (() => {
                        if (l.birthDate) return { text: t('calendar.detail.bornOn', { date: fmtD(l.birthDate) }), cls: 'text-violet-600 font-semibold' };
                        if (!l.expectedDueDate) return null;
                        const due = new Date(l.expectedDueDate); if (isNaN(due)) return null;
                        const now = new Date(); now.setHours(0,0,0,0); due.setHours(0,0,0,0);
                        const diff = Math.round((due - now) / 86400000);
                        if (diff > 0) return { text: t('calendar.detail.daysRemaining', { count: diff }), cls: 'text-pink-600' };
                        if (diff === 0) return { text: t('calendar.dueToday'), cls: 'text-amber-600 font-semibold' };
                        return { text: t('calendar.detail.daysOverdue', { count: Math.abs(diff) }), cls: 'text-red-600 font-semibold' };
                    })();

                    const Row = ({ label, value, cls }) => {
                        if (value == null || value === '') return null;
                        return <div className="flex gap-2 text-sm"><span className="text-gray-500 dark:text-dark-text-muted w-32 flex-shrink-0">{label}</span><span className={`text-gray-800 dark:text-dark-text font-medium ${cls || ''}`}>{value}</span></div>;
                    };

                    const tooltipPillStyle = (type === 'due' && l.birthDate)
                        ? { bg: 'bg-gray-100 dark:bg-dark-surface text-gray-500 dark:text-dark-text-muted border border-gray-300 dark:border-dark-text-muted', label: t('calendar.types.dueBorn') }
                        : (typeStyles[type] || typeStyles.born);

                    return (
                        <div className="mx-3 mb-3 mt-2 p-3 bg-gray-50 dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text rounded-lg">
                            <div className="flex justify-between items-start gap-2 mb-3 pb-2 border-b border-gray-200 dark:border-dark-text">
                                <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${tooltipPillStyle.bg}`}>{tooltipPillStyle.label}</span>
                                        <span className="font-bold text-gray-800 dark:text-dark-text text-sm">{l.breedingPairCodeName ? pairName : `${sn} · ${dn}`}</span>
                                    </div>
                                    {callId && <p className="text-xs text-gray-400 dark:text-dark-text-muted mt-0.5">{callId}</p>}
                                </div>
                                <button onClick={() => setCalendarTooltip(null)} aria-label={t('calendar.closeDetails')} className="text-gray-400 dark:text-dark-text-muted hover:text-gray-600 dark:hover:text-dark-text flex-shrink-0"><X size={16} /></button>
                            </div>
                            <div className="space-y-1.5">
                                {type === 'due' && (<>
                                    <Row label={t('calendar.detail.mated')} value={fmtD(l.matingDate)} />
                                    <Row label={t('calendar.detail.due')} value={fmtD(l.expectedDueDate)} />
                                    {daysStatus && <div className="flex gap-2 text-sm"><span className="text-gray-500 dark:text-dark-text-muted w-32 flex-shrink-0">{t('calendar.detail.status')}</span><span className={daysStatus.cls}>{daysStatus.text}</span></div>}
                                    <Row label={t('calendar.detail.method')} value={l.breedingMethod && l.breedingMethod !== 'Unknown' ? l.breedingMethod : null} />
                                    <Row label={t('calendar.detail.condition')} value={l.breedingConditionAtTime || null} />
                                </>)}
                                {type === 'born' && (<>
                                    <Row label={t('calendar.detail.birthMethod')} value={l.birthMethod || null} />
                                    <Row label={t('calendar.detail.born')} value={fmtD(l.birthDate)} />
                                    <Row label={t('calendar.detail.total')} value={l.litterSizeBorn ?? l.numberBorn ?? null} />
                                    <Row label={t('calendar.detail.males')} value={l.maleCount ?? null} />
                                    <Row label={t('calendar.detail.females')} value={l.femaleCount ?? null} />
                                    <div className="flex gap-2 text-sm"><span className="text-gray-500 dark:text-dark-text-muted w-32 flex-shrink-0">{t('calendar.detail.stillborn')}</span><span className="text-gray-800 dark:text-dark-text font-medium">{l.stillbornCount ?? 0}</span></div>
                                    <div className="flex gap-2 text-sm"><span className="text-gray-500 dark:text-dark-text-muted w-32 flex-shrink-0">{t('calendar.detail.weaned')}</span><span className="text-gray-800 dark:text-dark-text font-medium">{l.litterSizeWeaned ?? l.numberWeaned ?? 0}</span></div>
                                    <Row label={t('calendar.detail.weaningDate')} value={fmtD(l.weaningDate)} />
                                </>)}
                                {type === 'weaned' && (() => {
                                    const weanStatus = (() => {
                                        if (!l.weaningDate) return null;
                                        const wd = new Date(l.weaningDate); if (isNaN(wd)) return null;
                                        const now = new Date(); now.setHours(0,0,0,0); wd.setHours(0,0,0,0);
                                        const diff = Math.round((wd - now) / 86400000);
                                        if (diff > 0) return { text: t('calendar.detail.dueInDays', { count: diff }), cls: 'text-violet-600' };
                                        if (diff === 0) return { text: t('calendar.detail.weaningToday'), cls: 'text-amber-600 font-semibold' };
                                        return { text: t('calendar.detail.daysOverdue', { count: Math.abs(diff) }), cls: 'text-red-600 font-semibold' };
                                    })();
                                    const ageInDays = (() => {
                                        if (!l.birthDate || !l.weaningDate) return null;
                                        const b = new Date(l.birthDate); const w = new Date(l.weaningDate);
                                        if (isNaN(b) || isNaN(w)) return null;
                                        return Math.round((w - b) / 86400000);
                                    })();
                                    return (<>
                                        <Row label={t('calendar.detail.born')} value={fmtD(l.birthDate)} />
                                        <Row label={t('calendar.detail.weaningDate')} value={fmtD(l.weaningDate)} />
                                        {ageInDays != null && <div className="flex gap-2 text-sm"><span className="text-gray-500 dark:text-dark-text-muted w-32 flex-shrink-0">{t('calendar.detail.age')}</span><span className="text-gray-800 dark:text-dark-text font-medium">{t('calendar.detail.days', { count: ageInDays })}</span></div>}
                                        {weanStatus && <div className="flex gap-2 text-sm"><span className="text-gray-500 dark:text-dark-text-muted w-32 flex-shrink-0">{t('calendar.detail.status')}</span><span className={weanStatus.cls}>{weanStatus.text}</span></div>}
                                    </>);
                                })()}
                                {(type === 'mated' || type === 'planned') && (<>
                                    <Row label={t('calendar.detail.plannedMating')} value={type === 'planned' ? fmtD(l.matingDate) : null} />
                                    <Row label={t('calendar.detail.matingDate')} value={type === 'mated' ? fmtD(l.matingDate) : null} />
                                    <Row label={t('calendar.detail.expectedDue')} value={fmtD(l.expectedDueDate)} />
                                    <Row label={t('calendar.detail.method')} value={l.breedingMethod && l.breedingMethod !== 'Unknown' ? l.breedingMethod : null} />
                                    <Row label={t('calendar.detail.condition')} value={l.breedingConditionAtTime || null} />
                                </>)}
                            </div>
                        </div>
                    );
                })()}

                {/* Month Agenda */}
                <div className="mx-3 mb-3 p-3 bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-semibold text-gray-800 dark:text-dark-text">{t('calendar.monthAgenda')}</h4>
                        <span className="text-xs text-gray-500 dark:text-dark-text-muted">{t('calendar.events', { count: monthEventList.length })}</span>
                    </div>
                    {monthEventList.length === 0 ? (
                        <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('calendar.noEvents')}</p>
                    ) : (
                        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                            {monthEventList.map((ev, idx) => {
                                const st = (ev.type === 'due' && ev.litter?.birthDate)
                                    ? { ...typeStyles.due, bg: 'bg-gray-100 dark:bg-dark-surface text-gray-500 dark:text-dark-text-muted border border-gray-300 dark:border-dark-text-muted', label: t('calendar.types.dueBorn') }
                                    : (typeStyles[ev.type] || typeStyles.born);
                                return (
                                    <button
                                        key={`${ev.dateKey}-${ev.type}-${ev.litter?._id ?? ev.animal?._id ?? idx}-${idx}`}
                                        onClick={() => setCalendarTooltip({ key: `${ev.dateKey}-${idx}`, litter: ev.litter, animal: ev.animal, type: ev.type })}
                                        className="w-full text-left px-2 py-1.5 rounded border border-gray-200 dark:border-dark-text hover:bg-gray-50 dark:hover:bg-dark-surface-hover transition"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full ${st.bg}`}>
                                                {getEventIcon(ev.type, 11)}
                                                {st.label}
                                            </span>
                                            <span className="text-[11px] text-gray-500 dark:text-dark-text-muted">{fmtD(ev.dateKey)}</span>
                                        </div>
                                        <div className="text-xs text-gray-800 dark:text-dark-text mt-1 truncate"><PillLabel ev={ev} /></div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>


            </div>
        </div>
    );
};

export default CalendarPage;
