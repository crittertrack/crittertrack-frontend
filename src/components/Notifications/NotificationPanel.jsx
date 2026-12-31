import { getDateLocale } from '../../utils/dateLocale';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../utils/apiClient';
import { Eye, FileText, Loader2, X } from 'lucide-react';
import { notificationText, notificationStatusLabel } from '../../utils/notificationText';
import { CARD, MAIN_BUTTON, NotificationIcon, notificationLook, PLAIN_BUTTON } from './notificationParts';
import InfoButton from '../shared/InfoButton';
import ContractModal from '../contracts/ContractModal';

const DATE = 'mt-1 text-xs text-gray-500 dark:text-dark-text-secondary';
const when = (date) => new Date(date).toLocaleString(getDateLocale(), { dateStyle: 'medium', timeStyle: 'short' });

const CloseButton = ({ label, ...props }) => (
    <button type="button" aria-label={label} title={label} className="-mr-1 -mt-1 flex-shrink-0 rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-dark-text-secondary dark:hover:bg-dark-surface disabled:opacity-50" {...props}><X size={18} /></button>
);

// What someone should know before answering a transfer request.
const TransferDetails = ({ metadata, onReadContract }) => {
    const { t } = useTranslation();
    const { price, notes, isReturn, isRecall, isShare, isConsent, contractId, agreementId } = metadata;
    return (
        <div className="mt-1 space-y-1 text-sm text-gray-600 dark:text-dark-text-secondary">
            {price > 0 && <p>{t('ownership.price', { price: Number(price).toFixed(2) })}</p>}
            {notes && <p className="whitespace-pre-wrap break-words">“{notes}”</p>}
            {isConsent ? <p>{t(isShare ? 'shared.consentShareNotice' : 'shared.consentMoveNotice')}</p>
                : isShare ? <p>{t('shared.shareNotice')}</p>
                    : isRecall ? <p>{t('ownership.recallNotice')}</p> : !isReturn && <p>{t('ownership.makerNotice')}</p>}
            {contractId && <p className="font-semibold">{t('contracts.hasContract')}</p>}
            {agreementId && <button type="button" onClick={() => onReadContract(agreementId)} className="inline-flex items-center gap-1 font-medium underline"><FileText size={14} /> {t('contracts.earlier')}</button>}
        </div>
    );
};

