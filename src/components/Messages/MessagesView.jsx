import { getDateLocale } from '../../utils/dateLocale';
import React, { useState, useEffect, useRef } from 'react';
import { MemberIcon } from '../shared/MemberBadge';
import { useTranslation } from 'react-i18next';
import apiClient from '../../utils/apiClient';
import { X, Loader2, MessageSquare, User, ArrowLeft, Ban, Flag, Trash2, ImagePlus, Maximize2 } from 'lucide-react';
import { DonationBadge, getDonationBadge } from '../../utils/donationUtils';
import { compressImageFile } from '../../utils/imageCompression';
import { readFilesIntoMemory } from '../../utils/pickedFiles';
import InfoButton from '../shared/InfoButton';

// ==================== MESSAGES VIEW ====================
const MessagesView = ({ authToken, API_BASE_URL, onClose, showModalMessage, selectedConversation, setSelectedConversation, userProfile }) => {
    const { t } = useTranslation();
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [selectedImages, setSelectedImages] = useState([]); // Array of File objects pending upload
    const [imagePreviews, setImagePreviews] = useState([]);   // Array of data URLs for preview
    const [uploadingImages, setUploadingImages] = useState(false);
    const [lightboxImage, setLightboxImage] = useState(null); // URL for full-size image overlay
    const messagesEndRef = useRef(null);
    const prevMessageCountRef = useRef(0);
    const prevConversationRef = useRef(null);
    const fileInputRef = useRef(null);
    const MAX_IMAGES_PER_MESSAGE = 4;

    useEffect(() => {
        fetchConversations();
        
        // Poll for new conversations every 5 seconds
        const interval = setInterval(() => {
            fetchConversations();
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (selectedConversation) {
            fetchMessages(selectedConversation.otherUserId);
        }
    }, [selectedConversation]);

    useEffect(() => {
        // Poll for new messages every 3 seconds when a conversation is open
        if (!selectedConversation) return;
        
        const interval = setInterval(() => {
            // Fetching marks messages as read, so not while nobody is looking.
            if (document.visibilityState === 'hidden') return;
            fetchMessages(selectedConversation.otherUserId);
        }, 3000);

        return () => clearInterval(interval);
    }, [selectedConversation]);

    useEffect(() => {
        // Scroll to bottom only when switching conversation or when new messages arrive
        const conversationChanged = prevConversationRef.current !== selectedConversation?.otherUserId;
        const newMessagesArrived = messages.length > prevMessageCountRef.current;
        if (conversationChanged || newMessagesArrived) {
            messagesEndRef.current?.scrollIntoView({ behavior: conversationChanged ? 'auto' : 'smooth' });
        }
        prevMessageCountRef.current = messages.length;
        prevConversationRef.current = selectedConversation?.otherUserId;
    }, [messages, selectedConversation]);

    const fetchConversations = async () => {
        try {
            const response = await apiClient.get(`/messages/conversations`);
            setConversations(response.data || []);
        } catch (error) {
            console.error('Error fetching conversations:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async (otherUserId) => {
        try {
            const response = await apiClient.get(`/messages/conversation/${otherUserId}`);
            setMessages(response.data.messages || []);
        } catch (error) {
            console.error('Error fetching messages:', error);
            showModalMessage && showModalMessage(t('messaging.error'), t('messaging.failedToLoadMessages'));
        }
    };

    // "Read" is shown once, below the last message the other person has seen.
    const lastReadId = messages.reduce((last, msg) => (msg.read && msg.senderId !== selectedConversation?.otherUserId ? msg._id : last), null);

    const getDisplayName = (user) => {
        if (!user) return t('messaging.deletedUser');
        return (user.showBreederName && user.breederName) 
            ? user.breederName 
            : (user.showPersonalName ? user.personalName : t('audit.messages.userId', { id: user.id_public }));
    };

    const handleDeleteMessage = async (messageId) => {
        if (!window.confirm(t('messaging.deleteThisMessage'))) return;
        try {
            await apiClient.delete(`/messages/${messageId}`);
            await fetchMessages(selectedConversation.otherUserId);
        } catch (error) {
            showModalMessage && showModalMessage(t('messaging.error'), t('messaging.failedToDeleteMessage'));
        }
    };

    const handleDeleteConversation = async () => {
        if (!window.confirm(t('messaging.deleteEntireConversationThisCannot'))) return;
        try {
            await apiClient.delete(`/messages/conversation/${selectedConversation.otherUserId}`);
            setSelectedConversation(null);
            await fetchConversations();
            showModalMessage && showModalMessage(t('messaging.success'), t('messaging.conversationDeleted'));
        } catch (error) {
            showModalMessage && showModalMessage(t('messaging.error'), t('messaging.failedToDeleteConversation'));
        }
    };

    const handleBlockUser = async () => {
        if (!window.confirm(t('messaging.blockConfirm', { name: getDisplayName(selectedConversation.otherUser) }))) return;
        try {
            await apiClient.post(`/messages/block/${selectedConversation.otherUserId}`, {});
            setSelectedConversation(null);
            await fetchConversations();
            showModalMessage && showModalMessage(t('messaging.success'), t('messaging.userBlocked'));
        } catch (error) {
            showModalMessage && showModalMessage(t('messaging.error'), t('messaging.failedToBlockUser'));
        }
    };

    const handleReportConversation = async () => {
        const reason = window.prompt(t('audit.messages.whyConversation'));
        if (!reason) return;
        if (reason.length > 1000) {
            showModalMessage && showModalMessage(t('messaging.error'), t('messaging.reportReasonTooLong'));
            return;
        }
        try {
            // Get messages from the last 24 hours
            const twentyFourHoursAgo = Date.now() - (24 * 60 * 60 * 1000);
            const recentMessages = messages
                .filter(msg => new Date(msg.createdAt).getTime() > twentyFourHoursAgo)
                .map(msg => ({
                    messageId: msg._id,
                    senderId: msg.senderId,
                    message: msg.message,
                    createdAt: msg.createdAt
                }));
            
            await apiClient.post(`/reports/message`, {
                conversationUserId: selectedConversation.otherUserId,
                reportedUserId: selectedConversation.otherUserId,
                reason: reason.trim(),
                recentMessages: recentMessages
            });
            showModalMessage && showModalMessage(t('messaging.success'), t('messaging.reportSubmittedToSupportTeam'));
        } catch (error) {
            showModalMessage && showModalMessage(t('messaging.error'), t('messaging.failedToSubmitReport'));
        }
    };

    const handleReportMessage = async (messageId, messageContent) => {
        const reason = window.prompt(t('audit.messages.whyMessage', { message: `${messageContent.substring(0, 100)}${messageContent.length > 100 ? '...' : ''}` }));
        if (!reason) return;
        if (reason.length > 1000) {
            showModalMessage && showModalMessage(t('messaging.error'), t('messaging.reportReasonTooLong'));
            return;
        }
        try {
            await apiClient.post(`/reports/message`, {
                messageId: messageId,
                reportedUserId: selectedConversation.otherUserId,
                reason: reason.trim()
            });
            showModalMessage && showModalMessage(t('messaging.success'), t('messaging.messageReportedToSupportTeam'));
        } catch (error) {
            showModalMessage && showModalMessage(t('messaging.error'), t('messaging.failedToSubmitReport'));
        }
    };

    // Image selection handler
    const handleImageSelect = async (e) => {
        const rawFiles = Array.from(e.target.files || []);
        if (!rawFiles.length) return;

        const remaining = MAX_IMAGES_PER_MESSAGE - selectedImages.length;
        if (rawFiles.length > remaining) {
            showModalMessage && showModalMessage(t('messaging.info'), t('audit.messages.maxImages', { count: MAX_IMAGES_PER_MESSAGE }));
        }

        const newFiles = await readFilesIntoMemory(rawFiles.slice(0, remaining));
        
        // Generate preview URLs
        const newPreviews = newFiles.map(file => URL.createObjectURL(file));
        
        setSelectedImages(prev => [...prev, ...newFiles]);
        setImagePreviews(prev => [...prev, ...newPreviews]);
        
        // Reset file input so same file can be re-selected
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // Remove a selected image from the pending list
    const handleRemoveImage = (index) => {
        setImagePreviews(prev => {
            // Revoke the blob URL to free memory
            URL.revokeObjectURL(prev[index]);
            return prev.filter((_, i) => i !== index);
        });
        setSelectedImages(prev => prev.filter((_, i) => i !== index));
    };

    // Upload a single image file to the server, returns the URL
    const uploadImage = async (file) => {
        const compressedBlob = await compressImageFile(file, { maxWidth: 1200, maxHeight: 1200, quality: 0.8 });
        const formData = new FormData();
        formData.append('file', compressedBlob, file.name);
        const uploadRes = await apiClient.post(`/upload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return uploadRes.data.url;
    };

    // Updated send handler that supports images
    const handleSendMessage = async (e) => {
        e.preventDefault();
        const hasText = newMessage.trim().length > 0;
        const hasImages = selectedImages.length > 0;
        if ((!hasText && !hasImages) || !selectedConversation) return;

        setSending(true);
        setUploadingImages(hasImages);
        try {
            let imageUrls = [];
            if (hasImages) {
                // Upload each image sequentially
                for (const file of selectedImages) {
                    const url = await uploadImage(file);
                    imageUrls.push(url);
                }
            }

            const payload = {
                receiverId: selectedConversation.otherUserId,
                message: newMessage.trim(),
                images: imageUrls
            };

            await apiClient.post(`/messages/send`, payload);
            
            // Clean up previews
            imagePreviews.forEach(url => URL.revokeObjectURL(url));
            setNewMessage('');
            setSelectedImages([]);
            setImagePreviews([]);
            await fetchMessages(selectedConversation.otherUserId);
            await fetchConversations();
        } catch (error) {
            console.error('Error sending message:', error);
            showModalMessage && showModalMessage(t('messaging.error'), error.response?.data?.error || t('messaging.failedToSendMessage'));
        } finally {
            setSending(false);
            setUploadingImages(false);
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);
        
        if (diffInHours < 24) {
            return date.toLocaleTimeString(getDateLocale(), { hour: 'numeric', minute: '2-digit' });
        } else if (diffInHours < 168) { // Less than a week
            return date.toLocaleDateString(getDateLocale(), { weekday: 'short', hour: 'numeric', minute: '2-digit' });
        } else {
            return date.toLocaleDateString(getDateLocale(), { month: 'short', day: 'numeric' });
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] sm:h-[600px] flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center p-2 sm:p-4 border-b dark:border-dark-text">
                    <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-dark-text flex items-center gap-1 sm:gap-2">
                        <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 dark:text-dark-info-blue" />
                        {t('messaging.messages')}
                        <InfoButton title={t('messaging.messages')} lessonId="messages-overview">
                            <p>{t('messaging.directMessageOtherBreedersYou')}</p>
                        </InfoButton>
                    </h2>
                    <button onClick={onClose} className="text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text transition p-1">
                        <X className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Conversations List - Hidden on mobile when conversation selected */}
                    <div className={`${selectedConversation ? 'hidden sm:flex' : 'flex'} sm:w-1/3 w-full border-r dark:border-dark-text overflow-y-auto flex-col`}>
                        {loading ? (
                            <div className="flex items-center justify-center h-full">
                                <Loader2 className="animate-spin text-gray-400 dark:text-dark-text-muted w-6 h-6 sm:w-8 sm:h-8" />
                            </div>
                        ) : conversations.length === 0 ? (
                            <div className="p-3 sm:p-4 text-center text-gray-500 dark:text-dark-text-muted">
                                <MessageSquare className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 text-gray-300 dark:text-dark-text-muted" />
                                <p className="text-sm sm:text-base">{t('messaging.noConversationsYet')}</p>
                            </div>
                        ) : (
                            conversations.map(conv => (
                                <div
                                    key={conv.conversationId}
                                    onClick={() => setSelectedConversation(conv)}
                                    className={`p-2 sm:p-4 border-b dark:border-dark-text cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-surface-hover transition ${
                                        selectedConversation?.conversationId === conv.conversationId ? 'bg-blue-50 dark:bg-dark-info-blue/20' : ''
                                    }`}
                                >
                                    <div className="flex items-center gap-2 sm:gap-3">
                                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 dark:bg-dark-surface rounded-full overflow-hidden flex-shrink-0">
                                            {conv.otherUser?.profileImage ? (
                                                <img src={conv.otherUser.profileImage} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-dark-text-muted">
                                                    <User size={20} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-baseline">
                                                <p className="font-semibold text-sm truncate flex items-center gap-1 text-gray-900 dark:text-dark-text">
                                                    <span className="truncate"><MemberIcon user={conv.otherUser} />{getDisplayName(conv.otherUser)}</span>
                                                    <DonationBadge badge={getDonationBadge(conv.otherUser)} size="xs" />
                                                </p>
                                                {conv.unreadCount > 0 && (
                                                    <span className="bg-purple-600 dark:bg-dark-accent-purple text-white text-xs rounded-full px-2 py-0.5 ml-2">
                                                        {conv.unreadCount}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500 dark:text-dark-text-secondary truncate">{conv.lastMessage}</p>
                                            <p className="text-xs text-gray-400 dark:text-dark-text-muted">{formatTime(conv.lastMessageDate)}</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Messages Thread */}
                    <div className="flex-1 min-w-0 flex flex-col">
                        {!selectedConversation ? (
                            <div className="flex items-center justify-center h-full text-gray-400 dark:text-dark-text-muted px-4">
                                <div className="text-center">
                                    <MessageSquare size={64} className="mx-auto mb-4 text-gray-200 dark:text-dark-text-muted" />
                                    <p>{t('messaging.selectAConversationToView')}</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Conversation Header */}
                                <div className="p-4 border-b dark:border-dark-text bg-gray-50 dark:bg-dark-surface/20">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => setSelectedConversation(null)}
                                                className="sm:hidden text-gray-600 dark:text-dark-text-secondary hover:text-gray-800 dark:hover:text-dark-text transition"
                                            >
                                                <ArrowLeft size={20} />
                                            </button>
                                            <div className="w-10 h-10 bg-gray-200 dark:bg-dark-surface rounded-full overflow-hidden">
                                                {selectedConversation.otherUser?.profileImage ? (
                                                    <img src={selectedConversation.otherUser.profileImage} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-dark-text-muted">
                                                        <User size={20} />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-semibold flex items-center gap-2 text-gray-900 dark:text-dark-text">
                                                    <span><MemberIcon user={selectedConversation.otherUser} />{getDisplayName(selectedConversation.otherUser)}</span>
                                                    <DonationBadge badge={getDonationBadge(selectedConversation.otherUser)} size="xs" />
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-dark-text-secondary">{selectedConversation.otherUser?.id_public}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            {selectedConversation.otherUser && <button
                                                onClick={handleBlockUser}
                                                className="p-2 text-gray-600 dark:text-dark-text-secondary hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition"
                                                title={t('messaging.blockUser')}
                                            >
                                                <Ban size={18} />
                                            </button>}
                                            <button
                                                onClick={handleReportConversation}
                                                className="p-2 text-gray-600 dark:text-dark-text-secondary hover:bg-orange-100 dark:hover:bg-orange-900/30 hover:text-orange-600 dark:hover:text-orange-400 rounded-lg transition"
                                                title={t('messaging.reportConversation')}
                                            >
                                                <Flag size={18} />
                                            </button>
                                            <button
                                                onClick={handleDeleteConversation}
                                                className="p-2 text-gray-600 dark:text-dark-text-secondary hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition"
                                                title={t('messaging.deleteConversation')}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Messages */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {messages.length === 0 ? (
                                        <div className="flex items-center justify-center h-full text-gray-400 dark:text-dark-text-muted">
                                            <p>{t('messaging.noMessagesYetStartThe')}</p>
                                        </div>
                                    ) : (
                                        messages.map(msg => {
                                            const isSentByMe = msg.senderId.toString() === selectedConversation.otherUserId ? false : true;
                                            const hasImages = msg.images && msg.images.length > 0;
                                            return (
                                                <div key={msg._id} className={`flex flex-col ${isSentByMe ? 'items-end' : 'items-start'} group`}>
                                                    <div className={`max-w-[70%] rounded-lg px-4 py-2 ${
                                                        isSentByMe 
                                                            ? 'bg-blue-500 dark:bg-dark-info-blue text-white' 
                                                            : 'bg-gray-200 dark:bg-dark-surface text-gray-800 dark:text-dark-text'
                                                    }`}>
                                                        {/* Images */}
                                                        {hasImages && (
                                                            <div className={`grid gap-1 mb-1 ${
                                                                msg.images.length === 1 ? 'grid-cols-1' :
                                                                msg.images.length === 2 ? 'grid-cols-2' :
                                                                'grid-cols-2'
                                                            }`}>
                                                                {msg.images.map((imgUrl, idx) => (
                                                                    <div
                                                                        key={idx}
                                                                        className="relative rounded-md overflow-hidden cursor-pointer group/img"
                                                                        onClick={() => setLightboxImage(imgUrl)}
                                                                    >
                                                                        <img
                                                                            src={imgUrl}
                                                                            alt={t('messaging.messageImage')}
                                                                            className="w-full h-24 sm:h-32 object-cover hover:opacity-90 transition"
                                                                            loading="lazy"
                                                                        />
                                                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition bg-black bg-opacity-30">
                                                                            <Maximize2 size={20} className="text-white" />
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                        {msg.message && (
                                                            <p className="text-sm whitespace-pre-wrap break-words">{msg.message}</p>
                                                        )}
                                                        <div className="flex items-center justify-between gap-2 mt-1">
                                                            <p className={`text-xs ${isSentByMe ? 'text-blue-100' : 'text-gray-500 dark:text-dark-text-secondary'}`}>
                                                                {formatTime(msg.createdAt)}
                                                            </p>
                                                            {isSentByMe ? (
                                                                <button
                                                                    onClick={() => handleDeleteMessage(msg._id)}
                                                                    className="opacity-0 group-hover:opacity-100 transition p-1 hover:bg-white hover:bg-opacity-20 rounded"
                                                                    title={t('messaging.deleteMessage')}
                                                                >
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    onClick={() => handleReportMessage(msg._id, msg.message || t('audit.messages.image'))}
                                                                    className="opacity-0 group-hover:opacity-100 transition p-1 hover:bg-gray-300 dark:hover:bg-dark-surface-hover rounded"
                                                                    title={t('messaging.reportMessage')}
                                                                >
                                                                    <Flag size={14} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {msg._id === lastReadId && (
                                                        <p className="text-xs text-gray-500 dark:text-dark-text-muted mt-0.5">{t('messaging.read')}</p>
                                                    )}
                                                </div>
                                            );
                                        })
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Send Message Form */}
                                <form onSubmit={handleSendMessage} className="p-4 border-t dark:border-dark-text bg-gray-50 dark:bg-dark-surface/20">
                                    {userProfile?.allowMessages === false ? (
                                        <div className="text-center py-2 text-sm text-gray-500 dark:text-dark-text-muted">
                                            {t('messaging.youHaveDisabledMessagesEnable')}
                                        </div>
                                    ) : !selectedConversation.otherUser ? (
                                        <div className="text-center py-2 text-sm text-gray-500 dark:text-dark-text-muted">
                                            {t('messaging.accountNoLongerExists')}
                                        </div>
                                    ) : selectedConversation.otherUser.allowMessages === false ? (
                                        <div className="text-center py-2 text-sm text-gray-500 dark:text-dark-text-muted">
                                            {t('messaging.thisUserHasDisabledMessages')}
                                        </div>
                                    ) : (
                                        <>
                                            {/* Image previews area */}
                                            {imagePreviews.length > 0 && (
                                                <div className="flex gap-2 mb-2 flex-wrap">
                                                    {imagePreviews.map((preview, idx) => (
                                                        <div key={idx} className="relative group/preview">
                                                            <img
                                                                src={preview}
                                                                alt={t('audit.messages.preview', { n: idx + 1 })}
                                                                className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-gray-300 dark:border-dark-text"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveImage(idx)}
                                                                className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 transition opacity-0 group-hover/preview:opacity-100"
                                                            >
                                                                <X size={12} />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="flex gap-2 items-center">
                                                {/* Hidden file input */}
                                                <input
                                                    type="file"
                                                    ref={fileInputRef}
                                                    onChange={handleImageSelect}
                                                    accept="image/png,image/jpeg,image/jpg,image/webp"
                                                    multiple
                                                    className="hidden"
                                                />
                                                <input
                                                    type="text"
                                                    value={newMessage}
                                                    onChange={(e) => setNewMessage(e.target.value)}
                                                    placeholder={t('messaging.typeAMessage')}
                                                    className="flex-1 min-w-0 px-4 py-2 border border-gray-300 dark:border-dark-text rounded-lg bg-white dark:bg-dark-card-bg dark:text-dark-text dark:placeholder-dark-text-muted focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    disabled={sending}
                                                />
                                                {/* Image picker button next to send */}
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    disabled={sending || selectedImages.length >= MAX_IMAGES_PER_MESSAGE}
                                                    className="p-2 text-gray-500 dark:text-dark-text-muted hover:text-blue-500 dark:hover:text-dark-info-blue hover:bg-blue-50 dark:hover:bg-dark-info-blue/20 rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
                                                    title={t('messaging.attachImages')}
                                                >
                                                    <ImagePlus size={20} />
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={sending || (!newMessage.trim() && selectedImages.length === 0)}
                                                    className="bg-blue-500 dark:bg-dark-info-blue text-white px-3 sm:px-6 py-2 rounded-lg hover:bg-blue-600 dark:hover:bg-dark-info-blue-hover transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                                >
                                                    {sending ? (
                                                        <>
                                                            <Loader2 className="animate-spin" size={16} />
                                                            {uploadingImages ? t('audit.messages.uploading') : t('audit.messages.sending')}
                                                        </>
                                                    ) : (
                                                        t('audit.messages.send')
                                                    )}
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Lightbox for full-size image viewing */}
            {lightboxImage && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[100] p-4"
                    onClick={() => setLightboxImage(null)}
                >
                    <button
                        onClick={() => setLightboxImage(null)}
                        className="absolute top-4 right-4 text-white hover:text-gray-300 transition z-10"
                    >
                        <X size={32} />
                    </button>
                    <img
                        src={lightboxImage}
                        alt={t('messaging.fullSize')}
                        className="max-w-full max-h-full object-contain rounded-lg"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </div>
    );
};

export { MessagesView };
