import React, { useEffect, useMemo, useState } from 'react';
import { getDateLocale } from '../../utils/dateLocale';
import { 
    AlertCircle, RefreshCw, Search, Filter, Clock, CheckCircle, 
    Loader2, Flag, Calendar, Tag, Eye, ChevronUp, ChevronDown,
    Briefcase, Trash2
} from 'lucide-react';
import './ModOversightPanel.css';
import themeColors from '../../utils/themeColors';
import { getBallPythonDisplayPhenotype } from '../../data/ballPythonPhenotypeRules';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';

const REPORT_TYPES = [
    { value: 'all', get label() { return i18n.t('adminUi.allTypes'); } },
    { value: 'profile', get label() { return i18n.t('adminUi.profiles'); } },
    { value: 'animal', get label() { return i18n.t('adminUi.animals3'); } },
    { value: 'message', get label() { return i18n.t('adminUi.messages2'); } },
    { value: 'rating', get label() { return i18n.t('adminUi.ratings'); } },
    { value: 'bug', get label() { return i18n.t('adminUi.bugReports'); } }
];

const STATUS_FILTERS = [
    { value: 'all', get label() { return i18n.t('adminUi.allStatuses'); } },
    { value: 'pending', get label() { return i18n.t('adminUi.pending'); } },
    { value: 'reviewed', get label() { return i18n.t('adminUi.reviewed'); } },
    { value: 'in_progress', get label() { return i18n.t('adminUi.inProgress'); } },
    { value: 'resolved', get label() { return i18n.t('adminUi.resolved'); } },
    { value: 'dismissed', get label() { return i18n.t('adminUi.dismissed'); } }
];

const DATE_PRESETS = [
    { value: 'all', get label() { return i18n.t('adminUi.allTime'); } },
    { value: 'today', get label() { return i18n.t('adminUi.today'); } },
    { value: '7days', get label() { return i18n.t('adminUi.last7Days'); } },
    { value: '30days', get label() { return i18n.t('adminUi.last30Days'); } }
];

const STATUS_BADGE_COLORS = {
    pending: '#f97316',
    in_progress: themeColors['accent-purple-dark'],
    reviewed: themeColors['info-blue-dark'],
    resolved: '#388e3c',
    dismissed: '#6b7280'
};

const CATEGORY_BADGE_COLORS = {
    'Inappropriate/Offensive Content': '#dc2626',
    'Harassment or Bullying': '#e91e63',
    'Spam': '#f59e0b',
    'Copyright/Licensing Violation': themeColors['accent-purple-dark'],
    'Community Guidelines Violation': '#2196f3',
    Bug: '#dc2626',
    'Feature Request': '#00897b',
    'General Feedback': '#5c6bc0',
    Other: '#6b7280'
};

const parseReason = (reason = '') => {
    if (!reason) {
        return {
            categoryLabel: i18n.t('adminUi.report'),
            fieldLabel: '',
            description: ''
        };
    }

    const [headerPart, detailPart] = reason.split('::').map((part) => part?.trim() || '');
    const [categoryLabel = i18n.t('adminUi.report'), fieldLabel = ''] = (headerPart || '').split('·').map((part) => part?.trim() || '');

    return {
        categoryLabel: categoryLabel || i18n.t('adminUi.report'),
        fieldLabel,
        description: detailPart || reason
    };
};

const formatReporter = (report = {}) => {
    const reporter = report.reporterId || {};
    const name = reporter.personalName || reporter.breederName || null;
    const ctu = reporter.id_public ? `${reporter.id_public}` : null;
    const email = reporter.email || null;
    
    if (name && ctu && email) {
        return `${name} (${ctu}) · ${email}`;
    } else if (name && ctu) {
        return `${name} (${ctu})`;
    } else if (name && email) {
        return `${name} · ${email}`;
    } else {
        return ctu || email || i18n.t('adminUi.unknown');
    }
};

const getSubjectTitle = (report = {}) => {
    if (report._reportType === 'bug') {
        return i18n.t('adminUi.report2', { p1: report.category || i18n.t('adminUi.bug') });
    }

    if (report.ratingId) {
        const r = report.ratingId;
        const rater = r.raterName || r.raterId_public || i18n.t('adminUi.unknown');
        return i18n.t('adminUi.ratingBy', { p1: r.score ?? '?', p2: rater });
    }

    if (report.reportedAnimalId) {
        const animal = report.reportedAnimalId;
        return i18n.t('adminUi.animal', { p1: animal.name || animal.id_public || i18n.t('adminUi.unknown') });
    }

    if (report.reportedUserId && !report.messageId && !report.conversationMessages?.length) {
        const user = report.reportedUserId;
        const name = user.personalName || user.breederName || user.email;
        return i18n.t('adminUi.profile', { p1: name || user.id_public || i18n.t('adminUi.unknown') });
    }

    if (report.conversationMessages?.length > 0) {
        return i18n.t('adminUi.conversationMessages', { count: report.conversationMessages.length });
    }

    if (report.messageId) {
        return i18n.t('adminUi.directMessage2');
    }

    if (report.reportedUserId) {
        const user = report.reportedUserId;
        const name = user.personalName || user.breederName || user.email;
        return i18n.t('adminUi.profile', { p1: name || user.id_public || i18n.t('adminUi.unknown') });
    }

    return i18n.t('adminUi.report');
};

const getSubjectOwner = (report = {}) => {
    if (report._reportType === 'bug') {
        return report.page ? i18n.t('adminUi.page', { p1: report.page }) : i18n.t('adminUi.appFeedback');
    }

    if (report.ratingId) {
        const targetId = report.targetId_public || report.ratingId?.targetId_public;
        return targetId ? i18n.t('adminUi.breeder', { p1: targetId }) : i18n.t('adminUi.unknownBreeder');
    }

    if (report.reportedAnimalId) {
        const owner = report.reportedAnimalId.creatorId;
        if (owner && typeof owner === 'object') {
            const name = owner.personalName || owner.breederName;
            const ctu = owner.id_public;
            if (name && ctu) return `${name} (${ctu})`;
            if (ctu) return ctu;
            if (name) return name;
            return owner.email || i18n.t('adminUi.unknownOwner');
        }
        return i18n.t('adminUi.unknownOwner');
    }

    if (report.reportedUserId) {
        const user = report.reportedUserId;
        const name = user.personalName || null;
        const breederName = user.breederName || null;
        const ctu = user.id_public || null;
        const email = user.email || null;
        
        if (name && ctu) {
            return `${name} (${ctu})`;
        } else if (ctu) {
            return ctu;
        } else if (name) {
            return `${name} · ${email || i18n.t('adminUi.noId')}`;
        } else {
            return email || i18n.t('adminUi.unknownOwner');
        }
    }

    return i18n.t('adminUi.unknownOwner');
};

