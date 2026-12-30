// Eagerly loads the core app datasets (and their photos) into the offline cache as soon as the
// user is authenticated, so pages have cached data ready even if the user never opened that
// tab/screen yet while online — instead of only caching lazily whenever a page happens to be
// visited. apiClient's response interceptor already caches every successful GET body
// automatically (see apiClient.js), so this module just needs to trigger the requests; results
// are only inspected here to find photo URLs to warm into the image cache (offlineImageCache.js).
import apiClient from './apiClient';
import { warmImageCache } from './offlineImageCache';

const PREFETCH_ENDPOINTS = [
    '/animals',
    '/animals/archived',
    '/litters',
    '/enclosures',
    '/supplies',
    '/contacts',
    '/notifications',
    '/collections',
    '/users/general-tasks',
    '/users/breeding-lines',
    '/species',
    '/appearance-options',
    '/push/preferences',
];

// The pages that also work without internet. On the website a page is downloaded when it is first opened, so
// without this it could not be opened offline (the Android app has every page built in).
const PAGES = [
    () => import('../components/AnimalList'),
    () => import('../components/AnimalForm'),
    () => import('../components/Modals/SpeciesModals'),
    () => import('../components/Litter/OverviewPage'),
    () => import('../components/Litter/DetailsPage'),
    () => import('../components/Litter/EditorPage'),
    () => import('../components/CalendarPage'),
];
/** Gives a function that cancels it. */
export const prefetchPages = () => {
    const timer = setTimeout(() => PAGES.forEach((load) => load().catch(() => {})), 5000); // after the page itself
    return () => clearTimeout(timer);
};

const imageUrlsOf = (list) => (Array.isArray(list) ? list.map((item) => item.imageUrl || item.photoUrl).filter(Boolean) : []);

export const prefetchAppData = async () => {
    const settled = await Promise.allSettled(PREFETCH_ENDPOINTS.map((url) => apiClient.get(url)));
    const dataFor = (url) => {
        const result = settled[PREFETCH_ENDPOINTS.indexOf(url)];
        return result?.status === 'fulfilled' ? result.value.data : null;
    };
    const imageUrls = [...imageUrlsOf(dataFor('/animals')), ...imageUrlsOf(dataFor('/enclosures'))];
    imageUrls.forEach((url) => warmImageCache(url));
};
