import React from 'react';
import { AlertTriangle, ArrowLeftRight, Baby, BarChart2, Bell, Flag, Link2, Megaphone, PawPrint, Shield, ShoppingBag, Star, Trophy, User, UserCheck, Users } from 'lucide-react';

// One look for everything that is a notification: the same card, and only the round icon differs.
const TONES = {
    blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200',
    purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200',
    green: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200',
    amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200',
    orange: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200',
    red: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200',
    pink: 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-200',
};

// type: [icon, tone, name of the title in notifications.titles]
const TRANSFER = [ArrowLeftRight, 'blue', 'transfer'];
const MODERATION = [Shield, 'orange', 'moderation'];
const REPORT = [Flag, 'orange', 'report'];
const LOOKS = {
    transfer_request: TRANSFER, transfer_accepted: TRANSFER, transfer_declined: TRANSFER, transfer_cancelled: TRANSFER, animal_returned: TRANSFER, animal_recalled: TRANSFER,
    breeder_request: [Link2, 'purple', 'breeder'],
    owner_request: [Link2, 'purple', 'owner'],
    parent_request: [Link2, 'purple', 'parent'],
    followed_animal: [PawPrint, 'purple', 'followed'],
    shared_animal: [Users, 'blue', 'shared'],
    saved_search: [ShoppingBag, 'pink', 'savedSearch'],
    sitter_message: [UserCheck, 'green', 'sitter'],
    litter_assignment: [Baby, 'green', 'litter'],
    mating_reminder: [PawPrint, 'amber', 'mating'],
    show_reminder: [Trophy, 'amber', 'show'],
    new_rating: [Star, 'amber', 'rating'],
    content_edited: MODERATION, moderator_warning: MODERATION, moderator_message: MODERATION, account_suspended: MODERATION, account_banned: MODERATION,
    bug_report_update: REPORT, report_status_update: REPORT, report_feedback: REPORT,
    warning: [AlertTriangle, 'orange'], alert: [AlertTriangle, 'red'], news: [Megaphone, 'pink'], poll: [BarChart2, 'green'],
};

export const notificationLook = ({ type, metadata }) => {
    if (type === 'admin_notice') return metadata?.template ? [User, 'green', 'register'] : [Megaphone, 'pink', 'notice'];
    if (type === 'transfer_request' && metadata?.isShare) return LOOKS.shared_animal;
    return LOOKS[type] || [Bell, 'blue', 'notice'];
};

export const NotificationIcon = ({ look: [Icon, tone] }) => (
    <span aria-hidden="true" className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full ${TONES[tone]}`}><Icon size={18} /></span>
);

export const CARD = 'rounded-lg border border-gray-200 dark:border-dark-surface bg-white dark:bg-dark-card-bg';
const BUTTON = 'inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:opacity-50';
export const MAIN_BUTTON = `${BUTTON} bg-primary text-black hover:bg-primary-dark dark:bg-dark-primary dark:hover:bg-dark-primary-hover`;
export const PLAIN_BUTTON = `${BUTTON} bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-dark-surface dark:text-white dark:hover:bg-dark-border`;
