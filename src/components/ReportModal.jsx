import { serverMessage } from '../utils/serverMessage';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import './ReportModal.css';

const CATEGORY_OPTIONS = [
    { value: 'inappropriate_content', label: 'Inappropriate/Offensive Content' },
    { value: 'harassment_bullying', label: 'Harassment or Bullying' },
    { value: 'spam', label: 'Spam' },
    { value: 'copyright_violation', label: 'Copyright/Licensing Violation' },
    { value: 'community_guidelines_violation', label: 'Community Guidelines Violation' },
    { value: 'other', label: 'Other' }
];

const FIELD_OPTIONS = {
    profile: [
        { value: 'profile_name', label: 'Personal Name' },
        { value: 'profile_breeder_name', label: 'Breeder Name' },
        { value: 'profile_image', label: 'Profile Image' },
        { value: 'profile_description', label: 'Description/Bio' },
        { value: 'profile_website', label: 'Website or Links' },
        { value: 'other', label: 'Other' }
    ],
    animal: [
        { value: 'animal_name', label: 'Animal Name' },
        { value: 'animal_color', label: 'Color/Genetics' },
        { value: 'animal_image', label: 'Image' },
        { value: 'animal_remarks', label: 'Remarks' },
        { value: 'other', label: 'Other' }
    ],
    message: [
        { value: 'message_body', label: 'Message Content' },
        { value: 'message_attachment', label: 'Attachment/Media' },
        { value: 'other', label: 'Other' }
    ]
};

const getFieldOptions = (type) => FIELD_OPTIONS[type] || FIELD_OPTIONS.profile;

export default function ReportModal({
    isOpen,
    contentType,
    contentId,
    contentcreatorId,
    authToken,
    API_BASE_URL,
    onClose,
    onSubmit
}) {
    const { t } = useTranslation();
    const [category, setCategory] = useState('');
    const [reportedField, setReportedField] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const fields = useMemo(() => getFieldOptions(contentType), [contentType]);
    const categories = CATEGORY_OPTIONS;

    const getCategoryLabel = (value) => categories.find((cat) => cat.value === value)?.label || value;
    const getFieldLabel = (value) => fields.find((field) => field.value === value)?.label || value;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!category) {
            setError(t('reports.ui.pleaseSelectAReportCategory'));
            setLoading(false);
            return;
        }

        if (!reportedField) {
            setError(t('reports.ui.pleaseSelectWhatPartWas'));
            setLoading(false);
            return;
        }

        if (!description.trim()) {
            setError(t('reports.ui.pleaseProvideADescription2'));
            setLoading(false);
            return;
        }

        if (description.length > 2000) {
            setError(t('reports.modal.errTooLong'));
            setLoading(false);
            return;
        }

        try {
            const token = authToken || localStorage.getItem('authToken');
            if (!token) {
                setError(t('reports.ui.youMustBeLoggedIn'));
                setLoading(false);
                return;
            }

            const base = API_BASE_URL ? `${API_BASE_URL}/reports` : '/api/reports';
            const endpoint = contentType === 'animal' ? `${base}/animal` 
                : contentType === 'message' ? `${base}/message`
                : `${base}/profile`;

            const reasonLabel = getCategoryLabel(category);
            const fieldLabel = getFieldLabel(reportedField);
            const composedReason = `${reasonLabel}${fieldLabel ? ` · ${fieldLabel}` : ''} :: ${description.trim()}`;

            const payload = { reason: composedReason };

            if (contentType === 'profile') {
                if (contentcreatorId) {
                    payload.reportedUserId = contentcreatorId;
                }
                if (contentId && !payload.reportedUserId) {
                    payload.reportedUserPublicId = contentId;
                }
            } else if (contentType === 'animal') {
                if (contentId && contentId.length === 24) {
                    payload.reportedAnimalId = contentId;
                }
                if (contentId && !payload.reportedAnimalId) {
                    payload.reportedAnimalPublicId = contentId;
                }
            } else if (contentType === 'message') {
                payload.messageId = contentId;
            }

            if (!payload.reportedUserId && !payload.reportedUserPublicId && contentType === 'profile') {
                throw new Error(t('audit.reports.noProfile'));
            }

            if (!payload.reportedAnimalId && !payload.reportedAnimalPublicId && contentType === 'animal') {
                throw new Error(t('audit.reports.noAnimal'));
            }

            if (contentType === 'message' && !payload.messageId) {
                throw new Error(t('audit.reports.noMessage'));
            }


            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();


            if (!response.ok) {
                throw new Error(serverMessage(data.error) || t('messaging.failedToSubmitReport'));
            }

            setSuccess(true);
            setCategory('');
            setReportedField('');
            setDescription('');

            if (onSubmit) {
                onSubmit(data);
            }

            // Close modal after 2 seconds
            setTimeout(() => {
                handleClose();
            }, 2000);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setCategory('');
        setReportedField('');
        setDescription('');
        setError('');
        setSuccess(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="report-modal-overlay" onClick={handleClose}>
            <div className="report-modal" onClick={(e) => e.stopPropagation()}>
                <div className="report-modal-header">
                    <h2>{t('reports.ui.reportContent')}</h2>
                    <button className="report-modal-close" onClick={handleClose}>×</button>
                </div>

                <div className="report-modal-content">
                    {success ? (
                        <div className="report-success-message">
                            <div className="success-icon">✓</div>
                            <p>{t('reports.ui.thankYouForYourReport')}</p>
                            <p className="success-detail">{t('reports.ui.ourModerationTeamWillReview')}</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="category">{t('reports.ui.whyAreYouReportingThis')}</label>
                                <select
                                    id="category"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    disabled={loading}
                                >
                                    <option value="">{t('reports.ui.selectAReason')}</option>
                                    {categories.map(cat => (
                                        <option key={cat.value} value={cat.value}>
                                            {t(`reports.reason.${cat.value}`, { defaultValue: cat.label })}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="field">{t('reports.ui.whatSpecificallyIsProblematic')}</label>
                                <select
                                    id="field"
                                    value={reportedField}
                                    onChange={(e) => setReportedField(e.target.value)}
                                    disabled={loading}
                                >
                                    <option value="">{t('reports.ui.selectThePartThatS')}</option>
                                    {fields.map((f) => (
                                        <option key={f.value} value={f.value}>
                                            {t(`reports.field.${f.value}`, { defaultValue: f.label })}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="description">
                                    {t('reports.ui.additionalDetails')} ({description.length}/2000) *
                                </label>
                                <p className="report-language-hint">
                                    {t('reports.ui.writeInEnglishHint')}
                                </p>
                                <textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder={t('reports.ui.pleaseExplainWhyYouRe')}
                                    rows="5"
                                    disabled={loading}
                                    maxLength="2000"
                                />
                            </div>

                            {error && <div className="report-error">{error}</div>}

                            <div className="report-modal-actions">
                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={handleClose}
                                    disabled={loading}
                                >
                                    {t('reports.ui.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    className="btn-submit"
                                    disabled={loading}
                                >
                                    {loading ? t('reports.ui.submitting') : t('reports.ui.submitReport')}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
