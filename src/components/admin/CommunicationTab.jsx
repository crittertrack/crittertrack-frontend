import { getDateLocale } from '../../utils/dateLocale';
import React, { useState, useEffect, useRef } from 'react';
import './CommunicationTab.css';
import DatePicker from '../DatePicker';
import { useTranslation } from 'react-i18next';

export default function CommunicationTab({ API_BASE_URL, authToken }) {
    const { t } = useTranslation();
    const [activeView, setActiveView] = useState('broadcast'); // broadcast, history, direct, poll-results, mod-conversations
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Broadcast state
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const messageTextareaRef = useRef(null);
    const [recipientType, setRecipientType] = useState('all');
    const [country, setCountry] = useState('');
    const [broadcastType, setBroadcastType] = useState('info');
    const [noticeTemplate, setNoticeTemplate] = useState('breederStatus');
    const [onlyUnlisted, setOnlyUnlisted] = useState(false);
    const isNotice = broadcastType === 'notice';
    const isReadyMade = isNotice && noticeTemplate !== '';
    const sentLabel = t(broadcastType === 'poll' ? 'adminUi.poll' : isNotice ? 'adminUi.noticeSent' : 'adminUi.broadcast');
    const [scheduleEnabled, setScheduleEnabled] = useState(false);
    const [scheduledDate, setScheduledDate] = useState('');
    const [scheduledTime, setScheduledTime] = useState('');

    // Test mode state
    const [testMode, setTestMode] = useState(false);
    const [testUserIds, setTestUserIds] = useState('');

    // Poll state
    const [pollQuestion, setPollQuestion] = useState('');
    const [pollOptions, setPollOptions] = useState(['', '']);
    const [pollEndsAt, setPollEndsAt] = useState('');
    const [allowMultipleChoices, setAllowMultipleChoices] = useState(false);
    const [allowUserSuggestions, setAllowUserSuggestions] = useState(false);
    const [isAnonymous, setIsAnonymous] = useState(false);

    // History state
    const [broadcasts, setBroadcasts] = useState([]);
    const [total, setTotal] = useState(0);

    // Poll results state
    const [pollResults, setPollResults] = useState([]);
    const [selectedPoll, setSelectedPoll] = useState(null);

    // Direct message state
    const [targetUserId, setTargetUserId] = useState('');
    const [targetUserEmail, setTargetUserEmail] = useState('');
    const [directMessage, setDirectMessage] = useState('');
    
    // Moderator conversations state
    const [modConversations, setModConversations] = useState([]);
    const [selectedModConversation, setSelectedModConversation] = useState(null);
    const [conversationMessages, setConversationMessages] = useState([]);
    const [newModMessage, setNewModMessage] = useState('');

    useEffect(() => {
        if (activeView === 'history') {
            fetchBroadcastHistory();
        } else if (activeView === 'poll-results') {
            fetchPollResults();
        } else if (activeView === 'mod-conversations') {
            fetchModConversations();
        }
    }, [activeView]);

    // Polling for mod conversations list when tab is active
    useEffect(() => {
        if (activeView !== 'mod-conversations') return;
        
        const interval = setInterval(() => {
            fetchModConversationsQuiet();
        }, 5000); // Poll every 5 seconds
        
        return () => clearInterval(interval);
    }, [activeView]);

    // Polling for specific conversation messages when viewing a conversation
    useEffect(() => {
        if (!selectedModConversation) return;
        
        const interval = setInterval(() => {
            fetchConversationMessagesQuiet(selectedModConversation.otherUserId);
        }, 3000); // Poll every 3 seconds for new messages
        
        return () => clearInterval(interval);
    }, [selectedModConversation]);

    const addPollOption = () => {
        if (pollOptions.length < 10) {
            setPollOptions([...pollOptions, '']);
        }
    };

    const removePollOption = (index) => {
        if (pollOptions.length > 2) {
            setPollOptions(pollOptions.filter((_, i) => i !== index));
        }
    };

    const updatePollOption = (index, value) => {
        const newOptions = [...pollOptions];
        newOptions[index] = value;
        setPollOptions(newOptions);
    };

    const clearPollForm = () => {
        setPollQuestion('');
        setPollOptions(['', '']);
        setPollEndsAt('');
        setAllowMultipleChoices(false);
        setAllowUserSuggestions(false);
        setIsAnonymous(false);
    };

    const fetchBroadcastHistory = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/moderation/broadcasts?limit=20`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error(t('adminUi.broadcastHistoryEndpointNotAvailable'));
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToFetchBroadcasts'));
            }

            setBroadcasts(data.broadcasts || []);
            setTotal(data.total || 0);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteBroadcast = async (broadcastId) => {
        if (!window.confirm(t('adminUi.areYouSureYouWantToDelete'))) {
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/moderation/broadcasts/${broadcastId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            });

            // Check content type before parsing
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                console.error('Non-JSON response:', text);
                throw new Error(t('adminUi.serverReturnedInvalidResponseTheEndpointMay'));
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToDeleteBroadcast'));
            }

            const notificationCount = data.deletedNotificationsCount || 0;
            setSuccess(t('adminUi.broadcastDeletedSuccessfullyRemovedFromUserNotification', { p1: notificationCount }));
            // Refresh the list
            fetchBroadcastHistory();
        } catch (err) {
            setError(err.message);
        }
    };

    const fetchPollResults = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/moderation/polls`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                console.error('Non-JSON response received:', await response.text());
                throw new Error(t('adminUi.serverReturnedInvalidResponsePleaseEnsureBackend'));
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToFetchPollResults'));
            }

            setPollResults(data.polls || []);
        } catch (err) {
            console.error('Poll results fetch error:', err);
            setError(err.message || t('adminUi.failedToLoadPollResults'));
            setPollResults([]);
        } finally {
            setLoading(false);
        }
    };

    // Wraps the current textarea selection (or inserts placeholder text) with **bold**/*italic* markers
    const applyMessageFormat = (marker) => {
        const textarea = messageTextareaRef.current;
        if (!textarea) return;
        const { selectionStart, selectionEnd } = textarea;
        const selected = message.slice(selectionStart, selectionEnd) || 'text';
        const next = message.slice(0, selectionStart) + marker + selected + marker + message.slice(selectionEnd);
        setMessage(next);
        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(selectionStart + marker.length, selectionStart + marker.length + selected.length);
        });
    };

    const handleSendBroadcast = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        // Validation based on broadcast type
        if (broadcastType === 'poll') {
            if (!subject || !pollQuestion) {
                setError(t('adminUi.subjectAndPollQuestionAreRequiredFor'));
                setLoading(false);
                return;
            }
            const validOptions = pollOptions.filter(opt => opt.trim() !== '');
            if (validOptions.length < 2) {
                setError(t('adminUi.pollMustHaveAtLeast2Non'));
                setLoading(false);
                return;
            }
        } else if (!isReadyMade) {
            if (!subject || !message) {
                setError(t('adminUi.subjectAndMessageAreRequired'));
                setLoading(false);
                return;
            }
        }

        // Validate test mode
        if (testMode && !testUserIds.trim()) {
            setError(t('adminUi.enterAtLeastOneCtuIdFor'));
            setLoading(false);
            return;
        }

        // Validate scheduled time if enabled
        let scheduledFor = null;
        if (scheduleEnabled && !isNotice) {
            if (!scheduledDate || !scheduledTime) {
                setError(t('adminUi.pleaseSelectBothDateAndTimeFor'));
                setLoading(false);
                return;
            }
            scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`);
            if (scheduledFor <= new Date()) {
                setError(t('adminUi.scheduledTimeMustBeInTheFuture'));
                setLoading(false);
                return;
            }
        }

        // Validate poll end time if provided
        let pollEndTime = null;
        if (broadcastType === 'poll' && pollEndsAt) {
            pollEndTime = new Date(pollEndsAt);
            if (pollEndTime <= new Date()) {
                setError(t('adminUi.pollEndTimeMustBeInThe'));
                setLoading(false);
                return;
            }
        }

        try {
            // Prepare payload based on broadcast type
            const targetUserIds = testMode
                ? testUserIds.split(',').map(s => s.trim()).filter(Boolean)
                : null;

            const payload = {
                title: subject,
                type: broadcastType,
                ...(scheduledFor && { scheduledFor: scheduledFor.toISOString() }),
                ...(targetUserIds && targetUserIds.length > 0 && { targetUserIds })
            };

            if (broadcastType === 'poll') {
                // Poll-specific payload
                payload.pollQuestion = pollQuestion;
                payload.pollOptions = pollOptions.filter(opt => opt.trim() !== '');
                payload.allowMultipleChoices = allowMultipleChoices;
                payload.allowUserSuggestions = allowUserSuggestions;
                payload.isAnonymous = isAnonymous;
                if (pollEndTime) {
                    payload.pollEndsAt = pollEndTime.toISOString();
                }
            } else {
                // Regular broadcast payload
                payload.message = message;
                if (isNotice) {
                    payload.onlyUnlisted = onlyUnlisted;
                    if (isReadyMade) payload.template = noticeTemplate;
                }
            }

            const response = await fetch(`${API_BASE_URL}/moderation/broadcast`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(payload)
            });

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error(t('adminUi.broadcastEndpointNotAvailable'));
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToSendBroadcast'));
            }

            const testSuffix = testMode ? ` ${t('adminUi.testUser', { count: data.recipientCount })}` : ` ${t('adminUi.toUsers', { count: data.recipientCount })}`;
            if (scheduledFor) {
                setSuccess(t('adminUi.scheduledFor', { p1: sentLabel, p2: scheduledFor.toLocaleString(getDateLocale()), p3: testSuffix }));
            } else {
                setSuccess(t('adminUi.sentSuccessfully', { p1: sentLabel, p2: testSuffix }));
            }
            
            // Reset form
            setSubject('');
            setMessage('');
            setBroadcastType('info');
            setScheduleEnabled(false);
            setScheduledDate('');
            setScheduledTime('');
            setTestMode(false);
            setTestUserIds('');
            clearPollForm();

            // Refresh history
            if (activeView === 'history') {
                fetchBroadcastHistory();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSendDirectMessage = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        if (!targetUserId || !directMessage) {
            setError(t('adminUi.userIdAndMessageAreRequired'));
            setLoading(false);
            return;
        }

        try {
            // First, resolve the CTUID to backend user ID
            const resolveResponse = await fetch(`${API_BASE_URL}/messages/resolve/${targetUserId}`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            if (!resolveResponse.ok) {
                const resolveData = await resolveResponse.json();
                throw new Error(resolveData.error || t('adminUi.userNotFound'));
            }

            const { userId: backendUserId } = await resolveResponse.json();

            // Send as a real direct message with admin override to bypass privacy settings
            const response = await fetch(`${API_BASE_URL}/messages/send`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({
                    receiverId: backendUserId, // Use resolved backend ID
                    message: directMessage,
                    adminOverride: true, // Bypass privacy settings
                    isModeratorMessage: true // Mark as official moderator communication
                })
            });

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error(t('adminUi.directMessageEndpointNotAvailable'));
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToSendMessage'));
            }

            setSuccess(t('adminUi.directMessageSentSuccessfullyUserCanReply'));
            setTargetUserId('');
            setTargetUserEmail('');
            setDirectMessage('');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchModConversations = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/admin/moderator-conversations`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToFetchModeratorConversations'));
            }

            setModConversations(data.conversations || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Quiet versions for polling (don't set loading state to avoid UI flickering)
    const fetchModConversationsQuiet = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/moderator-conversations`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            const data = await response.json();

            if (response.ok) {
                setModConversations(data.conversations || []);
            }
        } catch (err) {
            // Silently fail during polling
            console.error('Polling error for mod conversations:', err);
        }
    };

    const fetchConversationMessagesQuiet = async (otherUserId) => {
        try {
            const response = await fetch(`${API_BASE_URL}/messages/conversation/${otherUserId}`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            const data = await response.json();

            if (response.ok) {
                setConversationMessages(data.messages || []);
            }
        } catch (err) {
            // Silently fail during polling
            console.error('Polling error for conversation messages:', err);
        }
    };

    const handleViewModConversation = async (conversationId, otherUserId) => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/messages/conversation/${otherUserId}`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToFetchConversation'));
            }

            setConversationMessages(data.messages || []);
            setSelectedModConversation({ _id: conversationId, otherUserId, ...data });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSendModMessage = async (e) => {
        e.preventDefault();
        if (!newModMessage.trim() || !selectedModConversation) return;

        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/messages/send`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({
                    receiverId: selectedModConversation.otherUserId,
                    message: newModMessage.trim(),
                    adminOverride: true,
                    isModeratorMessage: true
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToSendMessage'));
            }

            setNewModMessage('');
            await handleViewModConversation(selectedModConversation._id, selectedModConversation.otherUserId);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCloseModConversation = async (conversationId, otherUserId) => {
        if (!window.confirm(t('adminUi.areYouSureYouWantToClose'))) {
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/admin/close-conversation/${otherUserId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || t('adminUi.failedToCloseConversation'));
            }

            setSuccess(t('adminUi.conversationClosedSuccessfully'));
            setSelectedModConversation(null);
            setConversationMessages([]);
            await fetchModConversations();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="communication-tab">
            <div className="tab-header">
                <h3>{t('adminUi.communication')}</h3>
                <div className="view-switcher">
                    <button
                        className={activeView === 'broadcast' ? 'active' : ''}
                        onClick={() => setActiveView('broadcast')}
                    >
                        {t('adminUi.broadcast2')}
                    </button>
                    <button
                        className={activeView === 'history' ? 'active' : ''}
                        onClick={() => setActiveView('history')}
                    >
                        {t('adminUi.history')}
                    </button>
                    <button
                        className={activeView === 'poll-results' ? 'active' : ''}
                        onClick={() => setActiveView('poll-results')}
                    >
                        {t('adminUi.pollResults')}
                    </button>
                    <button
                        className={activeView === 'direct' ? 'active' : ''}
                        onClick={() => setActiveView('direct')}
                    >
                        {t('adminUi.directMessage')}
                    </button>
                    <button
                        className={activeView === 'mod-conversations' ? 'active' : ''}
                        onClick={() => setActiveView('mod-conversations')}
                    >
                        {t('adminUi.modConversations')}
                    </button>
                </div>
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

            {/* Broadcast View */}
            {activeView === 'broadcast' && (
                <div className="broadcast-view">
                    <div className="info-card">
                        <h4>{t('adminUi.sendAnnouncement')}</h4>
                        <p>{t('adminUi.broadcastMessagesAreSentAsInApp')}</p>
                    </div>

                    <form onSubmit={handleSendBroadcast} className="broadcast-form">
                        <div className="form-group">
                            <label>{t('adminUi.broadcastType')}</label>
                            <select
                                value={broadcastType}
                                onChange={(e) => setBroadcastType(e.target.value)}
                                disabled={loading}
                            >
                                <option value="info">{t('adminUi.infoGeneralInformation')}</option>
                                <option value="notice">{t('adminUi.noticeType')}</option>
                                <option value="announcement">{t('adminUi.announcementImportantNews')}</option>
                                <option value="poll">{t('adminUi.pollInteractiveSurvey')}</option>
                                <option value="warning">{t('adminUi.warningActionMayBeRequired')}</option>
                                <option value="alert">{t('adminUi.alertUrgentMessage')}</option>
                            </select>
                            {isNotice && <small>{t('adminUi.noticeAbout')}</small>}
                        </div>

                        {isNotice && (
                            <>
                                <div className="form-group">
                                    <label htmlFor="notice-template">{t('adminUi.noticeTemplate')}</label>
                                    <select id="notice-template" value={noticeTemplate} onChange={(e) => setNoticeTemplate(e.target.value)} disabled={loading}>
                                        <option value="breederStatus">{t('adminUi.noticeBreeder')}</option>
                                        <option value="">{t('adminUi.noticeOwn')}</option>
                                    </select>
                                    {isReadyMade && <small>{t('adminUi.noticePreview')} “{t('notifications.text.breederStatusNotice')}”</small>}
                                </div>
                                <div className="form-group schedule-toggle">
                                    <label className="checkbox-label">
                                        <input type="checkbox" checked={onlyUnlisted} onChange={(e) => setOnlyUnlisted(e.target.checked)} disabled={loading} />
                                        <span>{t('adminUi.noticeUnlisted')}</span>
                                    </label>
                                </div>
                            </>
                        )}

                        {broadcastType !== 'poll' && !isReadyMade && (
                            <div className="form-group">
                                <label>{t('adminUi.subjectTitle')}</label>
                                <input
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder={t('adminUi.briefSubjectLine')}
                                    disabled={loading}
                                    maxLength="100"
                                />
                                <span className="char-count">{subject.length}/100</span>
                            </div>
                        )}

                        {/* Poll Fields */}
                        {broadcastType === 'poll' ? (
                            <div className="poll-fields">
                                <div className="form-group">
                                    <label>{t('adminUi.pollQuestionWillBeUsedAsTitle')}</label>
                                    <input
                                        type="text"
                                        value={pollQuestion}
                                        onChange={(e) => {
                                            setPollQuestion(e.target.value);
                                            setSubject(e.target.value);
                                        }}
                                        placeholder={t('adminUi.whatQuestionDoYouWantToAsk')}
                                        disabled={loading}
                                        maxLength="200"
                                    />
                                    <span className="char-count">{pollQuestion.length}/200</span>
                                </div>

                                <div className="form-group">
                                    <label>{t('adminUi.pollOptions')}</label>
                                    <div className="poll-options">
                                        {pollOptions.map((option, index) => (
                                            <div key={index} className="poll-option-row">
                                                <input
                                                    type="text"
                                                    value={option}
                                                    onChange={(e) => updatePollOption(index, e.target.value)}
                                                    placeholder={t('adminUi.option', { p1: index + 1 })}
                                                    disabled={loading}
                                                    maxLength="100"
                                                />
                                                {pollOptions.length > 2 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removePollOption(index)}
                                                        className="remove-option-btn"
                                                        disabled={loading}
                                                    >
                                                        ❌
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                        {pollOptions.length < 10 && (
                                            <button
                                                type="button"
                                                onClick={addPollOption}
                                                className="add-option-btn"
                                                disabled={loading}
                                            >
                                                {t('adminUi.addOption')}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>{t('adminUi.pollSettings')}</label>
                                    <div className="poll-settings">
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={allowMultipleChoices}
                                                onChange={(e) => setAllowMultipleChoices(e.target.checked)}
                                                disabled={loading}
                                            />
                                            <span>{t('adminUi.allowMultipleChoices')}</span>
                                        </label>
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={allowUserSuggestions}
                                                onChange={(e) => setAllowUserSuggestions(e.target.checked)}
                                                disabled={loading}
                                            />
                                            <span>{t('adminUi.allowUsersToAddOptions')}</span>
                                        </label>
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={isAnonymous}
                                                onChange={(e) => setIsAnonymous(e.target.checked)}
                                                disabled={loading}
                                            />
                                            <span>{t('adminUi.anonymousVoting')}</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>{t('adminUi.pollEndDateTimeOptional')}</label>
                                    <input
                                        type="datetime-local"
                                        value={pollEndsAt}
                                        onChange={(e) => setPollEndsAt(e.target.value)}
                                        min={new Date().toISOString().slice(0, 16)}
                                        disabled={loading}
                                    />
                                    <small>{t('adminUi.leaveEmptyForPollsThatDonT')}</small>
                                </div>
                            </div>
                        ) : !isReadyMade && (
                            <>
                                {/* Regular Message Field */}
                                <div className="form-group">
                                    <label>{t('adminUi.message')}</label>
                                    <div className="format-toolbar">
                                        <button
                                            type="button"
                                            className="format-btn"
                                            onClick={() => applyMessageFormat('**')}
                                            disabled={loading}
                                            title={t('adminUi.bold')}
                                        >
                                            <strong>B</strong>
                                        </button>
                                        <button
                                            type="button"
                                            className="format-btn"
                                            onClick={() => applyMessageFormat('*')}
                                            disabled={loading}
                                            title={t('adminUi.italic')}
                                        >
                                            <em>I</em>
                                        </button>
                                    </div>
                                    <textarea
                                        ref={messageTextareaRef}
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder={t('adminUi.yourAnnouncementMessage')}
                                        disabled={loading}
                                        rows="6"
                                        maxLength="20000"
                                    />
                                    <span className="char-count">{message.length}/20000</span>
                                    <small>{t('adminUi.selectTextAndClickBIOr')}</small>
                                </div>
                            </>
                        )}

                        {!isNotice && (
                        <div className="form-group schedule-toggle">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={scheduleEnabled}
                                    onChange={(e) => setScheduleEnabled(e.target.checked)}
                                    disabled={loading}
                                />
                                <span>{t('adminUi.scheduleForLater')}</span>
                            </label>
                        </div>
                        )}

                        {scheduleEnabled && !isNotice && (
                            <div className="schedule-fields">
                                <div className="form-group">
                                    <label>{t('adminUi.date')}</label>
                                    <DatePicker
                                        value={scheduledDate}
                                        onChange={(e) => setScheduledDate(e.target.value)}
                                        minDate={new Date()}
                                        disabled={loading}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>{t('adminUi.time')}</label>
                                    <input
                                        type="time"
                                        value={scheduledTime}
                                        onChange={(e) => setScheduledTime(e.target.value)}
                                        disabled={loading}
                                    />
                                </div>
                                <p className="schedule-note">
                                    {t('adminUi.broadcastWillBeSentAutomaticallyAtThe')}
                                </p>
                            </div>
                        )}

                        <div className="form-group schedule-toggle">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={testMode}
                                    onChange={(e) => setTestMode(e.target.checked)}
                                    disabled={loading}
                                />
                                <span>{t('adminUi.testModeSendToSpecificUsersOnly')}</span>
                            </label>
                        </div>

                        {testMode && (
                            <div className="form-group">
                                <label>{t('adminUi.targetCtuIdsCommaSeparated')}</label>
                                <input
                                    type="text"
                                    value={testUserIds}
                                    onChange={(e) => setTestUserIds(e.target.value)}
                                    placeholder={t('adminUi.eGCtu1Ctu2Ctu3')}
                                    disabled={loading}
                                />
                                <small>{t('adminUi.onlyTheseUsersWillReceiveTheBroadcast')}</small>
                            </div>
                        )}

                        <button type="submit" className="btn-send" disabled={loading}>
                            {loading ? t('adminUi.sending') : testMode ? t('adminUi.sendTestBroadcast') : scheduleEnabled && !isNotice ? t('adminUi.scheduleBroadcast') : t('adminUi.sendNow')}
                        </button>
                    </form>
                </div>
            )}

            {/* History View */}
            {activeView === 'history' && (
                <div className="history-view">
                    <div className="history-header">
                        <h4>{t('adminUi.broadcastHistory')}</h4>
                        <button onClick={fetchBroadcastHistory} disabled={loading}>
                            {t('adminUi.refresh2')}
                        </button>
                    </div>

                    {loading ? (
                        <div className="loading">{t('adminUi.loadingHistory')}</div>
                    ) : broadcasts.length === 0 ? (
                        <div className="no-results">{t('adminUi.noBroadcastsSentYet')}</div>
                    ) : (
                        <div className="broadcasts-list">
                            {broadcasts.map((broadcast, idx) => (
                                <div key={idx} className="broadcast-card">
                                    <div className="broadcast-header">
                                        <strong>{broadcast.details?.title || t('adminUi.broadcast')}</strong>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span className="broadcast-date">
                                                {new Date(broadcast.createdAt).toLocaleString(getDateLocale())}
                                            </span>
                                            <button 
                                                onClick={() => handleDeleteBroadcast(broadcast._id)}
                                                className="delete-broadcast-btn"
                                                title={t('adminUi.deleteBroadcast')}
                                                style={{
                                                    background: '#ef4444',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    padding: '4px 8px',
                                                    cursor: 'pointer',
                                                    fontSize: '12px',
                                                    fontWeight: '500'
                                                }}
                                                onMouseOver={(e) => e.target.style.background = '#dc2626'}
                                                onMouseOut={(e) => e.target.style.background = '#ef4444'}
                                            >
                                                {t('adminUi.delete2')}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="broadcast-meta">
                                        <span>{t('adminUi.by')} {broadcast.moderatorEmail}</span>
                                        <span>{t('adminUi.recipients')} {broadcast.details?.recipientCount || 0}</span>
                                        <span>{t('adminUi.type')} {broadcast.details?.type || 'info'}</span>
                                        {broadcast.details?.scheduled && (
                                            <span>{t('adminUi.scheduled')} {new Date(broadcast.details.scheduledFor).toLocaleString(getDateLocale())}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {total > 20 && (
                        <div className="pagination-info">
                            {t('adminUi.showing20OfBroadcasts', { p1: total })}
                        </div>
                    )}
                </div>
            )}

            {/* Poll Results View */}
            {activeView === 'poll-results' && (
                <div className="poll-results-view">
                    <div className="info-card">
                        <h4>{t('adminUi.pollResults2')}</h4>
                        <p>{t('adminUi.viewAllPollBroadcastsAndTheirVoting')}</p>
                    </div>

                    {loading ? (
                        <div className="loading">{t('adminUi.loadingPollResults')}</div>
                    ) : pollResults.length === 0 ? (
                        <div className="no-data">{t('adminUi.noPollsFound')}</div>
                    ) : (
                        <div className="polls-list">
                            {pollResults.map((poll, idx) => {
                                const totalVotes = poll.pollOptions?.reduce((sum, opt) => sum + (opt.votes || 0), 0) || 0;
                                const hasEnded = poll.pollEndsAt && new Date() > new Date(poll.pollEndsAt);
                                
                                return (
                                    <div key={idx} className="poll-result-card">
                                        <div className="poll-header">
                                            <strong>{poll.pollQuestion || poll.title}</strong>
                                            <span className="poll-date">
                                                {new Date(poll.createdAt).toLocaleString(getDateLocale())}
                                            </span>
                                        </div>
                                        
                                        <div className="poll-options-results">
                                            <span>{t('adminUi.totalVotes')} {totalVotes}</span>
                                            <span>{t('adminUi.type')} {poll.allowMultipleChoices ? t('adminUi.multipleChoice') : t('adminUi.singleChoice')}</span>
                                            {poll.pollEndsAt && (
                                                <span className={hasEnded ? 'ended' : 'active'}>
                                                    {hasEnded ? t('adminUi.ended') : t('adminUi.active')} - {new Date(poll.pollEndsAt).toLocaleString(getDateLocale())}
                                                </span>
                                            )}
                                        </div>

                                        <div className="poll-options-results">
                                            {poll.pollOptions?.map((option, optIdx) => {
                                                const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
                                                
                                                return (
                                                    <div key={optIdx} className="poll-option-result">
                                                        <div className="option-header">
                                                            <span className="option-text">{option.text}</span>
                                                            <span className="option-stats">
                                                                {t('adminUi.votes', { count: option.votes || 0, p2: percentage })}
                                                            </span>
                                                        </div>
                                                        <div className="option-bar-container">
                                                            <div 
                                                                className="option-bar"
                                                                style={{ width: `${percentage}%` }}
                                                            />
                                                        </div>
                                                        {!poll.isAnonymous && option.voterDetails && option.voterDetails.length > 0 && (
                                                            <div className="voters-list">
                                                                <small>{t('adminUi.votedBy')} {option.voterDetails.map((v, i) => (
                                                                    <span key={i}>{v.id_public ? `${v.displayName} (${v.id_public})` : v.displayName}{i < option.voterDetails.length - 1 ? ', ' : ''}</span>
                                                                ))}</small>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Direct Message View */}
            {activeView === 'direct' && (
                <div className="direct-message-view">
                    <div className="info-card">
                        <h4>{t('adminUi.sendDirectMessage')}</h4>
                        <p>{t('adminUi.sendADirectMessageToASpecific')}</p>
                    </div>

                    <form onSubmit={handleSendDirectMessage} className="direct-message-form">
                        <div className="form-group">
                            <label>{t('adminUi.userCtuid')}</label>
                            <input
                                type="text"
                                value={targetUserId}
                                onChange={(e) => setTargetUserId(e.target.value.toUpperCase())}
                                placeholder={t('adminUi.eGCtA1b2c3')}
                                disabled={loading}
                            />
                            <small>{t('adminUi.theUserSPublicCtuidFoundIn')}</small>
                        </div>

                        <div className="form-group">
                            <label>{t('adminUi.message')}</label>
                            <textarea
                                value={directMessage}
                                onChange={(e) => setDirectMessage(e.target.value)}
                                placeholder={t('adminUi.yourMessageToTheUser')}
                                disabled={loading}
                                rows="6"
                                maxLength="1000"
                            />
                            <span className="char-count">{directMessage.length}/1000</span>
                        </div>

                        <button type="submit" className="btn-send" disabled={loading}>
                            {loading ? t('adminUi.sending') : t('adminUi.sendMessage')}
                        </button>
                    </form>
                </div>
            )}

            {/* Moderator Conversations View */}
            {activeView === 'mod-conversations' && (
                <div className="mod-conversations-view">
                    {!selectedModConversation ? (
                        <>
                            <div className="info-card">
                                <h4>{t('adminUi.moderatorMessageConversations')}</h4>
                                <p>{t('adminUi.viewAndManageAllConversationsInitiatedBy')}</p>
                                <div className="conversation-controls">
                                    <button 
                                        className="btn-refresh"
                                        onClick={() => fetchModConversations()}
                                        disabled={loading}
                                        title={t('adminUi.refreshConversationsAutoRefreshesEvery5Seconds')}
                                    >
                                        {t('adminUi.refresh2')}
                                    </button>
                                </div>
                            </div>

                            {loading ? (
                                <div className="loading">{t('adminUi.loadingConversations')}</div>
                            ) : modConversations.length === 0 ? (
                                <div className="no-results">{t('adminUi.noModeratorConversationsYet')}</div>
                            ) : (
                                <div className="conversations-list">
                                    {modConversations.map((conv) => (
                                        <div key={conv._id} className="conversation-card">
                                            <div className="conversation-header">
                                                <div className="conversation-user">
                                                    <strong>{conv.otherUser?.breederName || conv.otherUser?.personalName || t('adminUi.user', { p1: conv.otherUserId })}</strong>
                                                    <span className="user-id">{conv.otherUserId}</span>
                                                </div>
                                                <span className="last-message-date">
                                                    {new Date(conv.lastMessageAt).toLocaleString(getDateLocale())}
                                                </span>
                                            </div>
                                            <div className="conversation-details">
                                                <div className="last-message">
                                                    {conv.lastMessage?.substring(0, 100)}
                                                    {conv.lastMessage?.length > 100 ? '...' : ''}
                                                </div>
                                                <div className="conversation-meta">
                                                    <span>{t('adminUi.messages')} {conv.messageCount || 0}</span>
                                                    {conv.initiatedBy && (
                                                        <span className="initiated-by">{t('adminUi.startedBy')} {conv.initiatedBy}</span>
                                                    )}
                                                    {conv.unreadByUser > 0 ? (
                                                        <span style={{ background: '#dc2626', color: '#fff', borderRadius: '9999px', padding: '1px 8px', fontSize: '11px', fontWeight: 700 }}>
                                                            {t('adminUi.unreadByUser', { p1: conv.unreadByUser })}
                                                        </span>
                                                    ) : conv.lastSenderIsUser ? (
                                                        <span style={{ background: '#16a34a', color: '#fff', borderRadius: '9999px', padding: '1px 8px', fontSize: '11px', fontWeight: 600 }}>
                                                            {t('adminUi.userReplied')}
                                                        </span>
                                                    ) : (
                                                        <span style={{ background: '#6b7280', color: '#fff', borderRadius: '9999px', padding: '1px 8px', fontSize: '11px', fontWeight: 600 }}>
                                                            {t('adminUi.readAwaitingReply')}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="conversation-actions">
                                                <button 
                                                    className="btn-view"
                                                    onClick={() => handleViewModConversation(conv._id, conv.otherUserId)}
                                                >
                                                    {t('adminUi.view')}
                                                </button>
                                                <button 
                                                    className="btn-close"
                                                    onClick={() => handleCloseModConversation(conv._id, conv.otherUserId)}
                                                >
                                                    {t('adminUi.close2')}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="conversation-thread">
                            <div className="thread-header">
                                <button 
                                    className="btn-back"
                                    onClick={() => {
                                        setSelectedModConversation(null);
                                        setConversationMessages([]);
                                        fetchModConversations();
                                    }}
                                >
                                    {t('adminUi.backToConversations')}
                                </button>
                                <div className="thread-info">
                                    <strong>{selectedModConversation.otherUser?.displayName || selectedModConversation.otherUser?.breederName || selectedModConversation.otherUser?.personalName || t('adminUi.user', { p1: selectedModConversation.otherUserId })}</strong>
                                    <span className="user-id">{selectedModConversation.otherUserId}</span>
                                </div>
                                <div className="thread-actions">
                                    <button 
                                        className="btn-refresh"
                                        onClick={() => fetchConversationMessagesQuiet(selectedModConversation.otherUserId)}
                                        disabled={loading}
                                        title={t('adminUi.refreshMessagesAutoRefreshesEvery3Seconds')}
                                    >
                                        🔄
                                    </button>
                                    <button 
                                        className="btn-close-thread"
                                        onClick={() => handleCloseModConversation(selectedModConversation._id, selectedModConversation.otherUserId)}
                                    >
                                        {t('adminUi.closeConversation')}
                                    </button>
                                </div>
                            </div>

                            <div className="messages-container">
                                {conversationMessages.map((msg, idx) => (
                                    <div 
                                        key={msg._id || idx} 
                                        className={`message ${msg.senderId === selectedModConversation.otherUserId ? 'received' : 'sent'}`}
                                    >
                                        <div className="message-content">
                                            <div className="message-text">{msg.message}</div>
                                            <div className="message-meta">
                                                <span className="message-time">
                                                    {new Date(msg.createdAt).toLocaleString(getDateLocale())}
                                                </span>
                                                {msg.sentBy && (
                                                    <span className="sent-by-mod">
                                                        {t('adminUi.internalSentBy', { p1: msg.sentBy })}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={handleSendModMessage} className="reply-form">
                                <textarea
                                    value={newModMessage}
                                    onChange={(e) => setNewModMessage(e.target.value)}
                                    placeholder={t('adminUi.replyAsModerator')}
                                    disabled={loading}
                                    rows="3"
                                    maxLength="1000"
                                />
                                <div className="reply-actions">
                                    <span className="char-count">{newModMessage.length}/1000</span>
                                    <button type="submit" className="btn-send" disabled={loading || !newModMessage.trim()}>
                                        {loading ? t('adminUi.sending') : t('adminUi.sendReply')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
