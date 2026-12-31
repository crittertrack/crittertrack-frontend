import i18n from '../i18n';

// The backend stores each notification as a finished English sentence. Every sentence it can write is
// listed here per notification type, so it can be shown in the app language - older notifications too.
// Text written by people (moderator messages, reasons, review comments, broadcasts) is not translated,
// and a sentence that isn't recognised is shown exactly as it was stored.
const T = 'notifications.text.';
const t = (key, values) => i18n.t(T + key, values);

const known = (group, value) => {
    const key = String(value).toLowerCase().replace(/[^a-z]+/g, '_');
    return i18n.t(`${T}${group}.${key}`, { defaultValue: value });
};

const DEFAULT_REASON = 'Content policy violation';
const withReason = (text, reason) => (reason
    ? `${text} ${t('reason', { reason: reason === DEFAULT_REASON ? t('policyViolation') : reason })}`
    : text);

// "Eye Color was edited, Name was removed" -> translated field names. The backend builds these labels
// from the field code, so removing the spaces gives that code back.
const changeList = (changes) => changes.split(', ').map((part) => {
    const match = part.match(/^(.+) was (edited|removed)$/);
    if (!match) return part;
    const code = match[1].replace(/\s/g, '').replace(/^./, (c) => c.toLowerCase());
    return t(`change_${match[2]}`, { field: i18n.t(`changeLog.fields.${code.replace(/\./g, '_')}`, { defaultValue: match[1] }) });
}).join(', ');

