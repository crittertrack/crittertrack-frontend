import React, { useState, useEffect } from 'react';
import { BookOpen, Loader2 } from 'lucide-react';

const MorningstarPage = ({ API_BASE_URL }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Placeholder: fetch or initialize morningstar data here
        setLoading(false);
    }, [API_BASE_URL]);

    return (
        <div className="max-w-5xl mx-auto px-4 py-6 dark:bg-dark-bg min-h-screen">
            <div className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-border rounded-lg shadow-sm p-4 sm:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-dark-text flex items-center gap-2">
                            <BookOpen className="text-accent" />
                            Morningstar
                        </h1>
                        <p className="text-gray-600 dark:text-dark-text-secondary mt-1">
                            Morningstar resources and tools coming soon. TESTING
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-16">
                        <Loader2 size={32} className="animate-spin text-gray-400 dark:text-dark-text-muted" />
                    </div>
                ) : error ? (
                    <p className="text-center text-red-500 py-16">{error}</p>
                ) : (
                    <div className="text-center py-16 text-gray-400 dark:text-dark-text-muted">
                        <BookOpen size={48} className="mx-auto mb-3 text-gray-300 dark:text-dark-border" />
                        <p className="text-sm font-medium">Morningstar page is under construction.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MorningstarPage;