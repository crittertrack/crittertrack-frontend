import React from 'react';
import { useTranslation } from 'react-i18next';
import { CloudOff } from 'lucide-react';
import { useIsWaiting } from '../../hooks/useQueuedWrites';
import { hasTempId } from '../../utils/offlineRecords';

/** "Not sent yet", next to an animal, litter or enclosure that was added or changed without internet. */
const NotSentBadge = ({ record, className = '' }) => {
    const { t } = useTranslation();
    if (!useIsWaiting(record)) return null;
    return (
        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] leading-none font-semibold font-sans whitespace-nowrap bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 ${className}`}>
            <CloudOff size={10} className="flex-shrink-0" /> {t('offline.notSent')}
        </span>
    );
};

/** The id to show; something that was not sent yet has no real id. */
export const shownId = (id) => (hasTempId(id || '') ? '' : id);

/** An id with the badge behind it. */
export const RecordId = ({ record }) => (
    <span className="inline-flex flex-wrap items-center gap-1">{shownId(record.id_public || record.litter_id_public)}<NotSentBadge record={record} /></span>
);

export default NotSentBadge;