const ADMIN = '(?:An admin|A moderator)';
const REASON = '(?: Reason: (?<reason>[\\s\\S]+))?';
const PARENT = { 'sire (father)': 'sire', 'dam (mother)': 'dam' };
const requestAnswer = [
    /^Your (?<role>breeder|owner|parent|sire|dam) request for (?<animal>.+) was (?<answer>acknowledged|approved|not approved|rejected and the link was removed)\.$/,
    ({ role, animal, answer }) => t({
        acknowledged: 'requestAcknowledged', approved: 'requestApproved', 'not approved': 'requestNotApproved',
    }[answer] || 'requestRejected', { animal, role: known('roles', role) }),
];
const reportStatus = [
    /^Your (?<report>.+?) report(?: \(#(?<ref>\w+)\))? has been marked as (?<status>Pending|In Progress|Reviewed|Resolved|Dismissed)\.(?: Note: (?<note>[\s\S]+))?$/,
    ({ report, ref, status, note }) => [
        t('reportStatus', { report: known('reports', report), ref: ref ? ` (#${ref})` : '', status: known('reportStatuses', status) }),
        note && t('note', { note }),
    ].filter(Boolean).join(' '),
];
const moderatorNotice = [
    [/^Your account restriction has been lifted\. You may now log in and use CritterTrack normally\.$/, () => t('restrictionLifted')],
    [/^A warning on your account has been lifted by the moderation team\.$/, () => t('warningLifted')],
];

const PATTERNS = {
    breeder_request: [
        [/^(?<name>.+) has listed you as the breeder of (?<animal>.+)\.$/, (v) => t('listedAsBreeder', v)],
        requestAnswer,
    ],
    owner_request: [
        [/^(?<name>.+) has listed you as the owner of (?<animal>.+)\.$/, (v) => t('listedAsOwner', v)],
        requestAnswer,
    ],
    parent_request: [
        [/^(?<name>.+) has used your animal (?<parent>.+) as the (?<role>sire \(father\)|dam \(mother\)) of (?<animal>.+)\.$/,
            ({ role, ...v }) => t('usedAsParent', { ...v, role: known('roles', PARENT[role]) })],
        requestAnswer,
    ],
    transfer_request: [
        [/^(?<name>.+) wants to give you a share of (?<percent>\d+)% in (?<animal>.+)\.$/, (v) => t('offersShare', v)],
        [/^(?<name>.+) asks you for a share of (?<percent>\d+)% in (?<animal>.+)\.$/, (v) => t('asksShare', v)],
        [/^(?<name>.+) wants to change the shares in (?<animal>.+)\. You own a share, so you have to agree\.$/, (v) => t('consentShare', v)],
        [/^(?<name>.+) wants to (?<what>transfer|return) (?<animal>.+ \(\S+\)) to (?<to>.+)\. You own a share, so you have to agree\.$/, ({ what, ...v }) => t(what === 'return' ? 'consentReturn' : 'consentTransfer', v)],
        [/^(?<name>.+) wants to transfer (?<animal>.+) to you\.$/, (v) => t('wantsToTransfer', v)],
        [/^(?<name>.+) wants to return (?<animal>.+) to you\.$/, (v) => t('wantsToReturn', v)],
        [/^(?<name>.+) asks you to give (?<animal>.+) back\.$/, (v) => t('wantsBack', v)],
        [/^New transfer request for (?<animal>.+) from (?<name>.+)$/, ({ name, animal }) =>
            t('newTransferRequest', { animal, name: name === 'unknown' ? t('unknownUser') : name })],
    ],
    transfer_accepted: [[/^Your request about a share in (?<animal>.+) has been accepted\.$/, (v) => t('shareAccepted', v)], [/^Your animal transfer for (?<animal>.+) has been accepted\.$/, (v) => t('transferAccepted', v)]],
    transfer_declined: [[/^Your request about a share in (?<animal>.+) has been declined\.$/, (v) => t('shareDeclined', v)], [/^Your animal transfer for (?<animal>.+) has been declined\.$/, (v) => t('transferDeclined', v)]],
    transfer_cancelled: [[/^Transfer for (?<animal>.+) was withdrawn by the sender\.$/, (v) => t('transferWithdrawn', v)]],
    animal_returned: [[/^(?<animal>.+) is back in your archive, because the owner deleted their account\.$/, (v) => t('backInArchive', v)], [/^Animal (?<animal>.+) has been returned to you\.$/, (v) => t('animalReturned', v)]],
    animal_recalled: [[/^(?<name>.+) has recalled (?<animal>.+)\. The animal has been returned to their collection\.$/, (v) => t('animalRecalled', v)]],
    shared_animal: [
        [/^(?<name>.+) added (?<kind>costs|income) of (?<amount>[\d.]+) for (?<animal>.+)\.$/, ({ kind, ...v }) => t(kind === 'costs' ? 'sharedCosts' : 'sharedIncome', v)],
        [/^(?<name>.+) received your payment of (?<amount>[\d.]+) for (?<animal>.+)\.$/, (v) => t('sharedPaid', v)],
        [/^(?<name>.+) gave you back a share of (?<percent>\d+)% in (?<animal>.+)\.$/, (v) => t('sharedReturned', v)],
        [/^(?<name>.+) gave (?<to>.+) a share of (?<percent>\d+)% in (?<animal>.+)\.$/, (v) => t('followedShared', v)],
        [/^Another owner of (?<animal>.+) deleted their account\. That share is now yours\.$/, (v) => t('sharedOwnerGone', v)],
        [/^You are now the manager of (?<animal>.+), because the previous manager deleted their account\.$/, (v) => t('sharedManager', v)],
    ],
    saved_search: [[/^(?<count>\d+) new animals? match(?:es)? your marketplace search "(?<search>.+)"\.$/, ({ count, search }) => t('savedSearch', { count: Number(count), search })]],
    sitter_message: [[/^(?<name>.+) looks after your animals and wrote: (?<text>[\s\S]+)$/, (v) => t('sitterMessage', v)]],
    followed_animal: [
        [/^(?<name>.+) gave (?<to>.+) a share of (?<percent>\d+)% in (?<animal>.+)\.$/, (v) => t('followedShared', v)],
        [/^(?<name>.+) transferred (?<animal>.+ \(\S+\)) to (?<to>.+)\.$/, (v) => t('followedMoved', v)],
        [/^(?<name>.+) returned (?<animal>.+ \(\S+\)) to (?<to>.+)\.$/, (v) => t('followedReturned', v)],
        [/^(?<animal>.+) has died\.$/, (v) => t('followedDied', v)],
        [/^(?<animal>.+) has a serious health problem\.$/, (v) => t('followedHealth', v)],
        [/^(?<animal>.+) has a new litter(?: of (?<count>\d+))?\.$/, ({ animal, count }) => (count ? t('followedLitterOf', { animal, born: count }) : t('followedLitter', { animal }))],
    ],
    litter_assignment: [
        [/^Your (?:male|female) "(?<animal>.+)" \((?<id>\S+)\) was assigned as a (?<role>sire|dam) in a new litter \((?<litter>\S+)\) created by (?<name>.+)\.$/,
            ({ role, ...v }) => t('litterAssigned', { ...v, role: known('roles', role) })],
        [/^(?<animal>.+) was removed as the (?<role>sire|dam) of litter (?<litter>\S+) by its owner\.$/,
            ({ role, ...v }) => t('litterUnassigned', { ...v, role: known('roles', role) })],
    ],
    admin_notice: [[/^Do you breed animals\? Set your breeding status, so others can find you in the breeder directory\.$/, () => t('breederStatusNotice')]],
    show_reminder: [
        [/^Entries for "(?<show>.+)" close tomorrow\.$/, (v) => t('showDeadlineTomorrow', v)],
        [/^Entries for "(?<show>.+)" close in 7 days\.$/, (v) => t('showDeadlineWeek', v)],
        [/^"(?<show>.+)" is tomorrow\.$/, (v) => t('showTomorrow', v)],
    ],
    mating_reminder: [
        [/^Your planned mating (?:(?<litter>\S+) )?between (?<sire>.+) and (?<dam>.+) is scheduled for today\. Don't forget to record the outcome!$/,
            ({ litter, ...v }) => t('matingToday', { ...v, litter: litter ? ` ${litter}` : '' })],
    ],
    new_rating: [
        [/^(?<name>.+?) gave you (?<count>[1-5](?:\.\d+)?) stars?(?<rest>\.|: "[\s\S]*")$/,
            ({ name, count, rest }) => t('newRating', { name, count: Number(count) }) + rest],
    ],
    bug_report_update: [reportStatus],
    report_status_update: [reportStatus],
    report_feedback: [
        [/^The moderation team added feedback to your (?<report>.+?) report(?: \(#(?<ref>\w+)\))?: "(?<note>[\s\S]*)"$/,
            ({ report, ref, note }) => t('reportFeedback', { report: known('reports', report), ref: ref ? ` (#${ref})` : '', note })],
    ],
    account_suspended: [
        [/^Your account has been automatically suspended after receiving 3 warnings\.$/, () => t('suspendedAfterWarnings')],
        [new RegExp(`^Your account has been suspended(?: for (?<days>\\d+) days?)?\\.${REASON}$`),
            ({ days, reason }) => withReason(days ? t('suspendedDays', { count: Number(days) }) : t('suspended'), reason)],
    ],
    account_banned: [
        [new RegExp(`^Your account has been permanently banned\\.${REASON}$`), ({ reason }) => withReason(t('banned'), reason)],
    ],
    moderator_warning: [
        [/^You have received a warning from the moderation team(?:\.|: (?<reason>[\s\S]+))$/, ({ reason }) => withReason(t('warned'), reason)],
    ],
    moderator_message: moderatorNotice,
    content_edited: [
        [new RegExp(`^${ADMIN} has edited your profile\\. Changes: (?<changes>.*?)\\.${REASON}$`),
            ({ changes, reason }) => withReason(t('profileEdited', { changes: changeList(changes) }), reason)],
        [new RegExp(`^${ADMIN} has edited your animal "(?<animal>.+?)"\\. Changes: (?<changes>.*?)\\.${REASON}$`),
            ({ animal, changes, reason }) => withReason(t('animalEdited', { animal, changes: changeList(changes) }), reason)],
        [new RegExp(`^${ADMIN} has updated your animal "(?<animal>.+?)"\\.${REASON}$`),
            ({ animal, reason }) => withReason(t('animalUpdated', { animal }), reason)],
        [new RegExp(`^${ADMIN} has assigned the animal "(?<animal>.+?)" to your account(?<full> as a full transfer)?(?: and made the following changes: (?<changes>.*?))?\\.${REASON}$`),
            ({ animal, full, changes, reason }) => withReason([
                t(full ? 'animalAssignedFull' : 'animalAssigned', { animal }),
                changes && t('changes', { changes: changeList(changes) }),
            ].filter(Boolean).join(' '), reason)],
        [new RegExp(`^${ADMIN} has transferred your animal "(?<animal>.+?)" to (?:another owner|(?<owner>.+?))\\.(?<sold> It will now appear in your Sold Animals archive\\.)?${REASON}$`),
            ({ animal, owner, sold, reason }) => withReason([
                owner ? t('animalMovedAwayTo', { animal, owner }) : t('animalMovedAway', { animal }), sold && t('nowInSoldArchive'),
            ].filter(Boolean).join(' '), reason)],
    ],
};

export const notificationText = (notification) => {
    const message = notification?.message;
    if (typeof message !== 'string') return message;
    for (const [pattern, build] of PATTERNS[notification.type] || []) {
        const match = message.match(pattern);
        if (match) return build({ ...match.groups });
    }
    return message;
};

export const notificationStatusLabel = (status) => (status ? known('statuses', status) : status);
