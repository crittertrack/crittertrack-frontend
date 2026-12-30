import React, { useState, useEffect, useMemo } from 'react';
import i18n from '../../i18n';
import { useTranslation } from 'react-i18next';
import apiClient from '../../utils/apiClient';
import { Calendar, Clock, Star, MessageSquare, Heart, Stethoscope, Droplets, Shield, Users, User, Target, Trash2, Trophy, UtensilsCrossed, FileEdit } from 'lucide-react';
import { formatDate } from '../../utils/dateFormatter';
import { valueLabel } from '../../utils/valueLabel';
import { changeLogLabel } from '../../utils/changeLogLabel';
import { getCurrencySymbol } from '../../utils/locationUtils';
import useOwnership from '../../hooks/useOwnership';
import { ownershipEvents } from '../../utils/ownershipEvents';

const parseJsonArrayField = (data) => {
    if (!data) return [];
    if (typeof data === 'string') {
        try {
            const parsed = JSON.parse(data);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) { return []; }
    }
    return Array.isArray(data) ? data : [];
};

export const getEventIcon = (type) => {
    const icons = {
        'health': <Stethoscope size={14} className="text-blue-500" />,
        'breeding': <Heart size={14} className="text-pink-500" />,
        'ownership': <User size={14} className="text-slate-500" />,
        'keeper': <User size={14} className="text-slate-500" />,
        'show': <Trophy size={14} className="text-amber-500" />,
        'milestones': <Target size={14} className="text-purple-500" />,
        'status': <Calendar size={14} className="text-gray-600 dark:text-dark-text-secondary" />,
        'feeding': <UtensilsCrossed size={14} className="text-green-600 dark:text-green-400" />,
        'care': <Droplets size={14} className="text-blue-600 dark:text-blue-400" />,
        'field': <FileEdit size={14} className="text-gray-500 dark:text-dark-text-muted" />
    };
    return icons[type] || <Calendar size={14} className="text-gray-400 dark:text-dark-text-muted" />;
};

// Turns a raw AnimalLog value into readable text for timeline descriptions.
const formatLogValue = (value) => {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'boolean') return value ? i18n.t('animalDetail.tabs.yes') : i18n.t('animalDetail.tabs.no');
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(T|$)/.test(value)) return formatDate(value) || value;
    if (typeof value === 'object') return null;
    return String(value);
};

// Converts a single AnimalLog document into a timeline event (one card per log entry).
const logToTimelineEvent = (log) => {
    const parts = log.changes.map(c => {
        const newVal = formatLogValue(c.newValue);
        const oldVal = formatLogValue(c.oldValue);
        if (c.field === 'lastFedDate') return null; // covered by the card title itself
        if (oldVal && newVal) return `${changeLogLabel(c)}: ${valueLabel(oldVal)} → ${valueLabel(newVal)}`;
        if (newVal === 'Completed' || newVal === 'Skipped') return `${changeLogLabel(c)}: **${valueLabel(newVal)}**`;
        return `${changeLogLabel(c)}${newVal ? `: ${valueLabel(newVal)}` : ''}`;
    }).filter(Boolean);

    const titles = {
        feeding: log.changes.some(c => c.field === 'lastFedDate' && c.label === 'Feeding Skipped') ? i18n.t('animalDetail.tabs.feedingSkipped') : i18n.t('animalDetail.tabs.fed'),
        care: i18n.t('animalDetail.tabs.careScheduleUpdated'),
        field: i18n.t('animalDetail.tabs.recordUpdated')
    };

    return {
        id: `animallog-${log._id}`,
        type: log.category,
        date: log.createdAt,
        title: titles[log.category] || i18n.t('animalDetail.tabs.animalLog'),
        description: parts.join('; ') || undefined
    };
};

// Renders **marker**-wrapped segments (e.g. "Fed: **Completed**") as bold text.
export const renderBoldText = (text) => text.split(/(\*\*[^*]+\*\*)/g).map((segment, i) => (
    segment.startsWith('**') && segment.endsWith('**')
        ? <strong key={i}>{segment.slice(2, -2)}</strong>
        : <React.Fragment key={i}>{segment}</React.Fragment>
));

