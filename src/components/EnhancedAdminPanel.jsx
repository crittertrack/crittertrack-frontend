import { getDateLocale } from '../utils/dateLocale';
import React, { useState, useEffect } from 'react';
import {
    X, Users, Settings, BarChart3, Mail, Shield, AlertTriangle, Lock,
    Loader2, Save, Plus, Trash2, Edit, Eye, Search, Download, Upload,
    ChevronDown, ChevronRight, ChevronLeft, CheckCircle, Clock, Flag, MessageSquare,
    Dna, PawPrint, Database, PanelLeftClose, PanelLeft, LogOut, BookOpen, ClipboardList
} from 'lucide-react';
import ModOversightPanel from './moderation/ModOversightPanel';
import UserManagementPanel from './moderation/UserManagementPanel';
import CommunicationTab from './admin/CommunicationTab';
import SystemSettingsTab from './admin/SystemSettingsTab';
import AnimalManagementPanel from './admin/AnimalManagementPanel';
import SpeciesManagementTab from './admin/SpeciesManagementTab';
import SpeciesSuggestionsTab from './admin/SpeciesSuggestionsTab';
import ResourcesManagementTab from './admin/ResourcesManagementTab';
import CareTemplatesTab from './admin/CareTemplatesTab';
import BackupManagementTab from './admin/BackupManagementTab';
import AnalyticsTab from './admin/AnalyticsTab';
import FeedbackTab from './admin/FeedbackTab';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';