const NotificationPanel = ({ authToken, API_BASE_URL, onClose, showModalMessage, onNotificationChange, onViewAnimal }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);
    const [contractId, setContractId] = useState(null);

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

    const handleAcceptTransfer = async (transferId, { isRecall, isShare } = {}) => {
        setProcessing(transferId);
        try {
            const { data } = await apiClient.post(`/transfers/${transferId}/accept`, {});
            showModalMessage(t('messaging.success'), t(data?.waiting ? 'shared.agreedWaiting' : isShare ? 'shared.changed' : isRecall ? 'ownership.givenBack' : 'messaging.transferAcceptedAnimalHasBeen'));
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
            {contractId && <ContractModal id={contractId} onClose={() => setContractId(null)} onAnswered={(text, accepted) => {
                showModalMessage(t(accepted ? 'messaging.success' : 'messaging.declined'), text);
                fetchNotifications();
                onNotificationChange?.();
            }} />}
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

                <div className="flex-grow overflow-y-auto p-4 space-y-2.5">
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="animate-spin dark:text-dark-text-muted" size={32} />
                        </div>
                    ) : notifications.length === 0 ? (
                        <p className="text-center text-gray-500 dark:text-dark-text-muted py-8">{t('messaging.noNotifications')}</p>
                    ) : (
                        <>
                            {pendingNotifications.map(notification => {
                                const { _id, type, metadata = {}, transferId } = notification;
                                const look = notificationLook(notification);
                                const busy = processing === _id || (!!transferId && processing === transferId);
                                const isTransfer = type === 'transfer_request' && transferId;
                                const isLink = ['breeder_request', 'owner_request', 'parent_request', 'litter_assignment'].includes(type);
                                const seenFirst = type === 'content_edited' || type === 'mating_reminder';
                                const canView = notification.animalId_public && onViewAnimal && !['litter_assignment', 'content_edited'].includes(type);
                                const title = type === 'admin_notice' && !metadata.template ? notification.title
                                    : type === 'litter_assignment' ? t('notifications.panel.litterAssignment', { role: t(`notifications.panel.${notification.parentType === 'sire' ? 'sire' : 'dam'}`) })
                                        : t(`notifications.titles.${look[2]}`);
                                return (
                                    <div key={_id} className={`${CARD} flex items-start gap-3 p-3.5`}>
                                        <NotificationIcon look={look} />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">
                                                {title}
                                                {!notification.read && <span role="img" aria-label={t('notifications.panel.unread')} title={t('notifications.panel.unread')} className="ml-2 inline-block h-2 w-2 rounded-full bg-accent align-middle" />}
                                            </p>
                                            <p className="whitespace-pre-wrap break-words text-sm text-gray-700 dark:text-dark-text">{notificationText(notification)}</p>
                                            {isTransfer && <TransferDetails metadata={metadata} onReadContract={setContractId} />}
                                            <p className={DATE}>{when(notification.createdAt)}</p>
                                            <div className="mt-2.5 flex flex-wrap gap-2 empty:hidden">
                                                {isTransfer && (metadata.contractId
                                                    ? <button onClick={() => setContractId(metadata.contractId)} className={MAIN_BUTTON}>{t('contracts.read')}</button>
                                                    : <button onClick={() => handleAcceptTransfer(transferId, metadata)} disabled={busy} className={MAIN_BUTTON}>{t('messaging.accept')}</button>)}
                                                {isTransfer && <button onClick={() => handleDeclineTransfer(transferId)} disabled={busy} className={PLAIN_BUTTON}>{t('messaging.decline')}</button>}
                                                {isLink && <button onClick={() => handleApprove(_id)} disabled={busy} title={type === 'litter_assignment' ? undefined : t('messaging.theLinkIsAlreadyIn')} className={MAIN_BUTTON}>{t('messaging.agree')}</button>}
                                                {isLink && <button onClick={() => handleReject(_id)} disabled={busy} className={PLAIN_BUTTON}>{t('messaging.decline')}</button>}
                                                {type === 'content_edited' && <button onClick={() => handleApprove(_id)} disabled={busy} className={MAIN_BUTTON}>{t('messaging.markRead')}</button>}
                                                {type === 'saved_search' && metadata.searchId && <button onClick={() => { onClose(); navigate(`/marketplace?saved=${metadata.searchId}`); }} className={MAIN_BUTTON}>{t('savedSearches.view')}</button>}
                                                {type === 'sitter_message' && <button onClick={() => { onClose(); navigate('/sitters'); }} className={MAIN_BUTTON}>{t('sitter.openPage')}</button>}
                                                {type === 'show_reminder' && metadata.showId && <button onClick={() => { onClose(); navigate(`/shows/${metadata.showId}`); }} className={MAIN_BUTTON}>{t('shows.open')}</button>}
                                                {type === 'admin_notice' && metadata.template === 'breederStatus' && <button onClick={() => { onClose(); navigate('/settings/directory'); }} className={MAIN_BUTTON}>{t('messaging.setStatus')}</button>}
                                            </div>
                                        </div>
                                        <div className="flex flex-shrink-0 flex-col items-end gap-2">
                                            {!isTransfer && !isLink && <CloseButton onClick={() => (seenFirst ? handleApprove(_id) : handleDelete(_id))} disabled={busy} label={t(seenFirst ? 'messaging.markRead' : 'messaging.delete')} />}
                                            {type !== 'content_edited' && notification.animalImageUrl && (
                                                <button type="button" disabled={!canView} onClick={() => onViewAnimal(notification.animalId_public, true)} title={canView ? t('messaging.clickToViewAnimal') : undefined} className="h-14 w-14 overflow-hidden rounded-lg">
                                                    <img src={notification.animalImageUrl} alt={notification.animalName} className="h-full w-full object-cover" />
                                                </button>
                                            )}
                                            {canView && !notification.animalImageUrl && (
                                                <button type="button" onClick={() => onViewAnimal(notification.animalId_public, true)} title={t('messaging.clickToViewAnimal')} aria-label={t('messaging.clickToViewAnimal')} className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-dark-text-secondary dark:hover:bg-dark-surface"><Eye size={18} /></button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}

                            {otherNotifications.length > 0 && (
                                <h4 className="pt-2 font-bold text-gray-800 dark:text-dark-text">{t('messaging.history')}</h4>
                            )}
                            {otherNotifications.map(notification => (
                                <div key={notification._id} className={`${CARD} flex items-start gap-3 p-3 !bg-gray-50 dark:!bg-dark-surface-hover`}>
                                    <NotificationIcon look={notificationLook(notification)} />
                                    <div className="min-w-0 flex-1">
                                        <p className="whitespace-pre-wrap break-words text-sm text-gray-700 dark:text-dark-text">{notificationText(notification)}</p>
                                        <p className={DATE}>
                                            {when(notification.createdAt)}
                                            <span className={`ml-2 inline-block rounded-full px-2 py-0.5 font-semibold first-letter:uppercase ${['approved', 'accepted'].includes(notification.status) ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200' : 'bg-gray-200 text-gray-700 dark:bg-dark-surface dark:text-white'}`}>
                                                {notificationStatusLabel(notification.status)}
                                            </span>
                                        </p>
                                    </div>
                                    <CloseButton onClick={() => handleDelete(notification._id)} label={t('messaging.delete')} />
                                </div>
                            ))}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

// ParentCard component used in animal detail view

export default NotificationPanel;
