import { getDateLocale } from '../../utils/dateLocale';
import React, { useState, useEffect } from 'react';
import { 
    Shield, AlertTriangle, Eye, Search, Filter, X, Ban, Clock, CheckCircle, UserCog, RefreshCw,
    ChevronUp, ChevronDown, Users, Calendar, MessageSquare, PawPrint, Activity, LogIn
} from 'lucide-react';
import apiClient from '../../utils/apiClient';
import { parseApiError, withRetry } from '../../utils/errorHandler';
import './UserManagementPanel.css';
import themeColors from '../../utils/themeColors';
import { useTranslation } from 'react-i18next';

const UserManagementPanel = ({ onStartAccountMode }) => {
    const { t } = useTranslation();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [roleFilter, setRoleFilter] = useState('all');
    const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
    const [selectedUser, setSelectedUser] = useState(null);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [showActionModal, setShowActionModal] = useState(false);
    const [actionType, setActionType] = useState(null);
    const [currentUserRole, setCurrentUserRole] = useState('user');
    const [showBadgeModal, setShowBadgeModal] = useState(false);
    const [badgeUser, setBadgeUser] = useState(null);
    const [accountSessionUser, setAccountSessionUser] = useState(null);
    const [accountSessionReason, setAccountSessionReason] = useState('');
    const [accountSessionError, setAccountSessionError] = useState('');
    const [startingAccountSession, setStartingAccountSession] = useState(false);

    useEffect(() => {
        fetchUsers();
        fetchCurrentUserRole();
    }, []);

    const fetchCurrentUserRole = async () => {
        try {
            const response = await apiClient.get('/moderation/me');
            setCurrentUserRole(response.data?.role || 'user');
        } catch (err) {
            console.error('Error fetching current user role:', err);
        }
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/admin/users/moderation-overview');
            const usersData = response.data?.users || response.data;
            setUsers(Array.isArray(usersData) ? usersData : []);
            setError('');
        } catch (err) {
            setError(err.response?.data?.error || t('adminUi.failedToLoadUsers'));
            console.error('Error fetching users:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDonationBadge = async (userId, type) => {
        try {
            const body = { type };
            if (type === 'monthly') {
                body.monthlyDonationActive = !badgeUser?.monthlyDonationActive;
            }
            const response = await apiClient.patch(`/admin/users/${userId}/donation-badge`, body);
            await fetchUsers();
            // Update badgeUser with the latest user data from response
            if (response.data && response.data.user) {
                setBadgeUser(response.data.user);
            }
        } catch (err) {
            console.error('Error updating donation badge:', err);
        }
    };

    const handleWarnUser = async (userId, reason, category) => {
        try {
            await withRetry(async () => {
                await apiClient.post(`/moderation/users/${userId}/warn`, { reason, category });
            });
            await fetchUsers();
            return { success: true };
        } catch (err) {
            const errorInfo = parseApiError(err);
            return { 
                success: false, 
                error: errorInfo.message,
                isRetryable: errorInfo.isRetryable,
                errorCode: errorInfo.errorCode
            };
        }
    };

    const handleSuspendUser = async (userId, reason, durationDays) => {
        try {
            await withRetry(async () => {
                await apiClient.post(`/moderation/users/${userId}/status`, { status: 'suspended', reason, durationDays: parseInt(durationDays) });
            });
            await fetchUsers();
            return { success: true };
        } catch (err) {
            const errorInfo = parseApiError(err);
            return { 
                success: false, 
                error: errorInfo.message,
                isRetryable: errorInfo.isRetryable,
                errorCode: errorInfo.errorCode
            };
        }
    };

    const handleBanUser = async (userId, reason, ipBan = false) => {
        try {
            await withRetry(async () => {
                await apiClient.post(`/moderation/users/${userId}/status`, { status: 'banned', reason, ipBan });
            });
            await fetchUsers();
            return { success: true };
        } catch (err) {
            const errorInfo = parseApiError(err);
            return { 
                success: false, 
                error: errorInfo.message,
                isRetryable: errorInfo.isRetryable,
                errorCode: errorInfo.errorCode
            };
        }
    };

    const handleLiftSuspension = async (userId) => {
        if (!window.confirm(t('adminUi.areYouSureYouWantToLift'))) return;
        try {
            await apiClient.post(`/moderation/users/${userId}/status`, { status: 'normal', reason: 'Suspension lifted by moderator' });
            await fetchUsers();
        } catch (err) {
            alert(err.response?.data?.message || t('adminUi.failedToLiftSuspension'));
        }
    };

    const handleLiftBan = async (userId) => {
        if (!window.confirm(t('adminUi.areYouSureYouWantToLift2'))) return;
        try {
            await apiClient.post(`/moderation/users/${userId}/status`, { status: 'normal', reason: 'Ban lifted by moderator' });
            await fetchUsers();
        } catch (err) {
            alert(err.response?.data?.message || t('adminUi.failedToLiftBan'));
        }
    };

    const handleLiftWarning = async (userId, warningIndex) => {
        try {
            await apiClient.post(`/moderation/users/${userId}/lift-warning`, { warningIndex, reason: 'Warning lifted by moderator' });
            await fetchUsers();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.message || t('adminUi.failedToLiftWarning') };
        }
    };

    const handleChangeRole = async (userId, newRole) => {
        try {
            await apiClient.patch(`/admin/users/${userId}/role`, { role: newRole });
            await fetchUsers();
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.error || t('adminUi.failedToChangeRole') };
        }
    };

    const formatDate = (date) => {
        if (!date) return 'N/A';
        return new Date(date).toLocaleString(getDateLocale(), {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatRelativeTime = (date) => {
        if (!date) return t('adminUi.never');
        const now = new Date();
        const then = new Date(date);
        const diffMs = now - then;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return t('adminUi.justNow');
        if (diffMins < 60) return t('adminUi.mAgo', { p1: diffMins });
        if (diffHours < 24) return t('adminUi.hAgo', { p1: diffHours });
        if (diffDays < 7) return t('adminUi.dAgo', { p1: diffDays });
        if (diffDays < 30) return t('adminUi.wAgo', { p1: Math.floor(diffDays / 7) });
        return formatDate(date).split(',')[0]; // Just date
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
            <ChevronUp size={14} className="sort-icon" /> : 
            <ChevronDown size={14} className="sort-icon" />;
    };

    const filteredUsers = users
        .filter(user => {
            const matchesSearch = !searchTerm || 
                user.personalName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.breederName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.id_public?.toLowerCase().includes(searchTerm.toLowerCase());
            
            const matchesStatus = statusFilter === 'all' || user.accountStatus === statusFilter;
            const matchesRole = roleFilter === 'all' || user.role === roleFilter;
            
            return matchesSearch && matchesStatus && matchesRole;
        })
        .sort((a, b) => {
            const { key, direction } = sortConfig;
            let aVal = a[key];
            let bVal = b[key];
            
            // Handle null/undefined
            if (aVal == null) aVal = '';
            if (bVal == null) bVal = '';
            
            // Handle dates
            if (key === 'createdAt' || key === 'lastLoginDate') {
                aVal = new Date(aVal || 0).getTime();
                bVal = new Date(bVal || 0).getTime();
            }
            
            // Handle numbers
            if (key === 'warningCount') {
                aVal = Number(aVal) || 0;
                bVal = Number(bVal) || 0;
            }
            
            // Handle strings (case-insensitive)
            if (typeof aVal === 'string') aVal = aVal.toLowerCase();
            if (typeof bVal === 'string') bVal = bVal.toLowerCase();
            
            if (aVal < bVal) return direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return direction === 'asc' ? 1 : -1;
            return 0;
        });

    const openActionModal = (user, type) => {
        setSelectedUser(user);
        setActionType(type);
        setShowActionModal(true);
    };

    const handleStartAccountMode = async () => {
        const reason = accountSessionReason.trim();
        if (reason.length < 1 || reason.length > 1000) {
            setAccountSessionError(t('adminUi.provideAReasonBetween1And1000'));
            return;
        }
        if (!onStartAccountMode) {
            setAccountSessionError(t('adminUi.accountViewingIsUnavailablePleaseRefreshAnd'));
            return;
        }
        setStartingAccountSession(true);
        setAccountSessionError('');
        try {
            await onStartAccountMode(accountSessionUser, reason);
            setAccountSessionUser(null);
            setAccountSessionReason('');
        } catch (error) {
            setAccountSessionError(error.response?.data?.message || error.message || t('adminUi.couldNotStartTheAccountSession'));
        } finally {
            setStartingAccountSession(false);
        }
    };

    if (loading) {
        return (
            <div className="user-management-panel">
                <div className="loading-message">{t('adminUi.loadingUsers')}</div>
            </div>
        );
    }

    return (
        <div className="user-management-panel">
            <div className="panel-header">
                <h2>
                    <Shield size={24} />
                    {t('adminUi.userManagement')}
                </h2>
                <p className="panel-subtitle">
                    {t('adminUi.monitorAndManageUserAccountsWarningsSuspensions')}
                </p>
            </div>

            {error && (
                <div className="error-message">
                    <AlertTriangle size={20} />
                    {error}
                </div>
            )}

            <div className="filters-section">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder={t('adminUi.searchByNameEmailOrCtu')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="status-filters">
                    <Filter size={18} />
                    <select 
                        value={statusFilter} 
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">{t('adminUi.allStatus')}</option>
                        <option value="normal">{t('adminUi.normal')}</option>
                        <option value="warned">{t('adminUi.warned')}</option>
                        <option value="suspended">{t('adminUi.suspended')}</option>
                        <option value="banned">{t('adminUi.banned')}</option>
                    </select>
                </div>

                <div className="role-filters">
                    <Users size={18} />
                    <select 
                        value={roleFilter} 
                        onChange={(e) => setRoleFilter(e.target.value)}
                    >
                        <option value="all">{t('adminUi.allRoles')}</option>
                        <option value="user">{t('adminUi.users2')}</option>
                        <option value="moderator">{t('adminUi.moderators')}</option>
                        <option value="admin">{t('adminUi.admins')}</option>
                    </select>
                </div>

                <div className="user-count">
                    <Users size={16} />
                    {t('adminUi.user2', { count: filteredUsers.length })}
                </div>
            </div>

            <div className="users-table-container">
                <table className="users-table">
                    <thead>
                        <tr>
                            <th className="sortable" onClick={() => handleSort('id_public')}>
                                {t('adminUi.id')} {getSortIcon('id_public')}
                            </th>
                            <th className="sortable" onClick={() => handleSort('personalName')}>
                                {t('adminUi.name2')} {getSortIcon('personalName')}
                            </th>
                            <th className="sortable" onClick={() => handleSort('email')}>
                                {t('adminUi.email')} {getSortIcon('email')}
                            </th>
                            <th className="sortable" onClick={() => handleSort('accountStatus')}>
                                {t('adminUi.status3')} {getSortIcon('accountStatus')}
                            </th>
                            <th className="sortable" onClick={() => handleSort('warningCount')}>
                                {t('adminUi.warnings2')} {getSortIcon('warningCount')}
                            </th>
                            <th className="sortable" onClick={() => handleSort('last_login')}>
                                {t('adminUi.lastLogin')} {getSortIcon('last_login')}
                            </th>
                            <th>{t('adminUi.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user._id}>
                                <td className="user-id">{user.id_public}</td>
                                <td className="user-name">
                                    {user.personalName || user.breederName || t('adminUi.noName')}
                                    {user.role !== 'user' && (
                                        <Shield size={14} className={`role-icon ${user.role}`} />
                                    )}
                                </td>
                                <td className="user-email">{user.email}</td>

                                <td className="status-cell">
                                    <span className={`status-text status-${user.accountStatus || 'normal'}`}>
                                        {t(`audit.accountStatus.${user.accountStatus || 'normal'}`, { defaultValue: user.accountStatus }).toUpperCase()}
                                    </span>
                                    {user.suspensionExpiry && new Date(user.suspensionExpiry) > new Date() && (
                                        <div className="status-detail">
                                            {t('adminUi.until', { p1: formatDate(user.suspensionExpiry) })}
                                        </div>
                                    )}
                                </td>

                                <td className="data-cell">
                                    {user.warningCount > 0 ? user.warningCount : t('adminUi.none')}
                                </td>

                                <td className="data-cell last-login-cell">
                                    {user.last_login ? (
                                        <span title={formatDate(user.last_login)}>
                                            {formatRelativeTime(user.last_login)}
                                        </span>
                                    ) : (
                                        <span className="never-logged">{t('adminUi.never')}</span>
                                    )}
                                </td>

                                <td className="actions-cell">
                                    <button
                                        className="action-btn history-btn"
                                        onClick={() => {
                                            setSelectedUser(user);
                                            setShowHistoryModal(true);
                                        }}
                                        title={t('adminUi.viewHistory')}
                                    >
                                        <Eye size={14} />
                                    </button>
                                    
                                    {user.accountStatus !== 'banned' && (
                                        <>
                                            <button
                                                className="action-btn warn-btn"
                                                onClick={() => openActionModal(user, 'warn')}
                                                title={t('adminUi.issueWarning')}
                                            >
                                                <AlertTriangle size={14} />
                                            </button>
                                            <button
                                                className="action-btn suspend-btn"
                                                onClick={() => openActionModal(user, 'suspend')}
                                                title={t('adminUi.suspendUser')}
                                            >
                                                <Clock size={14} />
                                            </button>
                                            <button
                                                className="action-btn ban-btn"
                                                onClick={() => openActionModal(user, 'ban')}
                                                title={t('adminUi.banUser')}
                                            >
                                                <Ban size={14} />
                                            </button>
                                        </>
                                    )}
                                    
                                    {user.accountStatus === 'suspended' && (
                                        <button
                                            className="action-btn lift-btn"
                                            onClick={() => handleLiftSuspension(user._id)}
                                            title={t('adminUi.liftSuspension')}
                                        >
                                            <CheckCircle size={14} />
                                        </button>
                                    )}
                                    {user.accountStatus === 'banned' && (
                                        <button
                                            className="action-btn lift-btn"
                                            onClick={() => handleLiftBan(user._id)}
                                            title={t('adminUi.liftBan')}
                                        >
                                            <CheckCircle size={14} />
                                        </button>
                                    )}
                                    
                                    {currentUserRole === 'admin' && (
                                        <button
                                            className="action-btn role-btn"
                                            onClick={() => openActionModal(user, 'role')}
                                            title={t('adminUi.changeRole')}
                                        >
                                            <UserCog size={14} />
                                        </button>
                                    )}
                                    {currentUserRole === 'admin' && (
                                        <button
                                            className="action-btn"
                                            style={{ background: user.monthlyDonationActive ? themeColors['accent-purple'] : user.lastDonationDate ? '#16a34a' : '#e5e7eb', color: (user.monthlyDonationActive || user.lastDonationDate) ? '#fff' : '#374151' }}
                                            onClick={() => { setBadgeUser(user); setShowBadgeModal(true); }}
                                            title={t('adminUi.manageDonationBadge')}
                                        >
                                            {user.monthlyDonationActive ? '💎' : user.lastDonationDate ? '🔥' : '🏅'}
                                        </button>
                                    )}
                                    {currentUserRole === 'admin' && user.role === 'user' && user.accountStatus === 'normal' && (
                                        <button
                                            className="action-btn"
                                            onClick={() => {
                                                setAccountSessionUser(user);
                                                setAccountSessionReason('');
                                                setAccountSessionError('');
                                            }}
                                            title={t('adminUi.viewAccountAsThisUser')}
                                            aria-label={t('adminUi.viewSAccountAsThisUser', { p1: user.personalName || user.breederName || user.email })}
                                        >
                                            <LogIn size={14} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredUsers.length === 0 && (
                    <div className="no-results">
                        {t('adminUi.noUsersFoundMatchingYourFilters')}
                    </div>
                )}
            </div>

            {showHistoryModal && selectedUser && (
                <UserHistoryModal
                    user={selectedUser}
                    onClose={() => {
                        setShowHistoryModal(false);
                        setSelectedUser(null);
                    }}
                    onLiftWarning={handleLiftWarning}
                    onRefresh={fetchUsers}
                />
            )}

            {showBadgeModal && badgeUser && (
                <div className="modal-overlay" onClick={() => { setShowBadgeModal(false); setBadgeUser(null); }}>
                    <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 400, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', overflow: 'hidden' }}>
                        {/* Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                            <span style={{ fontWeight: 700, fontSize: 16, color: '#1f2937' }}>{t('adminUi.donationBadge')}</span>
                            <button className="close-btn" onClick={() => { setShowBadgeModal(false); setBadgeUser(null); }}>×</button>
                        </div>
                        {/* Body */}
                        <div style={{ padding: '20px' }}>
                            <div style={{ background: '#f3f4f6', borderRadius: 8, padding: '10px 14px', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
                                <strong style={{ color: '#1f2937' }}>{badgeUser.personalName || badgeUser.breederName || t('adminUi.unknown')}</strong>
                                <span style={{ color: '#6b7280', fontFamily: 'monospace', fontSize: 12 }}>{badgeUser.id_public}</span>
                            </div>
                            <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>
                                {t('adminUi.current')} {badgeUser.monthlyDonationActive ? t('adminUi.monthlySupporter') : (badgeUser.lastDonationDate && (Math.floor((new Date() - new Date(badgeUser.lastDonationDate)) / (1000 * 60 * 60 * 24)) <= 31)) ? t('adminUi.recentDonor') : t('adminUi.noBadge')}
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <button style={{ background: themeColors['accent-purple'], color: '#fff', padding: '10px 14px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', border: 'none', fontSize: 14, textAlign: 'left' }} onClick={() => handleDonationBadge(badgeUser._id, 'monthly')}>
                                    {t('adminUi.grantToggleMonthlySupporter')}
                                </button>
                                <button style={{ background: '#16a34a', color: '#fff', padding: '10px 14px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', border: 'none', fontSize: 14, textAlign: 'left' }} onClick={() => handleDonationBadge(badgeUser._id, 'gift')}>
                                    {t('adminUi.grantOneTimeBadge31Days')}
                                </button>
                                <button style={{ background: '#dc2626', color: '#fff', padding: '10px 14px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', border: 'none', fontSize: 14, textAlign: 'left' }} onClick={() => handleDonationBadge(badgeUser._id, 'clear')}>
                                    {t('adminUi.clearAllBadges')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showActionModal && selectedUser && (
                <ModerationActionModal
                    user={selectedUser}
                    actionType={actionType}
                    onClose={() => {
                        setShowActionModal(false);
                        setSelectedUser(null);
                        setActionType(null);
                    }}
                    onWarn={handleWarnUser}
                    onSuspend={handleSuspendUser}
                    onBan={handleBanUser}
                    onChangeRole={handleChangeRole}
                />
            )}

            {accountSessionUser && (
                <div className="modal-overlay" onClick={() => !startingAccountSession && setAccountSessionUser(null)}>
                    <div className="modal-content gap-3 overflow-y-auto p-6" onClick={event => event.stopPropagation()}>
                        <h3 className="text-lg font-bold text-gray-900">{t('adminUi.viewAccountAsUser')}</h3>
                        <p className="text-sm text-gray-700">
                            {t('adminUi.youWillHaveFullAccessToThis')}
                        </p>
                        <p className="font-semibold text-gray-900">
                            {accountSessionUser.personalName || accountSessionUser.breederName || accountSessionUser.email}
                            {' '}({accountSessionUser.id_public})
                        </p>
                        <label className="font-medium text-gray-800" htmlFor="account-session-reason">{t('adminUi.reasonForAccessRequired')}</label>
                        <textarea
                            id="account-session-reason"
                            className="w-full rounded-md border border-gray-300 p-3 text-sm"
                            value={accountSessionReason}
                            onChange={event => setAccountSessionReason(event.target.value)}
                            maxLength={1000}
                            rows={4}
                            disabled={startingAccountSession}
                            placeholder={t('adminUi.describeTheSupportIssueOrAccountCheck')}
                        />
                        <p className="text-xs text-gray-600">{t('adminUi.1000CharactersMinimum1', { p1: accountSessionReason.trim().length })}</p>
                        {accountSessionError && <p className="error-message">{accountSessionError}</p>}
                        <div className="flex justify-end gap-2">
                            <button className="rounded-md border px-4 py-2 text-sm" type="button" onClick={() => setAccountSessionUser(null)} disabled={startingAccountSession}>{t('adminUi.cancel')}</button>
                            <button className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-black disabled:opacity-60" type="button" onClick={handleStartAccountMode} disabled={startingAccountSession}>
                                {startingAccountSession ? t('adminUi.starting') : t('adminUi.continueAsUser')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Modal for performing moderation actions (warn, suspend, ban, role change)
const ModerationActionModal = ({ user, actionType, onClose, onWarn, onSuspend, onBan, onChangeRole }) => {
    const { t } = useTranslation();
    const [reason, setReason] = useState('');
    const [category, setCategory] = useState('general');
    const [duration, setDuration] = useState('7');
    const [ipBan, setIpBan] = useState(false);
    const [newRole, setNewRole] = useState(user.role || 'user');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [isRetryable, setIsRetryable] = useState(false);
    const [lastAction, setLastAction] = useState(null);

    const handleSubmit = async () => {
        if (actionType !== 'role' && !reason.trim()) {
            setError(t('adminUi.pleaseProvideAReason'));
            setIsRetryable(false);
            return;
        }

        setSubmitting(true);
        setError('');
        setIsRetryable(false);

        // Store action params for potential retry
        setLastAction({ userId: user._id, reason, category, duration, ipBan, newRole });

        let result;
        if (actionType === 'warn') {
            result = await onWarn(user._id, reason, category);
        } else if (actionType === 'suspend') {
            result = await onSuspend(user._id, reason, duration);
        } else if (actionType === 'ban') {
            result = await onBan(user._id, reason, ipBan);
        } else if (actionType === 'role') {
            if (newRole === user.role) {
                setError(t('adminUi.pleaseSelectADifferentRole'));
                setSubmitting(false);
                return;
            }
            result = await onChangeRole(user._id, newRole);
        }

        setSubmitting(false);

        if (result.success) {
            onClose();
        } else {
            setError(result.error);
            setIsRetryable(result.isRetryable || false);
        }
    };

    const handleRetry = () => {
        if (lastAction) {
            handleSubmit();
        }
    };

    const titles = {
        warn: t('adminUi.issueWarning2'),
        suspend: t('adminUi.suspendUser2'),
        ban: t('adminUi.banUser2'),
        role: t('adminUi.changeUserRole')
    };

    const categories = [
        { value: 'harassment', label: t('adminUi.harassment') },
        { value: 'inappropriate_content', label: t('adminUi.inappropriateContent') },
        { value: 'spam', label: t('adminUi.spam') },
        { value: 'scam', label: t('adminUi.scamFraud') },
        { value: 'animal_welfare', label: t('adminUi.animalWelfareConcern') },
        { value: 'misinformation', label: t('adminUi.misinformation') },
        { value: 'general', label: t('adminUi.generalViolation') }
    ];

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content action-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{titles[actionType]}</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    <div className="target-user">
                        <strong>{user.personalName || user.breederName || t('adminUi.unknown')}</strong>
                        <span className="user-id">{user.id_public}</span>
                        {actionType === 'role' && (
                            <span className={`current-role role-badge ${user.role}`}>
                                {t('adminUi.current')} {user.role}
                            </span>
                        )}
                    </div>

                    {error && (
                        <div className="modal-error">
                            <span>{error}</span>
                            {isRetryable && (
                                <button 
                                    className="retry-btn" 
                                    onClick={handleRetry}
                                    disabled={submitting}
                                    title={t('adminUi.tryAgain')}
                                >
                                    <RefreshCw size={14} /> {t('adminUi.retry')}
                                </button>
                            )}
                        </div>
                    )}

                    {actionType === 'role' && (
                        <div className="form-group">
                            <label>{t('adminUi.newRole')}</label>
                            <select value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                                <option value="user">{t('adminUi.user3')}</option>
                                <option value="moderator">{t('adminUi.moderator')}</option>
                                <option value="admin">{t('adminUi.admin')}</option>
                            </select>
                            <p className="form-hint">
                                {newRole === 'moderator' && t('adminUi.moderatorsCanReviewReportsWarnUsersAnd')}
                                {newRole === 'admin' && t('adminUi.adminsHaveFullAccessIncludingRoleManagement')}
                                {newRole === 'user' && t('adminUi.regularUserWithNoModerationPrivileges')}
                            </p>
                        </div>
                    )}

                    {actionType === 'warn' && (
                        <div className="form-group">
                            <label>{t('adminUi.category2')}</label>
                            <select value={category} onChange={(e) => setCategory(e.target.value)}>
                                {categories.map(cat => (
                                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {actionType === 'suspend' && (
                        <div className="form-group">
                            <label>{t('adminUi.duration')}</label>
                            <select value={duration} onChange={(e) => setDuration(e.target.value)}>
                                <option value="1">{t('adminUi.1Day')}</option>
                                <option value="3">{t('adminUi.3Days')}</option>
                                <option value="7">{t('adminUi.7Days2')}</option>
                                <option value="14">{t('adminUi.14Days')}</option>
                                <option value="30">{t('adminUi.30Days2')}</option>
                                <option value="90">{t('adminUi.90Days2')}</option>
                            </select>
                        </div>
                    )}

                    {actionType === 'ban' && (
                        <div className="form-group checkbox-group">
                            <label>
                                <input 
                                    type="checkbox" 
                                    checked={ipBan} 
                                    onChange={(e) => setIpBan(e.target.checked)} 
                                />
                                {t('adminUi.alsoBanIpAddress')}
                            </label>
                        </div>
                    )}

                    {actionType !== 'role' && (
                        <div className="form-group">
                            <label>{t('adminUi.reason')}</label>
                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder={t('adminUi.explainTheReasonForThisAction')}
                                rows={4}
                            />
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    <button className="btn-secondary" onClick={onClose} disabled={submitting}>
                        {t('adminUi.cancel')}
                    </button>
                    <button 
                        className={`btn-primary btn-${actionType}`} 
                        onClick={handleSubmit}
                        disabled={submitting}
                    >
                        {submitting ? t('adminUi.processing') : titles[actionType]}
                    </button>
                </div>
            </div>
        </div>
    );
};

// Modal for viewing user history with ability to lift warnings
const UserHistoryModal = ({ user, onClose, onLiftWarning, onRefresh }) => {
    const { t } = useTranslation();
    const [localUser, setLocalUser] = useState(user);
    const [activeTab, setActiveTab] = useState('timeline');
    
    const formatDate = (date) => {
        if (!date) return 'N/A';
        return new Date(date).toLocaleString(getDateLocale(), {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatRelativeTime = (date) => {
        if (!date) return t('adminUi.never');
        const now = new Date();
        const then = new Date(date);
        const diffMs = now - then;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return t('adminUi.justNow');
        if (diffMins < 60) return t('adminUi.mAgo', { p1: diffMins });
        if (diffHours < 24) return t('adminUi.hAgo', { p1: diffHours });
        if (diffDays < 7) return t('adminUi.dAgo', { p1: diffDays });
        if (diffDays < 30) return t('adminUi.wAgo', { p1: Math.floor(diffDays / 7) });
        return formatDate(date).split(',')[0];
    };

    const handleLiftWarning = async (index) => {
        if (!window.confirm(t('adminUi.areYouSureYouWantToLift3'))) return;
        
        const result = await onLiftWarning(user._id, index);
        if (result.success) {
            const updatedWarnings = [...localUser.warnings];
            updatedWarnings[index] = { ...updatedWarnings[index], isLifted: true };
            setLocalUser({ ...localUser, warnings: updatedWarnings });
            onRefresh();
        } else {
            alert(result.error);
        }
    };

    // Build unified timeline from all events
    const buildTimeline = () => {
        const events = [];
        
        // Add account creation
        if (localUser.creationDate) {
            events.push({
                type: 'account_created',
                date: new Date(localUser.creationDate),
                icon: 'user',
                title: t('adminUi.accountCreated'),
                color: 'blue'
            });
        }

        // Add warnings
        (localUser.warnings || []).forEach((warning, idx) => {
            events.push({
                type: 'warning',
                date: new Date(warning.date),
                icon: 'warning',
                title: warning.isLifted ? t('adminUi.warningLifted') : t('adminUi.warningIssued'),
                subtitle: warning.category || t('adminUi.general'),
                description: warning.reason,
                color: warning.isLifted ? 'gray' : 'yellow',
                warningIndex: idx,
                isLifted: warning.isLifted
            });
        });

        // Add moderation actions
        (localUser.moderationHistory || []).forEach(action => {
            const actionLabels = {
                user_warned: t('adminUi.warningIssued'),
                user_suspended: t('adminUi.accountSuspended'),
                user_banned: t('adminUi.accountBanned'),
                user_activated: t('adminUi.accountActivated'),
                warning_lifted: t('adminUi.warningLifted2'),
                suspension_lifted: t('adminUi.suspensionLifted'),
                ban_lifted: t('adminUi.banLifted')
            };
            events.push({
                type: 'moderation',
                date: new Date(action.timestamp),
                icon: 'shield',
                title: actionLabels[action.action] || action.action.replace(/_/g, ' '),
                subtitle: t('adminUi.by2', { p1: action.moderatorEmail || t('adminUi.unknown') }),
                description: action.reason || action.details?.reason,
                color: action.action.includes('banned') ? 'red' : 
                       action.action.includes('suspended') ? 'orange' : 
                       action.action.includes('lifted') ? 'green' : 'purple'
            });
        });

        // Add reports
        (localUser.recentReports || []).forEach(report => {
            events.push({
                type: 'report',
                date: new Date(report.createdAt),
                icon: 'flag',
                title: t('adminUi.reportFiled'),
                subtitle: report.category || t('adminUi.unknown'),
                description: report.reason,
                status: report.status,
                color: report.status === 'resolved' ? 'green' : 
                       report.status === 'dismissed' ? 'gray' : 'red'
            });
        });

        // Sort by date descending
        return events.sort((a, b) => b.date - a.date);
    };

    const timeline = buildTimeline();

    const getTimelineIcon = (event) => {
        switch (event.icon) {
            case 'warning': return <AlertTriangle size={16} />;
            case 'shield': return <Shield size={16} />;
            case 'flag': return <AlertTriangle size={16} />;
            case 'user': return <Users size={16} />;
            default: return <Activity size={16} />;
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content history-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{t('adminUi.userHistoryTimeline')}</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                {/* User Info Section with Metrics */}
                <div className="user-info-section">
                    <div className="user-info-header">
                        <div>
                            <h4>{localUser.personalName || localUser.breederName || t('adminUi.unknownUser')}</h4>
                            <p>{localUser.email} · {localUser.id_public}</p>
                            <span className={`status-badge status-${localUser.accountStatus || 'normal'}`}>
                                {t(`audit.accountStatus.${localUser.accountStatus || 'normal'}`, { defaultValue: localUser.accountStatus }).toUpperCase()}
                            </span>
                        </div>
                    </div>
                    
                    {/* Metrics Grid */}
                    <div className="user-metrics-grid">
                        <div className="metric-card">
                            <PawPrint size={18} />
                            <div className="metric-value">{localUser.metrics?.animalCount || 0}</div>
                            <div className="metric-label">{t('adminUi.animals3')}</div>
                        </div>
                        <div className="metric-card">
                            <MessageSquare size={18} />
                            <div className="metric-value">{localUser.metrics?.messageCount || 0}</div>
                            <div className="metric-label">{t('adminUi.messages2')}</div>
                        </div>
                        <div className="metric-card">
                            <AlertTriangle size={18} />
                            <div className="metric-value">{localUser.warnings?.filter(w => !w.isLifted).length || 0}</div>
                            <div className="metric-label">{t('adminUi.warnings')}</div>
                        </div>
                        <div className="metric-card">
                            <LogIn size={18} />
                            <div className="metric-value">{formatRelativeTime(localUser.last_login)}</div>
                            <div className="metric-label">{t('adminUi.lastLogin2')}</div>
                        </div>
                    </div>
                    
                    {localUser.last_login_ip && (
                        <div className="last-login-ip">
                            {t('adminUi.lastIp')} <code>{localUser.last_login_ip}</code>
                        </div>
                    )}
                </div>

                {/* Tabs */}
                <div className="history-tabs">
                    <button 
                        className={`tab-btn ${activeTab === 'timeline' ? 'active' : ''}`}
                        onClick={() => setActiveTab('timeline')}
                    >
                        <Activity size={16} /> {t('adminUi.timeline')}
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'warnings' ? 'active' : ''}`}
                        onClick={() => setActiveTab('warnings')}
                    >
                        <AlertTriangle size={16} /> {t('adminUi.warnings3')}{localUser.warnings?.length || 0})
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
                        onClick={() => setActiveTab('reports')}
                    >
                        <Shield size={16} /> {t('adminUi.reports3')}{localUser.recentReports?.length || 0})
                    </button>
                </div>

                {/* Timeline Tab */}
                {activeTab === 'timeline' && (
                    <div className="timeline-container">
                        {timeline.length > 0 ? (
                            <div className="timeline">
                                {timeline.map((event, idx) => (
                                    <div key={idx} className={`timeline-item timeline-${event.color}`}>
                                        <div className="timeline-marker">
                                            {getTimelineIcon(event)}
                                        </div>
                                        <div className="timeline-content">
                                            <div className="timeline-header">
                                                <span className="timeline-title">{event.title}</span>
                                                <span className="timeline-date">{formatRelativeTime(event.date)}</span>
                                            </div>
                                            {event.subtitle && (
                                                <div className="timeline-subtitle">{event.subtitle}</div>
                                            )}
                                            {event.description && (
                                                <div className="timeline-description">{event.description}</div>
                                            )}
                                            {event.status && (
                                                <span className={`timeline-status status-${event.status}`}>
                                                    {event.status}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="no-items">{t('adminUi.noActivityRecorded')}</div>
                        )}
                    </div>
                )}

                {/* Warnings Tab */}
                {activeTab === 'warnings' && (
                    <div className="history-section">
                        {localUser.warnings && localUser.warnings.length > 0 ? (
                            localUser.warnings.map((warning, idx) => (
                                <div key={idx} className={`history-item warning-item ${warning.isLifted ? 'lifted' : ''}`}>
                                    <div className="item-header">
                                        <span className="warning-category">{warning.category || t('adminUi.general')}</span>
                                        {warning.isLifted ? (
                                            <span className="lifted-badge">{t('adminUi.lifted2')}</span>
                                        ) : (
                                            <button 
                                                className="lift-warning-btn"
                                                onClick={() => handleLiftWarning(idx)}
                                                title={t('adminUi.liftThisWarning')}
                                            >
                                                <X size={14} />
                                                {t('adminUi.lift')}
                                            </button>
                                        )}
                                    </div>
                                    <div className="history-reason">{warning.reason}</div>
                                    <div className="history-date">{formatDate(warning.date)}</div>
                                </div>
                            ))
                        ) : (
                            <div className="no-items">{t('adminUi.noWarningsOnRecord')}</div>
                        )}
                    </div>
                )}

                {/* Reports Tab */}
                {activeTab === 'reports' && (
                    <div className="history-section">
                        {localUser.recentReports && localUser.recentReports.length > 0 ? (
                            localUser.recentReports.map((report, idx) => (
                                <div key={idx} className="history-item report-item">
                                    <div className="item-header">
                                        <span className="report-type">{report.category}</span>
                                        <span className={`report-status status-${report.status}`}>
                                            {report.status}
                                        </span>
                                    </div>
                                    <div className="history-reason">{report.reason}</div>
                                    <div className="history-date">{formatDate(report.createdAt)}</div>
                                </div>
                            ))
                        ) : (
                            <div className="no-items">{t('adminUi.noReportsOnRecord')}</div>
                        )}
                    </div>
                )}

                <div className="modal-footer">
                    <button className="btn-secondary" onClick={onClose}>{t('adminUi.close')}</button>
                </div>
            </div>
        </div>
    );
};

export default UserManagementPanel;
