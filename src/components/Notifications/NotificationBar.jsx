import { getDateLocale } from '../../utils/dateLocale';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import i18n from '../../i18n';
import { useTranslation } from 'react-i18next';
import { Capacitor } from '@capacitor/core';
import apiClient from '../../utils/apiClient';
import { notificationText } from '../../utils/notificationText';
import { useNavigate } from 'react-router-dom';
import {
  Shield, Info, AlertTriangle, CheckCircle, X,
  Utensils, Scissors, Dumbbell, Heart, HeartPulse, Wrench, Package, Cake, ClipboardList,
} from 'lucide-react';
import { useUnreadMessages, useUnreadNotifications } from '../../hooks/useNotificationCounts';
import { getUserKey } from '../../utils/userKey';
import { ALERT_CATEGORIES } from '../../utils/alertCategories';
import { isDeadStatus } from '../../utils/constants';
import { GROOMING_SCHEDULE_DEFS, TRAINING_SCHEDULE_DEFS } from '../../utils/scheduleFieldDefs';
import { parseLocalDate } from '../../utils/dateFormatter';
import { remapLegacyHealthStatus } from '../../utils/medicalStatus';
import { formatAnimalDisplayName } from '../../utils/animalDisplayName';
import '../NewsTickerBanner.css';

// Day-based "is this overdue" check (grooming/training/maintenance schedules).
const isTaskDue = (lastDate, freqDays) => {
  if (!freqDays) return false;
  if (!lastDate) return true;
  const last = parseLocalDate(lastDate);
  if (!last) return true;
  last.setHours(0, 0, 0, 0);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.floor((today - last) / 86400000) >= Number(freqDays);
};

// Hours-based "is this overdue" check (feeding supports multiple feedings/day).
const isFeedingDue = (lastDate, intervalHours) => {
  if (!intervalHours) return false;
  if (!lastDate) return true;
  const d = new Date(lastDate);
  if (isNaN(d.getTime())) return false;
  return (Date.now() - d.getTime()) / 3600000 >= Number(intervalHours);
};

// Enclosure cleaningTasks store frequency+frequencyUnit, not frequencyDays convert so isTaskDue works.
const cleaningTaskFreqDays = (t) => {
  if (t.frequencyDays) return t.frequencyDays;
  if (!t.frequency) return null;
  const mult = t.frequencyUnit === 'weeks' ? 7 : t.frequencyUnit === 'months' ? 30 : t.frequencyUnit === 'years' ? 365 : 1;
  return t.frequency * mult;
};

// Same display-name precedence as MessagesView's conversation list (getDisplayName).
const getSenderDisplayName = (user) => {
  if (!user) return i18n.t('notifications.bar.unknownUser');
  if (user.displayName) return user.displayName;
  if (user.showBreederName && user.breederName) return user.breederName;
  if (user.showPersonalName && user.personalName) return user.personalName;
  return i18n.t('notifications.bar.user', { id: user.id_public });
};

// Fallback descriptions for notification types that lack an animalName/requestedBy_name.
const NOTIFICATION_TYPE_LABELS = {
  breeder_request: 'a breeder request', parent_request: 'a parent request',
  transfer_request: 'a transfer request', transfer_accepted: 'an accepted transfer', transfer_declined: 'a declined transfer',
  transfer_cancelled: 'a cancelled transfer', animal_returned: 'a returned animal', animal_recalled: 'a recalled animal',
  litter_assignment: 'a litter assignment', mating_reminder: 'a mating reminder', show_reminder: 'a show reminder',
  new_rating: 'a new rating', bug_report_update: 'your bug report', report_status_update: 'a report you filed',
  report_feedback: 'a report you filed',
};
const describeNotification = (n) => {
  if (!n) return '';
  if (n.animalName) {
    const name = String(n.animalName).trim();
    const prefix = n.animalPrefix ? String(n.animalPrefix).trim() : '';
    // animalName may already include the prefix; avoid showing it twice.
    if (!prefix || name.toLowerCase().startsWith(`${prefix.toLowerCase()} `) || name.toLowerCase() === prefix.toLowerCase()) return name;
    return `${prefix} ${name}`;
  }
  if (n.requestedBy_name) return n.requestedBy_name;
  return NOTIFICATION_TYPE_LABELS[n.type] ? i18n.t(`notifications.bar.type_${n.type}`, { defaultValue: NOTIFICATION_TYPE_LABELS[n.type] }) : i18n.t('notifications.bar.anUpdate');
};

