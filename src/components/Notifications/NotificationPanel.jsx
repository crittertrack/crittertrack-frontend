import { getDateLocale } from '../../utils/dateLocale';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../utils/apiClient';
import {
    AlertCircle, AlertTriangle, Baby, Bell, Check, CheckCircle, ChevronDown, ChevronUp,
    Loader2, PawPrint, Shield, Sparkles, Trash2, Trophy, X, XCircle
} from 'lucide-react';
import { formatDate } from '../../utils/dateFormatter';
import { notificationText, notificationStatusLabel } from '../../utils/notificationText';
import InfoButton from '../shared/InfoButton';

const NotificationPanel = ({ authToken, API_BASE_URL, onClose, showModalMessage, onNotificationChange, onViewAnimal }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);

    useEffect(() => {
        fetchNotifications();
    }, []);

    useEffect(() => {
        const handleAnimalUpdated = (e) => {
            const updated = e.detail;
            if (!updated?.id_public) return;

            setNotifications(prev => {
                let changed = false;
                const next = prev.map(notification => {
                    const matchesAnimal =
                        notification.animalId_public === updated.id_public ||
                        notification.targetAnimalId_public === updated.id_public;

                    if (!matchesAnimal) return notification;

                    const patch = {};
                    if (updated.name !== undefined) patch.animalName = updated.name;
                    if (updated.prefix !== undefined) patch.animalPrefix = updated.prefix || '';
                    if (updated.imageUrl !== undefined || updated.photoUrl !== undefined) {
                        patch.animalImageUrl = updated.imageUrl || updated.photoUrl || notification.animalImageUrl;
                    }

                    if (Object.keys(patch).length === 0) return notification;
                    changed = true;
                    return { ...notification, ...patch };
                });

                return changed ? next : prev;
            });
        };

        window.addEventListener('animal-updated', handleAnimalUpdated);
        return () => window.removeEventListener('animal-updated', handleAnimalUpdated);
    }, []);

    const fetchNotifications = async () => {
        try {
            console.log('[Notifications] Fetching from:', `/notifications`);
            const response = await apiClient.get(`/notifications`);
            console.log('[Notifications] Received:', response.data);
            
            // Fetch missing animal images for notifications that don't have them
            const notificationsWithImages = await Promise.all(
                (response.data || []).map(async (notification) => {
                    // If animalImageUrl is missing, try to fetch the animal details
                    if (!notification.animalImageUrl && notification.animalId_public) {
                        try {
                            const animalRes = await apiClient.get(`/public/global/animals?id_public=${notification.animalId_public}`);
                            if (animalRes.data?.length > 0) {
                                notification.animalImageUrl = animalRes.data[0].imageUrl || '';
                            }
                        } catch (err) {
                            console.warn('Failed to fetch image for animal:', notification.animalId_public, err);
                        }
                    }
                    return notification;
                })
            );
            
            setNotifications(notificationsWithImages || []);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleReject = async (notificationId) => {
        setProcessing(notificationId);
        try {
            await apiClient.post(`/notifications/${notificationId}/reject`, {});
            showModalMessage(t('messaging.rejected'), t('messaging.requestRejectedAndLinkRemoved'));
            fetchNotifications();
            if (onNotificationChange) onNotificationChange();
            // Reject clears breederId_public/sireId_public/damId_public on the animal
            // bust cached animal lists/open modals so they stop showing the stale assignment.
            window.dispatchEvent(new Event('animals-changed'));
        } catch (error) {
            console.error('Error rejecting notification:', error);
            showModalMessage(t('messaging.error'), t('messaging.failedToRejectRequest'));
        } finally {
            setProcessing(null);
        }
    };

    const handleAcceptTransfer = async (transferId) => {
        setProcessing(transferId);
        try {
            await apiClient.post(`/transfers/${transferId}/accept`, {});
            showModalMessage(t('messaging.success'), t('messaging.transferAcceptedAnimalHasBeen'));
            fetchNotifications();
            if (onNotificationChange) onNotificationChange();
            window.dispatchEvent(new Event('animals-changed'));
        } catch (error) {
            console.error('Error accepting transfer:', error);
            showModalMessage(t('messaging.error'), error.response?.data?.message || t('messaging.failedToAcceptTransfer'));
        } finally {
            setProcessing(null);
        }
    };

    const handleDeclineTransfer = async (transferId) => {
        setProcessing(transferId);
        try {
            await apiClient.post(`/transfers/${transferId}/decline`, {});
            showModalMessage(t('messaging.declined'), t('messaging.transferDeclined'));
            fetchNotifications();
            if (onNotificationChange) onNotificationChange();
            window.dispatchEvent(new Event('animals-changed'));
        } catch (error) {
            console.error('Error declining transfer:', error);
            showModalMessage(t('messaging.error'), t('messaging.failedToDeclineTransfer'));
        } finally {
            setProcessing(null);
        }
    };

    const handleDelete = async (notificationId) => {
        try {
            console.log('[handleDelete] Deleting notification:', notificationId);
            await apiClient.delete(`/notifications/${notificationId}`);
            
            // Wait for the backend to process before refreshing
            await fetchNotifications();
            
            if (onNotificationChange) {
                console.log('[handleDelete] Calling onNotificationChange');
                // Small delay to ensure backend count is updated
                setTimeout(() => onNotificationChange(), 100);
            }
        } catch (error) {
            console.error('Error deleting notification:', error);
        }
    };

    const handleApprove = async (notificationId) => {
        setProcessing(notificationId);
        try {
            await apiClient.post(`/notifications/${notificationId}/approve`, {});
            fetchNotifications();
            if (onNotificationChange) onNotificationChange();
        } catch (error) {
            console.error('Error acknowledging notification:', error);
            showModalMessage(t('messaging.error'), t('messaging.failedToAcknowledgeNotification'));
        } finally {
            setProcessing(null);
        }
    };

    const pendingNotifications = notifications.filter(n => 
        n.status === 'pending' && 
        n.type !== 'broadcast' && 
        n.type !== 'announcement' &&
        n.type !== 'moderator_message'
    );
    const otherNotifications = notifications.filter(n => 
        n.status !== 'pending' && 
        n.type !== 'broadcast' && 
        n.type !== 'announcement'
    );

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center border-b dark:border-dark-text p-4">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-dark-text flex items-center gap-2">
                        {t('messaging.notifications')}
                        <InfoButton title={t('messaging.notifications')} lessonId="notifications-overview">
                            <p>{t('messaging.transferRequestsLinkRequestsAnd')}</p>
                        </InfoButton>
                    </h3>
                    <button onClick={onClose} className="text-gray-500 dark:text-dark-text-muted hover:text-gray-800 dark:hover:text-dark-text">
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto p-4 space-y-4">
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="animate-spin dark:text-dark-text-muted" size={32} />
                        </div>
                    ) : notifications.length === 0 ? (
                        <p className="text-center text-gray-500 dark:text-dark-text-muted py-8">{t('messaging.noNotifications')}</p>
                    ) : (
                        <>
                            {pendingNotifications.length > 0 && (
                                <div>
                                    <h4 className="font-bold text-gray-700 dark:text-dark-text-secondary mb-2">{t('messaging.pendingRequests')}</h4>
                                    {pendingNotifications.map(notification => (
                                        <div key={notification._id} className={`border rounded-lg p-4 mb-2 ${
                                            notification.type === 'content_edited' 
                                                ? 'bg-orange-100 border-orange-400' 
                                                : notification.type === 'litter_assignment'
                                                ? 'bg-green-50 border-green-300'
                                                : notification.type === 'mating_reminder'
                                                ? 'bg-indigo-50 border-indigo-300'
                                                : !notification.read ? 'bg-primary/20 border-primary' : 'bg-white'
                                        }`}>
                                            {/* Moderation Notice Header */}
                                            {notification.type === 'content_edited' && (
                                                <div className="flex items-center text-orange-700 font-semibold mb-2">
                                                    <AlertTriangle size={16} className="mr-2 flex-shrink-0" />
                                                    <span>{t('messaging.moderationNotice')}</span>
                                                </div>
                                            )}
                                            {/* Litter Assignment Header */}
                                            {notification.type === 'litter_assignment' && (
                                                <div className="flex items-center text-green-700 font-semibold mb-2 text-sm">
                                                    <Baby size={16} className="mr-2 flex-shrink-0" />
                                                    <span>{t('notifications.panel.litterAssignment', { role: notification.parentType === 'sire' ? t('notifications.panel.sire') : t('notifications.panel.dam') })}</span>
                                                </div>
                                            )}
                                            {/* Mating Reminder Header */}
                                            {notification.type === 'mating_reminder' && (
                                                <div className="flex items-center text-indigo-700 font-semibold mb-2 text-sm">
                                                    <PawPrint size={16} className="mr-2 flex-shrink-0" />
                                                    <span>{t('messaging.plannedMatingToday')}</span>
                                                </div>
                                            )}
                                            <div className="flex items-start space-x-3 mb-2">
                                                {/* Moderation Icon for content_edited */}
                                                {notification.type === 'content_edited' && (
                                                    <div className="flex-shrink-0 w-16 h-16 bg-orange-200 rounded-md overflow-hidden flex items-center justify-center">
                                                        <Shield size={32} className="text-orange-600" />
                                                    </div>
                                                )}
                                                {/* Animal Thumbnail - hide for content_edited */}
                                                {notification.type !== 'content_edited' && (
                                                <div 
                                                    className={`flex-shrink-0 w-16 h-16 bg-gray-200 rounded-md overflow-hidden transition-opacity ${notification.type === 'litter_assignment' ? '' : 'cursor-pointer hover:opacity-80'}`}
                                                    onClick={() => {
                                                        if (notification.type !== 'litter_assignment' && notification.animalId_public && onViewAnimal) {
                                                            onViewAnimal(notification.animalId_public, true);
                                                        }
                                                    }}
                                                    title={notification.type === 'litter_assignment' ? undefined : t('messaging.clickToViewAnimal')}
                                                >
                                                    {notification.animalImageUrl ? (
                                                        <img 
                                                            src={notification.animalImageUrl} 
                                                            alt={notification.animalName}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-500">
                                                            {notification.type === 'litter_assignment' ? <Baby size={28} className="text-green-500" /> : notification.type === 'mating_reminder' ? <PawPrint size={28} className="text-indigo-500" /> : notification.type === 'show_reminder' ? <Trophy size={28} className="text-amber-500" /> : <AlertCircle size={28} />}
                                                        </div>
                                                    )}
                                                </div>
                                                )}
                                                {/* Notification Message */}
                                                <div className="flex-1">
                                                    <p className="text-sm text-gray-700">{notificationText(notification)}</p>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {new Date(notification.createdAt).toLocaleString(getDateLocale())}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex space-x-2">
                                                {/* Transfer Request */}
                                                {notification.type === 'transfer_request' && notification.transferId && (
                                                    <>
                                                        <button
                                                            onClick={() => handleAcceptTransfer(notification.transferId)}
                                                            disabled={processing === notification.transferId}
                                                            className="flex items-center space-x-1 bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                                                        >
                                                            <CheckCircle size={14} />
                                                            <span>{t('messaging.accept')}</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeclineTransfer(notification.transferId)}
                                                            disabled={processing === notification.transferId}
                                                            className="flex items-center space-x-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                                                        >
                                                            <XCircle size={14} />
                                                            <span>{t('messaging.decline')}</span>
                                                        </button>
                                                    </>
                                                )}
                                                {/* Breeder, Owner, and Parent Requests */}
                                                {(notification.type === 'breeder_request' || notification.type === 'owner_request' || notification.type === 'parent_request') && (
                                                    <>
                                                        <button
                                                            onClick={() => handleReject(notification._id)}
                                                            disabled={processing === notification._id}
                                                            className="flex items-center space-x-1 bg-accent hover:bg-accent/80 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                                                        >
                                                            <XCircle size={14} />
                                                            <span>{t('messaging.reject')}</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleApprove(notification._id)}
                                                            disabled={processing === notification._id}
                                                            title={t('messaging.theLinkIsAlreadyIn')}
                                                            className="flex items-center space-x-1 bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                                                        >
                                                            <CheckCircle size={14} />
                                                            <span>{t('messaging.acknowledge')}</span>
                                                        </button>
                                                    </>
                                                )}
                                                {/* Content Edited - Acknowledge button */}
                                                {notification.type === 'content_edited' && (
                                                    <button
                                                        onClick={() => handleApprove(notification._id)}
                                                        disabled={processing === notification._id}
                                                        className="flex items-center space-x-1 bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                                                    >
                                                        <CheckCircle size={14} />
                                                        <span>{t('messaging.acknowledge')}</span>
                                                    </button>
                                                )}
                                                {/* Litter Assignment - owner can reject to unassign their animal from the litter */}
                                                {notification.type === 'litter_assignment' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleReject(notification._id)}
                                                            disabled={processing === notification._id}
                                                            className="flex items-center space-x-1 bg-accent hover:bg-accent/80 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                                                        >
                                                            <XCircle size={14} />
                                                            <span>{t('messaging.reject')}</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleApprove(notification._id)}
                                                            disabled={processing === notification._id}
                                                            className="flex items-center space-x-1 bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                                                        >
                                                            <CheckCircle size={14} />
                                                            <span>{t('messaging.acknowledge')}</span>
                                                        </button>
                                                    </>
                                                )}
                                                {/* Mating Reminder - informational only, just needs to be clearable */}
                                                {notification.type === 'mating_reminder' && (
                                                    <button
                                                        onClick={() => handleApprove(notification._id)}
                                                        disabled={processing === notification._id}
                                                        className="flex items-center space-x-1 bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                                                    >
                                                        <CheckCircle size={14} />
                                                        <span>{t('messaging.acknowledge')}</span>
                                                    </button>
                                                )}
                                                {notification.type === 'show_reminder' && notification.metadata?.showId && (
                                                    <button
                                                        onClick={() => { onClose(); navigate(`/shows/${notification.metadata.showId}`); }}
                                                        className="flex items-center space-x-1 bg-primary hover:bg-primary/90 text-black px-3 py-1 rounded text-sm"
                                                    >
                                                        <Trophy size={14} />
                                                        <span>{t('shows.open')}</span>
                                                    </button>
                                                )}
                                                {/* Delete button for other notifications */}
                                                {notification.type !== 'breeder_request' &&
                                                 notification.type !== 'owner_request' &&
                                                 notification.type !== 'parent_request' &&
                                                 notification.type !== 'transfer_request' && 
                                                 notification.type !== 'content_edited' &&
                                                 notification.type !== 'litter_assignment' &&
                                                 notification.type !== 'mating_reminder' && (
                                                    <button
                                                        onClick={() => handleDelete(notification._id)}
                                                        className="flex items-center space-x-1 bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm"
                                                    >
                                                        <Trash2 size={14} />
                                                        <span>{t('messaging.delete')}</span>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {otherNotifications.length > 0 && (
                                <div>
                                    <h4 className="font-bold text-gray-700 mb-2">{t('messaging.history')}</h4>
                                    {otherNotifications.map(notification => (
                                        <div key={notification._id} className="border rounded-lg p-4 mb-2 bg-gray-50">
                                            <div className="flex justify-between items-start">
                                                <div className="flex-grow">
                                                    <p className="text-sm text-gray-700 mb-1">{notificationText(notification)}</p>
                                                    <p className="text-xs text-gray-500">
                                                        {new Date(notification.createdAt).toLocaleString(getDateLocale())} ·{' '}
                                                        <span className={`ml-1 ${notification.status === 'approved' ? 'text-green-600' : 'text-red-600'}`}>
                                                            {notificationStatusLabel(notification.status)}
                                                        </span>
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleDelete(notification._id)}
                                                    className="text-gray-400 hover:text-red-600 ml-2"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

// ParentCard component used in animal detail view

export default NotificationPanel;
