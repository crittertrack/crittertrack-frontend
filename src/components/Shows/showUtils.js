import { formatDate, parseLocalDate } from '../../utils/dateFormatter';

// Dates of a show are 'YYYY-MM-DD' strings, so they can be compared as text.
export const todayString = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const daysUntil = (date) => Math.round((parseLocalDate(date) - parseLocalDate(todayString())) / 86400000);

export const isPastShow = (show) => (show.endDate || show.startDate) < todayString();

export const formatShowDates = ({ startDate, endDate }) =>
    endDate && endDate !== startDate ? `${formatDate(startDate)} – ${formatDate(endDate)}` : formatDate(startDate);

export const allEntered = (show) => show.entries.length > 0 && show.entries.every((e) => e.entered);

export const newChecklistItem = (text) => ({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, text, done: false });

// The checklist of the show with the latest date, with every item unticked, or else the standard list.
export const startChecklist = (shows, standardItems) => {
    const latest = [...shows].filter((s) => s.checklist?.length).sort((a, b) => (a.startDate < b.startDate ? 1 : -1))[0];
    return (latest ? latest.checklist.map((item) => item.text) : standardItems).map(newChecklistItem);
};

/** The editable part of a show, with every field filled in. */
export const toForm = (show = {}) => ({
    name: show.name || '',
    startDate: show.startDate || '',
    endDate: show.endDate || '',
    entryDeadline: show.entryDeadline || '',
    location: show.location || '',
    website: show.website || '',
    notes: show.notes || '',
    entries: (show.entries || []).map((e) => ({
        animalId_public: e.animalId_public,
        animalName: e.animalName || '',
        showClass: e.showClass || '',
        entered: !!e.entered,
        titleEarned: e.titleEarned || '',
        score: e.score || '',
        judgeName: e.judgeName || '',
        judgeComments: e.judgeComments || '',
    })),
    checklist: (show.checklist || []).map(({ id, text, done }) => ({ id, text, done: !!done })),
});