// Matches AnimalList's own [prefix, name, suffix] display convention.
const animalDisplayName = (a) => formatAnimalDisplayName({ ...a, name: a?.name || i18n.t('notifications.bar.unnamedAnimal') });

// "(Name1, Name2 +N more)" keeps the ticker text from growing unbounded.
const formatNameList = (names, max = 2) => {
  if (!names.length) return '';
  if (names.length <= max) return `(${names.join(', ')})`;
  return `(${names.slice(0, max).join(', ')} ${i18n.t('notifications.bar.moreNames', { count: names.length - max })})`;
};

const defaultAlertSettings = () =>
  Object.keys(ALERT_CATEGORIES).reduce((acc, key) => ({ ...acc, [key]: true }), {});

// Single global banner shown on every page: unread messages/notifications, moderator
// warnings/notices, and the user's optional care/breeding alert categories. Auto-scrolls
// (ticker-style, matching NewsTickerBanner's motion) when there's more than one item.
// Ids of ticker items covered by the Lite web Notifications quick-actions page in Lite mode
// these route there instead of their normal onClick (mostly navigate('/', {state:{animalView}})
// calls that Lite's defensive animalView guard just bounces back to 'list', making them no-ops).

const NotificationBar = ({ authToken, API_BASE_URL, userProfile, setShowNotifications, setShowMessages }) => {
    const { t } = useTranslation();
  // Lite renders identically to Full see utils/liteMode.js.
  const navigate = useNavigate();
  const userKey = useMemo(() => getUserKey(authToken), [authToken]);

  const { count: totalMessageCount, adminCount, isLoading: messagesLoading, refetch: refetchMessages } = useUnreadMessages(authToken, API_BASE_URL);
  const { count: notificationCount, isLoading: notificationsLoading, refetch: refetchNotifications } = useUnreadNotifications(authToken, API_BASE_URL);

  const [modMessages, setModMessages] = useState([]);
  const [processingModMessage, setProcessingModMessage] = useState(null);
  const [latestNotification, setLatestNotification] = useState(null);
  const [latestMessageSender, setLatestMessageSender] = useState(null);
  const [animals, setAnimals] = useState([]);
  const [litters, setLitters] = useState([]);
  const [enclosures, setEnclosures] = useState([]);
  const [supplies, setSupplies] = useState([]);
  const [generalCareTasks, setGeneralCareTasks] = useState([]);
  const [careDataLoaded, setCareDataLoaded] = useState(false);
  const [alertSettings, setAlertSettings] = useState(defaultAlertSettings);
  const [expandedId, setExpandedId] = useState(null); // which item's detail popover is open, if any

  // -- Alert category preferences (shared with AnimalList's Alerts dropdown) --
  useEffect(() => {
    const load = () => {
      try {
        const saved = localStorage.getItem(`ct_alert_settings_${userKey}`);
        setAlertSettings(saved ? { ...defaultAlertSettings(), ...JSON.parse(saved) } : defaultAlertSettings());
      } catch { setAlertSettings(defaultAlertSettings()); }
    };
    load();
    window.addEventListener('storage', load);
    return () => window.removeEventListener('storage', load);
  }, [userKey]);

  // -- Moderator notice messages (require explicit acknowledgement) --
  const fetchModMessages = useCallback(async () => {
    if (!authToken) return;
    try {
      const response = await apiClient.get(`/notifications`);
      const all = Array.isArray(response.data) ? response.data : response.data?.notifications || [];
      setModMessages(all.filter(n => n.type === 'moderator_message' && n.status === 'pending'));
      // Backend already sorts newest-first grab the most recent unread, non-admin notification
      // so the ticker can say what it's actually about (e.g. "regarding <animal name>").
      const unread = all.filter(n => !n.read && n.status === 'pending' && !['broadcast', 'announcement', 'moderator_message'].includes(n.type));
      setLatestNotification(unread[0] || null);
    } catch (error) {
      console.error('Failed to fetch moderator messages:', error);
    }
  }, [authToken, API_BASE_URL]);

  useEffect(() => {
    fetchModMessages();
    window.addEventListener('notifications-changed', fetchModMessages);
    return () => window.removeEventListener('notifications-changed', fetchModMessages);
  }, [fetchModMessages]);

  // -- Which contact the most recent unread (non-staff) message is from, for the ticker text --
  const fetchMessagePreview = useCallback(async () => {
    if (!authToken) return;
    try {
      const response = await apiClient.get(`/messages/conversations`);
      const conversations = Array.isArray(response.data) ? response.data : [];
      const unreadConvos = conversations
        .filter(c => c.unreadCount > 0)
        .sort((a, b) => new Date(b.lastMessageDate) - new Date(a.lastMessageDate));
      // Prefer a non-staff sender, but a conversation that once had a mod message (flagged
      // "isStaff") can still carry an unread regular reply counted in regularMessageCount
      // fall back to it rather than leaving the preview blank.
      const preview = unreadConvos.find(c => !c.otherUser?.isStaff) || unreadConvos[0] || null;
      setLatestMessageSender(preview?.otherUser || null);
    } catch (error) {
      console.error('Failed to fetch message preview:', error);
    }
  }, [authToken, API_BASE_URL]);

  useEffect(() => {
    fetchMessagePreview();
    const interval = setInterval(fetchMessagePreview, 60000);
    window.addEventListener('notifications-changed', fetchMessagePreview);
    return () => {
      clearInterval(interval);
      window.removeEventListener('notifications-changed', fetchMessagePreview);
    };
  }, [fetchMessagePreview]);

  const handleAcknowledgeModMessage = async (id) => {
    setProcessingModMessage(id);
    try {
      await apiClient.post(`/notifications/${id}/approve`, {});
      setModMessages(prev => prev.filter(m => m._id !== id));
      setExpandedId(null);
    } catch (error) {
      console.error('Failed to acknowledge moderation notice:', error);
    } finally {
      setProcessingModMessage(null);
    }
  };

  // -- Care/breeding data used to compute the optional alert categories --
  const fetchCareData = useCallback(async () => {
    if (!authToken) return;
    try {
      // Deliberately NOT passing isOwned=true the Dashboard's own "Needs Attention" widgets
      // (AnimalList's activeAnimalsForDashboard) include every non-archived, non-view-only animal
      // regardless of ownership, so restricting to owned-only here silently hid alerts for
      // animals not marked "owned" and made the ticker disagree with the Dashboard.
      const [ar, lr, er, sr, gr] = await Promise.all([
        apiClient.get(`/animals`),
        apiClient.get(`/litters`),
        apiClient.get(`/enclosures`),
        apiClient.get(`/supplies`).catch(() => ({ data: [] })),
        apiClient.get(`/users/general-tasks`).catch(() => ({ data: {} })),
      ]);
      const ownAnimals = (Array.isArray(ar.data) ? ar.data : []).filter(a => !a.isViewOnly && !a.archived);
      setAnimals(ownAnimals);
      setLitters(Array.isArray(lr.data) ? lr.data : []);
      setEnclosures(Array.isArray(er.data) ? er.data : []);
      setSupplies(Array.isArray(sr.data) ? sr.data : []);
      setGeneralCareTasks(Array.isArray(gr.data?.generalCareTasks) ? gr.data.generalCareTasks : []);
    } catch (error) {
      console.error('Failed to fetch care data for alerts:', error);
    } finally {
      setCareDataLoaded(true);
    }
  }, [authToken, API_BASE_URL]);

  useEffect(() => {
    fetchCareData();
    const interval = setInterval(fetchCareData, 5 * 60 * 1000); // refresh every 5 minutes
    window.addEventListener('animals-changed', fetchCareData);
    return () => {
      clearInterval(interval);
      window.removeEventListener('animals-changed', fetchCareData);
    };
  }, [fetchCareData]);

  // -- Compute the optional care/breeding alert items, gated by alertSettings --
  const careItems = useMemo(() => {
    if (!careDataLoaded) return [];
    const items = [];
    const today = new Date(); today.setHours(0, 0, 0, 0);

    if (alertSettings.feeding) {
      const due = animals.filter(a => isFeedingDue(a.lastFedDate, a.feedingIntervalHours));
      if (due.length > 0) items.push({ id: 'feeding', icon: Utensils, iconColor: 'text-amber-300', text: t('notifications.bar.feeding', { count: due.length, names: formatNameList(due.map(animalDisplayName)) }), onClick: () => navigate('/', { state: { animalView: 'feeding' } }) });
    }
    if (alertSettings.grooming) {
      let count = 0;
      const names = new Set();
      animals.forEach(a => GROOMING_SCHEDULE_DEFS.forEach(def => { if (isTaskDue(a[def.key]?.lastDoneDate, a[def.key]?.frequencyDays)) { count++; names.add(animalDisplayName(a)); } }));
      if (count > 0) items.push({ id: 'grooming', icon: Scissors, iconColor: 'text-teal-300', text: t('notifications.bar.grooming', { count, names: formatNameList([...names]) }), onClick: () => navigate('/', { state: { animalView: 'feeding' } }) });
    }
    if (alertSettings.training) {
      let count = 0;
      const names = new Set();
      animals.forEach(a => TRAINING_SCHEDULE_DEFS.forEach(def => { if (isTaskDue(a[def.key]?.lastDoneDate, a[def.key]?.frequencyDays)) { count++; names.add(animalDisplayName(a)); } }));
      if (count > 0) items.push({ id: 'training', icon: Dumbbell, iconColor: 'text-lime-300', text: t('notifications.bar.training', { count, names: formatNameList([...names]) }), onClick: () => navigate('/', { state: { animalView: 'feeding' } }) });
    }
    if (alertSettings.careTasks) {
      const due = generalCareTasks.filter(t => isTaskDue(t.lastDoneDate, cleaningTaskFreqDays(t)));
      const taskNames = due.map(task => {
        const assignedNames = (task.assignedAnimals || [])
          .map(id => animals.find(animal => animal.id_public === id))
          .filter(Boolean)
          .map(animalDisplayName);
        const taskName = task.taskName || t('notifications.bar.customTask');
        return assignedNames.length ? `${taskName} • ${formatNameList(assignedNames)}` : taskName;
      });
      if (due.length > 0) items.push({ id: 'careTasks', icon: ClipboardList, iconColor: 'text-blue-300', text: t('notifications.bar.careTasks', { count: due.length, names: formatNameList(taskNames) }), onClick: () => navigate('/', { state: { animalView: 'feeding' } }) });
    }
    if (alertSettings.reproduction) {
      let mated = 0;
      const matedAnimals = [];
      const dueAnimals = [];
      const weanedAnimals = [];
      const animalNameForId = (id) => {
        if (!id) return null;
        const animal = animals.find(a => a.id_public === id);
        return animal ? animalDisplayName(animal) : id;
      };
      const litterName = litter => litter.litter_id_public || litter.breedingPairCodeName || i18n.t('receipts.litter');
      // Latest born litter per dam the weaning reminder only belongs to the dam's most
      // recent litter (mirrors AnimalList's reproNeedsAttentionList).
      const latestBirthByDam = new Map();
      litters.forEach(l => {
        if (l.birthDate && l.damId_public) {
          const cur = latestBirthByDam.get(l.damId_public);
          if (!cur || new Date(l.birthDate) > new Date(cur.birthDate)) latestBirthByDam.set(l.damId_public, l);
        }
      });

      litters.forEach(l => {
        if (l.matingDate && !l.pregnancyDate && !l.birthDate && !l.birthDateUnknown) {
          const d = parseLocalDate(l.matingDate);
          if (d && Math.round((d.setHours(0, 0, 0, 0) - today) / 86400000) === 0) {
            mated++;
            const parentNames = [...new Set([animalNameForId(l.damId_public), animalNameForId(l.sireId_public)].filter(Boolean))];
            matedAnimals.push(parentNames.length ? parentNames.join(' × ') : litterName(l));
          }
        }
        if (l.expectedDueDate && !l.birthDate && !l.birthDateUnknown && !l.pregnancyLost && !l.isPlanned) {
          const d = parseLocalDate(l.expectedDueDate);
          if (d && Math.round((d.setHours(0, 0, 0, 0) - today) / 86400000) <= 0) {
            dueAnimals.push(animalNameForId(l.damId_public) || litterName(l));
          }
        }
        if (l.birthDate && !l.weaningConfirmed && l.weaningDate) {
          const dam = l.damId_public ? animals.find(a => a.id_public === l.damId_public) : null;
          // Same safety-net as AnimalList: only while the dam is still flagged nursing
          // (the backend auto-clears that past Species.maxNursingDays) and only for the
          // dam's latest birth so never-confirmed historical litters stop showing as
          // "weaning due" forever after a weaning-date backfill.
          const isLatestBirthForDam = l.damId_public && latestBirthByDam.get(l.damId_public)?._id === l._id;
          // Species nursing window (sent by the server) applies even when the dam isn't in
          // the loaded list (archived/deceased), which previously let every old litter through.
          const birth = parseLocalDate(l.birthDate);
          const ageDays = birth ? Math.floor((today - birth.setHours(0, 0, 0, 0)) / 86400000) : null;
          const withinWindow = ageDays !== null && ageDays <= (l.nursingCutoffDays ?? 90);
          const stillNursing = withinWindow && !l.pregnancyLost && (dam ? (!!dam.isNursing && isLatestBirthForDam) : true);
          if (stillNursing) {
            const d = parseLocalDate(l.weaningDate);
            if (d && Math.round((d.setHours(0, 0, 0, 0) - today) / 86400000) <= 0) {
              weanedAnimals.push(animalNameForId(l.damId_public) || litterName(l));
            }
          }
        }
      });
      const due = dueAnimals.length;
      const weaned = weanedAnimals.length;
      const total = mated + due + weaned;
      if (total > 0) {
        const parts = [];
        const matedNames = formatNameList([...new Set(matedAnimals)]);
        const dueNames = formatNameList([...new Set(dueAnimals.filter(Boolean))]);
        const weanedNames = formatNameList([...new Set(weanedAnimals.filter(Boolean))]);
        if (mated > 0) parts.push(t('notifications.bar.matings', { count: mated, names: matedNames ? ` ${matedNames}` : '' }));
        if (due > 0) parts.push(t('notifications.bar.births', { count: due, names: dueNames ? ` ${dueNames}` : '' }));
        if (weaned > 0) parts.push(t('notifications.bar.weanings', { count: weaned, names: weanedNames ? ` ${weanedNames}` : '' }));
        items.push({ id: 'reproduction', icon: Heart, iconColor: 'text-pink-300', text: t('notifications.bar.reproduction', { parts: parts.join(', ') }), onClick: () => navigate('/', { state: { animalView: 'reproduction' } }) });
      }
    }
    if (alertSettings.health) {
      const due = animals.filter(a => a.isQuarantine || a.isInTreatment || ['Concern', 'Critical'].includes(remapLegacyHealthStatus(a.healthStatusOverride || a.healthStatus)));
      if (due.length > 0) items.push({ id: 'health', icon: HeartPulse, iconColor: 'text-red-300', text: t('notifications.bar.health', { count: due.length, names: formatNameList(due.map(animalDisplayName)) }), onClick: () => navigate('/', { state: { animalView: 'health' } }) });
    }
    if (alertSettings.maintenance) {
      const due = enclosures.filter(enc => (enc.cleaningTasks || []).some(t => isTaskDue(t.lastDoneDate, cleaningTaskFreqDays(t))));
      if (due.length > 0) items.push({ id: 'maintenance', icon: Wrench, iconColor: 'text-orange-300', text: t('notifications.bar.maintenance', { count: due.length, names: formatNameList(due.map(enc => enc.name || t('notifications.bar.unnamed'))) }), onClick: () => navigate('/', { state: { animalView: 'enclosures' } }) });
    }
    if (alertSettings.supplies) {
      const due = supplies.filter(s => (s.reorderThreshold != null && Number(s.currentStock) <= Number(s.reorderThreshold)) || (s.nextOrderDate && parseLocalDate(s.nextOrderDate) <= today));
      if (due.length > 0) items.push({ id: 'supplies', icon: Package, iconColor: 'text-cyan-300', text: t('notifications.bar.supplies', { count: due.length, names: formatNameList(due.map(s => s.name || t('notifications.bar.unnamedSupply'))) }), onClick: () => navigate('/supplies') });
    }
    if (alertSettings.birthdays) {
      const due = animals.filter(a => {
        if (!a.birthDate || isDeadStatus(a.status)) return false;
        const b = new Date(a.birthDate);
        // Only from the first anniversary onward (not on the birth date itself)
        return !isNaN(b.getTime()) && b.getFullYear() < today.getFullYear() && b.getMonth() === today.getMonth() && b.getDate() === today.getDate();
      });
      if (due.length > 0) items.push({ id: 'birthdays', icon: Cake, iconColor: 'text-fuchsia-300', text: t('notifications.bar.birthdays', { count: due.length, names: formatNameList(due.map(animalDisplayName)) }), onClick: () => navigate('/', { state: { animalView: 'list' } }) });
    }
    return items;
  }, [careDataLoaded, alertSettings, animals, litters, enclosures, supplies, generalCareTasks, navigate, t]);

  useEffect(() => {
    const handleNotificationsChanged = () => {
      if (refetchMessages) refetchMessages();
      if (refetchNotifications) refetchNotifications();
    };
    window.addEventListener('notifications-changed', handleNotificationsChanged);
    return () => window.removeEventListener('notifications-changed', handleNotificationsChanged);
  }, [refetchMessages, refetchNotifications]);

  const activeWarnings = (userProfile?.warnings || []).filter(w => !w.isLifted);
  const regularMessageCount = totalMessageCount > adminCount ? totalMessageCount - adminCount : 0;
  const isUrgent = adminCount > 0 || activeWarnings.length > 0;
  const isLoading = messagesLoading || notificationsLoading;

  const items = [];
  if (activeWarnings.length > 0) {
    items.push({
      id: 'warnings', icon: AlertTriangle, iconColor: 'text-yellow-300',
      text: t('notifications.bar.warnings', { count: activeWarnings.length }),
      onClick: () => setExpandedId(prev => prev === 'warnings' ? null : 'warnings'),
    });
  }
  modMessages.forEach(msg => {
    items.push({
      id: `mod-${msg._id}`, icon: Info, iconColor: 'text-blue-300',
      text: t('notifications.bar.modNotice', { message: notificationText(msg) }),
      onClick: () => setExpandedId(prev => prev === `mod-${msg._id}` ? null : `mod-${msg._id}`),
    });
  });
  if (isUrgent && adminCount > 0) {
    items.push({
      id: 'admin-messages', icon: Shield, iconColor: 'text-red-300',
      text: t('notifications.bar.adminMessages', { count: adminCount }),
      onClick: () => { if (setShowMessages) setShowMessages(true); refetchMessages(); },
    });
  }
  if (notificationCount > 0) {
    const notifDesc = describeNotification(latestNotification);
    items.push({
      id: 'notifications', icon: Info, iconColor: 'text-purple-300',
      text: notifDesc
        ? t('notifications.bar.notifRegarding', { count: notificationCount, what: notifDesc })
        : t('notifications.bar.notif', { count: notificationCount }),
      onClick: () => { if (setShowNotifications) setShowNotifications(true); refetchNotifications(); },
    });
  }
  if (regularMessageCount > 0) {
    const senderName = latestMessageSender ? getSenderDisplayName(latestMessageSender) : null;
    items.push({
      id: 'regular-messages', icon: Shield, iconColor: 'text-purple-300',
      text: senderName
        ? t('notifications.bar.msgFrom', { count: regularMessageCount, who: senderName })
        : t('notifications.bar.msg', { count: regularMessageCount }),
      onClick: () => { if (setShowMessages) setShowMessages(true); refetchMessages(); },
    });
  }
  items.push(...careItems);

  if (!authToken || (isLoading && items.length === 0) || items.length === 0) {
    return null;
  }

  const bgColor = isUrgent ? 'bg-red-600 dark:bg-red-800' : 'bg-purple-600 dark:bg-dark-accent-purple/60';
  const animationDuration = items.length * 20; // Match NewsTickerBanner speed

  const renderItem = (item) => (
    <button
      onClick={item.onClick}
      className="hover:underline bg-transparent border-none text-white p-0 cursor-pointer flex items-center font-semibold"
    >
      <item.icon size={14} className={`inline-block mr-1.5 flex-shrink-0 ${item.iconColor}`} />
      {item.text}
    </button>
  );

  const expandedWarnings = expandedId === 'warnings' ? activeWarnings : null;
  const expandedModMessage = modMessages.find(m => `mod-${m._id}` === expandedId);

  return (
    <div className="w-full max-w-7xl mx-auto mb-4 relative">
      <div className={`w-full ${bgColor} text-white text-sm py-1.5 overflow-hidden relative rounded-lg shadow-md`}>
        {items.length === 1 ? (
          <div className="flex justify-center items-center px-4">{renderItem(items[0])}</div>
        ) : (
          <div className="news-ticker-container whitespace-nowrap" style={{ animationDuration: `${animationDuration}s` }}>
            {items.map((item, index) => (
              <span key={item.id} className="inline-flex items-center px-4">
                {renderItem(item)}
                {index < items.length - 1 && <span className="mx-4 opacity-50">|</span>}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Expanded detail popover for warnings / moderator notices (need full text + explicit ack) */}
      {(expandedWarnings || expandedModMessage) && (
        <div className="absolute left-0 right-0 top-full mt-2 z-20 bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-text-muted rounded-lg shadow-xl p-4 text-sm">
          <button onClick={() => setExpandedId(null)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
          {expandedWarnings && (
            <div>
              <h3 className="font-bold text-yellow-800 dark:text-yellow-400 mb-2 flex items-center gap-1">
                <AlertTriangle size={16} /> {t('notifications.bar.warningHeader', { count: expandedWarnings.length })}
              </h3>
              <div className="space-y-2">
                {expandedWarnings.map((warning, index) => (
                  <div key={index} className="bg-yellow-50 dark:bg-yellow-900/30 p-2 rounded text-xs text-yellow-800 dark:text-yellow-200">
                    <p className="font-semibold">{t('notifications.bar.warningItem', { index: index + 1 })}</p>
                    {warning.subject && <p className="mt-1"><strong>{t('notifications.bar.regarding')}</strong> {warning.subject}</p>}
                    <p className="mt-1"><strong>{t('notifications.bar.reason')}</strong> {warning.reason}</p>
                    <p className="mt-1"><strong>{t('notifications.bar.date')}</strong> {new Date(warning.date).toLocaleString(getDateLocale())}</p>
                    {warning.category && <p className="mt-1"><strong>{t('notifications.bar.category')}</strong> {warning.category}</p>}
                  </div>
                ))}
              </div>
              {expandedWarnings.length >= 3 && (
                <p className="text-xs mt-2 text-red-600 font-semibold">
                  {t('notifications.bar.suspendedNotice')}
                </p>
              )}
            </div>
          )}
          {expandedModMessage && (
            <div>
              <h3 className="font-bold text-blue-800 dark:text-blue-400 mb-2 flex items-center gap-1">
                <Info size={16} /> {t('notifications.bar.noticeFromModerationTeam')}
              </h3>
              <p className="text-blue-700 dark:text-blue-300">{notificationText(expandedModMessage)}</p>
              {expandedModMessage.metadata?.subject && (
                <p className="text-xs font-semibold mt-1 text-blue-600 dark:text-blue-300"><strong>{t('notifications.bar.regarding')}</strong> {expandedModMessage.metadata.subject}</p>
              )}
              <p className="text-xs text-blue-500 mt-1">{new Date(expandedModMessage.createdAt).toLocaleString(getDateLocale())}</p>
              <button
                onClick={() => handleAcknowledgeModMessage(expandedModMessage._id)}
                disabled={processingModMessage === expandedModMessage._id}
                className="mt-3 flex items-center space-x-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
              >
                <CheckCircle size={14} />
                <span>{t('notifications.bar.acknowledge')}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBar;