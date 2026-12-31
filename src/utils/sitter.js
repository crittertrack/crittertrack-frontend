// Sitter mode: what the page of the sitter and the page of the owner both need.
import axios from 'axios';
import { API_BASE_URL } from './apiConfig';
import { absoluteUrl } from './publicUrl';
import { translateApiError } from './serverMessage';

// Not apiClient: the sitter has no account, and a tick may never wait in the offline queue of somebody else.
export const sitterApi = axios.create({ baseURL: `${API_BASE_URL}/sitter` });
sitterApi.interceptors.response.use((response) => response, (error) => Promise.reject(translateApiError(error)));

export const sitterUrl = (token) => absoluteUrl(`/sitter/${token}`);

// Remembered on the phone of the sitter, so that the QR code of an enclosure opens their own page.
const KEY = 'sitterToken';
export const knownSitterToken = () => { try { return localStorage.getItem(KEY) || null; } catch { return null; } };
export const rememberSitterToken = (token) => { try { if (token) localStorage.setItem(KEY, token); else localStorage.removeItem(KEY); } catch { /* the page itself still works */ } };
export const sitterEnclosurePath = (enclosureId) => {
    const token = knownSitterToken();
    return token && enclosureId ? `/sitter/${encodeURIComponent(token)}?enclosure=${encodeURIComponent(enclosureId)}` : null;
};

/** "Feeding", "Baytril (0.1 ml)", the name of a task or of a care schedule. */
export const itemTitle = (item, t) => {
    if (item.kind === 'feeding') return t('sitter.feeding');
    if (item.schedule) return t(`feedingCare.scheduleLabels.${item.schedule}`);
    return item.dose ? `${item.title} (${item.dose})` : item.title;
};

export const shiftDay = (day, days) => new Date(Date.parse(day) + days * 86400000).toISOString().slice(0, 10);

/** Everything on the list of one day, also when only one enclosure is shown. */
export const visiblePlan = (plan, enclosureId) => {
    const only = enclosureId && plan.enclosures.some((e) => e.id === enclosureId) ? enclosureId : null;
    const medication = plan.medication.filter((i) => !only || i.enclosureId === only);
    const enclosures = plan.enclosures.filter((e) => !only || e.id === only);
    const general = only ? [] : plan.general;
    const items = [...medication, ...enclosures.flatMap((e) => e.items), ...general];
    return { only, medication, enclosures, general, total: items.length, done: items.filter((i) => i.done).length };
};