const getContentOwnerDetails = (report = {}) => {
    if (report.reportedAnimalId?.creatorId && typeof report.reportedAnimalId.creatorId === 'object') {
        const owner = report.reportedAnimalId.creatorId;
        return {
            personalName: owner.personalName || null,
            breederName: owner.breederName || null,
            ctu: owner.id_public || null,
            email: owner.email || null,
            profileImage: owner.profileImage || null,
            bio: null,
            websiteUrl: null
        };
    }
    if (report.reportedUserId) {
        const user = report.reportedUserId;
        return {
            personalName: user.personalName || null,
            breederName: user.breederName || null,
            ctu: user.id_public || null,
            email: user.email || null,
            profileImage: user.profileImage || null,
            bio: user.bio || null,
            websiteUrl: user.websiteUrl || null
        };
    }
    return null;
};

const getAnimalDetails = (report = {}) => {
    if (report.reportedAnimalId) {
        const animal = report.reportedAnimalId;
        return {
            // Basic Info
            name: animal.name || null,
            id_public: animal.id_public || null,
            prefix: animal.prefix || null,
            suffix: animal.suffix || null,
            breederAssignedId: animal.breederAssignedId || null,
            species: animal.species || null,
            gender: animal.gender || null,
            status: animal.status || null,
            birthDate: animal.birthDate || null,
            
            // Image
            imageUrl: animal.imageUrl || null,
            
            // Description/Notes
            remarks: animal.remarks || null,
            geneticCode: animal.geneticCode || null,
            
            // Physical Info
            color: animal.color || null,
            coat: animal.coat || null,
            markings: animal.markings || null,
            earset: animal.earset || null,
            breed: animal.breed || null,
            strain: animal.strain || null,
            
            // Identification
            microchipNumber: animal.microchipNumber || null,
            pedigreeRegistrationId: animal.pedigreeRegistrationId || null,
            
            // Breeding/Fertility
            fertilityNotes: animal.fertilityNotes || null,
            damFertilityNotes: animal.damFertilityNotes || null,
            
            // Behavior
            temperament: animal.temperament || null,
            
            // End of Life
            causeOfDeath: animal.causeOfDeath || null,
            necropsyResults: animal.necropsyResults || null
        };
    }
    return null;
};

