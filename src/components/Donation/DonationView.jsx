import React from 'react';
import { useTranslation, Trans } from 'react-i18next';
import { ArrowLeft, Heart } from 'lucide-react';

const DonationView = ({ onBack, authToken, userProfile, API_BASE_URL }) => {
    const { t } = useTranslation();
    // State and effects for PayPal subscriptions are no longer needed.

    return (
        <div className="w-full max-w-2xl bg-white p-8 rounded-xl shadow-lg">
            {/* Back Button */}
            <button 
                onClick={onBack}
                className="flex items-center text-gray-600 hover:text-gray-800 font-medium mb-6 transition"
            >
                <ArrowLeft size={20} className="mr-2" />
                {t('misc.back')}
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-r from-pink-500 to-red-500 p-3 rounded-full">
                    <Heart size={32} className="text-white fill-current" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">{t('misc.supportCrittertrack')}</h1>
                    <p className="text-gray-500 text-sm">{t('misc.helpKeepThisPlatformRunning')}</p>
                </div>
            </div>

            {/* Description */}
            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border-2 border-primary/20 rounded-lg p-6 mb-6">
                <p className="text-gray-700 leading-relaxed mb-4">
                    <Trans i18nKey="misc.donFree" components={{ strong: <strong /> }} />
                </p>
                <p className="text-gray-700 leading-relaxed">
                    {t('misc.donIfValuable')}
                </p>
            </div>

            {/* Personal Note */}
            <div className="bg-accent/10 border-2 border-accent/30 rounded-lg p-5 mb-6">
                <p className="text-sm text-gray-700 font-semibold mb-2 flex items-center gap-2">
                    <Heart size={18} className="text-accent fill-current" />
                    {t('misc.aNoteFromTheDeveloper')}
                </p>
                <p className="text-sm text-gray-600 leading-relaxed">
                    {t('misc.donDeveloperNote')}
                </p>
            </div>

            {/* Donation Options */}
            <h2 className="text-xl font-bold text-gray-800 mb-4">{t('misc.howToSupport')}</h2>
            <div className="space-y-4">
                {/* Support on Ko-fi */}
                <div className="border-2 border-blue-500/30 rounded-lg p-6 bg-gradient-to-r from-blue-500/5 to-cyan-500/5 hover:shadow-md transition">
                    <div className="flex items-start gap-4">
                        <div className="bg-blue-500/20 p-3 rounded-lg">
                            <Heart size={24} className="text-blue-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-lg text-gray-800 mb-2">{t('misc.supportOnKoFi')}</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                {t('misc.supportCrittertrackWithAOne')}
                            </p>
                            <a
                                href="https://ko-fi.com/crittertrack"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold py-3 px-6 rounded-lg transition shadow-md flex items-center justify-center gap-2"
                            >
                                <Heart size={18} />
                                {t('misc.supportOnKoFi')}
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Note */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-xs text-gray-600 text-center leading-relaxed">
                    {t('misc.allDonationsAreProcessedSecurely')} {t('misc.monthlySubscriptionsCanBeManaged')}
                </p>
            </div>

            {/* Thank You */}
            <div className="mt-6 text-center">
                <p className="text-sm text-gray-500 italic">
                    {t('misc.donThanks')} 💚
                </p>
            </div>
        </div>
    );
};

export default DonationView;