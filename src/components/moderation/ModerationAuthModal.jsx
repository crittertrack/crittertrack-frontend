import React, { useState } from 'react';
import { Lock, AlertCircle, X } from 'lucide-react';
import './ModerationAuthModal.css';
import { useTranslation } from 'react-i18next';

export default function ModerationAuthModal({ isOpen, onClose, onSuccess, API_BASE_URL, authToken }) {
    const { t } = useTranslation();
    const [password, setPassword] = useState('');
    const [twoFactorCode, setTwoFactorCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [step, setStep] = useState('password'); // 'password' or 'request-code' or 'twofa'
    const [resendCooldown, setResendCooldown] = useState(0);

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!password) {
            setError(t('adminUi.pleaseEnterYourPassword'));
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/auth/verify-moderation-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.invalidPassword'));
            }

            if (data.requiresTwoFactor) {
                setStep('request-code');
                setPassword('');
            } else {
                onSuccess(data.moderationProofToken);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleRequestCode = async () => {
        setError('');
        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/auth/request-moderation-2fa-code`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToSendCode'));
            }

            setStep('twofa');
            setResendCooldown(60);
            
            // Start countdown timer for resend button
            const interval = setInterval(() => {
                setResendCooldown(prev => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleResendCode = async () => {
        if (resendCooldown > 0) return;
        await handleRequestCode();
    };

    const handleTwoFactorSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!twoFactorCode) {
            setError(t('adminUi.pleaseEnterYour2faCode'));
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/auth/verify-moderation-2fa`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ code: twoFactorCode })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.invalid2faCode'));
            }

            onSuccess(data.moderationProofToken);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="mod-auth-overlay" onClick={onClose}>
            <div className="mod-auth-modal" onClick={(e) => e.stopPropagation()}>
                <button className="mod-auth-close" onClick={onClose}>
                    <X size={24} />
                </button>
                <div className="mod-auth-header">
                    <div className="mod-auth-icon">
                        <Lock size={24} />
                    </div>
                    <h2>{t('adminUi.enterModerationMode')}</h2>
                    <p className="mod-auth-subtitle">{t('adminUi.verifyYourIdentityToAccessModerationTools')}</p>
                </div>

                <div className="mod-auth-content">
                    {error && (
                        <div className="mod-auth-error">
                            <AlertCircle size={18} />
                            <p>{error}</p>
                        </div>
                    )}

                    {step === 'password' ? (
                        <form onSubmit={handlePasswordSubmit}>
                            <div className="form-group">
                                <label htmlFor="password">{t('adminUi.password')}</label>
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder={t('adminUi.enterYourPassword')}
                                    disabled={loading}
                                    autoFocus
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="mod-auth-submit"
                            >
                                {loading ? t('adminUi.verifying') : t('adminUi.next')}
                            </button>
                        </form>
                    ) : step === 'request-code' ? (
                        <div className="mod-auth-request-code">
                            <p className="mod-auth-message">
                                {t('adminUi.a6DigitVerificationCodeWillBe')}
                            </p>
                            
                            <button
                                type="button"
                                onClick={handleRequestCode}
                                disabled={loading}
                                className="mod-auth-submit"
                            >
                                {loading ? t('adminUi.sending') : t('adminUi.sendCodeToEmail')}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setStep('password');
                                    setTwoFactorCode('');
                                    setError('');
                                }}
                                disabled={loading}
                                className="mod-auth-back"
                            >
                                {t('adminUi.back')}
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleTwoFactorSubmit}>
                            <p className="mod-auth-2fa-info">
                                {t('adminUi.enterThe6DigitCodeWeJust')}
                            </p>
                            <div className="form-group">
                                <label htmlFor="code">{t('adminUi.2faCode')}</label>
                                <input
                                    id="code"
                                    type="text"
                                    value={twoFactorCode}
                                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="000000"
                                    disabled={loading}
                                    maxLength="6"
                                    autoFocus
                                    className="mod-auth-code-input"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || twoFactorCode.length !== 6}
                                className="mod-auth-submit"
                            >
                                {loading ? t('adminUi.verifying') : t('adminUi.enterModerationMode')}
                            </button>

                            <button
                                type="button"
                                onClick={handleResendCode}
                                disabled={loading || resendCooldown > 0}
                                className="mod-auth-resend"
                            >
                                {resendCooldown > 0 
                                    ? t('adminUi.resendInS', { p1: resendCooldown })
                                    : t('adminUi.resendCode')}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setStep('request-code');
                                    setTwoFactorCode('');
                                    setResendCooldown(0);
                                    setError('');
                                }}
                                disabled={loading}
                                className="mod-auth-back"
                            >
                                {t('adminUi.back')}
                            </button>
                        </form>
                    )}
                </div>

                <button
                    onClick={onClose}
                    disabled={loading}
                    className="mod-auth-close"
                >
                    ✕
                </button>
            </div>
        </div>
    );
}
