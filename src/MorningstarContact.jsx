import React from 'react';
import { useTranslation } from 'react-i18next';

const MorningstarContact = () => {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-page-bg dark:bg-dark-bg flex flex-col items-center p-6">
            <div className="w-full max-w-2xl text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                    Contact
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                    Contact Form
                </p>
            </div>

            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>
                    We'd love to hear from you! Whether you have questions about our mice, are interested in adoption, or just want to share your passion for fancy mice, we're here to help.
                </p>
                <div className="mt-8 space-y-4">
                    <div className="bg-white dark:bg-dark-card-bg rounded-lg p-6">
                        <h3 className="text-lg font-medium text-gray-800 dark:text-dark-text mb-4">
                            Send Us a Message
                        </h3>
                        <form className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-2">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-dark-text rounded-lg focus:outline-none focus:ring-2 focus:ring-primary dark:bg-dark-card-bg dark:text-dark-text"
                                    placeholder="Your name"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-dark-text rounded-lg focus:outline-none focus:ring-2 focus:ring-primary dark:bg-dark-card-bg dark:text-dark-text"
                                    placeholder="your@email.com"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-2">
                                    Message
                                </label>
                                <textarea
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-dark-text rounded-lg focus:outline-none focus:ring-2 focus:ring-primary dark:bg-dark-card-bg dark:text-dark-text"
                                    placeholder="Your message..."
                                ></textarea>
                            </div>
                            <button
                                type="submit"
                                className="w-full px-4 py-2 bg-primary dark:bg-dark-primary text-black font-semibold rounded-lg hover:bg-primary-dark transition"
                            >
                                Send Message
                            </button>
                        </form>
                    </div>
                    <div className="bg-white dark:bg-dark-card-bg rounded-lg p-6">
                        <h3 className="text-lg font-medium text-gray-800 dark:text-dark-text mb-4">
                            About Mousery Morningstar
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 text-sm">
                            Mousery Morningstar<br />
                            Small-scale mousery in the Netherlands<br />
                            Dedicated to fancy mouse breeding and welfare
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MorningstarContact;