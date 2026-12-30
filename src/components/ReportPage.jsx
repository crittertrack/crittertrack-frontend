import { getDateLocale } from '../utils/dateLocale';
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import apiClient from '../utils/apiClient';
import { Loader2, X, Upload, Image as ImageIcon, AlertCircle, CheckCircle, Bug, Lightbulb, MessageSquare, ArrowLeft, Clock, XCircle } from 'lucide-react';
import { compressImageToMaxSize } from '../utils/imageCompression';
import InfoButton from './shared/InfoButton';

const CATEGORY_OPTIONS = [
    { value: 'Bug', label: 'Bug Report', icon: <Bug size={16} />, description: 'Something is not working correctly' },
    { value: 'Feature Request', label: 'Feature Request', icon: <Lightbulb size={16} />, description: 'Suggest an improvement or new feature' },
    { value: 'General Feedback', label: 'General Feedback', icon: <MessageSquare size={16} />, description: 'Share your thoughts or ask a question' },
];

const MAX_IMAGES = 5;

const STATUS_CONFIG = {
    pending: { icon: Clock, label: 'Pending', className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    'in-progress': { icon: Loader2, label: 'In Progress', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    in_progress: { icon: Loader2, label: 'In Progress', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    reviewed: { icon: CheckCircle, label: 'Reviewed', className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    resolved: { icon: CheckCircle, label: 'Resolved', className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
    dismissed: { icon: XCircle, label: 'Dismissed', className: 'bg-gray-100 text-gray-600 dark:bg-dark-card-bg dark:text-gray-400' },
};

const getBrowserInfo = () => ({
    userAgent: navigator.userAgent || null,
    platform: navigator.platform || null,
    language: navigator.language || null,
    screenResolution: `${window.screen.width}x${window.screen.height}`,
});

export default function ReportPage({ authToken, userProfile, showModalMessage }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');
    const [stepsToReproduce, setStepsToReproduce] = useState('');
    const [referenceId, setReferenceId] = useState('');
    const [images, setImages] = useState([]); // Array of { file: File, preview: string, uploading: boolean, url: string | null }
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const [myReports, setMyReports] = useState([]);
    const [myReportsLoading, setMyReportsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('new'); // 'new' | 'mine'

    const fetchMyReports = useCallback(async () => {
        if (!authToken) return;
        try {
            const response = await apiClient.get(`/bug-reports/my-reports`);
            setMyReports(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            console.error('[ReportPage] Failed to fetch my reports:', err);
        } finally {
            setMyReportsLoading(false);
        }
    }, [authToken]);

    useEffect(() => {
        fetchMyReports();
    }, [fetchMyReports]);

    // Handle image file selection
    const handleImageSelect = useCallback(async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        // Check total images limit
        if (images.length + files.length > MAX_IMAGES) {
            setError(t('reports.page.errMaxImages', { max: MAX_IMAGES, left: MAX_IMAGES - images.length }));
            return;
        }

        const newImages = [];
        for (const file of files) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                setError(t('reports.ui.invalidImageFile', { name: file.name }));
                continue;
            }
            if (file.type === 'image/gif') {
                setError(t('reports.ui.gifImagesAreNotSupported'));
                continue;
            }

            // Create preview
            const preview = URL.createObjectURL(file);
            newImages.push({ file, preview, uploading: false, url: null });
        }

        setImages(prev => [...prev, ...newImages]);
        setError('');

        // Reset file input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [images.length]);

    // Remove an image from the list
    const removeImage = useCallback((index) => {
        setImages(prev => {
            const img = prev[index];
            if (img?.preview) URL.revokeObjectURL(img.preview);
            return prev.filter((_, i) => i !== index);
        });
    }, []);

    // Upload a single image to the server
    const uploadImage = async (image) => {
        try {
            // Compress image first
            const compressedBlob = await compressImageToMaxSize(image.file, 500 * 1024, {
                maxWidth: 1600,
                maxHeight: 1600,
                startQuality: 0.85,
                minQuality: 0.4,
                qualityStep: 0.05,
                minDimension: 300,
            });

            const mime = compressedBlob.type || image.file.type;
            const baseName = image.file.name.replace(/\.[^/.]+$/, '');
            const ext = mime === 'image/png' ? '.png' : '.jpg';
            const compressedFile = new File([compressedBlob], `${baseName}_compressed${ext}`, { type: mime });

            // Upload to server
            const formData = new FormData();
            formData.append('file', compressedFile);
            formData.append('type', 'report');

            const response = await apiClient.post(`/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                timeout: 30000,
            });

            return response.data?.url || null;
        } catch (err) {
            console.error('[ReportPage] Image upload failed:', err);
            return null;
        }
    };

    // Submit the report
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validate
        if (!category) {
            setError(t('reports.ui.pleaseSelectACategory'));
            return;
        }
        if (!description.trim()) {
            setError(t('reports.ui.pleaseProvideADescription'));
            return;
        }
        if (description.length > 5000) {
            setError(t('reports.page.errTooLong'));
            return;
        }

        setSubmitting(true);

        try {
            // Upload images first
            const uploadedUrls = [];
            for (let i = 0; i < images.length; i++) {
                const img = images[i];
                if (img.url) {
                    uploadedUrls.push(img.url);
                    continue;
                }
                setImages(prev => {
                    const updated = [...prev];
                    updated[i] = { ...updated[i], uploading: true };
                    return updated;
                });

                const url = await uploadImage(img);
                if (url) {
                    uploadedUrls.push(url);
                    setImages(prev => {
                        const updated = [...prev];
                        updated[i] = { ...updated[i], uploading: false, url };
                        return updated;
                    });
                } else {
                    setImages(prev => {
                        const updated = [...prev];
                        updated[i] = { ...updated[i], uploading: false };
                        return updated;
                    });
                }
            }

            // Submit the report
            const payload = {
                category: category,
                description: description.trim(),
                stepsToReproduce: stepsToReproduce.trim() || null,
                referenceId: referenceId.trim() || null,
                images: uploadedUrls,
                // The Android app keeps the current page in the URL hash (HashRouter, see index.jsx).
                page: window.location.hash.startsWith('#/') ? window.location.hash.slice(1) : window.location.pathname,
                browserInfo: getBrowserInfo(),
            };

            const response = await apiClient.post(`/bug-reports`, payload);

            if (response.status === 201) {
                setSubmitted(true);
                fetchMyReports();
                // Cleanup previews
                images.forEach(img => {
                    if (img.preview) URL.revokeObjectURL(img.preview);
                });
            }
        } catch (err) {
            console.error('[ReportPage] Submit failed:', err);
            const message = err.response?.data?.message || err.response?.data?.error || t('audit.reports.failed');
            setError(message);
        } finally {
            setSubmitting(false);
        }
    };

    // Reset and go back
    const handleReset = () => {
        setCategory('');
        setDescription('');
        setStepsToReproduce('');
        setReferenceId('');
        images.forEach(img => {
            if (img.preview) URL.revokeObjectURL(img.preview);
        });
        setImages([]);
        setSubmitted(false);
        setError('');
    };

    // Tab bar shared by every view - lets users switch between filing a report and checking past ones
    const tabBar = (
        <div className="w-full max-w-2xl mx-auto mb-4 flex gap-1 bg-white dark:bg-dark-card-bg rounded-xl shadow-sm border border-gray-200 dark:border-dark-text-muted p-1">
            <button
                onClick={() => setActiveTab('new')}
                className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg transition ${
                    activeTab === 'new'
                        ? 'bg-purple-600 text-white shadow'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
            >
                {t('reports.ui.reportNew')}
            </button>
            <button
                onClick={() => setActiveTab('mine')}
                className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg transition ${
                    activeTab === 'mine'
                        ? 'bg-purple-600 text-white shadow'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
            >
                {t('reports.page.myReports')} {!myReportsLoading && `(${myReports.length})`}
            </button>
        </div>
    );

    // "My Reports" tab - list of the user's past reports across every report type
    if (activeTab === 'mine') {
        return (
            <div className="w-full max-w-2xl mx-auto">
                {tabBar}
                <div className="space-y-2">
                    {myReportsLoading ? (
                        <div className="flex justify-center py-10"><Loader2 size={20} className="animate-spin text-gray-400" /></div>
                    ) : myReports.length === 0 ? (
                        <div className="text-center py-10 px-4 bg-white dark:bg-dark-card-bg rounded-lg border border-dashed border-gray-200 dark:border-dark-text-muted">
                            <p className="text-sm text-gray-500 dark:text-gray-400">{t('reports.ui.youHavenTSubmittedAny')}</p>
                        </div>
                    ) : (
                        myReports.map(r => {
                            const status = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
                            const StatusIcon = status.icon;
                            return (
                                <div key={r._id} className="bg-white dark:bg-dark-card-bg rounded-lg border border-gray-200 dark:border-dark-text-muted p-3">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{r.category} <span className="font-normal text-gray-400 dark:text-gray-500">{t('reports.page.hash')} {r._id.slice(-6).toUpperCase()}</span></span>
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1 ${status.className}`}>
                                            <StatusIcon size={11} className={r.status === 'in-progress' || r.status === 'in_progress' ? 'animate-spin' : ''} />
                                            {t(`reports.status.${r.status}`, { defaultValue: status.label })}
                                        </span>
                                    </div>
                                    {r.subjectLabel && (
                                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{r.subjectLabel}</p>
                                    )}
                                    {r.referenceId && (
                                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">{t('reports.page.refLabel')} {r.referenceId}</p>
                                    )}
                                    <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">{r.description}</p>
                                    {r.stepsToReproduce && (
                                        <div className="mt-2 pt-2 border-t border-gray-100 dark:border-dark-text-muted">
                                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t('reports.ui.stepsToReproduce')}</p>
                                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">{r.stepsToReproduce}</p>
                                        </div>
                                    )}
                                    {r.images?.length > 0 && (
                                        <div className="mt-2 pt-2 border-t border-gray-100 dark:border-dark-text-muted grid grid-cols-3 sm:grid-cols-4 gap-2">
                                            {r.images.map((url, i) => (
                                                <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="block rounded-lg overflow-hidden border border-gray-200 dark:border-dark-text-muted">
                                                    <img src={url} alt={t('audit.reports.attachment', { n: i + 1 })} className="w-full h-20 object-cover" />
                                                </a>
                                            ))}
                                        </div>
                                    )}
                                    {r.adminNotes && (
                                        <p className="text-xs text-purple-600 dark:text-purple-400 mt-2 pt-2 border-t border-gray-100 dark:border-dark-text-muted"><strong>{t('reports.ui.responseFromModerator')}</strong> {r.adminNotes}</p>
                                    )}
                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">{new Date(r.createdAt).toLocaleDateString(getDateLocale())}</p>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        );
    }

    // Already submitted - show success
    if (submitted) {
        return (
            <div className="w-full max-w-2xl mx-auto">
            {tabBar}
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">
                <div className="text-center py-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
                        <CheckCircle size={32} className="text-green-600 dark:text-green-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text mb-2">{t('reports.ui.thankYou')}</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-1">
                        {t('reports.ui.yourReportHasBeenSubmitted')}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-500 mb-6">
                        {t('reports.ui.ourTeamWillReviewIt')}
                    </p>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={handleReset}
                            className="px-6 py-2.5 bg-primary dark:bg-dark-primary text-black font-semibold rounded-lg hover:bg-primary/80 transition"
                        >
                            {t('reports.ui.submitAnotherReport')}
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="px-6 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                        >
                            {t('reports.ui.backToHome')}
                        </button>
                    </div>
                </div>
            </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-2xl mx-auto">
            {tabBar}
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-xl font-bold text-white flex items-center gap-2">
                                <MessageSquare size={20} />
                                {t('reports.ui.reportAnIssue')}
                                <InfoButton title={t('reports.ui.reportAnIssue')} variant="light" lessonId="report-an-issue">
                                    <p>{t('reports.ui.reportBugsSuggestNewFeatures')}</p>
                                </InfoButton>
                            </h1>
                            <p className="text-purple-100 text-sm mt-1">
                                {t('reports.ui.helpUsImproveCrittertrackBy')}
                            </p>
                        </div>
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition"
                            title={t('reports.ui.goBack')}
                        >
                            <ArrowLeft size={20} />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Category Selection */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text mb-3">
                            {t('reports.page.reportType')} *
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {CATEGORY_OPTIONS.map(opt => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setCategory(opt.value)}
                                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                                        category === opt.value
                                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 shadow-md'
                                            : 'border-gray-200 dark:border-dark-text-muted bg-gray-50 dark:bg-dark-card-bg/50 hover:border-gray-300 dark:hover:border-gray-600'
                                    }`}
                                >
                                    <div className={`flex items-center gap-2 mb-1.5 ${
                                        category === opt.value ? 'text-purple-700 dark:text-purple-300' : 'text-gray-600 dark:text-gray-400'
                                    }`}>
                                        {opt.icon}
                                        <span className="font-semibold text-sm">{t(`reports.category.${opt.value}`, { defaultValue: opt.label })}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{t(`reports.categoryDesc.${opt.value}`, { defaultValue: opt.description })}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">
                            {t('reports.page.description')} *
                        </label>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                            {t('reports.ui.writeReportInEnglish')}
                        </p>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder={category === 'Bug'
                                ? t('reports.ui.placeholderBug')
                                : category === 'Feature Request'
                                ? t('reports.ui.placeholderFeatureRequest')
                                : t('reports.ui.placeholderFeedback')
                            }
                            rows={6}
                            maxLength={5000}
                            className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition bg-white dark:bg-dark-card-bg text-gray-800 dark:text-dark-text resize-none"
                            disabled={submitting}
                        />
                        <p className="text-xs text-gray-400 mt-1 text-right">{description.length}/5000</p>
                    </div>

                    {/* Steps to Reproduce (shown for Bug category) */}
                    {category === 'Bug' && (
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">
                                {t('reports.ui.stepsToReproduce')}
                                <span className="text-gray-400 font-normal ml-1">{t('uiLeftovers.optional')}</span>
                            </label>
                            <textarea
                                value={stepsToReproduce}
                                onChange={(e) => setStepsToReproduce(e.target.value)}
                                placeholder={t('reports.ui.t1GoTo102')}
                                rows={4}
                                maxLength={2000}
                                className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition bg-white dark:bg-dark-card-bg text-gray-800 dark:text-dark-text resize-none"
                                disabled={submitting}
                            />
                            <p className="text-xs text-gray-400 mt-1 text-right">{stepsToReproduce.length}/2000</p>
                        </div>
                    )}

                    {/* Reference ID (for follow-up reports) */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">
                            {t('reports.ui.referenceId')}
                            <span className="text-gray-400 font-normal ml-1">{t('uiLeftovers.optionalFollowUp')}</span>
                        </label>
                        <input
                            type="text"
                            value={referenceId}
                            onChange={(e) => setReferenceId(e.target.value)}
                            placeholder={t('reports.page.referencePlaceholder')}
                            maxLength={50}
                            className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition bg-white dark:bg-dark-card-bg text-gray-800 dark:text-dark-text"
                            disabled={submitting}
                        />
                    </div>

                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">
                            {t('reports.ui.attachImages')}
                            <span className="text-gray-400 font-normal ml-1">{t('uiLeftovers.optionalMaxImages', { max: MAX_IMAGES })}</span>
                        </label>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                            {t('reports.ui.screenshotsHelpUsUnderstandThe')}
                        </p>

                        {/* Image grid */}
                        {images.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-3">
                                {images.map((img, index) => (
                                    <div key={index} className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-dark-text-muted bg-gray-100 dark:bg-dark-card-bg">
                                        <img
                                            src={img.preview}
                                            alt={t('audit.reports.screenshot', { n: index + 1 })}
                                            className="w-full h-24 object-cover"
                                        />
                                        {/* Uploading overlay */}
                                        {img.uploading && (
                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                <Loader2 size={20} className="animate-spin text-white" />
                                            </div>
                                        )}
                                        {/* Remove button */}
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            disabled={img.uploading || submitting}
                                            className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-black/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0"
                                        >
                                            <X size={12} />
                                        </button>
                                        {/* Success badge */}
                                        {img.url && (
                                            <div className="absolute bottom-1 right-1 p-0.5 bg-green-500 rounded-full">
                                                <CheckCircle size={10} className="text-white" />
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {/* Add more button */}
                                {images.length < MAX_IMAGES && (
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={submitting}
                                        className="h-24 rounded-lg border-2 border-dashed border-gray-300 dark:border-dark-text-muted flex items-center justify-center hover:border-purple-400 dark:hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition group"
                                    >
                                        <div className="text-center">
                                            <ImageIcon size={20} className="mx-auto text-gray-400 group-hover:text-purple-500 mb-1" />
                                            <span className="text-xs text-gray-400 group-hover:text-purple-500">{t('reports.ui.addImage')}</span>
                                        </div>
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Upload button (hidden when grid is full) */}
                        {(images.length === 0 || images.length < MAX_IMAGES) && (
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 dark:border-dark-text-muted rounded-lg cursor-pointer hover:border-purple-400 dark:hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition"
                            >
                                <div className="text-center">
                                    <Upload size={24} className="mx-auto text-gray-400 mb-1" />
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {t('reports.ui.clickToUploadScreenshots')}
                                    </p>
                                    <p className="text-xs text-gray-400 dark:text-gray-500">
                                        {t('reports.ui.pngOrJpegMax5mb')}
                                    </p>
                                </div>
                            </div>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/jpg,image/webp"
                            multiple
                            className="hidden"
                            onChange={handleImageSelect}
                            disabled={submitting}
                        />
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                            <AlertCircle size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            disabled={submitting}
                            className="flex-1 px-4 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition disabled:opacity-50"
                        >
                            {t('reports.ui.cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || !category || !description.trim()}
                            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    {t('reports.ui.submitting')}
                                </>
                            ) : (
                                <>
                                    <MessageSquare size={16} />
                                    {t('reports.ui.submitReport')}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Privacy note */}
            <p className="text-xs text-gray-400 dark:text-gray-500 text-center mt-4 px-6">
                {t('reports.ui.yourReportIncludesYourAccount')}
                {t('reports.ui.weTakeYourPrivacySeriously')}
            </p>
        </div>
    );
}