const TimelineEvent = ({ event, notes, isPinned }) => {
    const { t } = useTranslation();
    return (
    <div className="relative pl-10 pb-6 group">
        {/* Vertical line */}
        <div className="absolute top-3 left-4 -ml-px h-full w-0.5 bg-purple-500 group-last:hidden"></div>
        {/* Icon */}
        <div className="flex items-center absolute top-0 left-0">
            <div className={`rounded-full h-9 w-9 flex items-center justify-center ring-4 shadow-sm ${
                isPinned ? 'bg-yellow-300 text-yellow-800 dark:text-yellow-300 ring-yellow-100 dark:ring-yellow-800/40' : 'bg-white dark:bg-dark-card-bg text-gray-700 dark:text-dark-text-secondary ring-gray-100 dark:ring-dark-border border border-gray-300 dark:border-dark-border'
            }`}>
                {isPinned ? <Star size={14} fill="currentColor" /> : getEventIcon(event.type)}
            </div>
        </div>
        {/* Content */}
        <div className="ml-2 bg-white dark:bg-dark-card-bg rounded-lg p-3 shadow-sm border border-gray-200 dark:border-dark-border hover:shadow-md transition-shadow">
            <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2 mb-1">
                <p className={`font-semibold text-sm ${isPinned ? 'text-yellow-800 dark:text-yellow-300' : 'text-gray-900 dark:text-dark-text'}`}>
                    {event.title}
                    {isPinned && <Star size={12} className="inline ml-1" fill="currentColor" />}
                </p>
                <time className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary whitespace-nowrap">{formatDate(event.date)}</time>
            </div>
            {event.description && <p className="text-xs text-gray-700 dark:text-dark-text-secondary mb-2">{renderBoldText(event.description)}</p>}
            {notes && notes.length > 0 && (
                <div className="mt-2 space-y-1">
                    {notes.map(note => (
                        <div key={note.id} className="text-xs bg-blue-50 dark:bg-blue-900/20 p-2 rounded border border-blue-300">
                            <div className="flex gap-1 mb-1 items-center text-blue-800 dark:text-blue-300 font-medium">
                                <MessageSquare size={12} />
                                <span>{t('animalDetail.timeline.note')}</span>
                            </div>
                            <p className="text-gray-800 dark:text-dark-text">{note.noteText}</p>
                            <p className="text-gray-600 dark:text-dark-text-secondary text-[10px] mt-1">{formatDate(note.dateAdded)}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    </div>
    );
};

// Aggregate all timeline events for a single animal, given its already-fetched AnimalLog docs.
// Standalone (not a hook/component) so other views (e.g. the Dashboard tab's "Recent Activity"
// preview) can share the exact same event list instead of maintaining their own duplicated logic.
const aggregateAnimalTimelineEvents = (animal, animalLogs) => {
        const events = [];
        const milestones = parseJsonArrayField(animal.milestones) || [];

        // Milestones
        milestones.forEach((m, idx) => {
            if (m?.startDate) {
                events.push({
                    id: m.id || `milestone-${m.startDate}-${idx}`,
                    type: 'milestones',
                    date: m.startDate,
                    title: m.label || i18n.t('animalDetail.tabs.milestone'),
                    description: m.description || ''
                });
            }
        });

        // Health events
        if (animal.quarantineDetails?.startDate) {
            events.push({
                id: 'quarantine-start-' + animal.quarantineDetails.startDate,
                type: 'health',
                date: animal.quarantineDetails.startDate,
                title: i18n.t('animalDetail.tabs.quarantineStarted'),
                description: animal.quarantineDetails.reason || i18n.t('health.quarantine')
            });
        }

        if (animal.quarantineDetails?.endDate && animal.quarantineDetails.status === 'None') {
            events.push({
                id: 'quarantine-end-' + animal.quarantineDetails.endDate,
                type: 'health',
                date: animal.quarantineDetails.endDate,
                title: i18n.t('animalDetail.tabs.quarantineEnded'),
                description: animal.quarantineDetails.reason || i18n.t('health.quarantine')
            });
        }

        (parseJsonArrayField(animal.quarantineHistory) || []).forEach((period, idx) => {
            if (period?.startDate) {
                events.push({
                    id: `quarantine-hist-start-${period.startDate}-${idx}`,
                    type: 'health',
                    date: period.startDate,
                    title: i18n.t('animalDetail.tabs.quarantineStarted'),
                    description: period.reason || i18n.t('health.quarantine')
                });
            }
            if (period?.endDate) {
                events.push({
                    id: `quarantine-hist-end-${period.endDate}-${idx}`,
                    type: 'health',
                    date: period.endDate,
                    title: i18n.t('animalDetail.tabs.quarantineEnded'),
                    description: period.reason || i18n.t('health.quarantine')
                });
            }
        });

        // Treatment periods are now defined entirely by medications (see below) rather than a
        // separate treatmentDetails period.
        (parseJsonArrayField(animal.medications) || []).forEach((med, idx) => {
            if (!med) return;
            if (med.startDate) {
                events.push({
                    id: `med-start-${med.id || idx}-${med.startDate}`,
                    type: 'health',
                    date: med.startDate,
                    title: i18n.t('audit.timeline.medicationStarted', { name: med.name || i18n.t('animalDetail.health.medication') }),
                    description: [med.reason, med.dose ? i18n.t('audit.timeline.dose', { dose: med.dose }) : null].filter(Boolean).join(' ✗ ') || i18n.t('audit.timeline.medicationStartedShort')
                });
            }
            (med.administrations || []).forEach((admin, aIdx) => {
                if (admin?.date) {
                    events.push({
                        id: `med-admin-${med.id || idx}-${aIdx}-${admin.date}`,
                        type: 'health',
                        date: admin.date,
                        title: i18n.t('audit.timeline.treatmentPerformed', { name: med.name || i18n.t('animalDetail.health.medication') }),
                        description: med.dose ? i18n.t('audit.timeline.doseAdministered', { dose: med.dose }) : i18n.t('audit.timeline.scheduledDose')
                    });
                }
            });
            if (med.stopDate) {
                events.push({
                    id: `med-stop-${med.id || idx}-${med.stopDate}`,
                    type: 'health',
                    date: med.stopDate,
                    title: i18n.t('audit.timeline.medicationFinished', { name: med.name || i18n.t('animalDetail.health.medication') }),
                    description: med.reason || i18n.t('audit.timeline.courseEnded')
                });
            }
        });

        if (animal.spayNeuterDate) {
            events.push({
                id: 'spay-neuter-' + animal.spayNeuterDate,
                type: 'health',
                date: animal.spayNeuterDate,
                title: i18n.t('animalDetail.tabs.spayNeuterSurgery'),
                description: i18n.t('animalDetail.tabs.surgicalSterilization')
            });
        }

        (parseJsonArrayField(animal.vetVisits) || []).forEach((visit, idx) => {
            if (visit?.date) {
                events.push({
                    id: `vet-${visit.date}-${idx}`,
                    type: 'health',
                    date: visit.date,
                    title: i18n.t('animalDetail.tabs.vetVisit'),
                    description: visit.reason || i18n.t('audit.timeline.vetVisit')
                });
            }
        });

        (parseJsonArrayField(animal.vaccinations) || []).forEach((vacc, idx) => {
            if (vacc?.date) {
                events.push({
                    id: `vacc-${vacc.date}-${idx}`,
                    type: 'health',
                    date: vacc.date,
                    title: i18n.t('animalDetail.tabs.vaccination'),
                    description: vacc.name || i18n.t('animalDetail.tabs.vaccination')
                });
            }
        });

        (parseJsonArrayField(animal.medicalProcedures) || []).forEach((proc, idx) => {
            if (proc?.date) {
                events.push({
                    id: `proc-${proc.date}-${idx}`,
                    type: 'health',
                    date: proc.date,
                    title: i18n.t('animalDetail.tabs.medicalProcedure'),
                    description: proc.name || proc.procedure || i18n.t('audit.timeline.procedure')
                });
            }
        });

        (parseJsonArrayField(animal.labResults) || []).forEach((lab, idx) => {
            if (lab?.date) {
                events.push({
                    id: `lab-${lab.date}-${idx}`,
                    type: 'health',
                    date: lab.date,
                    title: i18n.t('animalDetail.tabs.labResults'),
                    description: lab.testName || lab.name || i18n.t('audit.timeline.labTest')
                });
            }
        });

        (parseJsonArrayField(animal.dewormingRecords) || []).forEach((deworming, idx) => {
            if (deworming?.date) {
                events.push({
                    id: `deworming-${deworming.date}-${idx}`,
                    type: 'health',
                    date: deworming.date,
                    title: i18n.t('animalDetail.tabs.dewormingTreatment'),
                    description: deworming.type || i18n.t('animalDetail.records.deworming')
                });
            }
        });

        (parseJsonArrayField(animal.parasiteControl) || []).forEach((parasite, idx) => {
            if (parasite?.date) {
                events.push({
                    id: `parasite-${parasite.date}-${idx}`,
                    type: 'health',
                    date: parasite.date,
                    title: i18n.t('animalDetail.tabs.parasitePrevention'),
                    description: parasite.type || i18n.t('animalDetail.health.parasiteControl')
                });
            }
        });

        // Breeding events
        if (animal.lastHeatDate) {
            events.push({
                id: 'last-heat-' + animal.lastHeatDate,
                type: 'breeding',
                date: animal.lastHeatDate,
                title: i18n.t('animalDetail.tabs.heatCycle'),
                description: i18n.t('animalDetail.tabs.lastEstrusCycle')
            });
        }

        if (animal.lastReproductiveEventDate) {
            events.push({
                id: 'last-repro-' + animal.lastReproductiveEventDate,
                type: 'breeding',
                date: animal.lastReproductiveEventDate,
                title: i18n.t('animalDetail.tabs.reproductiveEvent'),
                description: i18n.t('animalDetail.tabs.lastReproductiveEvent')
            });
        }

        if (animal.lastMatingDate) {
            events.push({
                id: 'last-mating-' + animal.lastMatingDate,
                type: 'breeding',
                date: animal.lastMatingDate,
                title: i18n.t('animalDetail.tabs.lastMating'),
                description: i18n.t('animalDetail.tabs.previousMatingEvent')
            });
        }

        if (animal.lastConceptionDate) {
            events.push({
                id: 'last-conception-' + animal.lastConceptionDate,
                type: 'breeding',
                date: animal.lastConceptionDate,
                title: i18n.t('animalDetail.tabs.conception'),
                description: i18n.t('animalDetail.tabs.successfulConception')
            });
        }

        if (animal.matingDate) {
            events.push({
                id: 'mating-' + animal.matingDate,
                type: 'breeding',
                date: animal.matingDate,
                title: i18n.t('animalDetail.tabs.mating'),
                description: i18n.t('animalDetail.tabs.animalMatingDate')
            });
        }

        if (animal.expectedDueDate) {
            events.push({
                id: 'expected-delivery-' + animal.expectedDueDate,
                type: 'breeding',
                date: animal.expectedDueDate,
                title: i18n.t('animalDetail.tabs.expectedDelivery'),
                description: i18n.t('animalDetail.tabs.expectedDeliveryBirthDate')
            });
        }

        if (animal.developmentPeriodStart) {
            events.push({
                id: 'dev-start-' + animal.developmentPeriodStart,
                type: 'breeding',
                date: animal.developmentPeriodStart,
                title: i18n.t('animalDetail.tabs.developmentPeriodStarted'),
                description: i18n.t('animalDetail.tabs.pregnancyDevelopmentPeriodBeginning')
            });
        }

        if (animal.nursingStartDate) {
            events.push({
                id: 'nursing-start-' + animal.nursingStartDate,
                type: 'breeding',
                date: animal.nursingStartDate,
                title: i18n.t('animalDetail.tabs.nursingStarted'),
                description: i18n.t('animalDetail.tabs.nursingPeriodBegan')
            });
        }

        if (animal.weaningDate) {
            events.push({
                id: 'weaning-' + animal.weaningDate,
                type: 'breeding',
                date: animal.weaningDate,
                title: i18n.t('animalDetail.tabs.weaning'),
                description: i18n.t('animalDetail.tabs.offspringWeaningDate')
            });
        }

        if (animal.lastPregnancyDate) {
            events.push({
                id: 'last-pregnancy-' + animal.lastPregnancyDate,
                type: 'breeding',
                date: animal.lastPregnancyDate,
                title: i18n.t('animalDetail.tabs.lastPregnancy'),
                description: i18n.t('animalDetail.tabs.previousPregnancyOccurrence')
            });
        }

        (parseJsonArrayField(animal.breedingRecords) || []).forEach((record, idx) => {
            if (record?.birthEventDate) {
                events.push({
                    id: `birth-${record.birthEventDate}-${idx}`,
                    type: 'breeding',
                    date: record.birthEventDate,
                    title: i18n.t('animalDetail.tabs.birthHatchingEvent'),
                    description: i18n.t('audit.timeline.litterSize', { count: record.litterSizeBorn || i18n.t('animalList.unknown') })
                });
            }
        });

        // Ownership events
        (animal.ownershipHistory || []).forEach((ownership, idx) => {
            if (ownership?.startDate) {
                events.push({
                    id: `ownership-${ownership.startDate}-${idx}`,
                    type: 'ownership',
                    date: ownership.startDate,
                    title: i18n.t('animalDetail.tabs.keeperChanged'),
                    description: i18n.t('audit.timeline.newKeeper', { name: ownership.ownerName || i18n.t('animalList.unknown') })
                });
            }
        });

        if (animal.purchaseDate) {
            events.push({
                id: 'purchase-' + animal.purchaseDate,
                type: 'ownership',
                date: animal.purchaseDate,
                title: i18n.t('animalDetail.tabs.animalPurchased'),
                description: i18n.t('audit.timeline.purchasedFor', { price: animal.purchasePrice ? `${getCurrencySymbol(animal.purchasePriceCurrency || 'USD')}${animal.purchasePrice}` : i18n.t('audit.timeline.unknownPrice') })
            });
        }

        if (animal.saleDate) {
            events.push({
                id: 'sale-' + animal.saleDate,
                type: 'ownership',
                date: animal.saleDate,
                title: i18n.t('animalDetail.tabs.animalSold'),
                description: i18n.t('audit.timeline.soldFor', { price: animal.salePrice ? `${getCurrencySymbol(animal.saleRecordCurrency || 'USD')}${animal.salePrice}` : i18n.t('audit.timeline.unknownPrice') })
            });
        }

        // Show events
        (parseJsonArrayField(animal.shows) || []).forEach((show, idx) => {
            if (show?.date) {
                const titleText = show.titleEarned ? ` - ${show.titleEarned}` : '';
                const scoreText = show.score ? ` (${show.score})` : '';
                events.push({
                    id: `show-${show.date}-${idx}`,
                    type: 'show',
                    date: show.date,
                    title: `${i18n.t('animalDetail.records.show')}: ${show.showName}${titleText}`,
                    description: `${i18n.t('animalDetail.records.judge')}: ${show.judgeName || i18n.t('animalList.unknown')}${scoreText}${show.judgeComments ? ` - ${show.judgeComments}` : ''}`
                });
            }
        });

        // Status changes
        if (animal.deceasedDate) {
            events.push({
                id: 'death-' + animal.deceasedDate,
                type: 'status',
                date: animal.deceasedDate,
                title: animal.status === 'Culled' ? i18n.t('animalDetail.tabs.animalCulled') : i18n.t('animalDetail.tabs.animalDeceased'),
                description: i18n.t('animalDetail.tabs.statusLine', { status: valueLabel(animal.status || 'Deceased') })
            });
        }

        // Feeding/care/field edit entries from the AnimalLog collection
        animalLogs.forEach(log => events.push(logToTimelineEvent(log)));

        return events.sort((a, b) => new Date(b.date) - new Date(a.date));
};

// Fetches an animal's AnimalLog entries and returns the fully-aggregated, sorted timeline event
// list (derived events + logged actions). Shared by TimelineTabContent and any other view that
// needs the same data (e.g. a "Recent Activity" preview of the last N events).
export const useAnimalTimelineEvents = (animal, API_BASE_URL, authToken) => {
    const [animalLogs, setAnimalLogs] = useState([]);

    useEffect(() => {
        // Skip entirely for guest/unauthenticated views (public marketplace pages) the
        // endpoint requires a valid token anyway, so this avoids a guaranteed 401 on every load.
        if (!animal?.id_public || !API_BASE_URL || !authToken) return;
        let cancelled = false;
        apiClient.get(`/animals/${animal.id_public}/logs`)
            .then(res => { if (!cancelled) setAnimalLogs(Array.isArray(res.data) ? res.data : []); })
            .catch(err => console.error('Failed to fetch animal logs for timeline:', err));
        return () => { cancelled = true; };
    }, [animal?.id_public, API_BASE_URL, authToken]);

    const ownership = useOwnership(animal, authToken);
    return useMemo(() => {
        const events = aggregateAnimalTimelineEvents(animal, animalLogs);
        // The sale typed on the animal itself is in both lists.
        const day = (date) => (date ? String(date).slice(0, 10) : '');
        const extra = ownership && ownershipEvents({ ...ownership, sales: ownership.sales.filter((s) => s.date && !(day(s.date) === day(animal.saleDate) && s.price === animal.salePrice)) });
        return extra?.length ? [...events, ...extra].sort((a, b) => new Date(b.date) - new Date(a.date)) : events;
    }, [animal, animalLogs, ownership]);
};

export const TimelineTabContent = ({ animal, API_BASE_URL, authToken }) => {
    const { t } = useTranslation();
    const timelineNotes = parseJsonArrayField(animal.timelineNotes) || [];
    const pinnedEvents = parseJsonArrayField(animal.pinnedEvents) || [];
    const allEvents = useAnimalTimelineEvents(animal, API_BASE_URL, authToken);
    const pinnedEventsList = allEvents.filter(e => pinnedEvents.includes(e.id));
    const regularEventsList = allEvents.filter(e => !pinnedEvents.includes(e.id));

    if (allEvents.length === 0) {
        return (
            <div className="bg-white dark:bg-dark-card-bg rounded-lg p-6 flex flex-col items-center justify-center h-64 text-gray-400 dark:text-dark-text-muted">
                <Calendar size={48} className="mb-2" />
                <p className="text-sm">{t('animalDetail.timeline.noTimelineEvents')}</p>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-dark-card-bg rounded-lg p-6 space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text mb-4">
                <Clock size={18} className="inline-block align-middle mr-2" />
                {t('animalDetail.timeline.animalTimeline')}
            </h3>

            <div className="max-w-3xl mx-auto space-y-4">
                {/* Pinned Events */}
                {pinnedEventsList.length > 0 && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-700/60">
                        <h4 className="text-sm font-semibold text-yellow-900 uppercase mb-4 flex items-center gap-2">
                            <Star size={14} fill="currentColor" /> {t('animalDetail.timeline.pinnedEvents')}
                        </h4>
                        <div className="space-y-3">
                            {pinnedEventsList.map((event) => (
                                <TimelineEvent 
                                    key={event.id} 
                                    event={event}
                                    notes={timelineNotes.filter(n => n.eventId === event.id)}
                                    isPinned={true}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Regular Events */}
                {regularEventsList.length > 0 && (
                    <div>
                        {pinnedEventsList.length > 0 && (
                            <h4 className="text-sm font-semibold text-gray-800 dark:text-dark-text uppercase mb-4">{t('animalDetail.timeline.allEvents')}</h4>
                        )}
                        <div className="space-y-3">
                            {regularEventsList.map((event) => (
                                <TimelineEvent 
                                    key={event.id} 
                                    event={event}
                                    notes={timelineNotes.filter(n => n.eventId === event.id)}
                                    isPinned={false}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};