export default function ModOversightPanel({ 
    isOpen, 
    onClose, 
    API_BASE_URL, 
    authToken,
    onActionTaken,
    embedded = false,  // New prop to indicate if this is embedded in AdminPanel
    currentUserId = null  // Current user's ID for "assigned to me" filter
}) {
    const { t } = useTranslation();
    const [reports, setReports] = useState([]);
    const [selectedReport, setSelectedReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [reportType, setReportType] = useState('all');
    const [datePreset, setDatePreset] = useState('all');
    const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
    const [adminNotes, setAdminNotes] = useState(''); // Feedback note shown to the reporting user
    const [actionLoading, setActionLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [deleteReportLoading, setDeleteReportLoading] = useState(false);

    // Warn / Inform state
    const [userActionModal, setUserActionModal] = useState(null); // { mode: 'warn'|'inform', userId, userName }
    const [userActionText, setUserActionText] = useState('');
    const [userActionLoading, setUserActionLoading] = useState(false);
    const [userActionSuccess, setUserActionSuccess] = useState('');

    // Global stats (all report types, all statuses, unaffected by pagination/filters)
    const [globalStats, setGlobalStats] = useState(null);

    const baseUrl = useMemo(() => API_BASE_URL || '/api', [API_BASE_URL]);

    // Calculate date range from preset
    const getDateFilter = () => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        switch (datePreset) {
            case 'today':
                return today;
            case '7days':
                const week = new Date(today);
                week.setDate(week.getDate() - 7);
                return week;
            case '30days':
                const month = new Date(today);
                month.setDate(month.getDate() - 30);
                return month;
            default:
                return null;
        }
    };

    const handleSort = (key) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
        }));
    };

    const getSortIcon = (key) => {
        if (sortConfig.key !== key) return null;
        return sortConfig.direction === 'asc' ? 
            <ChevronUp size={12} className="sort-icon" /> : 
            <ChevronDown size={12} className="sort-icon" />;
    };

    // Fetch reports on load
    useEffect(() => {
        if (isOpen) {
            fetchReports();
            fetchGlobalStats();
        }
    }, [isOpen, statusFilter, reportType]);

    const fetchGlobalStats = async () => {
        if (!authToken) return;
        try {
            const res = await fetch(`${baseUrl}/moderation/reports/stats`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            if (res.ok) {
                const data = await res.json();
                setGlobalStats(data);
            }
        } catch (err) {
            console.error('[ModOversightPanel] Error fetching global stats:', err);
        }
    };

    const fetchReports = async () => {
        if (!authToken) {
            setError(t('adminUi.moderatorAuthenticationRequired'));
            return;
        }

        setLoading(true);
        setError('');

        try {
            const params = new URLSearchParams({
                limit: '100'
            });

            // If "all" types, don't send type param - fetch all types
            if (reportType !== 'all') {
                params.append('type', reportType);
            }

            if (statusFilter !== 'all') {
                params.append('status', statusFilter);
            }

            const url = `${baseUrl}/moderation/reports?${params.toString()}`;

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            const data = await response.json();


            if (!response.ok) {
                throw new Error(data.message || data.error || t('adminUi.failedToFetchReports'));
            }

            setReports(data.reports || []);
            if (selectedReport) {
                const refreshedSelection = (data.reports || []).find((report) => report._id === selectedReport._id);
                if (refreshedSelection) {
                    setSelectedReport(refreshedSelection);
                    setAdminNotes(refreshedSelection.adminNotes || '');
                }
            }
        } catch (err) {
            console.error('[ModOversightPanel] Error fetching reports:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Get report type from report object
    const getReportType = (report) => {
        if (report._reportType) return report._reportType;
        if (report.ratingId) return 'rating';
        if (report.messageId || report.conversationMessages?.length > 0) return 'message';
        if (report.reportedAnimalId) return 'animal';
        return 'profile';
    };

    // Returns { userId, userName } for the content owner of a report
    const getContentOwnerUserInfo = (report) => {
        if (report.reportedAnimalId?.creatorId && typeof report.reportedAnimalId.creatorId === 'object') {
            const o = report.reportedAnimalId.creatorId;
            return { userId: o._id, userName: o.breederName || o.personalName || o.id_public || t('adminUi.unknown') };
        }
        if (report.reportedUserId && typeof report.reportedUserId === 'object') {
            const u = report.reportedUserId;
            return { userId: u._id, userName: u.breederName || u.personalName || u.id_public || t('adminUi.unknown') };
        }
        return null;
    };

    const openUserActionModal = (mode) => {
        const info = getContentOwnerUserInfo(selectedReport);
        if (!info) return;
        // Build a subject description from the report
        let subject = null;
        if (selectedReport) {
            const type = getReportType(selectedReport);
            if (type === 'animal' && selectedReport.reportedAnimalId) {
                const a = selectedReport.reportedAnimalId;
                const parts = [a.prefix, a.name, a.suffix].filter(Boolean).join(' ');
                subject = a.id_public ? `${parts} (${a.id_public})` : parts;
            } else if (type === 'profile' && selectedReport.reportedUserId) {
                const u = selectedReport.reportedUserId;
                const name = u.breederName || u.personalName || u.email || '';
                subject = u.id_public ? `${name} (${u.id_public}) • profile` : `${name} • profile`;
            } else if (type === 'rating') {
                subject = 'Your breeder rating';
            } else if (type === 'message') {
                subject = 'A message/conversation';
            }
        }
        setUserActionModal({ mode, ...info, subject });
        setUserActionText('');
        setUserActionSuccess('');
    };

    const handleUserAction = async () => {
        if (!userActionModal || !userActionText.trim()) return;
        setUserActionLoading(true);
        setUserActionSuccess('');
        setError('');
        try {
            if (userActionModal.mode === 'warn') {
                const res = await fetch(`${baseUrl}/moderation/users/${userActionModal.userId}/warn`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
                    body: JSON.stringify({ reason: userActionText, category: 'report_action', subject: userActionModal.subject || null })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || t('adminUi.failedToWarnUser'));
                setUserActionSuccess(t('adminUi.warningIssuedTotalActiveWarnings', { p1: data.warningCount }));
            } else {
                const res = await fetch(`${baseUrl}/moderation/users/${userActionModal.userId}/inform`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
                    body: JSON.stringify({ message: userActionText, subject: userActionModal.subject || null })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || data.error || t('adminUi.failedToSendNotice'));
                setUserActionSuccess(t('adminUi.noticeSentSuccessfully'));
            }
            setUserActionText('');
        } catch (err) {
            setError(err.message);
        } finally {
            setUserActionLoading(false);
        }
    };

    // Calculate stats (from loaded reports — used for filtered list context)
    const stats = useMemo(() => ({
        total: globalStats?.total ?? reports.length,
        pending: globalStats?.pending ?? reports.filter(r => r.status === 'pending').length,
        inProgress: globalStats?.in_progress ?? reports.filter(r => r.status === 'in_progress').length,
        reviewed: globalStats?.reviewed ?? reports.filter(r => r.status === 'reviewed').length,
        resolved: globalStats?.resolved ?? reports.filter(r => r.status === 'resolved').length,
        dismissed: globalStats?.dismissed ?? reports.filter(r => r.status === 'dismissed').length
    }), [reports, globalStats]);

    // Filter reports by search term, date, and sort
    const filteredReports = useMemo(() => {
        let filtered = reports;
        
        // Apply date filter
        const dateFilter = getDateFilter();
        if (dateFilter) {
            filtered = filtered.filter(report => {
                const reportDate = new Date(report.createdAt);
                return reportDate >= dateFilter;
            });
        }
        
        // Apply search filter
        if (searchTerm.trim()) {
            const search = searchTerm.toLowerCase();
            filtered = filtered.filter(report => {
                const reasonMeta = parseReason(report.reason);
                const subjectTitle = getSubjectTitle(report).toLowerCase();
                const owner = getSubjectOwner(report).toLowerCase();
                const reporter = formatReporter(report).toLowerCase();
                const category = reasonMeta.categoryLabel.toLowerCase();
                const description = (reasonMeta.description || '').toLowerCase();
                
                return subjectTitle.includes(search) ||
                       owner.includes(search) ||
                       reporter.includes(search) ||
                       category.includes(search) ||
                       description.includes(search);
            });
        }
        
        // Apply sorting
        filtered = [...filtered].sort((a, b) => {
            const { key, direction } = sortConfig;
            let aVal, bVal;
            
            if (key === 'createdAt') {
                aVal = new Date(a.createdAt || 0).getTime();
                bVal = new Date(b.createdAt || 0).getTime();
            } else if (key === 'status') {
                aVal = a.status || '';
                bVal = b.status || '';
            } else if (key === 'category') {
                aVal = parseReason(a.reason).categoryLabel.toLowerCase();
                bVal = parseReason(b.reason).categoryLabel.toLowerCase();
            } else {
                aVal = a[key] || '';
                bVal = b[key] || '';
            }
            
            if (aVal < bVal) return direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return direction === 'asc' ? 1 : -1;
            return 0;
        });
        
        return filtered;
    }, [reports, searchTerm, datePreset, sortConfig, currentUserId]);

    const handleUpdateStatus = async (nextStatus) => {
        if (!selectedReport || !nextStatus) return;
        
        
        setActionLoading(true);
        setError('');

        try {
            // Determine the actual report type from the report itself
            let actualType = reportType;
            if (reportType === 'all') {
                // Use _reportType first (reliably set by backend when fetching all types),
                // then fall back to field inspection via the shared getReportType helper.
                actualType = getReportType(selectedReport);
            }

            const requestBody = {
                status: nextStatus,
                adminNotes: adminNotes.trim() || undefined
            };
            

            const response = await fetch(
                `${baseUrl}/moderation/reports/${actualType}/${selectedReport._id}/status`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authToken}`
                    },
                    body: JSON.stringify(requestBody)
                }
            );

            const data = await response.json();
            

            if (!response.ok) {
                console.error('[ModOversightPanel] Update failed:', data);
                throw new Error(data.message || data.error || t('adminUi.failedToUpdateReport'));
            }

            // Refresh the list and close the report detail view
            await fetchReports();
            fetchGlobalStats();
            setSelectedReport(null);
            setAdminNotes('');
            if (onActionTaken) onActionTaken();
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const getCategoryBadgeColor = (label) => CATEGORY_BADGE_COLORS[label] || CATEGORY_BADGE_COLORS.Other;
    const getStatusBadgeColor = (status) => STATUS_BADGE_COLORS[status] || '#6b7280';

    const handleSelectReport = (report) => {
        setSelectedReport(report);
        setAdminNotes(report?.adminNotes || '');
    };

    // Permanently delete an entire report
    const handleDeleteReport = async (report) => {
        if (!report) return;
        if (!window.confirm(t('adminUi.permanentlyDeleteThisReportThisCannotBe'))) return;

        setDeleteReportLoading(true);
        setError('');
        try {
            const type = getReportType(report);
            const response = await fetch(
                `${baseUrl}/moderation/reports/${type}/${report._id}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${authToken}`
                    }
                }
            );

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || t('adminUi.failedToDeleteReport'));

            if (selectedReport?._id === report._id) {
                setSelectedReport(null);
                setAdminNotes('');
            }
            await fetchReports();
            if (onActionTaken) onActionTaken();
        } catch (err) {
            setError(err.message);
        } finally {
            setDeleteReportLoading(false);
        }
    };

    const parsedSelectedReason = useMemo(
        () => (selectedReport ? parseReason(selectedReport.reason) : null),
        [selectedReport]
    );

    if (!isOpen) return null;

    const containerClass = embedded ? 'mod-panel-embedded' : 'mod-panel';

    // Status badge component
    const StatusBadge = ({ status }) => {
        const statusConfig = {
            pending: { icon: Clock, color: 'yellow', label: t('adminUi.pending') },
            in_progress: { icon: Briefcase, color: 'purple', label: t('adminUi.inProgress') },
            reviewed: { icon: Eye, color: 'blue', label: t('adminUi.reviewed') },
            resolved: { icon: CheckCircle, color: 'green', label: t('adminUi.resolved') },
            dismissed: { icon: CheckCircle, color: 'gray', label: t('adminUi.dismissed') }
        };
        
        const config = statusConfig[status] || statusConfig.pending;
        const Icon = config.icon;
        
        return (
            <span className={`report-status-badge report-status-${config.color}`}>
                <Icon size={14} />
                {config.label}
            </span>
        );
    };

    return (
        <div className={containerClass}>
            {!embedded && (
                <div className="mod-panel-header">
                    <h3>{t('adminUi.moderationOversight')}</h3>
                    <button 
                        className="mod-close-button"
                        onClick={onClose}
                        title={t('adminUi.exitModerationMode')}
                    >
                        ✕
                    </button>
                </div>
            )}

            <div className="mod-panel-content">
                {/* Header with title and refresh */}
                <div className="reports-header">
                    <div className="reports-title">
                        <Flag size={28} />
                        <div>
                            <h2>{t('adminUi.reportsBugReports')}</h2>
                            <p>{t('adminUi.reviewAndManageUserSubmittedReportsAnd')}</p>
                        </div>
                    </div>
                    <button 
                        className="reports-refresh-btn"
                        onClick={fetchReports}
                        disabled={loading}
                    >
                        <RefreshCw size={18} className={loading ? 'spin' : ''} />
                        {t('adminUi.refresh')}
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="reports-stats-grid">
                    <div className="reports-stat-card">
                        <div className="reports-stat-value">{stats.total}</div>
                        <div className="reports-stat-label">{t('adminUi.total')}</div>
                    </div>
                    <div className="reports-stat-card reports-stat-yellow">
                        <div className="reports-stat-value">{stats.pending}</div>
                        <div className="reports-stat-label">{t('adminUi.pending')}</div>
                    </div>
                    <div className="reports-stat-card reports-stat-blue">
                        <div className="reports-stat-value">{stats.reviewed}</div>
                        <div className="reports-stat-label">{t('adminUi.reviewed')}</div>
                    </div>
                    <div className="reports-stat-card reports-stat-purple">
                        <div className="reports-stat-value">{stats.inProgress}</div>
                        <div className="reports-stat-label">{t('adminUi.inProgress')}</div>
                    </div>
                    <div className="reports-stat-card reports-stat-green">
                        <div className="reports-stat-value">{stats.resolved}</div>
                        <div className="reports-stat-label">{t('adminUi.resolved')}</div>
                    </div>
                    <div className="reports-stat-card reports-stat-gray">
                        <div className="reports-stat-value">{stats.dismissed}</div>
                        <div className="reports-stat-label">{t('adminUi.dismissed')}</div>
                    </div>
                </div>

                {/* Filters */}
                <div className="reports-filters">
                    <div className="reports-search-box">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder={t('adminUi.searchReports')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="reports-filter-group">
                        <Filter size={18} />
                        <select 
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            {STATUS_FILTERS.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="reports-filter-group">
                        <Tag size={18} />
                        <select 
                            value={reportType}
                            onChange={(e) => {
                                setReportType(e.target.value);
                                setSelectedReport(null);
                            }}
                        >
                            {REPORT_TYPES.map(t => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="reports-filter-group">
                        <Clock size={18} />
                        <select 
                            value={datePreset}
                            onChange={(e) => setDatePreset(e.target.value)}
                        >
                            {DATE_PRESETS.map(d => (
                                <option key={d.value} value={d.value}>{d.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="reports-count">
                        {t('adminUi.report3', { count: filteredReports.length })}
                    </div>
                </div>

                {error && (
                    <div className="reports-error-banner">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {/* Reports list or detail view */}
                {selectedReport ? (
                    <div className="mod-detail-view">
                        <div className="mod-detail-view-topbar">
                            <button 
                                className="mod-back-button"
                                onClick={() => {
                                    setSelectedReport(null);
                                    setAdminNotes('');
                                }}
                            >
                                {t('adminUi.backToReports')}
                            </button>
                            <button
                                className="mod-delete-report-btn"
                                onClick={() => handleDeleteReport(selectedReport)}
                                disabled={deleteReportLoading}
                                title={t('adminUi.permanentlyDeleteThisReport')}
                            >
                                {deleteReportLoading ? <Loader2 size={14} className="spin" /> : <Trash2 size={14} />}
                                {t('adminUi.deleteReport')}
                            </button>
                        </div>

                        <div className="mod-report-detail">
                            <h4>{getSubjectTitle(selectedReport)}</h4>

                            <div className="mod-detail-section">
                                <strong>{t('adminUi.status2')}</strong>
                                <span 
                                    className="mod-badge"
                                        style={{ backgroundColor: getStatusBadgeColor(selectedReport.status) }}
                                    >
                                        {selectedReport.status.replace('_', ' ').toUpperCase()}
                                    </span>
                                </div>

                                <div className="mod-detail-section">
                                    <strong>{t('adminUi.category3')}</strong>
                                    <span 
                                        className="mod-badge"
                                        style={{ backgroundColor: getCategoryBadgeColor(parsedSelectedReason?.categoryLabel) }}
                                    >
                                        {parsedSelectedReason?.categoryLabel || t('adminUi.report')}
                                    </span>
                                </div>

                                <div className="mod-detail-section">
                                    <strong>{t('adminUi.field')}</strong>
                                    <p>{parsedSelectedReason?.fieldLabel || t('adminUi.general')}</p>
                                </div>

                                <div className="mod-detail-section">
                                    <strong>{t('adminUi.reporter')}</strong>
                                    <p>{formatReporter(selectedReport)}</p>
                                </div>

                                <div className="mod-detail-section">
                                    <strong>{t('adminUi.reason2')}</strong>
                                    <p>{parsedSelectedReason?.description || t('adminUi.noAdditionalContextProvided')}</p>
                                </div>

                                <div className="mod-detail-section">
                                    <strong>{t('adminUi.contentOwner')}</strong>
                                    <p>{getSubjectOwner(selectedReport)}</p>
                                </div>

                                {getContentOwnerDetails(selectedReport) && (
                                    <div className="mod-detail-section">
                                        <strong>{t('adminUi.contentOwnerDetails')}</strong>
                                        <div className="mod-content-details" style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
                                            {getContentOwnerDetails(selectedReport).profileImage && (
                                                <img 
                                                    src={getContentOwnerDetails(selectedReport).profileImage} 
                                                    alt={t('adminUi.profile2')} 
                                                    style={{ 
                                                        width: '80px', 
                                                        height: '80px', 
                                                        objectFit: 'cover', 
                                                        borderRadius: '8px',
                                                        flexShrink: 0,
                                                        border: '1px solid #e5e7eb'
                                                    }} 
                                                />
                                            )}
                                            <div style={{ flex: 1 }}>
                                                {getContentOwnerDetails(selectedReport).personalName && (
                                                    <div className="mod-detail-item">
                                                        <span className="mod-detail-label">{t('adminUi.personalName')}</span>
                                                        <span>{getContentOwnerDetails(selectedReport).personalName}</span>
                                                    </div>
                                                )}
                                                {getContentOwnerDetails(selectedReport).breederName && (
                                                    <div className="mod-detail-item">
                                                        <span className="mod-detail-label">{t('adminUi.breederName')}</span>
                                                        <span>{getContentOwnerDetails(selectedReport).breederName}</span>
                                                    </div>
                                                )}
                                                {getContentOwnerDetails(selectedReport).ctu && (
                                                    <div className="mod-detail-item">
                                                        <span className="mod-detail-label">{t('adminUi.ctu')}</span>
                                                        <span>{getContentOwnerDetails(selectedReport).ctu}</span>
                                                    </div>
                                                )}
                                                {getContentOwnerDetails(selectedReport).email && (
                                                    <div className="mod-detail-item">
                                                        <span className="mod-detail-label">{t('adminUi.email2')}</span>
                                                        <span>{getContentOwnerDetails(selectedReport).email}</span>
                                                    </div>
                                                )}
                                                {getContentOwnerDetails(selectedReport).websiteUrl && (
                                                    <div className="mod-detail-item">
                                                        <span className="mod-detail-label">{t('adminUi.website')}</span>
                                                        <a href={getContentOwnerDetails(selectedReport).websiteUrl} target="_blank" rel="noopener noreferrer" style={{ color: themeColors['info-blue-dark'] }}>
                                                            {getContentOwnerDetails(selectedReport).websiteUrl}
                                                        </a>
                                                    </div>
                                                )}
                                                {getContentOwnerDetails(selectedReport).bio && (
                                                    <div className="mod-detail-item" style={{ marginTop: '8px' }}>
                                                        <span className="mod-detail-label">{t('adminUi.bio')}</span>
                                                        <p style={{ margin: '4px 0 0', padding: '8px', backgroundColor: '#f3f4f6', borderRadius: '4px', whiteSpace: 'pre-wrap', fontSize: '13px' }}>
                                                            {getContentOwnerDetails(selectedReport).bio}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Animal Details Section - for animal reports */}
                                {getAnimalDetails(selectedReport) && (() => {
                                    const animal = getAnimalDetails(selectedReport);
                                    return (
                                    <div className="mod-detail-section">
                                        <strong>{t('adminUi.reportedAnimal')}</strong>
                                        <div style={{ 
                                            backgroundColor: '#f3f4f6', 
                                            padding: '12px', 
                                            borderRadius: '8px', 
                                            marginTop: '8px',
                                            border: '1px solid #e5e7eb'
                                        }}>
                                            {/* Header with image and basic info */}
                                            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', marginBottom: '12px' }}>
                                                {animal.imageUrl && (
                                                    <img 
                                                        src={animal.imageUrl} 
                                                        alt={animal.name || t('adminUi.animal2')} 
                                                        style={{ 
                                                            width: '80px', 
                                                            height: '80px', 
                                                            objectFit: 'cover', 
                                                            borderRadius: '8px',
                                                            flexShrink: 0
                                                        }} 
                                                    />
                                                )}
                                                <div style={{ flex: 1 }}>
                                                    <p style={{ margin: 0, fontWeight: 'bold', fontSize: '16px' }}>
                                                        {animal.prefix && <span style={{ color: '#6b7280' }}>{animal.prefix} </span>}
                                                        {animal.name || t('adminUi.unnamed')}
                                                        {animal.suffix && <span style={{ color: '#6b7280' }}> {animal.suffix}</span>}
                                                    </p>
                                                    <p style={{ margin: '4px 0', fontSize: '13px', color: '#6b7280' }}>
                                                        {t('adminUi.id2')} <span style={{ fontFamily: 'monospace' }}>{animal.id_public || 'N/A'}</span>
                                                        {animal.breederAssignedId && <span> {t('adminUi.breedery')} {animal.breederAssignedId}</span>}
                                                    </p>
                                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                                                        {animal.species && (
                                                            <span style={{ fontSize: '12px', padding: '2px 8px', backgroundColor: '#e3f2fd', borderRadius: '4px' }}>
                                                                {animal.species}
                                                            </span>
                                                        )}
                                                        {animal.gender && (
                                                            <span style={{ fontSize: '12px', padding: '2px 8px', backgroundColor: animal.gender === 'Male' ? '#e3f2fd' : themeColors['page-bg'], borderRadius: '4px' }}>
                                                                {animal.gender}
                                                            </span>
                                                        )}
                                                        {animal.status && (
                                                            <span style={{ fontSize: '12px', padding: '2px 8px', backgroundColor: '#fffbeb', borderRadius: '4px' }}>
                                                                {animal.status}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Detailed fields in a grid */}
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', fontSize: '13px' }}>
                                                {animal.birthDate && (
                                                    <div><strong>{t('adminUi.birthDate')}</strong> {new Date(animal.birthDate).toLocaleDateString(getDateLocale())}</div>
                                                )}
                                                {animal.breed && (
                                                    <div><strong>{t('adminUi.breed')}</strong> {animal.breed}</div>
                                                )}
                                                {animal.strain && (
                                                    <div><strong>{t('adminUi.strain')}</strong> {animal.strain}</div>
                                                )}
                                                {animal.color && (
                                                    <div><strong>{t('adminUi.color')}</strong> {animal.color}</div>
                                                )}
                                                {animal.coat && (
                                                    <div><strong>{t('adminUi.coat')}</strong> {animal.coat}</div>
                                                )}
                                                {animal.markings && (
                                                    <div><strong>{t('adminUi.markings')}</strong> {animal.markings}</div>
                                                )}
                                                {animal.earset && (
                                                    <div><strong>{t('adminUi.earset')}</strong> {animal.earset}</div>
                                                )}
                                                {animal.microchipNumber && (
                                                    <div><strong>{t('adminUi.microchip')}</strong> {animal.microchipNumber}</div>
                                                )}
                                                {animal.pedigreeRegistrationId && (
                                                    <div><strong>{t('adminUi.pedigreeId')}</strong> {animal.pedigreeRegistrationId}</div>
                                                )}
                                                {animal.temperament && (
                                                    <div><strong>{t('adminUi.temperament')}</strong> {animal.temperament}</div>
                                                )}
                                            </div>

                                            {/* Long text fields */}
                                            {animal.geneticCode && (
                                                <div style={{ marginTop: '8px', fontSize: '13px' }}>
                                                    <strong>{t('adminUi.geneticCode')}</strong>
                                                    <div style={{ backgroundColor: '#fff', padding: '8px', borderRadius: '4px', marginTop: '4px', fontFamily: animal.species === 'Ball Python' ? 'inherit' : 'monospace', fontSize: '12px' }}>
                                                        {animal.species === 'Ball Python' ? getBallPythonDisplayPhenotype(animal.geneticCode, animal.possibleHets) : animal.geneticCode}
                                                    </div>
                                                </div>
                                            )}
                                            {animal.remarks && (
                                                <div style={{ marginTop: '8px', fontSize: '13px' }}>
                                                    <strong>{t('adminUi.remarks')}</strong>
                                                    <div style={{ backgroundColor: '#fff', padding: '8px', borderRadius: '4px', marginTop: '4px', whiteSpace: 'pre-wrap' }}>
                                                        {animal.remarks}
                                                    </div>
                                                </div>
                                            )}
                                            {animal.fertilityNotes && (
                                                <div style={{ marginTop: '8px', fontSize: '13px' }}>
                                                    <strong>{t('adminUi.fertilityNotes')}</strong>
                                                    <div style={{ backgroundColor: '#fff', padding: '8px', borderRadius: '4px', marginTop: '4px' }}>
                                                        {animal.fertilityNotes}
                                                    </div>
                                                </div>
                                            )}
                                            {animal.damFertilityNotes && (
                                                <div style={{ marginTop: '8px', fontSize: '13px' }}>
                                                    <strong>{t('adminUi.damFertilityNotes')}</strong>
                                                    <div style={{ backgroundColor: '#fff', padding: '8px', borderRadius: '4px', marginTop: '4px' }}>
                                                        {animal.damFertilityNotes}
                                                    </div>
                                                </div>
                                            )}
                                            {animal.causeOfDeath && (
                                                <div style={{ marginTop: '8px', fontSize: '13px' }}>
                                                    <strong>{t('adminUi.causeOfDeath')}</strong>
                                                    <div style={{ backgroundColor: '#fff', padding: '8px', borderRadius: '4px', marginTop: '4px' }}>
                                                        {animal.causeOfDeath}
                                                    </div>
                                                </div>
                                            )}
                                            {animal.necropsyResults && (
                                                <div style={{ marginTop: '8px', fontSize: '13px' }}>
                                                    <strong>{t('adminUi.necropsyResults')}</strong>
                                                    <div style={{ backgroundColor: '#fff', padding: '8px', borderRadius: '4px', marginTop: '4px' }}>
                                                        {animal.necropsyResults}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    );
                                })()}

                                {/* Bug Report Details Section - for bug/feedback reports */}
                                {getReportType(selectedReport) === 'bug' && (
                                    <div className="mod-detail-section">
                                        <strong>{t('adminUi.feedbackDetails')}</strong>
                                        <div style={{
                                            backgroundColor: '#f3f4f6',
                                            padding: '12px',
                                            borderRadius: '8px',
                                            marginTop: '8px',
                                            border: '1px solid #e5e7eb'
                                        }}>
                                            {selectedReport.page && (
                                                <p style={{ margin: '0 0 8px', fontSize: '13px' }}><strong>{t('adminUi.page2')}</strong> {selectedReport.page}</p>
                                            )}
                                            {selectedReport.referenceId && (
                                                <p style={{ margin: '0 0 8px', fontSize: '13px' }}><strong>{t('adminUi.referenceId')}</strong> {selectedReport.referenceId} <span style={{ color: '#9ca3af' }}>{t('adminUi.userMarkedThisAsAFollowUp')}</span></p>
                                            )}
                                            {selectedReport.stepsToReproduce && (
                                                <div style={{ marginBottom: '8px', fontSize: '13px' }}>
                                                    <strong>{t('adminUi.stepsToReproduce')}</strong>
                                                    <div style={{ backgroundColor: '#fff', padding: '8px', borderRadius: '4px', marginTop: '4px', whiteSpace: 'pre-wrap' }}>
                                                        {selectedReport.stepsToReproduce}
                                                    </div>
                                                </div>
                                            )}
                                            {Array.isArray(selectedReport.images) && selectedReport.images.length > 0 && (
                                                <div style={{ marginBottom: '8px' }}>
                                                    <strong style={{ fontSize: '13px' }}>{t('adminUi.images')}</strong>
                                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                                                        {selectedReport.images.map((url, idx) => (
                                                            <a key={idx} href={url} target="_blank" rel="noopener noreferrer">
                                                                <img
                                                                    src={url}
                                                                    alt={t('adminUi.attachment', { p1: idx + 1 })}
                                                                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #e5e7eb' }}
                                                                />
                                                            </a>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {selectedReport.browserInfo && (
                                                <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>
                                                    {[selectedReport.browserInfo.platform, selectedReport.browserInfo.language, selectedReport.browserInfo.screenResolution].filter(Boolean).join(' · ')}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Message Content Section - for message reports */}
                                {getReportType(selectedReport) === 'message' && selectedReport.messageId && (
                                    <div className="mod-detail-section">
                                        <strong>{t('adminUi.reportedMessage')}</strong>
                                        <div className="mod-message-content" style={{ 
                                            backgroundColor: '#f3f4f6', 
                                            padding: '12px', 
                                            borderRadius: '8px', 
                                            marginTop: '8px',
                                            border: '1px solid #e5e7eb'
                                        }}>
                                            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                                                {selectedReport.messageId?.message || t('adminUi.messageContentUnavailable')}
                                            </p>
                                            <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#6b7280' }}>
                                                {t('adminUi.sent')} {selectedReport.messageId?.createdAt ? new Date(selectedReport.messageId.createdAt).toLocaleString(getDateLocale()) : t('adminUi.unknown')}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Conversation Messages Section - for conversation reports */}
                                {getReportType(selectedReport) === 'message' && selectedReport.conversationMessages?.length > 0 && (
                                    <div className="mod-detail-section">
                                        <strong>{t('adminUi.conversationMessagesLast24Hours')}</strong>
                                        <div style={{ marginTop: '8px', maxHeight: '300px', overflowY: 'auto' }}>
                                            {selectedReport.conversationMessages.map((msg, index) => (
                                                <div key={index} className="mod-message-content" style={{ 
                                                    backgroundColor: msg.senderId?.toString() === selectedReport.reportedUserId?._id?.toString() ? themeColors['page-bg'] : '#e3f2fd', 
                                                    padding: '10px', 
                                                    borderRadius: '8px', 
                                                    marginBottom: '8px',
                                                    border: '1px solid #e5e7eb'
                                                }}>
                                                    <p style={{ margin: 0, fontSize: '11px', color: '#6b7280', fontWeight: 'bold' }}>
                                                        {msg.senderId?.toString() === selectedReport.reportedUserId?._id?.toString() ? t('adminUi.reportedUser') : t('adminUi.reporter2')}
                                                    </p>
                                                    <p style={{ margin: '4px 0', whiteSpace: 'pre-wrap' }}>
                                                        {msg.message}
                                                    </p>
                                                    <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#9ca3af' }}>
                                                        {msg.createdAt ? new Date(msg.createdAt).toLocaleString(getDateLocale()) : t('adminUi.unknownTime')}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Rating Content Section - for rating reports */}
                                {getReportType(selectedReport) === 'rating' && selectedReport.ratingId && (() => {
                                    const r = selectedReport.ratingId;
                                    return (
                                        <div className="mod-detail-section">
                                            <strong>{t('adminUi.reportedRating')}</strong>
                                            <div style={{
                                                backgroundColor: '#f3f4f6',
                                                padding: '12px',
                                                borderRadius: '8px',
                                                marginTop: '8px',
                                                border: '1px solid #e5e7eb'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                                    <div style={{ display: 'flex', gap: '2px' }}>
                                                        {[1,2,3,4,5].map(n => (
                                                            <span key={n} style={{ color: n <= r.score ? '#f59e0b' : '#d1d5db', fontSize: '18px' }}>★</span>
                                                        ))}
                                                    </div>
                                                    <span style={{ fontWeight: 'bold', fontSize: '14px' }}>{r.score}/5</span>
                                                </div>
                                                <div style={{ fontSize: '13px', color: '#4b5563', marginBottom: '4px' }}>
                                                    <strong>{t('adminUi.ratedBy')}</strong> {r.raterName || r.raterId_public || t('adminUi.unknown')}
                                                </div>
                                                <div style={{ fontSize: '13px', color: '#4b5563', marginBottom: '8px' }}>
                                                    <strong>{t('adminUi.targetBreeder')}</strong> {selectedReport.targetId_public || r.targetId_public || t('adminUi.unknown')}
                                                </div>
                                                {r.comment?.trim() && (
                                                    <div style={{ backgroundColor: '#fff', padding: '8px', borderRadius: '4px', fontSize: '13px', whiteSpace: 'pre-wrap', border: '1px solid #e5e7eb' }}>
                                                        {r.comment}
                                                    </div>
                                                )}
                                            </div>
                                            <div style={{ marginTop: '12px' }}>
                                                <button
                                                    style={{
                                                        padding: '6px 14px',
                                                        backgroundColor: themeColors['page-bg'],
                                                        color: '#dc2626',
                                                        border: '1px solid #fca5a5',
                                                        borderRadius: '6px',
                                                        cursor: 'pointer',
                                                        fontSize: '13px',
                                                        fontWeight: '600'
                                                    }}
                                                    onClick={async () => {
                                                        if (!window.confirm(t('adminUi.removeThisRatingFromThePlatformThis'))) return;
                                                        try {
                                                            const resp = await fetch(`${baseUrl}/moderation/ratings/${r._id}`, {
                                                                method: 'DELETE',
                                                                headers: { Authorization: `Bearer ${authToken}` }
                                                            });
                                                            if (!resp.ok) throw new Error(t('adminUi.failedToRemoveRating'));
                                                            await fetchReports();
                                                            setSelectedReport(null);
                                                            if (onActionTaken) onActionTaken();
                                                        } catch (err) {
                                                            setError(err.message);
                                                        }
                                                    }}
                                                >
                                                    {t('adminUi.removeRating')}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })()}

                                {/* Warn / Inform Actions */}
                                {getContentOwnerUserInfo(selectedReport) && (
                                    <div className="mod-actions">
                                        <h5>{t('adminUi.userActions')}</h5>
                                        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                                            <button
                                                className="mod-action-btn"
                                                style={{ backgroundColor: '#e3f2fd', borderColor: themeColors['info-blue-dark'], color: themeColors['info-blue-dark'] }}
                                                onClick={() => openUserActionModal('inform')}
                                                disabled={actionLoading}
                                            >
                                                {t('adminUi.informUser')}
                                            </button>
                                            <button
                                                className="mod-action-btn"
                                                style={{ backgroundColor: '#fffbeb', borderColor: '#f97316', color: '#ea580c' }}
                                                onClick={() => openUserActionModal('warn')}
                                                disabled={actionLoading}
                                            >
                                                {t('adminUi.warnUser')}
                                            </button>
                                        </div>
                                        <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
                                            {t('adminUi.targeting')} <strong>{getContentOwnerUserInfo(selectedReport)?.userName}</strong>
                                        </p>
                                    </div>
                                )}

                                {/* Warn/Inform Modal */}
                                {userActionModal && (
                                    <div style={{ margin: '12px 0', padding: '14px', backgroundColor: userActionModal.mode === 'warn' ? '#fffbeb' : '#e3f2fd', border: `1px solid ${userActionModal.mode === 'warn' ? '#f97316' : themeColors['info-blue-dark']}`, borderRadius: '8px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                            <strong style={{ fontSize: '14px' }}>
                                                {userActionModal.mode === 'warn' ? t('adminUi.issueWarning3') : t('adminUi.informUser')} — {userActionModal.userName}
                                            </strong>
                                            <button onClick={() => setUserActionModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#6b7280' }}>✕</button>
                                        </div>
                                        <textarea
                                            value={userActionText}
                                            onChange={(e) => setUserActionText(e.target.value)}
                                            placeholder={userActionModal.mode === 'warn' ? t('adminUi.reasonForWarning') : t('adminUi.messageToSendToTheUser')}
                                            rows={4}
                                            maxLength={1000}
                                            style={{ width: '100%', boxSizing: 'border-box', padding: '8px', borderRadius: '4px', border: '1px solid #d1d5db', fontSize: '13px', resize: 'vertical' }}
                                        />
                                        {userActionSuccess && <p style={{ color: '#388e3c', fontSize: '13px', margin: '6px 0 0' }}>{userActionSuccess}</p>}
                                        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                                            <button
                                                onClick={handleUserAction}
                                                disabled={userActionLoading || !userActionText.trim()}
                                                style={{ padding: '6px 16px', backgroundColor: userActionModal.mode === 'warn' ? '#f97316' : themeColors['info-blue-dark'], color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', opacity: (!userActionText.trim() || userActionLoading) ? 0.6 : 1 }}
                                            >
                                                {userActionLoading ? t('adminUi.sending') : (userActionModal.mode === 'warn' ? t('adminUi.issueWarning2') : t('adminUi.sendMessage2'))}
                                            </button>
                                            <button onClick={() => setUserActionModal(null)} style={{ padding: '6px 14px', background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }}>{t('adminUi.cancel')}</button>
                                        </div>
                                    </div>
                                )}

                                <div className="mod-actions">
                                    <h5>{t('adminUi.feedbackToUser')}</h5>
                                    <p className="feedback-notes-hint">
                                        {t('adminUi.shownToTheReportingUserOnTheir')}
                                    </p>
                                    <textarea
                                        className="feedback-notes-textarea"
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                        placeholder={t('adminUi.letTheUserKnowWhatHappenedWith')}
                                        rows={3}
                                        maxLength={2000}
                                    />
                                    <button
                                        type="button"
                                        className="mod-action-btn"
                                        onClick={() => handleUpdateStatus(selectedReport.status)}
                                        disabled={actionLoading || !adminNotes.trim()}
                                        style={{ marginTop: '8px' }}
                                    >
                                        {actionLoading ? t('adminUi.sending') : t('adminUi.sendFeedback')}
                                    </button>
                                </div>

                                <div className="mod-actions">
                                    <h5>{t('adminUi.updateStatus')}</h5>
                                    <div className="mod-action-grid">
                                        {STATUS_FILTERS.filter((status) => status.value !== 'all').map((status) => {
                                            const isActive = selectedReport.status === status.value;
                                            const statusColors = {
                                                pending: { bg: '#fffbeb', border: '#f97316', text: '#ea580c' },
                                                in_progress: { bg: themeColors['page-bg'], border: themeColors['accent-purple-dark'], text: themeColors['accent-purple-dark'] },
                                                reviewed: { bg: '#e3f2fd', border: themeColors['info-blue-dark'], text: themeColors['info-blue-dark'] },
                                                resolved: { bg: '#f0fdf4', border: '#388e3c', text: '#166534' },
                                                dismissed: { bg: '#f3f4f6', border: '#6b7280', text: '#374151' }
                                            };
                                            const colors = statusColors[status.value] || statusColors.pending;
                                            
                                            return (
                                                <button
                                                    key={status.value}
                                                    type="button"
                                                    className="mod-action-btn"
                                                    style={isActive ? {
                                                        backgroundColor: colors.bg,
                                                        borderColor: colors.border,
                                                        color: colors.text,
                                                        fontWeight: 'bold',
                                                        boxShadow: `0 0 0 2px ${colors.border}`
                                                    } : {}}
                                                    onClick={() => handleUpdateStatus(status.value)}
                                                    disabled={actionLoading}
                                                >
                                                    {isActive && '● '}{status.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {actionLoading && <div className="mod-loading">{t('adminUi.applyingUpdate')}</div>}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="reports-list">
                            {loading ? (
                                <div className="reports-loading">
                                    <Loader2 className="spin" size={32} />
                                    <p>{t('adminUi.loadingReports')}</p>
                                </div>
                            ) : filteredReports.length === 0 ? (
                                <div className="reports-empty-state">
                                    <Flag size={48} />
                                    <h3>{t('adminUi.noReportsFound')}</h3>
                                    <p>
                                        {searchTerm || statusFilter !== 'all' || reportType !== 'all'
                                            ? t('adminUi.tryAdjustingYourFilters')
                                            : t('adminUi.noReportsOrBugReportsHaveBeen')}
                                    </p>
                                </div>
                            ) : (
                                filteredReports.map((report) => {
                                    const reasonMeta = parseReason(report.reason);
                                    return (
                                        <div 
                                            key={report._id}
                                            className="report-card"
                                            onClick={() => handleSelectReport(report)}
                                        >
                                            <div className="report-card-header">
                                                <div className="report-card-meta">
                                                    <span className="report-category-tag"
                                                        style={{ backgroundColor: getCategoryBadgeColor(reasonMeta.categoryLabel), color: '#fff' }}
                                                    >
                                                        {reasonMeta.categoryLabel}
                                                    </span>
                                                    <StatusBadge status={report.status} />
                                                </div>
                                                <span className="report-card-date">
                                                    <Calendar size={14} />
                                                    {new Date(report.createdAt).toLocaleDateString(getDateLocale())}
                                                </span>
                                            </div>
                                            <div className="report-card-body">
                                                <h4 className="report-card-title">{getSubjectTitle(report)}</h4>
                                                <p className="report-card-description">
                                                    {reasonMeta.description || t('adminUi.noAdditionalContextProvided')}
                                                </p>
                                            </div>
                                            <div className="report-card-footer">
                                                <div className="report-card-info">
                                                    <span className="report-owner">
                                                        <strong>{t('adminUi.reported')}</strong> {getSubjectOwner(report)}
                                                    </span>
                                                </div>
                                                <div className="report-card-info">
                                                    <span className="report-reporter">
                                                        <strong>{t('adminUi.by')}</strong> {formatReporter(report)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>
        </div>
    );
}
