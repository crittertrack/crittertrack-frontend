import React, { useState, useEffect } from 'react';
import apiClient from '../../utils/apiClient';
import { Check, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MAIN_BUTTON } from '../Notifications/notificationParts';

export const BroadcastPoll = ({ broadcast, authToken, API_BASE_URL, hideTitle = false }) => {
    const { t } = useTranslation();
    const [selectedOptions, setSelectedOptions] = useState([]);
    const [hasVoted, setHasVoted] = useState(false);
    const [pollResults, setPollResults] = useState(broadcast.pollOptions || []);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // Check if the user has already voted (userVote is an array of indices)
        if (broadcast.userVote && broadcast.userVote.length > 0) {
            setHasVoted(true);
            setSelectedOptions(broadcast.userVote);
        }
        setPollResults(broadcast.pollOptions || []);
    }, [broadcast]);

    const handleOptionClick = (index) => {
        if (hasVoted) return;

        if (broadcast.allowMultipleChoices) {
            setSelectedOptions(prev => 
                prev.includes(index) 
                    ? prev.filter(i => i !== index) 
                    : [...prev, index]
            );
        } else {
            setSelectedOptions([index]);
        }
    };

    const handleVote = async () => {
        if (selectedOptions.length === 0) {
            setError(t('community.selectOption'));
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            const response = await apiClient.post(`/moderation/poll/vote`, {
                notificationId: broadcast._id,
                selectedOptions
            });
            setHasVoted(true);
            setPollResults(response.data.pollResults);
        } catch (err) {
            setError(err.response?.data?.error || t('community.voteFailed'));
        } finally {
            setSubmitting(false);
        }
    };

    const totalVotes = pollResults.reduce((sum, opt) => sum + (opt.votes || 0), 0);
    const pollHasEnded = broadcast.pollEndsAt && new Date() > new Date(broadcast.pollEndsAt);

    return (
        <div className="border rounded-lg p-4 bg-white dark:bg-dark-card-bg border-gray-200 dark:border-dark-surface">
            {!hideTitle && <h4 className="font-bold text-gray-800 dark:text-dark-text mb-2">{broadcast.pollQuestion || broadcast.title}</h4>}
            {broadcast.content && <p className="text-sm text-gray-600 dark:text-dark-text-secondary my-2">{broadcast.content}</p>}
            <div className="mt-2 space-y-2">
                {pollResults.map((option, index) => {
                    const isSelected = selectedOptions.includes(index);
                    const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;

                    return (
                        <div key={index} className="relative">
                            {hasVoted && (
                                <div 
                                    className="absolute top-0 left-0 h-full bg-primary/40 dark:bg-dark-primary/40 rounded-md"
                                    style={{ width: `${percentage}%` }}
                                />
                            )}
                            <button
                                onClick={() => handleOptionClick(index)}
                                disabled={hasVoted || pollHasEnded}
                                className={`relative w-full text-left p-2 border text-gray-800 dark:text-dark-text rounded-md text-sm transition-colors ${
                                    isSelected ? 'bg-primary/30 border-primary-dark dark:border-dark-primary font-semibold' : 'bg-gray-50 border-gray-200 hover:bg-gray-100 dark:bg-dark-surface-hover dark:border-dark-surface dark:hover:bg-dark-border'
                                } ${hasVoted || pollHasEnded ? 'cursor-default' : 'cursor-pointer'}`}
                            >
                                <div className="flex justify-between items-center">
                                    <span>{option.text}</span>
                                    {hasVoted && <span className="text-xs font-bold text-gray-600 dark:text-dark-text-secondary">{percentage}% ({option.votes})</span>}
                                </div>
                            </button>
                        </div>
                    );
                })}
            </div>
            {!hasVoted && !pollHasEnded && (
                <button onClick={handleVote} disabled={submitting || selectedOptions.length === 0} className={`mt-3 w-full ${MAIN_BUTTON}`}>
                    {submitting ? <Loader2 className="animate-spin inline-block" /> : t('community.vote')}
                </button>
            )}
            {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
        </div>
    );
};