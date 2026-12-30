import React, { useState, useEffect } from 'react';
import './SystemSettingsTab.css';
import { useTranslation } from 'react-i18next';

export default function SystemSettingsTab({ API_BASE_URL, authToken }) {
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [settings, setSettings] = useState({});
    const [maintenanceMessage, setMaintenanceMessage] = useState('');

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/admin/system-settings/all`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const text = await response.text();
                let errorMessage;
                try {
                    const data = JSON.parse(text);
                    errorMessage = data.error || t('adminUi.serverError', { p1: response.status });
                } catch {
                    errorMessage = t('adminUi.serverReturnedHtmlInsteadOfJsonStatus', { p1: response.status });
                }
                throw new Error(errorMessage);
            }

            const data = await response.json();
            setSettings(data || {});
            setMaintenanceMessage(data?.maintenance_message?.value || '');
        } catch (err) {
            setError(err.message);
            console.error('Error fetching settings:', err);
        } finally {
            setLoading(false);
        }
    };

    const updateSetting = async (key, value, type = 'boolean') => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const response = await fetch(`${API_BASE_URL}/admin/system-settings/${key}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ value, type })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToUpdateSetting'));
            }

            setSuccess(t('adminUi.settingUpdatedSuccessfully', { p1: key }));
            
            // Update local state
            setSettings(prev => ({
                ...prev,
                [key]: { ...prev[key], value }
            }));

            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const toggleMaintenance = async () => {
        setSaving(true);
        setError('');
        setSuccess('');

        const currentlyEnabled = settings?.maintenance_mode?.value === true;

        try {
            const response = await fetch(`${API_BASE_URL}/admin/maintenance/toggle`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({
                    enabled: !currentlyEnabled,
                    message: maintenanceMessage || 'Site is under maintenance. Please check back soon.'
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToToggleMaintenanceMode'));
            }

            setSuccess(currentlyEnabled ? t('adminUi.maintenanceModeDisabled') : t('adminUi.maintenanceModeEnabled'));
            
            // Update local state
            setSettings(prev => ({
                ...prev,
                maintenance_mode: { ...prev.maintenance_mode, value: !currentlyEnabled },
                maintenance_message: { ...prev.maintenance_message, value: maintenanceMessage }
            }));

            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = (key) => {
        const currentValue = settings[key]?.value === true;
        updateSetting(key, !currentValue, 'boolean');
    };

    if (loading) {
        return <div className="loading-state">{t('adminUi.loadingSettings')}</div>;
    }

    return (
        <div className="system-settings-tab">
            <div className="tab-header">
                <h3>{t('adminUi.systemSettings')}</h3>
                <button onClick={fetchSettings} className="btn-refresh" disabled={saving}>
                    {t('adminUi.refresh2')}
                </button>
            </div>

            {error && (
                <div className="error-message">
                    ⚠️ {error}
                </div>
            )}

            {success && (
                <div className="success-message">
                    ✓ {success}
                </div>
            )}

            {/* Maintenance Mode */}
            <section className="settings-section maintenance-section">
                <h4>{t('adminUi.maintenanceMode')}</h4>
                <div className="maintenance-controls">
                    <div className="setting-item">
                        <div className="setting-info">
                            <strong>{t('adminUi.enableMaintenanceMode')}</strong>
                            <p>{t('adminUi.whenEnabledOnlyAdministratorsCanAccessThe')}</p>
                        </div>
                        <div className="setting-control">
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={settings?.maintenance_mode?.value === true}
                                    onChange={toggleMaintenance}
                                    disabled={saving}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                            <span className={`status-badge ${settings?.maintenance_mode?.value ? 'active' : 'inactive'}`}>
                                {settings?.maintenance_mode?.value ? t('adminUi.enabled') : t('adminUi.disabled')}
                            </span>
                        </div>
                    </div>

                    <div className="maintenance-message-input">
                        <label>{t('adminUi.maintenanceMessageShownToUsers')}</label>
                        <textarea
                            value={maintenanceMessage}
                            onChange={(e) => setMaintenanceMessage(e.target.value)}
                            placeholder="Site is under maintenance. Please check back soon."
                            rows="3"
                            disabled={saving}
                        />
                        <small>{t('adminUi.thisMessageWillBeDisplayedToUsers')}</small>
                    </div>
                </div>
            </section>

            {/* Feature Toggles */}
            <section className="settings-section">
                <h4>{t('adminUi.contentModeration')}</h4>
                <div className="settings-grid">
                    <ToggleSetting
                        label={t('adminUi.autoModerateNewAccounts')}
                        description={t('adminUi.autoModerateNewDescription')}
                        settingKey="moderation_auto_moderate_new"
                        value={settings?.moderation_auto_moderate_new?.value}
                        onToggle={handleToggle}
                        disabled={saving}
                    />
                    <ToggleSetting
                        label={t('adminUi.autoHideReportedContent')}
                        description={t('adminUi.autoHideReportedDescription')}
                        settingKey="moderation_auto_hide_reported"
                        value={settings?.moderation_auto_hide_reported?.value}
                        onToggle={handleToggle}
                        disabled={saving}
                    />
                </div>
            </section>

            <div className="info-footer">
                <p>{t('adminUi.changesToTheseSettingsTakeEffectImmediately')}</p>
                <p>{t('adminUi.allChangesAreLoggedInTheAudit')}</p>
            </div>
        </div>
    );
}

function ToggleSetting({ label, description, settingKey, value, onToggle, disabled }) {
    return (
        <div className="setting-item">
            <div className="setting-info">
                <strong>{label}</strong>
                <p>{description}</p>
            </div>
            <div className="setting-control">
                <label className="toggle-switch">
                    <input
                        type="checkbox"
                        checked={value === true}
                        onChange={() => onToggle(settingKey)}
                        disabled={disabled}
                    />
                    <span className="toggle-slider"></span>
                </label>
            </div>
        </div>
    );
}