// Error Boundary Component
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Admin Panel Error:', error);
        console.error('Error Info:', errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="fixed inset-0 bg-red-50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-lg max-w-md w-full border border-red-200">
                        <div className="bg-red-600 text-white p-4 rounded-t-lg">
                            <h2 className="text-lg font-bold">{i18n.t('adminUi.adminPanelError')}</h2>
                        </div>
                        <div className="p-6">
                            <p className="text-red-700 font-semibold mb-2">{i18n.t('adminUi.anErrorOccurred')}</p>
                            <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-40 text-red-900">
                                {this.state.error?.toString()}
                            </pre>
                            <button
                                onClick={() => {
                                    this.setState({ hasError: false });
                                    this.props.onClose?.();
                                }}
                                className="mt-4 w-full px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition"
                            >
                                {i18n.t('adminUi.closeAdminPanel')}
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

// Collapsible Section Component for Sidebar
const CollapsibleSection = ({ 
    title, 
    icon: SectionIcon, 
    isExpanded, 
    onToggle, 
    sidebarCollapsed, 
    items, 
    activeSection, 
    setActiveSection,
    userRole 
}) => {
    // Filter items based on role
    const accessibleItems = items.filter(item => !item.requiredRole || userRole === item.requiredRole);
    
    // Check if any item in this section is active
    const hasActiveItem = accessibleItems.some(item => item.id === activeSection);

    if (accessibleItems.length === 0) return null;

    // When sidebar is collapsed, show only icons in a vertical list on hover
    if (sidebarCollapsed) {
        return (
            <div className="relative group">
                <button
                    onClick={onToggle}
                    title={title}
                    className={`w-full flex items-center justify-center px-3 py-2.5 rounded-lg transition ${
                        hasActiveItem ? 'bg-red-100 text-red-600' : 'text-gray-500 hover:bg-gray-100'
                    }`}
                >
                    <SectionIcon size={20} />
                </button>
                {/* Tooltip with items on hover */}
                <div className="absolute left-full top-0 ml-2 hidden group-hover:block z-50">
                    <div className="bg-white rounded-lg shadow-lg border border-gray-200 py-2 min-w-48">
                        <div className="px-3 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100 mb-1">
                            {title}
                        </div>
                        {accessibleItems.map(item => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveSection(item.id)}
                                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition ${
                                        activeSection === item.id
                                            ? 'bg-red-50 text-red-600'
                                            : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <Icon size={16} />
                                    <span>{item.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-0.5">
            {/* Section Header */}
            <button
                onClick={onToggle}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition ${
                    hasActiveItem ? 'bg-red-50 text-red-700' : 'text-gray-500 hover:bg-gray-50'
                }`}
            >
                <div className="flex items-center gap-2">
                    <SectionIcon size={16} />
                    <span className="text-xs font-semibold uppercase tracking-wider">{title}</span>
                </div>
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
            
            {/* Section Items */}
            {isExpanded && (
                <div className="ml-2 pl-2 border-l-2 border-gray-200 space-y-0.5">
                    {accessibleItems.map(item => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveSection(item.id)}
                                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition whitespace-nowrap ${
                                    activeSection === item.id
                                        ? 'bg-red-600 text-white'
                                        : 'text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                <Icon size={18} className="flex-shrink-0" />
                                <span className="font-medium text-left text-sm">{item.label}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const EnhancedAdminPanel = ({ isOpen, onClose, authToken, API_BASE_URL, userRole, userEmail, userId, username, skipAuthentication = false, onStartAccountMode }) => {
    const { t } = useTranslation();
    const [activeSection, setActiveSection] = useState('dashboard');
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [expandedSections, setExpandedSections] = useState({
        moderation: true,
        admin: true,
        configuration: true
    });
    const [adminPassword, setAdminPassword] = useState('');
    const [isAuthenticated, setIsAuthenticated] = useState(skipAuthentication);
    const [showPasswordPrompt, setShowPasswordPrompt] = useState(!skipAuthentication);
    const [showCodeRequestScreen, setShowCodeRequestScreen] = useState(false);
    const [show2FA, setShow2FA] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordAttempts, setPasswordAttempts] = useState(0);
    const [userDeviceInfo, setUserDeviceInfo] = useState(null);
    const [isLoadingLogin, setIsLoadingLogin] = useState(false);
    const [requestingCode, setRequestingCode] = useState(false);
    const [codeRequestError, setCodeRequestError] = useState('');
    const [dashboardStats, setDashboardStats] = useState({
        totalUsers: 0,
        activeUsers: 0,
        totalAnimals: 0,
        pendingReports: 0,
        newModReplies: 0,
        systemHealth: 'good',
        lastBackup: null
    });
    const [loading, setLoading] = useState(false);

    // Capture device information on mount
    useEffect(() => {
        const deviceInfo = {
            userAgent: navigator.userAgent,
            language: navigator.language,
            platform: navigator.platform,
            screenResolution: `${window.screen.width}x${window.screen.height}`,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        };
        setUserDeviceInfo(deviceInfo);
    }, []);

    // Load dashboard stats
    useEffect(() => {
        if (isAuthenticated && activeSection === 'dashboard') {
            fetchDashboardStats();
        }
    }, [isAuthenticated, activeSection]);

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setIsLoadingLogin(true);

        if (passwordAttempts >= 3) {
            setPasswordError(t('adminUi.tooManyFailedAttemptsPleaseCloseAnd'));
            setIsLoadingLogin(false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/admin/verify-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ password: adminPassword })
            });

            if (response.ok) {
                // Password verified - show code request screen instead of sending immediately
                setShowPasswordPrompt(false);
                setShowCodeRequestScreen(true);
                setAdminPassword('');
                setPasswordAttempts(0);
                await trackLoginAttempt(false, 'password_verified_awaiting_code_request');
            } else {
                setPasswordAttempts(prev => prev + 1);
                setPasswordError(t('adminUi.incorrectAdminPasswordAttemptsRemaining', { p1: 3 - passwordAttempts - 1 }));
                // Track failed login attempt
                await trackLoginAttempt(false, 'password_incorrect');
            }
        } catch (error) {
            console.error('Error verifying password:', error);
            setPasswordError(t('adminUi.errorVerifyingPassword'));
            // Track error
            await trackLoginAttempt(false, 'password_verification_error');
        } finally {
            setIsLoadingLogin(false);
        }
    };

    const trackLoginAttempt = async (success, status) => {
        try {
            if (!userDeviceInfo) return;

            const loginData = {
                username: username,
                userAgent: userDeviceInfo.userAgent,
                deviceInfo: {
                    platform: userDeviceInfo.platform,
                    language: userDeviceInfo.language,
                    screenResolution: userDeviceInfo.screenResolution,
                    timezone: userDeviceInfo.timezone
                },
                status: status,
                twoFactorPending: !success,
                timestamp: new Date().toISOString()
            };

            await fetch(`${API_BASE_URL}/admin/track-login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(loginData)
            });
        } catch (error) {
            console.error('Error tracking login attempt:', error);
        }
    };

    const handleRequestCode = async () => {
        setCodeRequestError('');
        setRequestingCode(true);

        try {
            const sendCodeResponse = await fetch(`${API_BASE_URL}/admin/send-2fa-code`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ 
                    email: userEmail
                })
            });

            if (sendCodeResponse.ok) {
                // Code sent successfully - show 2FA screen
                setShow2FA(true);
                setShowCodeRequestScreen(false);
                await trackLoginAttempt(false, 'password_verified_2fa_code_sent');
            } else {
                const errorData = await sendCodeResponse.json();
                setCodeRequestError(t('adminUi.failedToSendVerificationCode', { p1: errorData.error }));
                await trackLoginAttempt(false, '2fa_code_send_failed');
            }
        } catch (codeError) {
            console.error('Error sending 2FA code:', codeError);
            setCodeRequestError(t('adminUi.failedToSendVerificationCodePleaseTry'));
            await trackLoginAttempt(false, '2fa_code_send_error');
        } finally {
            setRequestingCode(false);
        }
    };

    const handle2FASuccess = async () => {
        // 2FA verification succeeded
        setShow2FA(false);
        setIsAuthenticated(true);
        setShowPasswordPrompt(false);
        setActiveSection('dashboard');
        // Track successful login
        await trackLoginAttempt(true, 'success_2fa_verified');
    };

    const handle2FAClose = () => {
        setShow2FA(false);
        setShowPasswordPrompt(true);
    };

    const fetchDashboardStats = async () => {
        try {
            // Fetch dashboard stats
            const dashboardResponse = await fetch(`${API_BASE_URL}/admin/dashboard-stats`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            
            // Fetch backup data for consistent "Last Backup" timing
            const backupResponse = await fetch(`${API_BASE_URL}/api/admin/backups`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            
            let dashboardData = {};
            let backupData = {};
            
            if (dashboardResponse.ok) {
                dashboardData = await dashboardResponse.json();
            } else {
                console.warn('Dashboard stats endpoint not available:', dashboardResponse.status);
            }
            
            if (backupResponse.ok) {
                backupData = await backupResponse.json();
            } else {
                console.warn('Backup endpoint not available:', backupResponse.status);
            }
            
            // Merge data, prioritizing backup endpoint for lastBackup time
            setDashboardStats({
                ...dashboardData,
                lastBackup: backupData.lastAutoBackup || dashboardData.lastBackup
            });
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            // Don't break the UI if stats fail to load
        }
    };

    // If not authenticated yet, show password/2FA screens
    if (!isAuthenticated) {
        // 2FA Modal
        // TwoFactorAuth component deleted - 2FA now handled by ModerationAuthModal
        // if (show2FA) {
        //     ...
        // }

        // Code request screen (after password verification)
        if (showCodeRequestScreen) {
            return (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 flex items-center justify-between rounded-t-xl">
                            <div className="flex items-center gap-3">
                                <CheckCircle size={24} />
                                <h2 className="text-xl font-bold">{t('adminUi.passwordVerified')}</h2>
                            </div>
                        </div>

                        <div className="p-6 space-y-6">
                            <div>
                                <p className="text-gray-700 font-medium mb-2">{t('adminUi.passwordVerifiedSuccessfully')}</p>
                                <p className="text-sm text-gray-600">{t('adminUi.requestYourVerificationCodeToContinueAccessing')}</p>
                            </div>

                            {codeRequestError && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                    <p className="text-sm text-red-600">{codeRequestError}</p>
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCodeRequestScreen(false);
                                        setShowPasswordPrompt(true);
                                        setCodeRequestError('');
                                    }}
                                    disabled={requestingCode}
                                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition disabled:bg-gray-100 disabled:cursor-not-allowed"
                                >
                                    {t('adminUi.back')}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleRequestCode}
                                    disabled={requestingCode}
                                    className="flex-1 px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition disabled:bg-green-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {requestingCode ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            {t('adminUi.sending')}
                                        </>
                                    ) : (
                                        <>
                                            <Mail size={16} />
                                            {t('adminUi.requestCode')}
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        // Password prompt
        if (showPasswordPrompt) {
            return (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                        <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6 flex items-center justify-between rounded-t-xl">
                            <div className="flex items-center gap-3">
                                <Lock size={24} />
                                <h2 className="text-xl font-bold">{t('adminUi.adminAuthentication')}</h2>
                            </div>
                        </div>

                        <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
                            <p className="text-sm text-gray-600 mb-4">{t('adminUi.enterAdminPasswordToAccessAdminPanel')}</p>

                            <input
                                type="password"
                                value={adminPassword}
                                onChange={(e) => {
                                    setAdminPassword(e.target.value);
                                    setPasswordError('');
                                }}
                                placeholder={t('adminUi.adminPassword')}
                                disabled={isLoadingLogin}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                                autoFocus
                            />

                            {passwordError && (
                                <div className="text-sm text-red-600 font-medium">{passwordError}</div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={isLoadingLogin}
                                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition disabled:bg-gray-100 disabled:cursor-not-allowed"
                                >
                                    {t('adminUi.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoadingLogin}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition disabled:bg-red-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isLoadingLogin ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            {t('adminUi.verifying')}
                                        </>
                                    ) : (
                                        t('adminUi.unlock')
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            );
        }
    }

    return (
        <ErrorBoundary onClose={onClose}>
            <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                    <Shield size={28} />
                    <div>
                        <h2 className="text-3xl font-bold">{t('adminUi.crittertrackModerationPanel')}</h2>
                        <p className="text-sm text-red-100 mt-1 capitalize">{t('adminUi.role')} {userRole}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => {
                            localStorage.removeItem('moderationAuthenticated');
                            onClose();
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">{t('adminUi.signOut')}</span>
                    </button>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/20 rounded-lg transition text-lg"
                        title={t('adminUi.close')}
                    >
                        <X size={28} />
                    </button>
                </div>
            </div>
                {/* Main Content */}
                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar Navigation */}
                    <div 
                        className={`bg-gray-50 border-r border-gray-200 overflow-y-auto transition-all duration-300 flex flex-col ${
                            sidebarCollapsed ? 'w-16' : 'w-72'
                        }`}
                    >
                        {/* Collapse Toggle Button */}
                        <div className={`p-2 border-b border-gray-200 flex ${sidebarCollapsed ? 'justify-center' : 'justify-end'}`}>
                            <button
                                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                                className="p-2 hover:bg-gray-200 rounded-lg transition text-gray-500 hover:text-gray-700"
                                title={sidebarCollapsed ? t('adminUi.expandSidebar') : t('adminUi.collapseSidebar')}
                            >
                                {sidebarCollapsed ? <PanelLeft size={20} /> : <PanelLeftClose size={20} />}
                            </button>
                        </div>
                        <nav className="p-2 space-y-1 flex-1 overflow-y-auto">
                            {/* Dashboard - standalone */}
                            <button
                                onClick={() => setActiveSection('dashboard')}
                                title={sidebarCollapsed ? t('adminUi.dashboard') : undefined}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition whitespace-nowrap ${
                                    activeSection === 'dashboard'
                                        ? 'bg-red-600 text-white'
                                        : 'text-gray-700 hover:bg-gray-100'
                                } ${sidebarCollapsed ? 'justify-center' : ''}`}
                            >
                                <BarChart3 size={20} className="flex-shrink-0" />
                                {!sidebarCollapsed && <span className="font-medium text-left text-sm">{t('adminUi.dashboard')}</span>}
                            </button>

                            {/* Moderation Section */}
                            <CollapsibleSection
                                title={t('adminUi.moderation')}
                                icon={Shield}
                                isExpanded={expandedSections.moderation}
                                onToggle={() => setExpandedSections(prev => ({ ...prev, moderation: !prev.moderation }))}
                                sidebarCollapsed={sidebarCollapsed}
                                items={[
                                    { id: 'moderation', label: t('adminUi.reports'), icon: AlertTriangle },
                                    { id: 'user-management', label: t('adminUi.userManagement'), icon: Users },
                                    { id: 'animals', label: t('adminUi.animalManagement'), icon: Shield },
                                    { id: 'communication', label: t('adminUi.communication'), icon: Mail }
                                ]}
                                activeSection={activeSection}
                                setActiveSection={setActiveSection}
                                userRole={userRole}
                            />

                            {/* Admin Section */}
                            <CollapsibleSection
                                title={t('adminUi.admin')}
                                icon={Lock}
                                isExpanded={expandedSections.admin}
                                onToggle={() => setExpandedSections(prev => ({ ...prev, admin: !prev.admin }))}
                                sidebarCollapsed={sidebarCollapsed}
                                items={[
                                    { id: 'backup-management', label: t('adminUi.backupManagement'), icon: Database, requiredRole: 'admin' },
                                    { id: 'reports', label: t('adminUi.analytics'), icon: BarChart3 }
                                ]}
                                activeSection={activeSection}
                                setActiveSection={setActiveSection}
                                userRole={userRole}
                            />

                            {/* Configuration Section */}
                            <CollapsibleSection
                                title={t('adminUi.configuration')}
                                icon={Settings}
                                isExpanded={expandedSections.configuration}
                                onToggle={() => setExpandedSections(prev => ({ ...prev, configuration: !prev.configuration }))}
                                sidebarCollapsed={sidebarCollapsed}
                                items={[
                                    { id: 'species-management', label: t('adminUi.speciesManagement'), icon: PawPrint, requiredRole: 'admin' },
                                    { id: 'resources-management', label: t('adminUi.resourcesManagement'), icon: BookOpen, requiredRole: 'admin' },
                                    { id: 'care-templates', label: t('adminUi.careChecklistTemplates'), icon: ClipboardList, requiredRole: 'admin' },
                                    { id: 'feedback', label: t('adminUi.calculatorFeedback'), icon: Dna },
                                { id: 'species-suggestions', label: t('adminUi.speciesValueSuggestions'), icon: PawPrint },
                                    { id: 'beta-survey', label: t('adminUi.betaSurvey'), icon: ClipboardList },
                                    { id: 'system-settings', label: t('adminUi.systemSettings'), icon: Settings, requiredRole: 'admin' }
                                ]}
                                activeSection={activeSection}
                                setActiveSection={setActiveSection}
                                userRole={userRole}
                            />
                        </nav>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 overflow-y-auto">
                        {/* Dashboard */}
                        {activeSection === 'dashboard' && (
                            <div className="p-8">
                                <h3 className="text-2xl font-bold text-gray-800 mb-6">{t('adminUi.dashboardOverview')}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
                                    <StatCard label={t('adminUi.totalUsers')} value={dashboardStats.totalUsers} icon={Users} />
                                    <StatCard label={t('adminUi.currentlyActive')} value={dashboardStats.activeUsers} icon={Users} />
                                    <StatCard label={t('adminUi.totalAnimals')} value={dashboardStats.totalAnimals} icon={Shield} />
                                    <StatCard label={t('adminUi.pendingReports')} value={dashboardStats.pendingReports} icon={AlertTriangle} color="red" />
                                    <StatCard label={t('adminUi.newModReplies')} value={dashboardStats.newModReplies} icon={MessageSquare} color="blue" />
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                                        <h4 className="font-bold text-gray-800 mb-4">{t('adminUi.systemHealth')}</h4>
                                        <div className="flex items-center gap-3">
                                            <div className={`w-4 h-4 rounded-full ${
                                                dashboardStats.systemHealth === 'good' ? 'bg-green-600' :
                                                dashboardStats.systemHealth === 'warning' ? 'bg-yellow-600' :
                                                'bg-red-600'
                                            }`}></div>
                                            <span className="text-lg font-semibold text-gray-800 capitalize">
                                                {dashboardStats.systemHealth}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                                        <h4 className="font-bold text-gray-800 mb-4">{t('adminUi.lastBackup')}</h4>
                                        <p className="text-gray-600">
                                            {dashboardStats.lastBackup
                                                ? new Date(dashboardStats.lastBackup).toLocaleString(getDateLocale())
                                                : t('adminUi.noBackupsYet')}
                                        </p>
                                    </div>
                                </div>

                            </div>
                        )}

                        {/* Animal Management */}
                        {activeSection === 'animals' && (
                            <div className="p-8">
                                <AnimalManagementPanel 
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                    userRole={userRole}
                                />
                            </div>
                        )}

                        {/* Moderation Tools */}
                        {activeSection === 'moderation' && (
                            <div className="p-8">
                                <ModOversightPanel
                                    isOpen={true}
                                    onClose={() => setActiveSection('dashboard')}
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                    embedded={true}
                                    onActionTaken={() => {
                                        // Refresh dashboard stats after action
                                        if (isAuthenticated) {
                                            fetchDashboardStats();
                                        }
                                    }}
                                />
                            </div>
                        )}

                        {/* User Management Panel */}
                        {activeSection === 'user-management' && (
                            <div className="p-8">
                                <UserManagementPanel onStartAccountMode={onStartAccountMode} />
                            </div>
                        )}

                        {/* System Settings */}
                        {activeSection === 'system-settings' && (
                            <div className="p-8">
                                <SystemSettingsTab
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                />
                            </div>
                        )}

                        {/* Calculator Feedback */}
                        {activeSection === 'feedback' && (
                            <div className="p-8">
                                <FeedbackTab
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                />
                            </div>
                        )}

                        {/* Species gestation / weaning value suggestions (from the Help Center) */}
                        {activeSection === 'species-suggestions' && (
                            <div className="p-8">
                                <SpeciesSuggestionsTab />
                            </div>
                        )}

                        {/* Beta Feedback Survey */}
                        {activeSection === 'beta-survey' && (
                            <div className="p-8">
                                <FeedbackTab
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                />
                            </div>
                        )}

                        {/* Species Management */}
                        {activeSection === 'species-management' && (
                            <div className="p-8">
                                <SpeciesManagementTab
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                />
                            </div>
                        )}

                        {/* Care Checklist Templates (per-species, admin-curated) */}
                        {activeSection === 'care-templates' && (
                            <div className="p-8">
                                <CareTemplatesTab />
                            </div>
                        )}

                        {/* Resources Management */}
                        {activeSection === 'resources-management' && (
                            <div className="p-8">
                                <ResourcesManagementTab
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                />
                            </div>
                        )}

                        {/* Backup Management */}
                        {activeSection === 'backup-management' && (
                            <div className="p-8">
                                <BackupManagementTab
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                />
                            </div>
                        )}

                        {/* Reports - DISABLED: Component deleted */}
                        {activeSection === 'reports' && (
                            <div className="p-8">
                                <AnalyticsTab
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                />
                            </div>
                        )}

                        {/* Communication */}
                        {activeSection === 'communication' && (
                            <div className="p-8">
                                <CommunicationTab
                                    API_BASE_URL={API_BASE_URL}
                                    authToken={authToken}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    );
};

const StatCard = ({ label, value, icon: Icon, color = 'blue' }) => {
    const colorClasses = {
        blue: 'bg-blue-50 text-blue-600 border-blue-200',
        red: 'bg-red-50 text-red-600 border-red-200',
        green: 'bg-green-50 text-green-600 border-green-200'
    };

    return (
        <div className={`rounded-lg border p-6 ${colorClasses[color]}`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-600">{label}</p>
                    <p className="text-3xl font-bold mt-2">{value}</p>
                </div>
                <Icon size={32} className="opacity-20" />
            </div>
        </div>
    );
};

export default EnhancedAdminPanel;
