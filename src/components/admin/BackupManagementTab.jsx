import { getDateLocale } from '../../utils/dateLocale';
import React, { useState, useEffect } from 'react';
import {
    Database, Download, Upload, Trash2, RefreshCw, Clock,
    AlertTriangle, CheckCircle, HardDrive, Archive, Calendar,
    FileJson, Shield, Loader2, ChevronDown, ChevronUp
} from 'lucide-react';
import './BackupManagementTab.css';
import { downloadBlob } from '../../utils/nativeDownload';
import { useTranslation } from 'react-i18next';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://crittertrack-pedigree-production.up.railway.app';

const BackupManagementTab = ({ authToken }) => {
    const { t } = useTranslation();
    const [backups, setBackups] = useState([]);
    const [currentStats, setCurrentStats] = useState(null);
    const [lastAutoBackup, setLastAutoBackup] = useState(null);
    const [schedule, setSchedule] = useState(null);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [restoring, setRestoring] = useState(null);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newBackupDescription, setNewBackupDescription] = useState('');
    const [expandedBackup, setExpandedBackup] = useState(null);
    const [showRestoreConfirm, setShowRestoreConfirm] = useState(null);
    const [restoreCollections, setRestoreCollections] = useState([]);
    const [downloadingCollection, setDownloadingCollection] = useState(null);

    useEffect(() => {
        fetchBackups();
    }, []);

    const fetchBackups = async () => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('Fetching backups from:', `${API_BASE_URL}/api/admin/backups`);
            
            const response = await fetch(`${API_BASE_URL}/api/admin/backups`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });

            console.log('Backup fetch response status:', response.status);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('Backup fetch failed:', errorData);
                
                // Provide helpful error messages based on status code
                let errorMessage = errorData.error || errorData.message || t('adminUi.failedToFetchBackups', { p1: response.status });
                if (response.status === 403) {
                    errorMessage = t('adminUi.accessDeniedAdminPrivilegesRequired');
                } else if (response.status === 401) {
                    errorMessage = t('adminUi.authenticationFailedPleaseLogInAgain');
                }
                
                throw new Error(errorMessage);
            }

            const data = await response.json();
            console.log('Backup data received:', data);
            setBackups(data.backups || []);
            setCurrentStats(data.currentStats);
            setLastAutoBackup(data.lastAutoBackup);
            setSchedule(data.schedule);
        } catch (err) {
            console.error('Backup fetch error:', err);
            setError(err.message || t('adminUi.failedToFetchBackups2'));
        } finally {
            setLoading(false);
        }
    };

    const createBackup = async () => {
        try {
            setCreating(true);
            setError(null);

            const response = await fetch(`${API_BASE_URL}/api/admin/trigger-backup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${authToken}`
                },
                body: JSON.stringify({
                    description: newBackupDescription || 'Manual backup',
                    backupType: 'manual'
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || errorData.message || t('adminUi.failedToCreateBackup', { p1: response.status }));
            }

            const data = await response.json();
            setSuccess(t('adminUi.backupCreatedSuccessfully', { p1: data.backup?.id }));
            setShowCreateForm(false);
            setNewBackupDescription('');
            fetchBackups();

            setTimeout(() => setSuccess(null), 5000);
        } catch (err) {
            console.error('Create backup error:', err);
            setError(err.message || t('adminUi.failedToCreateBackup2'));
        } finally {
            setCreating(false);
        }
    };

    const downloadBackup = async (backupId) => {
        setDownloadingCollection(backupId);
        setError(null);
        try {
            // Find the backup to discover which collections it contains
            const backup = backups.find(b => b.id === backupId);
            const statKeys = backup?.stats ? Object.keys(backup.stats) : [];
            const collections = statKeys.map(key => statKeyToCollection(key));

            const fullBackup = {};
            let downloadedCollections = 0;
            let failedCollections = [];

            // Download each collection individually so NOTHING is left out
            for (const collection of collections) {
                try {
                    const response = await fetch(`${API_BASE_URL}/api/admin/export/${collection}`, {
                        headers: { Authorization: `Bearer ${authToken}` }
                    });

                    if (!response.ok) {
                        failedCollections.push(collection);
                        continue;
                    }

                    const data = await response.json();
                    fullBackup[collection] = data;
                    downloadedCollections++;
                } catch (err) {
                    console.warn(`Failed to export collection ${collection}:`, err);
                    failedCollections.push(collection);
                }
            }

            if (downloadedCollections === 0) {
                throw new Error(t('adminUi.noCollectionsCouldBeDownloadedFromThis'));
            }

            const backupPayload = {
                backupId,
                downloadedAt: new Date().toISOString(),
                collections: downloadedCollections,
                failedCollections: failedCollections.length > 0 ? failedCollections : undefined,
                data: fullBackup,
            };

            const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
            await downloadBlob(blob, `${backupId}-full.json`);

            const warning = failedCollections.length > 0
                ? t('adminUi.downloadedCollectionSFailed', { p1: downloadedCollections, p2: failedCollections.join(', ') })
                : t('adminUi.downloadedAllCollectionS', { p1: downloadedCollections });
            setSuccess(warning);
            setTimeout(() => setSuccess(null), 5000);
        } catch (err) {
            console.error('Download backup error:', err);
            setError(err.message || t('adminUi.failedToDownloadBackup'));
        } finally {
            setDownloadingCollection(null);
        }
    };

    // Map stat pill keys (file-name form) back to MongoDB collection names.
    // Most keys match 1:1; only the legacy-renamed ones differ.
    const COLLECTION_FOR_STAT_KEY = {
        publicProfiles: 'publicprofiles',
        publicAnimals: 'publicanimals',
    };
    const statKeyToCollection = (key) => COLLECTION_FOR_STAT_KEY[key] || key;

    const downloadCollection = async (collection) => {
        setDownloadingCollection(collection);
        setError(null);
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/export/${collection}`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || errorData.message || t('adminUi.failedToDownload', { p1: collection, p2: response.status }));
            }

            const blob = await response.blob();
            await downloadBlob(blob, `${collection}.json`);
            setSuccess(t('adminUi.downloadedSuccessfully', { p1: collection }));
            setTimeout(() => setSuccess(null), 5000);
        } catch (err) {
            console.error(`Download ${collection} error:`, err);
            setError(err.message || t('adminUi.failedToDownload2', { p1: collection }));
        } finally {
            setDownloadingCollection(null);
        }
    };

    const deleteBackup = async (backupId) => {
        if (!window.confirm(t('adminUi.deleteBackupThisCannotBeUndone', { p1: backupId }))) return;

        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/backups/${backupId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${authToken}` }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || errorData.message || t('adminUi.failedToDeleteBackup', { p1: response.status }));
            }

            setSuccess(t('adminUi.backupDeletedSuccessfully'));
            fetchBackups();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Delete backup error:', err);
            setError(err.message || t('adminUi.failedToDeleteBackup2'));
        }
    };

    const restoreBackup = async (backupId) => {
        try {
            setRestoring(backupId);
            setError(null);

            const response = await fetch(`${API_BASE_URL}/api/admin/restore-backup/${backupId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${authToken}`
                },
                body: JSON.stringify({
                    confirmRestore: true,
                    collections: restoreCollections.length > 0 ? restoreCollections : undefined
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || errorData.message || t('adminUi.failedToRestoreBackup', { p1: response.status }));
            }

            const data = await response.json();
            setSuccess(t('adminUi.restoreCompletedRestored', { p1: data.restored?.map(r => `${r.collection} (${r.count})`).join(', ') }));
            setShowRestoreConfirm(null);
            setRestoreCollections([]);
            fetchBackups();

            setTimeout(() => setSuccess(null), 10000);
        } catch (err) {
            console.error('Restore backup error:', err);
            setError(err.message || t('adminUi.failedToRestoreBackup2'));
        } finally {
            setRestoring(null);
        }
    };

    const formatBytes = (bytes) => {
        if (!bytes) return '0 B';
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return t('adminUi.never');
        return new Date(dateStr).toLocaleString(getDateLocale());
    };

    const getTimeSince = (dateStr) => {
        if (!dateStr) return t('adminUi.never');
        const diff = Date.now() - new Date(dateStr).getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(hours / 24);
        
        if (days > 0) return t('adminUi.dayAgo', { count: days });
        if (hours > 0) return t('adminUi.hourAgo', { count: hours });
        return t('adminUi.justNow');
    };

    if (loading) {
        return (
            <div className="backup-management-tab">
                <div className="loading-state">
                    <Loader2 className="animate-spin" size={32} />
                    <p>{t('adminUi.loadingBackupInformation')}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="backup-management-tab">
            <div className="backup-header">
                <div className="header-content">
                    <h2><Database size={24} /> {t('adminUi.backupManagement')}</h2>
                    <p>{t('adminUi.createManageAndRestoreDatabaseBackups')}</p>
                </div>
                <div className="header-actions">
                    <button onClick={fetchBackups} className="btn-secondary" disabled={loading}>
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        {t('adminUi.refresh')}
                    </button>
                    <button onClick={() => setShowCreateForm(true)} className="btn-primary" disabled={creating}>
                        {creating ? <Loader2 size={18} className="animate-spin" /> : <Archive size={18} />}
                        {t('adminUi.createBackup')}
                    </button>
                </div>
            </div>

            {/* Alerts */}
            {error && (
                <div className="alert alert-error">
                    <AlertTriangle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError(null)}>&times;</button>
                </div>
            )}
            {success && (
                <div className="alert alert-success">
                    <CheckCircle size={18} />
                    <span>{success}</span>
                    <button onClick={() => setSuccess(null)}>&times;</button>
                </div>
            )}

            {/* Stats Overview */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon"><Archive size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-value">{backups.length}</span>
                        <span className="stat-label">{t('adminUi.totalBackups')}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon"><Clock size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-value">{getTimeSince(lastAutoBackup)}</span>
                        <span className="stat-label">{t('adminUi.lastAutoBackup')}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon"><HardDrive size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-value">{currentStats?.animals || 0}</span>
                        <span className="stat-label">{t('adminUi.currentAnimals')}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon"><Shield size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-value">{currentStats?.users || 0}</span>
                        <span className="stat-label">{t('adminUi.currentUsers')}</span>
                    </div>
                </div>
            </div>

            {/* Auto Backup Schedule Info */}
            {schedule && (
                <div className="schedule-info-section">
                    <div className="schedule-card">
                        <div className="schedule-header">
                            <Clock size={20} />
                            <h4>{t('adminUi.automaticBackupSchedule')}</h4>
                        </div>
                        <div className="schedule-details">
                            <div className="schedule-item">
                                <span className="schedule-label">{t('adminUi.storage')}</span>
                                <span className={`status-badge ${schedule.r2Configured ? 'success' : 'error'}`}>
                                    {schedule.r2Configured ? t('adminUi.r2CloudStorage') : t('adminUi.notConfigured')}
                                </span>
                            </div>
                            <div className="schedule-item">
                                <span className="schedule-label">{t('adminUi.schedule')}</span>
                                <span className="schedule-value">{t('adminUi.dailyAt300AmUtc')}</span>
                            </div>
                            <div className="schedule-item">
                                <span className="schedule-label">{t('adminUi.status2')}</span>
                                <span className={`status-badge ${schedule.isRunning ? 'success' : 'warning'}`}>
                                    {schedule.isRunning ? t('adminUi.active2') : t('adminUi.inactive')}
                                </span>
                            </div>
                            <div className="schedule-item">
                                <span className="schedule-label">{t('adminUi.lastRun')}</span>
                                <span className="schedule-value">
                                    {schedule.lastAutoBackup ? formatDate(schedule.lastAutoBackup) : t('adminUi.never')}
                                </span>
                            </div>
                            <div className="schedule-item">
                                <span className="schedule-label">{t('adminUi.savedBackups')}</span>
                                <span className="schedule-value">{schedule.backupCount || 0} / 10</span>
                            </div>
                            <div className="schedule-item">
                                <span className="schedule-label">{t('adminUi.timezone')}</span>
                                <span className="schedule-value">{schedule.timezone || 'UTC'}</span>
                            </div>
                        </div>
                        {!schedule.r2Configured && (
                            <p className="schedule-note error">
                                <AlertTriangle size={14} />
                                {t('adminUi.r2StorageNotConfiguredBackupsWillNot')}
                            </p>
                        )}
                        {schedule.r2Configured && (
                            <p className="schedule-note">
                                <CheckCircle size={14} />
                                {t('adminUi.backupsAreStoredInCloudflareR2Cloud')}
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Current Database Stats */}
            {currentStats && (
                <div className="current-stats-section">
                    <h3><Database size={18} /> {t('adminUi.currentDatabase')}</h3>
                    <div className="stats-pills">
                        {Object.entries(currentStats).map(([key, value]) => {
                            const collection = statKeyToCollection(key);
                            const isDownloading = downloadingCollection === collection;
                            return (
                                <span key={key} className="stat-pill" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                    {key.replace(/([A-Z])/g, ' $1').trim()}: <strong>{value}</strong>
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); downloadCollection(collection); }}
                                        disabled={isDownloading}
                                        className="btn-icon-sm"
                                        title={t('adminUi.downloadData', { p1: collection })}
                                        aria-label={t('adminUi.download', { p1: collection })}
                                    >
                                        {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                                    </button>
                                </span>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Create Backup Form */}
            {showCreateForm && (
                <div className="create-backup-modal">
                    <div className="modal-content">
                        <h3><Archive size={20} /> {t('adminUi.createNewBackup')}</h3>
                        <div className="form-group">
                            <label>{t('adminUi.descriptionOptional')}</label>
                            <input
                                type="text"
                                value={newBackupDescription}
                                onChange={(e) => setNewBackupDescription(e.target.value)}
                                placeholder={t('adminUi.eGBeforeMajorUpdateWeeklyBackup')}
                            />
                        </div>
                        <div className="modal-info">
                            <p><strong>{t('adminUi.thisBackupWillInclude')}</strong></p>
                            <ul>
                                <li>{t('adminUi.users')}{currentStats?.users || 0})</li>
                                <li>{t('adminUi.animals')}{currentStats?.animals || 0})</li>
                                <li>{t('adminUi.publicProfiles')}{currentStats?.publicProfiles || 0})</li>
                                <li>{t('adminUi.publicAnimals')}{currentStats?.publicAnimals || 0})</li>
                            </ul>
                        </div>
                        <div className="modal-actions">
                            <button onClick={() => setShowCreateForm(false)} className="btn-secondary">
                                {t('adminUi.cancel')}
                            </button>
                            <button onClick={createBackup} className="btn-primary" disabled={creating}>
                                {creating ? <Loader2 size={18} className="animate-spin" /> : <Archive size={18} />}
                                {t('adminUi.createBackup')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Restore Confirmation Modal */}
            {showRestoreConfirm && (
                <div className="restore-confirm-modal">
                    <div className="modal-content danger">
                        <h3><AlertTriangle size={20} /> {t('adminUi.confirmRestore')}</h3>
                        <div className="warning-box">
                            <strong>{t('adminUi.warningThisActionWillOverwriteExistingData')}</strong>
                            <p>{t('adminUi.restoringFromBackup')} <code>{showRestoreConfirm}</code> {t('adminUi.willReplaceCurrentDataWithBackupData')}</p>
                        </div>
                        <div className="form-group">
                            <label>{t('adminUi.selectCollectionsToRestoreLeaveEmptyFor')}</label>
                            <div className="checkbox-group">
                                {['users', 'animals', 'publicProfiles', 'publicAnimals'].map(col => (
                                    <label key={col} className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={restoreCollections.includes(col)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setRestoreCollections([...restoreCollections, col]);
                                                } else {
                                                    setRestoreCollections(restoreCollections.filter(c => c !== col));
                                                }
                                            }}
                                        />
                                        {col}
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button onClick={() => { setShowRestoreConfirm(null); setRestoreCollections([]); }} className="btn-secondary">
                                {t('adminUi.cancel')}
                            </button>
                            <button 
                                onClick={() => restoreBackup(showRestoreConfirm)} 
                                className="btn-danger"
                                disabled={restoring}
                            >
                                {restoring ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
                                {t('adminUi.restoreBackup')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Backup List */}
            <div className="backup-list-section">
                <h3><Archive size={18} /> {t('adminUi.availableBackups')}</h3>
                
                {backups.length === 0 ? (
                    <div className="empty-state">
                        <Archive size={48} />
                        <p>{t('adminUi.noBackupsAvailable')}</p>
                        <button onClick={() => setShowCreateForm(true)} className="btn-primary">
                            {t('adminUi.createFirstBackup')}
                        </button>
                    </div>
                ) : (
                    <div className="backup-list">
                        {backups.map((backup) => (
                            <div key={backup.id} className="backup-card">
                                <div 
                                    className="backup-card-header"
                                    onClick={() => setExpandedBackup(expandedBackup === backup.id ? null : backup.id)}
                                >
                                    <div className="backup-info">
                                        <div className="backup-title">
                                            <FileJson size={18} />
                                            <span className="backup-id">{backup.id}</span>
                                            <span className={`backup-type ${backup.type}`}>{backup.type}</span>
                                        </div>
                                        <div className="backup-meta">
                                            <span><Calendar size={14} /> {formatDate(backup.createdAt)}</span>
                                            <span><HardDrive size={14} /> {formatBytes(backup.totalSizeBytes)}</span>
                                        </div>
                                    </div>
                                    <div className="backup-actions">
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); downloadBackup(backup.id); }}
                                            className="btn-icon"
                                            title={t('adminUi.downloadBackup')}
                                            disabled={downloadingCollection === backup.id}
                                        >
                                            {downloadingCollection === backup.id ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                                        </button>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); setShowRestoreConfirm(backup.id); }}
                                            className="btn-icon warning"
                                            title={t('adminUi.restoreBackup')}
                                        >
                                            <Upload size={18} />
                                        </button>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); deleteBackup(backup.id); }}
                                            className="btn-icon danger"
                                            title={t('adminUi.deleteBackup')}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                        {expandedBackup === backup.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                    </div>
                                </div>

                                {expandedBackup === backup.id && (
                                    <div className="backup-card-details">
                                        <p><strong>{t('adminUi.description2')}</strong> {backup.description || t('adminUi.noDescription')}</p>
                                        <p><strong>{t('adminUi.createdBy')}</strong> {backup.createdBy}</p>
                                        <p><strong>{t('adminUi.status2')}</strong> <span className="status-badge success">{backup.status}</span></p>
                                        {backup.stats && (
                                            <div className="backup-stats">
                                                <strong>{t('adminUi.backupContents')}</strong>
                                                <div className="stats-pills">
                                                    {Object.entries(backup.stats).map(([key, value]) => (
                                                        <span key={key} className="stat-pill small">
                                                            {key}: {value}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BackupManagementTab;
