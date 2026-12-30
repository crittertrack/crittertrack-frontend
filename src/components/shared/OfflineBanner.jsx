// Shows that there is no connection, what still has to be sent, and what needs a choice. Mounted once at the
// app root (AppRouter) so it is visible on every page.
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';
import useOnlineStatus from '../../hooks/useOnlineStatus';
import useQueuedWrites from '../../hooks/useQueuedWrites';
import SyncCentre from './SyncCentre';

const OfflineBanner = () => {
    const { t } = useTranslation();
    const queue = useQueuedWrites();
    // With something waiting it is clear at once that there is no connection; otherwise a short gap is not worth a banner.
    const [reachable, setReachable] = useState(true);
    useEffect(() => {
        const onStatus = ({ detail }) => setReachable(detail.online);
        window.addEventListener('api-network-status', onStatus);
        return () => window.removeEventListener('api-network-status', onStatus);
    }, []);
    const isOnline = useOnlineStatus() && (reachable || queue.length === 0);
    const [open, setOpen] = useState(false);
    const held = queue.filter((item) => item.status).length;
    const view = (
        <button type="button" onClick={() => setOpen(true)} className="underline underline-offset-2 whitespace-nowrap px-1">{t('offline.view')}</button>
    );

    return (
        <>
            {(!isOnline || queue.length > held) && !(isOnline && held > 0) && (
                <div className="fixed top-0 left-0 right-0 z-[9999] bg-amber-600 text-white text-sm font-semibold flex items-center justify-center gap-2 py-2 px-4 shadow-md">
                    {isOnline ? <RefreshCw size={16} className="animate-spin flex-shrink-0" /> : <WifiOff size={16} className="flex-shrink-0" />}
                    <span>
                        {isOnline ? t('audit.offline.syncing', { count: queue.length })
                            : queue.length > 0 ? t('audit.offline.offlineWithChanges', { count: queue.length }) : t('audit.offline.offlineNoChanges')}
                    </span>
                    {queue.length > 0 && view}
                </div>
            )}
            {held > 0 && !open && (
                <div role="status" className="fixed left-3 right-3 bottom-20 sm:left-auto sm:bottom-4 z-[9998] bg-red-700 text-white text-sm font-semibold rounded-lg shadow-lg px-3 py-2 flex items-center gap-2">
                    <AlertTriangle size={16} className="flex-shrink-0" />
                    <span className="flex-1">{t('offline.attention', { count: held })}</span>
                    {view}
                </div>
            )}
            {open && <SyncCentre queue={queue} onClose={() => setOpen(false)} />}
        </>
    );
};

export default OfflineBanner;
