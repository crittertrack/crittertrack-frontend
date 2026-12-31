import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Key, Sprout } from 'lucide-react';

const KEY_HOLDERS = ['CTU1', 'CTU2', 'CTU8'];
const BETA_END = Date.UTC(2027, 0, 1);

/** 'key' for the accounts above, 'beta' for everyone who joined before 2027, otherwise null. */
export const memberBadge = (user) => {
    if (KEY_HOLDERS.includes(user?.id_public)) return 'key';
    const joined = user?.createdAt || user?.creationDate;
    return joined && new Date(joined).getTime() < BETA_END ? 'beta' : null;
};

/** Small icon in front of a member's name. */
export const MemberIcon = ({ user, size = 14 }) => {
    const { t } = useTranslation();
    const badge = memberBadge(user);
    if (badge === 'key') return <Key size={size} className="inline-block align-middle mr-1 text-amber-500" />;
    if (badge !== 'beta') return null;
    return (
        <span title={t('profile.betaMember')} className="inline-block align-middle mr-1">
            <Sprout size={size} role="img" aria-label={t('profile.betaMember')} className="text-green-600 dark:text-green-400" />
        </span>
    );
};

/** Label on the profile page; a tap shows the thank-you text. */
export const BetaMemberLabel = ({ user }) => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    if (memberBadge(user) !== 'beta') return null;
    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                aria-expanded={open}
                className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800 transition hover:bg-green-200 dark:bg-green-900/40 dark:text-green-300 dark:hover:bg-green-900/60"
            >
                <Sprout size={13} /> {t('profile.betaMember')}
            </button>
            {open && <p className="max-w-xs text-xs text-gray-600 dark:text-dark-text-secondary">{t('profile.betaThanks')}</p>}
        </>
    );
};
