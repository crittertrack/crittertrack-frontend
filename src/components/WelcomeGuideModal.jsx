import React, { useState } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Users, ShoppingBag, HelpCircle, MessageSquare, Loader2, BookOpen } from 'lucide-react';

const WelcomeGuideModal = ({ onClose }) => {
    const { t } = useTranslation();
    const [isClosing, setIsClosing] = useState(false);
    const navigate = useNavigate();

    const handleClose = async () => {
        setIsClosing(true);
        try {
            await onClose();
        } catch (error) {
            console.error('Error closing welcome modal:', error);
            // Close anyway
        }
    };

    // Dismiss (mark as seen, same as the main close button) before navigating to a lesson.
    const goToLesson = async (lessonId) => {
        try {
            await onClose();
        } catch (error) {
            console.error('Error closing welcome modal:', error);
        }
        navigate(lessonId ? `/help?lesson=${encodeURIComponent(lessonId)}` : '/help');
    };

    const HelpArticleLink = ({ lessonId, children }) => (
        <button
            type="button"
            onClick={() => goToLesson(lessonId)}
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-accent dark:text-dark-accent hover:underline"
        >
            <BookOpen size={13} />
            {children}
        </button>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
            <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow-xl max-w-5xl w-full max-h-[95vh] sm:max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-accent to-primary dark:from-dark-accent dark:to-dark-primary text-white p-3 sm:p-4 rounded-t-lg flex-shrink-0">
                    <h2 className="text-lg sm:text-xl font-bold">{t('welcomeGuide.title')} 🎉</h2>
                    <p className="text-xs sm:text-sm text-white/90">{t('welcomeGuide.subtitle')}</p>
                </div>

                {/* Content - Scrollable */}
                <div className="p-3 sm:p-5 space-y-3 sm:space-y-4 overflow-y-auto flex-1">
                    {/* Intro */}
                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 border-l-4 border-blue-500 dark:border-dark-info-blue p-2.5 sm:p-3 rounded">
                        <p className="text-xs sm:text-sm text-gray-700 dark:text-dark-text-secondary">
                            {t('welcomeGuide.intro')}
                        </p>
                    </div>

                    {/* Profile Settings - Responsive Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                        <div className="flex gap-2 sm:gap-3">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-purple-100 dark:bg-dark-accent-purple-bg rounded-full flex items-center justify-center">
                                    <User className="text-purple-600 dark:text-dark-accent-purple" size={16} />
                                </div>
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-800 dark:text-dark-text text-xs sm:text-sm mb-0.5 sm:mb-1">{t('welcomeGuide.privacyTitle')}</h3>
                                <p className="text-xs text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                                    <Trans i18nKey="welcomeGuide.privacyBody" components={{ strong: <strong /> }} />
                                </p>
                                <HelpArticleLink lessonId="settings-profile">{t('welcomeGuide.linkSettingsProfile')}</HelpArticleLink>
                            </div>
                        </div>

                        <div className="flex gap-2 sm:gap-3">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                                    <MapPin className="text-green-600 dark:text-green-400" size={16} />
                                </div>
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-800 dark:text-dark-text text-xs sm:text-sm mb-0.5 sm:mb-1">{t('welcomeGuide.countryTitle')}</h3>
                                <p className="text-xs text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                                    <Trans i18nKey="welcomeGuide.countryBody" components={{ strong: <strong /> }} />
                                </p>
                                <HelpArticleLink lessonId="settings-profile">{t('welcomeGuide.linkSettingsProfile')}</HelpArticleLink>
                            </div>
                        </div>

                        <div className="flex gap-2 sm:gap-3">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                                    <Users className="text-orange-600 dark:text-orange-400" size={16} />
                                </div>
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-800 dark:text-dark-text text-xs sm:text-sm mb-0.5 sm:mb-1">{t('welcomeGuide.communityTitle')}</h3>
                                <p className="text-xs text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                                    <Trans i18nKey="welcomeGuide.communityBody" components={{ strong: <strong /> }} />
                                </p>
                                <HelpArticleLink lessonId="community-overview">{t('welcomeGuide.linkCommunity')}</HelpArticleLink>
                            </div>
                        </div>

                        <div className="flex gap-2 sm:gap-3">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-100 dark:bg-dark-info-blue/30 rounded-full flex items-center justify-center">
                                    <ShoppingBag className="text-blue-600 dark:text-dark-info-blue" size={16} />
                                </div>
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-800 dark:text-dark-text text-xs sm:text-sm mb-0.5 sm:mb-1">{t('welcomeGuide.registryTitle')}</h3>
                                <p className="text-xs text-gray-600 dark:text-dark-text-secondary leading-relaxed">
                                    <Trans i18nKey="welcomeGuide.registryBody" components={{ strong: <strong /> }} />
                                </p>
                                <HelpArticleLink lessonId="settings-directory">{t('welcomeGuide.linkDirectory')}</HelpArticleLink>
                            </div>
                        </div>
                    </div>

                    {/* Help Section */}
                    <div className="bg-gradient-to-r from-accent/10 to-primary/10 dark:from-dark-accent/20 dark:to-dark-primary/20 border border-accent/20 dark:border-dark-accent/30 rounded-lg p-2.5 sm:p-3">
                        <div className="flex gap-2 sm:gap-3 items-start">
                            <div className="flex-shrink-0">
                                <HelpCircle className="text-accent dark:text-dark-accent" size={18} />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-800 dark:text-dark-text text-xs sm:text-sm mb-0.5 sm:mb-1">{t('welcomeGuide.helpTitle')}</h3>
                                <p className="text-xs text-gray-600 dark:text-dark-text-secondary">
                                    <Trans i18nKey="welcomeGuide.helpBody" components={{ strong: <strong /> }} />
                                </p>
                                <HelpArticleLink>{t('welcomeGuide.linkBrowse')}</HelpArticleLink>
                            </div>
                        </div>
                    </div>

                    {/* Feedback and Support */}
                    <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-dark-accent-purple-bg dark:to-dark-accent-purple-bg border border-purple-300 dark:border-dark-accent-purple/40 rounded-lg p-2.5 sm:p-3">
                        <div className="flex gap-2 sm:gap-3 items-start">
                            <div className="flex-shrink-0">
                                <MessageSquare className="text-purple-600 dark:text-dark-accent-purple" size={18} />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-800 dark:text-dark-text text-xs sm:text-sm mb-0.5 sm:mb-1">{t('welcomeGuide.feedbackTitle')}</h3>
                                <p className="text-xs text-gray-600 dark:text-dark-text-secondary">
                                    <Trans i18nKey="welcomeGuide.feedbackBody" components={{ strong: <strong /> }} />
                                </p>
                                <HelpArticleLink lessonId="report-an-issue">{t('welcomeGuide.linkReport')}</HelpArticleLink>
                            </div>
                        </div>
                    </div>

                    {/* Action Button - Sticky for mobile */}
                    <div className="flex justify-end pt-2 sm:pt-1 sticky bottom-0 bg-white dark:bg-dark-card-bg pb-2 sm:pb-0 sm:static">
                        <button
                            onClick={handleClose}
                            disabled={isClosing}
                            className="w-full sm:w-auto px-4 sm:px-6 py-2.5 bg-accent dark:bg-dark-accent text-white rounded-lg hover:bg-accent/90 dark:hover:bg-dark-accent/90 transition font-medium text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isClosing ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    <span>{t('welcomeGuide.saving')}</span>
                                </>
                            ) : (
                                t('welcomeGuide.gotIt')
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WelcomeGuideModal;
