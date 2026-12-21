import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FileText, ClipboardList, Users, Plus, Edit, Trash2, Search, Loader2, Save, Check, CheckCircle, Undo2, RefreshCw, User, Phone, Tag, Mars, Venus, PawPrint, Home, DollarSign, Calendar, AlertTriangle, ArrowUp, ArrowDown, ChevronDown, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import apiClient from '../utils/apiClient';
import AnimalImage from './shared/AnimalImage';
import InfoButton from './shared/InfoButton';
import { formatDate, parseLocalDate } from '../utils/dateFormatter';
import { getCurrencySymbol } from '../utils/locationUtils';
import { formatAnimalDisplayName } from '../utils/animalDisplayName';
import ContactAssignModal from './Contacts/ContactAssignModal';
import { generateInvoicePdf } from '../utils/invoicePdf';
import { reservationToInvoiceTransaction } from '../utils/reservationInvoice';
import { downloadBlob } from '../utils/nativeDownload';

const createEmptyWaitlistForm = () => {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    return { name: '', contactInfo: '', contactId: null, contactName: '', entryDate: localDate, speciesRequests: [{ species: '', counts: { Male: '', Female: '', Any: '' } }], notes: '' };
};
const toWaitlistDateInput = (value) => {
    if (!value) return '';
    const date = parseLocalDate(value);
    if (Number.isNaN(date.getTime())) return '';
    const pad = (part) => String(part).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};
const GENDER_CHOICES = ['Male', 'Female', 'Any'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF', 'INR', 'AED'];
const STATUS_PILL = {
    Available: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
    Booked: 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300',
};
const DUE_DONE = (status) => status === 'done'
    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
    : 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300';
const todayStr = () => new Date().toISOString().slice(0, 10);
// Normalises a species request to [{ gender, count }]. Legacy entries only have
// `genders` + a single total `amount`, so derive counts from those.
const getGenderCounts = (req) => {
    if (Array.isArray(req.genderCounts) && req.genderCounts.length > 0) return req.genderCounts.filter(c => c.count > 0);
    const amount = Number(req.amount) > 0 ? Number(req.amount) : 1;
    const g = req.genders || [];
    if (g.length === 1 && g[0] !== 'Any') return [{ gender: g[0], count: amount }];
    return [{ gender: 'Any', count: amount }];
};

const ReservationsPage = ({ authToken, API_BASE_URL, showModalMessage, onViewAnimal }) => {
    const { t } = useTranslation();
    // Stored statuses / genders stay English; only the shown text is translated (animalList.* keys).
    const STATUS_KEYS = { Available: 'available', Booked: 'booked' };
    const GENDER_KEYS = { Male: 'male', Female: 'female', Intersex: 'intersex', Mixed: 'mixed', Unknown: 'unknown' };
    const statusText = (s) => (STATUS_KEYS[s] ? t(`animalList.${STATUS_KEYS[s]}`) : s);
    const genderText = (g) => (GENDER_KEYS[g] ? t(`animalList.${GENDER_KEYS[g]}`) : g);
    const [activeTab, setActiveTab] = useState('animals');
    const [waitlistView, setWaitlistView] = useState('active'); // 'active' | 'history'
    // Waitlist sort preference: 'oldest' (entryDate ASC, default) | 'newest' (entryDate DESC)
    // | 'manual' (custom order, driven by the chevrons on each card).
    const [wlSort, setWlSort] = useState(() => {
        const saved = localStorage.getItem('wlSort');
        return saved === 'newest' || saved === 'manual' ? saved : 'oldest';
    });
    const [animals, setAnimals] = useState([]);
    const [animalsLoading, setAnimalsLoading] = useState(true);
    const [waitlist, setWaitlist] = useState([]);
    const [waitlistLoading, setWaitlistLoading] = useState(true);
    const [speciesOptions, setSpeciesOptions] = useState([]);
    const [wlSpeciesFocus, setWlSpeciesFocus] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    // Animals-tab filters ('' / 'all' = no filter).
    const [speciesFilter, setSpeciesFilter] = useState('');
    const [genderFilter, setGenderFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [assignedFilter, setAssignedFilter] = useState('all'); // 'all' | 'assigned' | 'unassigned'
    const [paymentFilter, setPaymentFilter] = useState(''); // '' | 'due' | 'done'
    // Shared with Budget Tracker + Supplies currency pickers (same localStorage key).
    const [currency, setCurrency] = useState(() => localStorage.getItem('budgetCurrency') || 'USD');

    // Per-animal reservation editor state, keyed by id_public.
    const [resForms, setResForms] = useState({});
    // The page-level currency drives every per-animal currency dropdown: flipping it also
    // rewrites reservation drafts that are already open, so one change at the top is enough.
    const handleCurrencyChange = (c) => {
        setCurrency(c);
        localStorage.setItem('budgetCurrency', c);
        setResForms(prev => {
            const next = { ...prev };
            Object.keys(next).forEach(id => { next[id] = { ...next[id], priceCurrency: c }; });
            return next;
        });
    };
    const [editingAnimalId, setEditingAnimalId] = useState(null);
    const [resSaving, setResSaving] = useState(false);
    const [rehomingId, setRehomingId] = useState(null);
    // Spinner lock for the card's quick "Paid" action.
    const [paidSavingId, setPaidSavingId] = useState(null);
    // Contacts book used to spot buyers whose contact is linked to a CritterTrack
    // account (linkedCTUID), so rehoming can offer a true ownership transfer.
    const [contacts, setContacts] = useState([]);
    // Seller name printed on invoices, and a spinner lock for the card's invoice action.
    const [issuerName, setIssuerName] = useState('');
    const [invoicingId, setInvoicingId] = useState(null);

    // Waitlist add/edit form
    const [wlFormVisible, setWlFormVisible] = useState(false);
    const [editingWlId, setEditingWlId] = useState(null);
    const [wlForm, setWlForm] = useState(createEmptyWaitlistForm);
    const [wlSaving, setWlSaving] = useState(false);
    // Contact picker for the waitlist form (assign an existing Contacts record).
    const [wlContactModalOpen, setWlContactModalOpen] = useState(false);
    const [expandedSpecGroups, setExpandedSpecGroups] = useState({});

    const fetchAnimals = useCallback(async () => {
        if (!authToken) return;
        setAnimalsLoading(true);
        try {
            const res = await apiClient.get('/animals');
            setAnimals((res.data || []).filter(a => !a.archived && !a.isViewOnly));
        } catch (err) { console.error('[fetchReservationAnimals]', err); }
        setAnimalsLoading(false);
    }, [authToken]);

    const fetchWaitlist = useCallback(async () => {
        if (!authToken) return;
        setWaitlistLoading(true);
        try {
            // The requested order is passed through so the server returns the entries in
            // that order too (the client re-sorts as well, so both agree).
            const res = await apiClient.get('/waitlist', { params: { sort: wlSort } });
            setWaitlist(res.data || []);
        } catch (err) { console.error('[fetchWaitlist]', err); }
        setWaitlistLoading(false);
    }, [authToken, wlSort]);

    const fetchSpecies = useCallback(async () => {
        try {
            const res = await apiClient.get('/species');
            setSpeciesOptions((res.data || []).map(s => s.name).filter(Boolean));
        } catch (err) { console.error('[fetchSpecies]', err); setSpeciesOptions([]); }
    }, []);

    const fetchContacts = useCallback(async () => {
        if (!authToken) return;
        try {
            const res = await apiClient.get('/contacts');
            setContacts(res.data || []);
        } catch (err) { console.error('[fetchReservationContacts]', err); }
    }, [authToken]);

    useEffect(() => { fetchAnimals(); }, [fetchAnimals]);

    // The full animal modal (opened from the card image) edits animals outside this page and
    // broadcasts 'animal-updated' / 'animals-changed' mirror those so status, species etc.
    // changed there show up here immediately (an animal that is no longer Available/Booked
    // simply drops out of the list via the sale filter).
    useEffect(() => {
        const onUpdated = (e) => {
            const u = e.detail;
            if (!u?.id_public) return;
            setAnimals(prev => (u.archived
                ? prev.filter(a => a.id_public !== u.id_public)
                : prev.map(a => (a.id_public === u.id_public ? { ...a, ...u } : a))));
        };
        const onChanged = () => {
            if (!authToken) return;
            apiClient.get('/animals')
                .then(res => setAnimals((res.data || []).filter(a => !a.archived && !a.isViewOnly)))
                .catch(err => console.error('[refreshReservationAnimals]', err));
        };
        window.addEventListener('animal-updated', onUpdated);
        window.addEventListener('animals-changed', onChanged);
        return () => {
            window.removeEventListener('animal-updated', onUpdated);
            window.removeEventListener('animals-changed', onChanged);
        };
    }, [authToken]);
    useEffect(() => { fetchWaitlist(); }, [fetchWaitlist]);
    useEffect(() => { fetchSpecies(); }, [fetchSpecies]);
    useEffect(() => { fetchContacts(); }, [fetchContacts]);
    useEffect(() => {
        if (!authToken) return;
        apiClient.get('/users/profile')
            .then(res => setIssuerName(res.data?.breederName || res.data?.personalName || ''))
            .catch(() => {});
    }, [authToken]);

    // --- Waitlist multi-species helpers ---------------------------------------
    // A waitlist entry "fits" an animal if ANY of its speciesRequests matches the
    // animal's species AND (genders includes 'Any' OR genders includes the animal's gender).
    const entryFitsAnimal = (entry, animal) => {
        const reqs = entry.speciesRequests || (entry.species ? [{ species: entry.species, genders: entry.genders || [], amount: entry.amount }] : []);
        return reqs.some(req => {
            if (!req.species || req.species.toLowerCase() !== (animal.species || '').toLowerCase()) return false;
            return getGenderCounts(req).some(c => c.gender === 'Any' || c.gender === animal.gender);
        });
    };

    // Fulfillment for one species request, counted per gender.
    //
    // Every gender gets its own counter (Female / Male / Any) showing how many animals
    // of that gender are assigned against how many were requested for it.
    //
    // Gender-specific demands are filled first; whatever is left over (extra females,
    // extra males, other genders) can then satisfy an "Any" demand.
    const computeRequestFulfillment = (req, assignedAnimals) => {
        const same = (assignedAnimals || []).filter(a => a.species && a.species.toLowerCase() === (req.species || '').toLowerCase());
        const counts = getGenderCounts(req);
        const requestedFor = (g) => counts.filter(c => c.gender === g).reduce((s, c) => s + c.count, 0);
        const assignedFor = (g) => same.filter(a => a.gender === g).length;

        const cFemale = requestedFor('Female');
        const cMale = requestedFor('Male');
        const cAny = requestedFor('Any');
        const aFemale = assignedFor('Female');
        const aMale = assignedFor('Male');

        // Gender-specific demands are satisfied first…
        const usedFemale = Math.min(aFemale, cFemale);
        const usedMale = Math.min(aMale, cMale);
        // …and everything that is left over can fill an "Any" demand.
        const leftovers = Math.max(0, same.length - usedFemale - usedMale);

        const requested = cFemale + cMale + cAny;
        const fulfilled = usedFemale + usedMale + Math.min(leftovers, cAny);
        // Uncapped: every assigned animal of this species, so extra assignments stay visible.
        const matched = same.length;

        // One counter per gender that was actually asked for. The counters are uncapped
        // (an over-assignment shows as e.g. 2/1 instead of being hidden behind the cap).
        const genderCounters = [
            { gender: 'Female', requested: cFemale, matched: aFemale },
            { gender: 'Male', requested: cMale, matched: aMale },
            { gender: 'Any', requested: cAny, matched: cAny > 0 ? leftovers : 0 },
        ].filter(c => c.requested > 0);

        return {
            ...req,
            breakdown: counts,
            requested,
            fulfilled,
            matched,
            genderCounters,
            remaining: Math.max(0, requested - fulfilled),
            isFulfilled: fulfilled >= requested,
        };
    };

    // The animals that count towards an entry's fulfillment. Two sources:
    //  - the snapshot stored on the entry (finalized entries), and
    //  - the live animals still reserved to this entry (active entries), which the
    //    backend only copies into assignedAnimals when the entry is finalized.
    // The live reservation is the source of truth while an entry is active, so without it
    // an active entry would always show "0 / N" fulfilled.
    const getEntryAssignedAnimals = (entry) => {
        const byId = new Map();
        (entry.assignedAnimals || []).forEach(a => {
            if (!a?.id_public) return;
            byId.set(a.id_public, { ...a });
        });
        animals.forEach(a => {
            if (!a?.id_public || !a.reservedWaitlistEntryId) return;
            if (String(a.reservedWaitlistEntryId) !== String(entry._id)) return;
            const existing = byId.get(a.id_public) || {};
            byId.set(a.id_public, {
                ...existing,
                id_public: a.id_public,
                name: existing.name || a.name,
                prefix: existing.prefix || a.prefix,
                suffix: existing.suffix || a.suffix,
                species: existing.species || a.species,
                gender: existing.gender || a.gender,
                // The reservation money comes from the live animal (the snapshot only
                // exists on finalized entries).
                reservedPrice: existing.reservedPrice ?? a.reservedPrice ?? null,
                reservedPriceCurrency: existing.reservedPriceCurrency || a.reservedPriceCurrency || null,
                reservedDeposit: existing.reservedDeposit ?? a.reservedDeposit ?? null,
                reservedDepositStatus: existing.reservedDepositStatus ?? a.reservedDepositStatus ?? null,
                reservedPaymentStatus: existing.reservedPaymentStatus ?? a.reservedPaymentStatus ?? null,
            });
        });
        return Array.from(byId.values());
    };

    // The deposit/payment still outstanding for an entry's assigned animals.
    //
    // Each animal carries its own reservation money, and the money can be in different
    // currencies, so the totals are grouped per currency rather than summed blindly.
    //
    // The deposit is PART OF the price, not on top of it: with a price of 75 and a
    // paid deposit of 25, the outstanding payment is 50. The two figures therefore
    // always add up to what is still owed, and never double-count:
    //
    //   deposit paid / due = the charged deposit, paid once it (or the full price) is marked done
    //   payment paid / due = the price minus the deposit (the balance), by the payment status
    //   The four figures always add up to the total price.
    //
    //   price 75, deposit 25 unpaid -> 25 deposit due + 50 payment due = 75 owed
    //   price 75, deposit 25 paid   ->  0 deposit due + 50 payment due = 50 owed
    //   price 75, no deposit        ->  0 deposit due + 75 payment due = 75 owed
    const computeEntryTotals = (assigned, includeSettled = false) => {
        const byCurrency = new Map();
        const addTo = (currency, key, amount) => {
            const c = currency || 'USD';
            if (!byCurrency.has(c)) byCurrency.set(c, { currency: c, depositDue: 0, depositPaid: 0, paymentDue: 0, paymentPaid: 0, totalPrice: 0 });
            byCurrency.get(c)[key] += amount;
        };
        (assigned || []).forEach(a => {
            const currency = a.reservedPriceCurrency || 'USD';
            const deposit = parseFloat(a.reservedDeposit) || 0;
            const price = a.reservedPrice != null ? Number(a.reservedPrice) || 0 : 0;
            if (price > 0) addTo(currency, 'totalPrice', price);
            const paymentDone = a.reservedPaymentStatus === 'done';
            // Deposit: paid once it is marked done, or once the whole price is marked paid.
            if (deposit > 0) addTo(currency, (a.reservedDepositStatus === 'done' || paymentDone) ? 'depositPaid' : 'depositDue', deposit);
            // Payment = the balance (price minus the deposit, which is part of the price).
            if (price > 0) addTo(currency, paymentDone ? 'paymentPaid' : 'paymentDue', Math.max(0, price - deposit));
        });
        return Array.from(byCurrency.values()).filter(row => includeSettled || row.depositDue > 0 || row.paymentDue > 0);
    };

    const computeEntryFulfillment = (entry) => {
        const reqs = entry.speciesRequests || (entry.species ? [{ species: entry.species, genders: entry.genders || [], amount: entry.amount }] : []);
        const assigned = getEntryAssignedAnimals(entry);
        const progress = reqs.map(r => computeRequestFulfillment(r, assigned));
        return {
            progress,
            assigned,
            totals: computeEntryTotals(assigned),
            totalRequested: progress.reduce((s, p) => s + p.requested, 0),
            totalFulfilled: progress.reduce((s, p) => s + p.fulfilled, 0),
            // Uncapped: summed across requests, so over-assignment stays visible.
            totalMatched: progress.reduce((s, p) => s + p.matched, 0),
            isFulfilled: progress.length > 0 && progress.every(p => p.isFulfilled),
        };
    };

    const emptySpeciesRequest = () => ({ species: '', counts: { Male: '', Female: '', Any: '' } });
    const setWlCount = (reqIndex, g, value) => setWlForm(f => {
        const reqs = [...f.speciesRequests];
        reqs[reqIndex] = { ...reqs[reqIndex], counts: { ...reqs[reqIndex].counts, [g]: value } };
        return { ...f, speciesRequests: reqs };
    });
    const addWlSpeciesRow = () => setWlForm(f => ({ ...f, speciesRequests: [...f.speciesRequests, emptySpeciesRequest()] }));
    const removeWlSpeciesRow = (idx) => setWlForm(f => {
        const reqs = f.speciesRequests.filter((_, i) => i !== idx);
        return { ...f, speciesRequests: reqs.length > 0 ? reqs : [emptySpeciesRequest()] };
    });
    const setWlSpeciesField = (reqIndex, field, value) => setWlForm(f => {
        const reqs = [...f.speciesRequests];
        reqs[reqIndex] = { ...reqs[reqIndex], [field]: value };
        return { ...f, speciesRequests: reqs };
    });

    // Animals available for sale: status Available or Booked.
    const baseSaleAnimals = useMemo(
        () => animals.filter(a => a.status === 'Available' || a.status === 'Booked'),
        [animals]
    );
    // Species/gender choices only list what actually exists among sale animals.
    const filterSpeciesOptions = useMemo(
        () => [...new Set(baseSaleAnimals.map(a => a.species).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
        [baseSaleAnimals]
    );
    const filterGenderOptions = useMemo(
        () => [...new Set(baseSaleAnimals.map(a => a.gender).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
        [baseSaleAnimals]
    );
    const isAssigned = (a) => !!(a.reservedBuyerName || a.reservedWaitlistEntryId);
    const saleAnimals = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        return baseSaleAnimals
            .filter(a => !speciesFilter || a.species === speciesFilter)
            .filter(a => !genderFilter || a.gender === genderFilter)
            .filter(a => !statusFilter || a.status === statusFilter)
            .filter(a => assignedFilter === 'all' || (assignedFilter === 'assigned' ? isAssigned(a) : !isAssigned(a)))
            // Payment filter: only reserved animals carry a payment status, so unassigned
            // animals drop out of both the Due and Done views.
            .filter(a => !paymentFilter || (isAssigned(a) && ((a.reservedPaymentStatus || 'due') === paymentFilter)))
            .filter(a => !q || [a.name, a.prefix, a.suffix, a.id_public, a.species, a.breed, a.reservedBuyerName].filter(Boolean).join(' ').toLowerCase().includes(q))
            .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }, [baseSaleAnimals, searchTerm, speciesFilter, genderFilter, statusFilter, assignedFilter, paymentFilter]);
    const filtersActive = !!(speciesFilter || genderFilter || statusFilter || assignedFilter !== 'all' || paymentFilter || searchTerm.trim());
    const clearFilters = () => { setSpeciesFilter(''); setGenderFilter(''); setStatusFilter(''); setAssignedFilter('all'); setPaymentFilter(''); setSearchTerm(''); };

    // Stats across every Available / Booked animal (not narrowed by the filters above).
    const assignedForStats = baseSaleAnimals.filter(isAssigned);
    const dueTotals = computeEntryTotals(assignedForStats, true);
    const dueList = (key) => dueTotals.filter(row => row[key] > 0).map(row => ({ currency: row.currency, amount: row[key] }));
    const reservationStats = {
        assigned: assignedForStats.length,
        unassigned: baseSaleAnimals.length - assignedForStats.length,
        depositDue: dueList('depositDue'),
        paymentDue: dueList('paymentDue'),
        depositPaid: dueList('depositPaid'),
        paymentPaid: dueList('paymentPaid'),
    };
    // One figure per currency, since reservations can be priced in different currencies.
    const formatDueTotals = (list) => (list.length
        ? list.map(d => `${getCurrencySymbol(d.currency)}${Math.round(d.amount * 100) / 100}`).join(' / ')
        : `${getCurrencySymbol(currency)}0`);

    const activeWaitlist = useMemo(() => waitlist.filter(e => e.isActive !== false), [waitlist]);
    const historyWaitlist = useMemo(() => waitlist.filter(e => e.isActive === false), [waitlist]);
    const shownWaitlist = waitlistView === 'active' ? activeWaitlist : historyWaitlist;

    // Waitlist sort: 'oldest' / 'newest' by entryDate, 'manual' = the custom order set
    // with the chevrons on each card.
    //
    // In the custom order, entries that have never been positioned (sortOrder 0) go
    // LAST otherwise every newly added entry jumped to the top and scrambled the
    // order the user had set.
    const sortedWaitlist = useMemo(() => {
        const entries = [...shownWaitlist];
        const byEntryDate = (a, b) => {
            const da = new Date(a.entryDate || a.createdAt).getTime();
            const db = new Date(b.entryDate || b.createdAt).getTime();
            return da - db;
        };
        if (wlSort === 'manual') {
            return entries.sort((a, b) => {
                const sa = a.sortOrder > 0 ? a.sortOrder : Infinity;
                const sb = b.sortOrder > 0 ? b.sortOrder : Infinity;
                if (sa !== sb) return sa - sb;
                return byEntryDate(a, b);
            });
        }
        return entries.sort((a, b) => (wlSort === 'oldest' ? byEntryDate(a, b) : byEntryDate(b, a)));
    }, [shownWaitlist, wlSort]);

    // Seed/clear an animal's inline editor from its stored reservation.
    // Currency is the exception: it always follows the page-level currency toggle (not the
    // stored value), so flipping the toggle at the top sets every animal's dropdown at once.
    const seedResForm = (animal) => ({
        buyerName: animal.reservedBuyerName || '',
        buyerContact: animal.reservedBuyerContact || '',
        waitlistEntryId: animal.reservedWaitlistEntryId ? String(animal.reservedWaitlistEntryId) : '',
        // When the animal already has a public sale price, pre-fill the reservation editor's
        // price/currency so the seller doesn't have to re-enter it.
        price: animal.reservedPrice ?? (animal.isForSale && animal.salePriceAmount != null ? animal.salePriceAmount : ''),
        priceCurrency: animal.reservedPriceCurrency || (animal.isForSale && animal.salePriceCurrency ? animal.salePriceCurrency : currency),
        salePlacementType: animal.isForSale ? animal.salePlacementType || '' : '',
        /* Placement type selector - Pet or Breeder */
        placementType: animal.isForSale ? animal.salePlacementType || '' : '',
        deposit: animal.reservedDeposit ?? '',
        depositStatus: animal.reservedDepositStatus || 'due',
        paymentStatus: animal.reservedPaymentStatus || 'due',
        date: animal.reservedDate ? new Date(animal.reservedDate).toISOString().slice(0, 10) : '',
    });
    const getResForm = (animal) => resForms[animal.id_public] || seedResForm(animal);
    const setResField = (animal, field, value) => {
        if (field === 'waitlistEntryId') {
            // Picking a waitlist entry fills the buyer name/contact from it.
            const entry = waitlist.find(e => String(e._id) === String(value));
            setResForms(prev => ({
                ...prev,
                [animal.id_public]: {
                    ...(prev[animal.id_public] || seedResForm(animal)),
                    waitlistEntryId: value,
                    buyerName: entry ? entry.name : (prev[animal.id_public]?.buyerName ?? animal.reservedBuyerName ?? ''),
                    buyerContact: entry ? (entry.contactInfo || '') : (prev[animal.id_public]?.buyerContact ?? animal.reservedBuyerContact ?? ''),
                },
            }));
            return;
        }
        setResForms(prev => ({ ...prev, [animal.id_public]: { ...(prev[animal.id_public] || seedResForm(animal)), [field]: value } }));
    };
    const handleSaveReservation = async (animal) => {
        const f = getResForm(animal);
        setResSaving(true);
        try {
            const isBooking = !!f.buyerName?.trim();
            const salePrice = f.price !== '' && f.price != null ? Number(f.price) : null;
            const status = isBooking ? 'Booked' : 'Available';
            // Only mirror the reservation price to the public sale listing when the animal
            // is Available. When Booked, remove the public sale listing.
            const isForSale = status === 'Available' && salePrice != null;
            const payload = {
                reservedBuyerName: f.buyerName?.trim() || null,
                reservedBuyerContact: f.buyerContact?.trim() || null,
                reservedWaitlistEntryId: f.waitlistEntryId || null,
                reservedPrice: salePrice,
                reservedPriceCurrency: f.priceCurrency || currency,
                reservedDeposit: f.deposit !== '' && f.deposit != null ? Number(f.deposit) : null,
                reservedDepositStatus: f.depositStatus || 'due',
                reservedPaymentStatus: f.paymentStatus || 'due',
                reservedDate: f.date || null,
                status,
                isForSale,
                salePlacementType: isForSale ? (f.salePlacementType || '') : null,
                salePriceAmount: isForSale ? salePrice : null,
                salePriceCurrency: isForSale ? (f.priceCurrency || currency) : null,
            };
            const res = await apiClient.put(`/animals/${animal.id_public}`, payload);
            const updated = res.data?.animal || res.data;
            setAnimals(prev => prev.map(a => (a.id_public === animal.id_public ? { ...a, ...(updated || {}), ...payload } : a)));
            setResForms(prev => { const next = { ...prev }; delete next[animal.id_public]; return next; });
            setEditingAnimalId(null);
            window.dispatchEvent(new Event('animals-changed'));
            showModalMessage?.(t('reservations.msg.success'), t('reservations.msg.saved'));
        } catch (err) {
            console.error('[saveReservation]', err);
            showModalMessage?.(t('reservations.msg.error'), err.response?.data?.message || t('reservations.msg.saveFailed'));
        }
        setResSaving(false);
    };

    const handleClearReservation = async (animal) => {
        if (!window.confirm(t('reservations.msg.clearConfirm', { name: animal.name || animal.id_public }))) return;
        setResSaving(true);
        try {
            const payload = {
                reservedBuyerName: null, reservedBuyerContact: null, reservedWaitlistEntryId: null,
                reservedPrice: null, reservedDeposit: null, reservedDate: null,
                reservedDepositStatus: null, reservedPaymentStatus: null, status: 'Available',
            };
            await apiClient.put(`/animals/${animal.id_public}`, payload);
            setAnimals(prev => prev.map(a => (a.id_public === animal.id_public ? { ...a, ...payload } : a)));
            setResForms(prev => { const next = { ...prev }; delete next[animal.id_public]; return next; });
            setEditingAnimalId(null);
            window.dispatchEvent(new Event('animals-changed'));
        } catch (err) {
            console.error('[clearReservation]', err);
            showModalMessage?.(t('reservations.msg.error'), t('reservations.msg.clearFailed'));
        }
        setResSaving(false);
    };

    // Quick action: flip the reservation's payment status to Done without opening the editor.
    const handleMarkPaid = async (animal) => {
        setPaidSavingId(animal.id_public);
        try {
            await apiClient.put(`/animals/${animal.id_public}`, { reservedPaymentStatus: 'done' });
            setAnimals(prev => prev.map(a => (a.id_public === animal.id_public ? { ...a, reservedPaymentStatus: 'done' } : a)));
            // Keep an open editor draft in sync so the select doesn't show a stale value.
            setResForms(prev => prev[animal.id_public]
                ? { ...prev, [animal.id_public]: { ...prev[animal.id_public], paymentStatus: 'done' } }
                : prev);
            window.dispatchEvent(new Event('animals-changed'));
            showModalMessage?.(t('reservations.msg.success'), t('reservations.msg.markedPaid', { name: animal.name || animal.id_public }));
        } catch (err) {
            console.error('[markPaid]', err);
            showModalMessage?.(t('reservations.msg.error'), err.response?.data?.message || t('reservations.msg.paidFailed'));
        }
        setPaidSavingId(null);
    };

    // Download a PDF invoice for the reservation. Nothing is saved to the Budget: a sale only
    // reaches the Budget once the reservation is finalized (the animal is rehomed).
    const handleInvoice = async (animal) => {
        setInvoicingId(animal.id_public);
        try {
            const code = animal.reservedPriceCurrency || currency;
            const transaction = reservationToInvoiceTransaction(animal, new Date().toISOString());
            const { blob, filename } = await generateInvoicePdf({
                transaction, issuerName, currencySymbol: getCurrencySymbol(code),
            });
            await downloadBlob(blob, filename);
        } catch (err) {
            console.error('[reservationInvoice]', err);
            showModalMessage?.(t('reservations.msg.error'), t('reservations.msg.invoiceFailed'));
        }
        setInvoicingId(null);
    };

    // Find the Contacts record behind a reservation's buyer, so rehoming can offer a true
    // transfer when that contact is linked to a CritterTrack account (linkedCTUID).
    // Sources: the waitlist entry the reservation came from (only while the buyer name still
    // matches that entry a manually overridden buyer disqualifies it), then an exact
    // name match against the contacts book. Returns the contact's linkedCTUID or null.
    const findLinkedBuyerCtuid = (animal, buyer) => {
        if (!buyer) return null;
        const norm = (s) => (s || '').trim().toLowerCase();
        const b = norm(buyer);
        const entry = animal.reservedWaitlistEntryId
            ? waitlist.find(e => String(e._id) === String(animal.reservedWaitlistEntryId))
            : null;
        if (entry) {
            // The waitlist route populates contactId; fall back to the fetched list for plain ids.
            const entryContact = entry.contactId && typeof entry.contactId === 'object'
                ? entry.contactId
                : contacts.find(c => String(c._id) === String(entry.contactId));
            if (entryContact?.linkedCTUID && (b === norm(entry.name) || b === norm(entryContact.personalName) || b === norm(entryContact.breederName))) {
                return entryContact.linkedCTUID;
            }
        }
        const match = contacts.find(c => c.linkedCTUID && (b === norm(c.personalName) || b === norm(c.breederName)));
        return match ? match.linkedCTUID : null;
    };

    // Find the Contacts record behind a reservation's buyer (no CTUID required). Same sources as
    // findLinkedBuyerCtuid: the waitlist entry's linked contact while the buyer name still matches,
    // then an exact name match against the contacts book. Returns the contact or null.
    const findBuyerContact = (animal, buyer) => {
        if (!buyer) return null;
        const norm = (s) => (s || '').trim().toLowerCase();
        const b = norm(buyer);
        const entry = animal.reservedWaitlistEntryId
            ? waitlist.find(e => String(e._id) === String(animal.reservedWaitlistEntryId))
            : null;
        if (entry?.contactId) {
            const entryContactId = typeof entry.contactId === 'object' ? entry.contactId._id : entry.contactId;
            const entryContact = contacts.find(c => String(c._id) === String(entryContactId))
                || (typeof entry.contactId === 'object' ? entry.contactId : null);
            if (entryContact && (b === norm(entry.name) || b === norm(entryContact.personalName) || b === norm(entryContact.breederName))) {
                return entryContact;
            }
        }
        return contacts.find(c => b === norm(c.personalName) || b === norm(c.breederName)) || null;
    };

    // Record the sold animal on the buyer's contact as an owned (keeper-role) animal so it shows
    // under the contact's Owned Animals. Mirrors what the animal form does when an owner contact
    // is picked. Never undoes the sale on failure. If the contact already has the animal as a
    // breeder, the role becomes 'both' so the breeder link isn't lost.
    const assignAnimalToBuyerContact = async (animal, buyer) => {
        const contact = findBuyerContact(animal, buyer);
        if (!contact?._id) return;
        try {
            const existing = (contact.assignedAnimals || []).find(a => a.animalId_public === animal.id_public);
            const role = existing && (existing.role === 'breeder' || existing.role === 'both') ? 'both' : 'keeper';
            await apiClient.post(`/contacts/${contact._id}/assign-animal`, { animalId_public: animal.id_public, role });
        } catch (err) {
            console.error('[assign-animal] Failed to link sold animal to buyer contact:', err);
        }
    };

    // Resolve a contact's linkedCTUID to a CritterTrack account and, when the user confirms,
    // send a real ownership-transfer request for the rehomed animal (the buyer accepts it
    // from their own account). Failures never undo the rehome itself.
    const maybeSendTrueTransfer = async (animal, buyer, ctuid, price) => {
        try {
            const res = await apiClient.get('/public/profiles/search', { params: { query: ctuid, limit: 10 } });
            const results = res.data || [];
            // linkedCTUID may be formatted ("CTU-1") while id_public is stored plain ("CTU1").
            const norm = (s) => String(s || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
            const recipient = results.find(u => norm(u.id_public) === norm(ctuid)) || (results.length === 1 ? results[0] : null);
            if (!recipient?.userId_backend) return;
            if (!window.confirm(t('reservations.msg.transferConfirm', { buyer, ctuid, name: animal.name || animal.id_public }))) return;
            await apiClient.post('/transfers', {
                animalId_public: animal.id_public,
                toUserId: recipient.userId_backend,
                price: price ?? 0,
                notes: t('reservations.msg.transferNotes', { buyer }),
                transferType: 'sale',
            });
            showModalMessage?.(t('reservations.msg.success'), t('reservations.msg.transferRequested', { name: animal.name || animal.id_public, buyer, ctuid }));
        } catch (err) {
            console.error('[rehomeTransfer]', err);
            showModalMessage?.(t('reservations.msg.error'), t('reservations.msg.transferFailed', { buyer, reason: err.response?.data?.message || err.message }));
        }
    };

    // Quick action: promote the reservation into the animal's Sale info (date, price, buyer 
    // which auto-creates the Budget sale transaction server-side) and mark Rehomed + archived.
    const handleRehome = async (animal) => {
        const resForm = getResForm(animal);
        const buyer = (resForm.buyerName?.trim() || animal.reservedBuyerName || '').trim();
        const price = resForm.price !== '' && resForm.price != null ? Number(resForm.price) : (animal.reservedPrice ?? null);
        if (!buyer) { showModalMessage?.(t('reservations.msg.missingBuyerTitle'), t('reservations.msg.missingBuyer')); return; }
        if (price == null || Number.isNaN(price)) { showModalMessage?.(t('reservations.msg.missingPriceTitle'), t('reservations.msg.missingPrice')); return; }
        const saleDate = resForm.date || (animal.reservedDate ? new Date(animal.reservedDate).toISOString().slice(0, 10) : todayStr());
        if (!window.confirm(t('reservations.msg.rehomeConfirm', { name: animal.name || animal.id_public, buyer }))) return;
        // Prefer CTUID-linked ownership over free-text manualownerName.
        const linkedCtuid = findLinkedBuyerCtuid(animal, buyer);
        setRehomingId(animal.id_public);
        try {
            const payload = {
                saleDate,
                salePrice: price,
                saleRecordCurrency: resForm.priceCurrency || animal.reservedPriceCurrency || 'USD',
                buyerName: buyer,
                buyerContact: resForm.buyerContact?.trim() || animal.reservedBuyerContact || null,
                ...(linkedCtuid ? { ownerId_public: linkedCtuid } : { manualownerName: buyer }),
                // Clear the pending reservation it has been fulfilled.
                reservedBuyerName: null, reservedBuyerContact: null, reservedWaitlistEntryId: null,
                reservedPrice: null, reservedDeposit: null, reservedDate: null,
                reservedDepositStatus: null, reservedPaymentStatus: null,
                status: 'Rehomed', archived: true,
            };
            const res = await apiClient.put(`/animals/${animal.id_public}`, payload);
            const updated = res.data?.animal || res.data;
            setAnimals(prev => prev.map(a => (a.id_public === animal.id_public ? { ...a, ...(updated || {}), ...payload } : a)));
            setResForms(prev => { const next = { ...prev }; delete next[animal.id_public]; return next; });
            setEditingAnimalId(null);
            window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: animal.id_public, status: 'Rehomed', archived: true } }));
            window.dispatchEvent(new Event('animals-changed'));
            showModalMessage?.(t('reservations.msg.success'), t('reservations.msg.rehomedOk', { name: animal.name || animal.id_public }));
            await assignAnimalToBuyerContact(animal, buyer);
            if (linkedCtuid) await maybeSendTrueTransfer(animal, buyer, linkedCtuid, price);
        } catch (err) {
            console.error('[rehomeAnimal]', err);
            showModalMessage?.(t('reservations.msg.error'), err.response?.data?.message || t('reservations.msg.rehomeFailed'));
        }
        setRehomingId(null);
    };

    const openWlForm = (entry) => {
        if (entry) {
            const reqs = entry.speciesRequests || (entry.species ? [{ species: entry.species, genders: entry.genders || [], amount: String(entry.amount ?? 1) }] : [emptySpeciesRequest()]);
            setWlForm({
                name: entry.name || '', contactInfo: entry.contactInfo || '',
                contactId: entry.contactId?._id || entry.contactId || null,
                contactName: entry.contactName || (entry.contactId?.personalName || ''),
                entryDate: toWaitlistDateInput(entry.entryDate),
                speciesRequests: reqs.map(r => { const counts = { Male: '', Female: '', Any: '' }; getGenderCounts(r).forEach(c => { counts[c.gender] = String(c.count); }); return { species: r.species || '', counts }; }),
                notes: entry.notes || '',
            });
            setEditingWlId(entry._id);
        } else {
            setWlForm(createEmptyWaitlistForm());
            setEditingWlId(null);
        }
        setWlFormVisible(true);
    };

    const handleWlSave = async () => {
        if (!wlForm.name.trim()) { showModalMessage?.(t('reservations.msg.missingNameTitle'), t('reservations.msg.missingName')); return; }
        // At least one species row must be filled in.
        const validRows = wlForm.speciesRequests.filter(r => r.species?.trim());
        if (validRows.length === 0) { showModalMessage?.(t('reservations.msg.missingSpeciesTitle'), t('reservations.msg.missingSpecies')); return; }
        setWlSaving(true);
        try {
            const payload = {
                name: wlForm.name.trim(), contactInfo: wlForm.contactInfo?.trim() || '',
                // null explicitly unlinks the contact; an id links/relinks it.
                contactId: wlForm.contactId || null,
                entryDate: wlForm.entryDate || undefined,
                speciesRequests: validRows.map(r => {
                    let genderCounts = GENDER_CHOICES
                        .map(g => ({ gender: g, count: parseInt(r.counts?.[g], 10) || 0 }))
                        .filter(c => c.count > 0);
                    if (genderCounts.length === 0) genderCounts = [{ gender: 'Any', count: 1 }];
                    return {
                        species: r.species.trim(),
                        genderCounts,
                        genders: genderCounts.map(c => c.gender),
                        amount: genderCounts.reduce((s, c) => s + c.count, 0),
                    };
                }),
                notes: wlForm.notes?.trim() || '',
            };
            if (editingWlId) {
                const res = await apiClient.patch(`/waitlist/${editingWlId}`, payload);
                setWaitlist(prev => prev.map(e => (e._id === editingWlId ? { ...e, ...res.data } : e)));
            } else {
                const res = await apiClient.post('/waitlist', payload);
                setWaitlist(prev => [res.data, ...prev]);
            }
            setWlForm(createEmptyWaitlistForm());
            setEditingWlId(null);
            setWlFormVisible(false);
            showModalMessage?.(t('reservations.msg.success'), editingWlId ? t('reservations.msg.wlUpdated') : t('reservations.msg.wlAdded'));
        } catch (err) {
            console.error('[saveWaitlist]', err);
            showModalMessage?.(t('reservations.msg.error'), err.response?.data?.message || t('reservations.msg.wlSaveFailed'));
        }
        setWlSaving(false);
    };

    const handleWlDelete = async (id) => {
        if (!window.confirm(t('reservations.msg.wlDeleteConfirm'))) return;
        try {
            await apiClient.delete(`/waitlist/${id}`);
            setWaitlist(prev => prev.filter(e => e._id !== id));
        } catch (err) {
            console.error('[deleteWaitlist]', err);
            showModalMessage?.(t('reservations.msg.error'), t('reservations.msg.wlDeleteFailed'));
        }
    };

    const handleWlFinalize = async (entry) => {
        // Collect assigned animals that have sale info (buyer + price) and can be auto-rehomed.
        const assignedAnimals = getEntryAssignedAnimals(entry);
        const animalsToRehome = assignedAnimals.filter(a => {
            const animal = animals.find(an => an.id_public === a.id_public);
            return animal && animal.reservedBuyerName && animal.reservedPrice != null;
        });

        const rehomeNote = animalsToRehome.length > 0
            ? `\n\n${t('reservations.msg.finalizeRehomeNote', { count: animalsToRehome.length })}`
            : '';
        if (!window.confirm(`${t('reservations.msg.finalizeConfirm', { name: entry.name })}${rehomeNote}`)) return;

        try {
            // Finalize first so the assigned-animal snapshot is captured before reservation links are cleared.
            const res = await apiClient.post(`/waitlist/${entry._id}/finalize`);
            setWaitlist(prev => prev.map(e => (e._id === entry._id ? { ...e, ...res.data } : e)));

            // Then rehome each assigned animal that has sale info.
            let rehomedCount = 0;
            for (const animal of animalsToRehome) {
                const fullAnimal = animals.find(an => an.id_public === animal.id_public);
                if (!fullAnimal) continue;
                const saleDate = fullAnimal.reservedDate
                    ? new Date(fullAnimal.reservedDate).toISOString().slice(0, 10)
                    : todayStr();
                // Same owner rule as handleRehome: prefer the linked contact's CTUID,
                // otherwise record the buyer name as the manual owner.
                const linkedCtuid = findLinkedBuyerCtuid(fullAnimal, fullAnimal.reservedBuyerName);
                try {
                    await apiClient.put(`/animals/${animal.id_public}`, {
                        saleDate,
                        salePrice: fullAnimal.reservedPrice,
                        saleRecordCurrency: fullAnimal.reservedPriceCurrency || 'USD',
                        buyerName: fullAnimal.reservedBuyerName,
                        buyerContact: fullAnimal.reservedBuyerContact || null,
                        ...(linkedCtuid ? { ownerId_public: linkedCtuid } : { manualownerName: fullAnimal.reservedBuyerName }),
                        reservedBuyerName: null, reservedBuyerContact: null, reservedWaitlistEntryId: null,
                        reservedPrice: null, reservedDeposit: null, reservedDate: null,
                        reservedDepositStatus: null, reservedPaymentStatus: null,
                        status: 'Rehomed', archived: true,
                    });
                    setAnimals(prev => prev.map(a => (a.id_public === animal.id_public
                        ? { ...a, status: 'Rehomed', archived: true,
                            reservedBuyerName: null, reservedBuyerContact: null, reservedWaitlistEntryId: null,
                            reservedPrice: null, reservedDeposit: null, reservedDate: null,
                            reservedDepositStatus: null, reservedPaymentStatus: null,
                            saleDate, salePrice: fullAnimal.reservedPrice,
                            saleRecordCurrency: fullAnimal.reservedPriceCurrency || 'USD',
                            buyerName: fullAnimal.reservedBuyerName,
                            buyerContact: fullAnimal.reservedBuyerContact || null,
                            ...(linkedCtuid ? { ownerId_public: linkedCtuid } : { manualownerName: fullAnimal.reservedBuyerName }) }
                        : a)));
                    await assignAnimalToBuyerContact(fullAnimal, fullAnimal.reservedBuyerName);
                    rehomedCount++;
                } catch (rehomeErr) {
                    console.error(`[finalizeWaitlist] Rehome failed for ${animal.id_public}:`, rehomeErr);
                }
            }

            const msg = animalsToRehome.length > 0
                ? t('reservations.msg.finalizedRehomed', { name: entry.name, done: rehomedCount, total: animalsToRehome.length })
                : t('reservations.msg.finalized', { name: entry.name });
            showModalMessage?.(t('reservations.msg.success'), msg);
        } catch (err) {
            console.error('[finalizeWaitlist]', err);
            showModalMessage?.(t('reservations.msg.error'), t('reservations.msg.finalizeFailed'));
        }
    };

    const handleWlReactivate = async (entry) => {
        try {
            const res = await apiClient.patch(`/waitlist/${entry._id}`, { isActive: true });
            setWaitlist(prev => prev.map(e => (e._id === entry._id ? { ...e, ...res.data } : e)));
        } catch (err) {
            console.error('[reactivateWaitlist]', err);
            showModalMessage?.(t('reservations.msg.error'), t('reservations.msg.reactivateFailed'));
        }
    };

    // Move a waitlist entry up/down one position by reordering the whole active list
    // and persisting the new sortOrder to the backend. Switches to manual sort mode
    // (this is the "override" the chevrons apply over the oldest/newest default).
    const handleWlMoveUp = async (entry) => {
        const idx = sortedWaitlist.findIndex(e => e._id === entry._id);
        if (idx <= 0) return;
        const ordered = [...sortedWaitlist];
        [ordered[idx - 1], ordered[idx]] = [ordered[idx], ordered[idx - 1]];
        await reorderWaitlist(ordered);
    };

    const handleWlMoveDown = async (entry) => {
        const idx = sortedWaitlist.findIndex(e => e._id === entry._id);
        if (idx < 0 || idx >= sortedWaitlist.length - 1) return;
        const ordered = [...sortedWaitlist];
        [ordered[idx], ordered[idx + 1]] = [ordered[idx + 1], ordered[idx]];
        await reorderWaitlist(ordered);
    };

    // Persist the new order. The active list is sent first (in its new order) and the
    // remaining entries follow, so every entry ends up with a unique position otherwise
    // two entries could share the same sortOrder and their relative order would flicker.
    const reorderWaitlist = async (orderedActive) => {
        try {
            const orderedIds = [
                ...orderedActive.map(e => e._id),
                ...waitlist.filter(e => !orderedActive.some(a => a._id === e._id)).map(e => e._id),
            ];
            await apiClient.post('/waitlist/reorder', { orderedIds });
            setWlSort('manual');
            localStorage.setItem('wlSort', 'manual');
            await fetchWaitlist();
            showModalMessage?.(t('reservations.msg.success'), t('reservations.msg.reordered'));
        } catch (err) {
            console.error('[reorderWaitlist]', err);
            showModalMessage?.(t('reservations.msg.error'), t('reservations.msg.reorderFailed'));
        }
    };

    const inputCls = 'w-full text-sm border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-green-400 focus:border-green-400';
    const cardCls = 'bg-white dark:bg-dark-card-bg rounded-xl shadow-lg overflow-hidden';

    return (
        <div className="p-3 sm:p-6 max-w-7xl mx-auto">
            <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                        <ClipboardList size={18} className="text-green-600 dark:text-green-400" />
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{t('reservations.title')}</h3>
                        <InfoButton title={t('reservations.infoTitle')} lessonId="reservations">
                            <p>{t('reservations.info1')}</p>
                            <p>{t('reservations.info2')}</p>
                        </InfoButton>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-gray-500 dark:text-dark-text-muted">
                        {t('reservations.currency')}
                        <select value={currency} onChange={e => handleCurrencyChange(e.target.value)}
                            className="border border-gray-300 dark:border-dark-text dark:bg-dark-surface dark:text-dark-text rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-green-400 focus:border-green-400"
                            title={t('reservations.currencyTip')}>
                            {CURRENCIES.map(c => <option key={c} value={c}>{getCurrencySymbol(c)} {c}</option>)}
                        </select>
                    </label>
                </div>
                <p className="text-xs text-gray-500 dark:text-dark-text-muted" data-testid="reservations-budget-note">{t('reservations.budgetNote')}</p>

                {/* Tabs */}
                <div className="flex gap-1 bg-gray-100 dark:bg-dark-surface rounded-xl p-1 w-fit">
                    {[{ id: 'animals', label: t('reservations.tabAnimals'), icon: PawPrint }, { id: 'waitlist', label: t('reservations.tabWaitlist'), icon: Users }].map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition ${activeTab === tab.id ? 'bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow' : 'text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text'}`}>
                            <tab.icon size={14} /> {tab.label}
                            <span className="text-xs bg-gray-200 dark:bg-dark-surface-hover px-1.5 py-0.5 rounded-full">{tab.id === 'animals' ? saleAnimals.length : activeWaitlist.length}</span>
                        </button>
                    ))}
                </div>

                {activeTab === 'animals' && (
                    <>
                        {/* Reservation stats */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2" data-testid="reservation-stats">
                            {[
                                [t('reservations.statUnassigned'), String(reservationStats.unassigned), 'stat-unassigned'],
                                [t('reservations.statAssigned'), String(reservationStats.assigned), 'stat-assigned'],
                                [t('reservations.statDepositsPaid'), formatDueTotals(reservationStats.depositPaid), 'stat-deposits-paid'],
                                [t('reservations.statDepositsDue'), formatDueTotals(reservationStats.depositDue), 'stat-deposits-due'],
                                [t('reservations.statPaymentsPaid'), formatDueTotals(reservationStats.paymentPaid), 'stat-payments-paid'],
                                [t('reservations.statPaymentsDue'), formatDueTotals(reservationStats.paymentDue), 'stat-payments-due'],
                            ].map(([label, value, testId]) => (
                                <div key={testId} className="rounded-lg border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-surface px-3 py-2" data-testid={testId}>
                                    <div className="text-xs text-gray-500 dark:text-dark-text-muted">{label}</div>
                                    <div className="mt-0.5 text-base font-semibold text-gray-900 dark:text-dark-text">{value}</div>
                                </div>
                            ))}
                        </div>
                        <div className={`${cardCls} p-2 sm:p-4 mb-4`}>
                            <div className="relative">
                                <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-dark-text-muted w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                <input type="text" placeholder={t('reservations.search')} value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                                    className="w-full pl-8 sm:pl-10 pr-2 sm:pr-3 py-1.5 sm:py-2 text-sm border border-gray-300 dark:border-dark-text-muted bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text dark:placeholder-dark-text-muted rounded-lg focus:ring-primary focus:border-primary" />
                            </div>
                            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 mt-2">
                                {[
                                    { id: 'species', label: t('reservations.fSpecies'), aria: t('reservations.fSpeciesAria'), value: speciesFilter, set: setSpeciesFilter, all: t('reservations.allSpecies'), opts: filterSpeciesOptions.map(s => [s, s]) },
                                    { id: 'gender', label: t('reservations.fGender'), aria: t('reservations.fGenderAria'), value: genderFilter, set: setGenderFilter, all: t('reservations.allGenders'), opts: filterGenderOptions.map(g => [g, genderText(g)]) },
                                    { id: 'status', label: t('reservations.fStatus'), aria: t('reservations.fStatusAria'), value: statusFilter, set: setStatusFilter, all: t('reservations.availableBooked'), opts: [['Available', statusText('Available')], ['Booked', statusText('Booked')]] },
                                    { id: 'assigned', label: t('reservations.fAssigned'), aria: t('reservations.fAssignedAria'), value: assignedFilter, set: setAssignedFilter, all: null, opts: [['all', t('reservations.all')], ['assigned', t('reservations.statAssigned')], ['unassigned', t('reservations.statUnassigned')]] },
                                    { id: 'payment', label: t('reservations.fPayment'), aria: t('reservations.fPaymentAria'), value: paymentFilter, set: setPaymentFilter, all: t('reservations.allPayments'), opts: [['due', t('reservations.due')], ['done', t('reservations.done')]] },
                                ].map(f => (
                                    <label key={f.id} className="text-[10px] font-medium text-gray-500 dark:text-dark-text-muted">
                                        {f.label}
                                        <select aria-label={f.aria} value={f.value} onChange={e => f.set(e.target.value)} className={`${inputCls} w-full mt-0.5`}>
                                            {f.all && <option value="">{f.all}</option>}
                                            {f.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                                        </select>
                                    </label>
                                ))}
                            </div>
                            {filtersActive && (
                                <div className="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-dark-text-muted">
                                    <span>{t('reservations.showing', { shown: saleAnimals.length, total: baseSaleAnimals.length })}</span>
                                    <button type="button" onClick={clearFilters} className="text-green-600 dark:text-green-400 hover:underline">{t('reservations.clearFilters')}</button>
                                </div>
                            )}
                        </div>

                        {animalsLoading ? (
                            <div className="text-center py-12 text-gray-500 dark:text-dark-text-muted"><Loader2 className="w-8 h-8 mx-auto mb-2 animate-spin" /> {t('reservations.loadingAnimals')}</div>
                        ) : saleAnimals.length === 0 ? (
                            <div className={`${cardCls} text-center py-8 sm:py-12 text-gray-500 dark:text-dark-text-muted`}>
                                <PawPrint className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 text-gray-300 dark:text-dark-border" />
                                <p className="text-base sm:text-lg font-medium">{t('reservations.noAnimals')}</p>
                                <p className="text-xs sm:text-sm mt-1">{t('reservations.noAnimalsHint')}</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                                {saleAnimals.map(animal => {
                                    const f = getResForm(animal);
                                    const isEditing = editingAnimalId === animal.id_public;
                                    const imgSrc = animal.imageUrl || animal.photoUrl;
                                    const hasReservation = !!(animal.reservedBuyerName || f.buyerName);
                                    // Stored deposit amount (read mode); 0/none = deposits not used for this animal.
                                    const depositAmt = parseFloat(animal.reservedDeposit) || 0;
                                    // The balance still to pay: the full price minus the deposit (the
                                    // deposit is part of the price, not on top of it).
                                    const fullPriceAmt = animal.reservedPrice != null ? Number(animal.reservedPrice) || 0 : 0;
                                    const paymentBalance = Math.max(0, fullPriceAmt - depositAmt);
                                    const wlEntry = animal.reservedWaitlistEntryId
                                        ? waitlist.find(e => String(e._id) === String(animal.reservedWaitlistEntryId))
                                        : null;
                                    const wlName = wlEntry?.name || null;
                                    // The buyer name is copied from the waitlist entry when one is picked,
                                    // so only show "via Waitlist" when it adds information.
                                    const showWlName = !!wlName && wlName !== animal.reservedBuyerName;
                                    return (
                                        <div key={animal.id_public} data-testid={`animal-card-${animal.id_public}`} className={cardCls}>
                                            <div className="p-3 sm:p-4 space-y-3">
                                                <div className="flex items-start gap-3">
                                                    <button type="button" onClick={() => onViewAnimal?.(animal)} disabled={!onViewAnimal}
                                                        aria-label={t('reservations.openAnimal', { name: animal.name || animal.id_public })} title={t('reservations.openAnimalTip')}
                                                        className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-dark-surface flex items-center justify-center ring-0 hover:ring-2 hover:ring-green-400 focus:outline-none focus:ring-2 focus:ring-green-400 transition cursor-pointer disabled:cursor-default">
                                                        <AnimalImage src={imgSrc} alt={animal.name} className="w-full h-full object-cover" iconSize={22} />
                                                    </button>
                                                    <div className="flex-1 min-w-0">
                                                        {/* Prefix + name + suffix, so the animal shows with its full
                                                            display name (matching the rest of the app). */}
                                                        <div className="flex items-baseline gap-2 flex-wrap min-w-0">
                                                            <div className="font-semibold text-gray-800 dark:text-dark-text truncate">{formatAnimalDisplayName(animal)}</div>
                                                            <div className="text-xs text-gray-500 dark:text-dark-text-muted font-mono shrink-0">{animal.id_public}</div>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${STATUS_PILL[animal.status] || STATUS_PILL.Available}`}>{statusText(animal.status)}</span>
                                                            <span className="text-[11px] text-gray-500 dark:text-dark-text-muted">{[animal.species, genderText(animal.gender)].filter(Boolean).join(' • ')}</span>
                                                        </div>
                                                    </div>
                                                    <button onClick={fetchAnimals} title={t('reservations.refresh')} className="text-gray-400 hover:text-gray-600 dark:hover:text-dark-text transition"><RefreshCw size={13} /></button>
                                                </div>

                                                {/* Reservation summary (read mode) */}
                                                {!isEditing && (
                                                    <div className="text-xs sm:text-sm space-y-1 bg-gray-50 dark:bg-dark-surface rounded-lg p-2.5">
                                                        <div className="flex justify-between gap-2 items-start">
                                                            <span className="text-gray-500 dark:text-dark-text-muted flex items-center gap-1 shrink-0"><User size={11} /> {t('reservations.buyer')}</span>
                                                            {/* A long buyer name wraps onto a second line inside its own
                                                                column the label stays put instead of the row jumping. */}
                                                            <span className="font-medium text-gray-800 dark:text-dark-text text-right min-w-0 break-words">{animal.reservedBuyerName || <span className="text-gray-400 dark:text-dark-text-muted font-normal">{t('reservations.unassigned')}</span>}</span>
                                                        </div>
                                                        {showWlName && <div className="flex justify-between gap-2 items-start"><span className="text-gray-500 dark:text-dark-text-muted shrink-0">{t('reservations.viaWaitlist')}</span><span className="font-medium text-gray-800 dark:text-dark-text text-right min-w-0 break-words">{wlName}</span></div>}
                                                        <div className="flex justify-between gap-2">
                                                            {/* "Full price" is the total price of the animal the deposit is
                                                                part of it, not on top of it. */}
                                                            <span className="text-gray-500 dark:text-dark-text-muted flex items-center gap-1"><DollarSign size={11} /> {t('reservations.fullPrice')}</span>
                                                            <span className="font-medium text-gray-800 dark:text-dark-text">{animal.reservedPrice != null ? `${getCurrencySymbol(animal.reservedPriceCurrency || currency)}${animal.reservedPrice}` : <span className="text-gray-400 dark:text-dark-text-muted font-normal">•</span>}</span>
                                                        </div>
                                                        <div className="flex justify-between gap-2 items-center">
                                                            <span className="text-gray-500 dark:text-dark-text-muted">{t('reservations.deposit')}{depositAmt > 0 ? ` (${getCurrencySymbol(animal.reservedPriceCurrency || currency)}${animal.reservedDeposit})` : ''}</span>
                                                            {/* Due/Done only means something when a deposit is actually charged */}
                                                            {depositAmt > 0 ? (
                                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${DUE_DONE(animal.reservedDepositStatus)}`}>{animal.reservedDepositStatus === 'done' ? t('reservations.done') : t('reservations.due')}</span>
                                                            ) : (
                                                                <span className="text-gray-400 dark:text-dark-text-muted font-normal">•</span>
                                                            )}
                                                        </div>
                                                        <div className="flex justify-between gap-2 items-center">
                                                            <span className="text-gray-500 dark:text-dark-text-muted">{t('reservations.payment')}</span>
                                                            <span className="flex items-center gap-1.5">
                                                                {/* The balance still to pay: the full price minus the deposit. */}
                                                                {paymentBalance > 0 && (
                                                                    <span className="text-[11px] text-gray-600 dark:text-dark-text-secondary">
                                                                        {getCurrencySymbol(animal.reservedPriceCurrency || currency)}{paymentBalance}
                                                                    </span>
                                                                )}
                                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${DUE_DONE(animal.reservedPaymentStatus)}`}>{animal.reservedPaymentStatus === 'done' ? t('reservations.done') : t('reservations.due')}</span>
                                                            </span>
                                                        </div>
                                                        {animal.reservedDate && <div className="flex justify-between gap-2"><span className="text-gray-500 dark:text-dark-text-muted flex items-center gap-1"><Calendar size={11} /> {t('reservations.date')}</span><span className="font-medium text-gray-800 dark:text-dark-text">{formatDate(animal.reservedDate)}</span></div>}
                                                    </div>
                                                )}

                                                {/* Reservation editor */}
                                                {isEditing && (
                                                    <div className="space-y-2.5 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-700/40 rounded-lg p-3">
                                                        <div>
                                                            {/* Buyer / adoptee picker: only show waitlist entries that fit this animal's
                                                                species + genders. Falls back to manual entry when nothing fits. */}
                                                            <label htmlFor={`wlBuyerPicker-${animal.id_public}`} className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('reservations.buyerPicker')}</label>
                                                            {(() => {
                                                                const fitting = activeWaitlist.filter(e => entryFitsAnimal(e, animal));
                                                                const entryLabel = (e) => {
                                                                    const reqs = e.speciesRequests || (e.species ? [{ species: e.species, genders: e.genders || [] }] : []);
                                                                    const spec = reqs.map(r => r.species + ' (' + getGenderCounts(r).map(c => c.count + ' ' + c.gender).join('/') + ')').join(' + ');
                                                                    return `${e.name}${spec ? ` • ${spec}` : ''}`;
                                                                };
                                                                return (
                                                                    <select id={`wlBuyerPicker-${animal.id_public}`} value={f.waitlistEntryId} onChange={e => setResField(animal, 'waitlistEntryId', e.target.value)} className={inputCls}>
                                                                        <option value="">{t('reservations.manualEntry')}</option>
                                                                        {fitting.length > 0 ? fitting.map(e => <option key={e._id} value={e._id}>{entryLabel(e)}</option>) : <option value="" disabled className="text-gray-400">{t('reservations.noMatchingEntries')}</option>}
                                                                    </select>
                                                                );
                                                            })()}
                                                            <input type="text" value={f.buyerName} onChange={e => setResField(animal, 'buyerName', e.target.value)} placeholder={t('reservations.buyerName')} className={`${inputCls} mt-1.5`} />
                                                            <input type="text" value={f.buyerContact} onChange={e => setResField(animal, 'buyerContact', e.target.value)} placeholder={t('reservations.buyerContact')} className={`${inputCls} mt-1.5`} />
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div>
                                                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('reservations.priceLabel', { symbol: getCurrencySymbol(f.priceCurrency) })}</label>
                                                                <input type="number" min="0" step="0.01" value={f.price} onChange={e => setResField(animal, 'price', e.target.value)} placeholder="0.00" className={inputCls} />
                                                            </div>
                                                            <div>
                                                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('reservations.<div className=\"relative\"><label className=\"text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block\">{t(\"reservations.placementTypeLabel\")}</label><select className={inputCls} value={f.placementType} onChange={e => setResField(animal, \"placementType\", e.target.value)}><option value=\"\">{t(\"reservations.placementTypeAll\")}</option><option value=\"pet\">{t(\"reservations.placementTypePet\")}</option><option value=\"breeder\">{t(\"reservations.placementTypeBreeder\")}</option></select></div>depositLabel')}</label>
                                                                <input type="number" min="0" step="0.01" value={f.deposit} onChange={e => setResField(animal, 'deposit', e.target.value)} placeholder="0.00" className={inputCls} />
                                                            </div>
                                                        </div>
                                                        <p className="text-[11px] text-gray-500 dark:text-dark-text-muted -mt-1" data-testid="price-includes-deposit-note">
                                                            {t('reservations.priceNote')}
                                                        </p>

                                                        {/* Payment status sits under Price, Deposit status under Deposit so each
                                                            status pairs with its own amount. Deposit status is only shown when a
                                                            deposit is actually charged (> 0) "Due" means nothing without one. */}
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div>
                                                                <label htmlFor={`payStatus-${animal.id_public}`} className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('reservations.paymentStatus')}</label>
                                                                <select id={`payStatus-${animal.id_public}`} value={f.paymentStatus} onChange={e => setResField(animal, 'paymentStatus', e.target.value)} className={inputCls}>
                                                                    <option value="due">{t('reservations.due')}</option>
                                                                    <option value="done">{t('reservations.done')}</option>
                                                                </select>
                                                            </div>
                                                            {(parseFloat(f.deposit) || 0) > 0 && (
                                                                <div>
                                                                    <label htmlFor={`depStatus-${animal.id_public}`} className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('reservations.depositStatus')}</label>
                                                                    <select id={`depStatus-${animal.id_public}`} value={f.depositStatus} onChange={e => setResField(animal, 'depositStatus', e.target.value)} className={inputCls}>
                                                                        <option value="due">{t('reservations.due')}</option>
                                                                        <option value="done">{t('reservations.done')}</option>
                                                                    </select>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div>
                                                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('reservations.dateLabel')}</label>
                                                                <input type="date" value={f.date} onChange={e => setResField(animal, 'date', e.target.value)} className={inputCls} />
                                                            </div>
                                                            <div>
                                                                <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('reservations.currencyLabel')}</label>
                                                                <select value={f.priceCurrency} onChange={e => setResField(animal, 'priceCurrency', e.target.value)} className={inputCls}>
                                                                    {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                                                                </select>
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-2 justify-end pt-1">
                                                            <button onClick={() => { setEditingAnimalId(null); setResForms(prev => { const n = { ...prev }; delete n[animal.id_public]; return n; }); }} className="px-2.5 py-1 text-xs text-gray-600 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded-lg transition">{t('reservations.cancel')}</button>
                                                            <button onClick={() => handleSaveReservation(animal)} disabled={resSaving} className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg font-medium transition disabled:opacity-50 flex items-center gap-1">
                                                                {resSaving ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />} {t('reservations.save')}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex gap-2 justify-end flex-wrap">
                                                    {!isEditing && (
                                                        <button onClick={() => setEditingAnimalId(animal.id_public)} className="flex items-center gap-1 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover px-2 py-1 rounded-lg transition"><Edit size={11} /> {hasReservation ? t('reservations.edit') : t('reservations.assign')}</button>
                                                    )}
                                                    {hasReservation && !isEditing && (
                                                        <button onClick={() => handleClearReservation(animal)} className="flex items-center gap-1 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover px-2 py-1 rounded-lg transition"><Undo2 size={11} /> {t('reservations.clear')}</button>
                                                    )}
                                                    {/* Quick "Paid" only while the payment is still outstanding. */}
                                                    {hasReservation && !isEditing && animal.reservedPaymentStatus !== 'done' && (
                                                        <button onClick={() => handleMarkPaid(animal)} disabled={paidSavingId === animal.id_public} title={t('reservations.markPaidTip')}
                                                            className="flex items-center gap-1 text-xs text-green-700 dark:text-green-400 border border-green-500/60 hover:bg-green-50 dark:hover:bg-green-900/20 px-2 py-1 rounded-lg transition font-medium disabled:opacity-50">
                                                            {paidSavingId === animal.id_public ? <Loader2 size={11} className="animate-spin" /> : <Check size={11} />} {t('reservations.paid')}
                                                        </button>
                                                    )}
                                                    {/* Invoice needs a price to bill; it is a download only and never touches the Budget. */}
                                                    {hasReservation && !isEditing && Number(animal.reservedPrice) > 0 && (
                                                        <button onClick={() => handleInvoice(animal)} disabled={invoicingId === animal.id_public} title={t('reservations.invoiceTip')} data-testid={`invoice-${animal.id_public}`}
                                                            className="flex items-center gap-1 text-xs text-gray-600 dark:text-dark-text-secondary border border-gray-300 dark:border-dark-text-muted hover:bg-gray-50 dark:hover:bg-dark-surface-hover px-2 py-1 rounded-lg transition font-medium disabled:opacity-50">
                                                            {invoicingId === animal.id_public ? <Loader2 size={11} className="animate-spin" /> : <FileText size={11} />} {t('reservations.invoice')}
                                                        </button>
                                                    )}
                                                    <button onClick={() => handleRehome(animal)} disabled={rehomingId === animal.id_public}
                                                        className="flex items-center gap-1 text-xs text-white bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 px-2.5 py-1 rounded-lg transition font-medium disabled:opacity-50">
                                                        {rehomingId === animal.id_public ? <Loader2 size={11} className="animate-spin" /> : <Home size={11} />} {t('reservations.rehomed')}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

                {activeTab === 'waitlist' && (
                    <>
                        <div className="flex items-center justify-between flex-wrap gap-2">
                            <div className="flex gap-1 bg-gray-100 dark:bg-dark-surface rounded-xl p-1 w-fit">
                                {[['active', t('reservations.wl.active', { count: activeWaitlist.length })], ['history', t('reservations.wl.history', { count: historyWaitlist.length })]].map(([id, label]) => (
                                    <button key={id} onClick={() => setWaitlistView(id)}
                                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition ${waitlistView === id ? 'bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow' : 'text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text'}`}>
                                        {label}
                                    </button>
                                ))}
                            </div>
                            <div className="flex gap-1 bg-gray-100 dark:bg-dark-surface rounded-xl p-1 w-fit">
                                {[
                                    ['oldest', t('reservations.wl.oldest')],
                                    ['newest', t('reservations.wl.newest')],
                                    ['manual', t('reservations.wl.custom')],
                                ].map(([id, label]) => (
                                    <button key={id} onClick={() => { setWlSort(id); localStorage.setItem('wlSort', id); }}
                                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${wlSort === id ? 'bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text shadow' : 'text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text'}`}
                                        title={id === 'manual' ? t('reservations.wl.customTip') : t('reservations.wl.sortTip', { label: label.toLowerCase() })}>
                                        {label}
                                    </button>
                                ))}
                            </div>
                            <button onClick={() => openWlForm(null)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg font-medium transition">
                                <Plus size={14} /> {t('reservations.wl.add')}
                            </button>
                        </div>

                        {wlFormVisible && (
                            <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-700/40 rounded-xl p-4 space-y-3">
                                <h4 className="text-sm font-semibold text-green-800 dark:text-green-300">{editingWlId ? t('reservations.wl.editEntry') : t('reservations.wl.newEntry')}</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('reservations.wl.name')}</label>
                                        <input type="text" value={wlForm.name} onChange={e => setWlForm(f => ({ ...f, name: e.target.value }))} placeholder={t('reservations.wl.namePlaceholder')} className={inputCls} />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('reservations.wl.contactInfo')}</label>
                                        <input type="text" value={wlForm.contactInfo} onChange={e => setWlForm(f => ({ ...f, contactInfo: e.target.value }))} placeholder={t('reservations.buyerContact')} className={inputCls} />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1 block">{t('reservations.wl.entryDate')}</label>
                                        <input type="date" value={wlForm.entryDate || ''} onChange={e => setWlForm(f => ({ ...f, entryDate: e.target.value }))} className={inputCls} />
                                    </div>
                                {/* Assigned contact: pick an existing Contacts record, or unlink the current one. */}
                                <div className="mt-2">
                                    <label className="text-[10px] font-medium text-gray-500 dark:text-dark-text-muted block mb-1">{t('reservations.wl.assignedContact')}</label>
                                    {wlForm.contactId ? (
                                        <div className="flex items-center justify-between gap-2 p-2.5 border border-green-200 dark:border-green-700/40 rounded-lg bg-white/60 dark:bg-dark-surface/40">
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-gray-800 dark:text-dark-text truncate">{wlForm.contactName || t('reservations.wl.linkedContact')}</p>
                                                {wlForm.contactInfo && <p className="text-[11px] text-gray-500 dark:text-dark-text-muted truncate">{wlForm.contactInfo}</p>}
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                <button type="button" onClick={() => setWlContactModalOpen(true)} className="px-2 py-1 text-xs text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition">{t('reservations.wl.change')}</button>
                                                <button type="button" title={t('reservations.wl.unlinkTip')} onClick={() => setWlForm(f => ({ ...f, contactId: null, contactName: '' }))} className="px-2 py-1 text-xs text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition">{t('reservations.wl.unlink')}</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button type="button" onClick={() => setWlContactModalOpen(true)} className="w-full text-left p-2.5 border border-dashed border-green-300 dark:border-green-700/40 rounded-lg text-sm text-gray-500 dark:text-dark-text-muted hover:border-green-500 dark:hover:border-green-500 transition">
                                            {t('reservations.wl.clickAssign')}
                                        </button>
                                    )}
                                </div>
                                {/* Species requests: one row per species with its own amount + genders */}
                                <div className="space-y-2 mt-2">
                                    <label className="text-[10px] font-medium text-gray-500 dark:text-dark-text-muted block mb-1 flex items-center justify-between">
                                        {t('reservations.wl.speciesRequests')}
                                        <button type="button" onClick={addWlSpeciesRow} className="text-xs text-green-600 dark:text-green-400 hover:underline px-1">{t('reservations.wl.addSpecies')}</button>
                                    </label>
                                    {wlForm.speciesRequests.map((req, i) => {
                                        const total = GENDER_CHOICES.reduce((s, g) => s + (parseInt(req.counts?.[g], 10) || 0), 0);
                                        const filteredSpecies = speciesOptions.filter(s => !req.species || s.toLowerCase().includes(req.species.toLowerCase()));
                                        return (
                                            <div key={i} className="border border-green-200 dark:border-green-700/40 rounded-lg p-2.5 space-y-2 bg-white/60 dark:bg-dark-surface/40">
                                                <div className="relative">
                                                    <label className="text-[10px] font-medium text-gray-600 dark:text-dark-text-secondary block mb-1">{t('reservations.wl.speciesN', { n: i + 1 })}</label>
                                                    <input type="text" value={req.species} onChange={e => setWlSpeciesField(i, 'species', e.target.value)} onFocus={() => setWlSpeciesFocus(i)} onBlur={() => setTimeout(() => setWlSpeciesFocus(null), 150)} placeholder={t('reservations.wl.speciesPlaceholder')} className={inputCls + ' w-full'} />
                                                    {wlSpeciesFocus === i && speciesOptions.length > 0 && (
                                                        <div className="absolute z-20 w-full bg-white dark:bg-dark-card-bg border border-gray-300 dark:border-dark-text rounded-lg mt-1 max-h-48 overflow-y-auto shadow-lg">
                                                            {filteredSpecies.slice(0, 8).map(s => (
                                                                <button key={s} type="button" onClick={() => { setWlSpeciesField(i, 'species', s); setWlSpeciesFocus(null); }} className="w-full text-left text-xs px-3 py-2 text-gray-800 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover transition">{s}</button>
                                                            ))}
                                                            {filteredSpecies.length === 0 && <div className="text-xs text-gray-400 dark:text-dark-text-muted px-3 py-2">{t('reservations.wl.noMatchingSpecies')}</div>}
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-medium text-gray-600 dark:text-dark-text-secondary block mb-1">{t('reservations.wl.howMany')}</label>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {GENDER_CHOICES.map(g => (
                                                            <div key={g}>
                                                                <div className="flex items-center gap-1 text-[10px] text-gray-500 dark:text-dark-text-muted mb-0.5">
                                                                    {g === 'Male' ? <Mars size={10} /> : g === 'Female' ? <Venus size={10} /> : <Users size={10} />} {g === 'Any' ? t('reservations.wl.anyGender') : t(`reservations.wl.gender_${g}`)}
                                                                </div>
                                                                <input type="number" min="0" value={req.counts?.[g] ?? ''} onChange={e => setWlCount(i, g, e.target.value)} placeholder="0" aria-label={t('reservations.wl.countAria', { gender: t(`reservations.wl.gender_${g}`) })} className={inputCls + ' w-full'} />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[11px] text-gray-500 dark:text-dark-text-muted">{t('reservations.wl.total')} <span className="font-semibold">{total || 1}</span></span>
                                                    {wlForm.speciesRequests.length > 1 && (
                                                        <button type="button" onClick={() => removeWlSpeciesRow(i)} className="text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1 rounded-lg transition" title={t('reservations.wl.removeSpecies')}><Trash2 size={14} /></button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="mt-2">
                                    <label className="text-[10px] font-medium text-gray-500 dark:text-dark-text-muted block mb-1">{t('reservations.wl.notes')}</label>
                                    <input type="text" value={wlForm.notes} onChange={e => setWlForm(f => ({ ...f, notes: e.target.value }))} placeholder={t('reservations.wl.notesPlaceholder')} className={inputCls} />
                                </div>
                                </div>
                                <div className="flex gap-2 justify-end">
                                    <button onClick={() => { setWlFormVisible(false); setEditingWlId(null); setWlForm(createEmptyWaitlistForm()); }} className="px-3 py-1.5 text-sm text-gray-600 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface-hover rounded-lg transition">{t('reservations.cancel')}</button>
                                    <button onClick={handleWlSave} disabled={wlSaving} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg font-medium transition disabled:opacity-50 flex items-center gap-1">
                                        {wlSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} {editingWlId ? t('reservations.wl.update') : t('reservations.wl.addBtn')}
                                    </button>
                                </div>
                            </div>
                        )}

                        {wlContactModalOpen && (
                            <ContactAssignModal
                                isOpen={wlContactModalOpen}
                                contactOnly
                                target="Contact"
                                API_BASE_URL={API_BASE_URL}
                                authToken={authToken}
                                onClose={() => setWlContactModalOpen(false)}
                                onSelect={(sel) => {
                                    setWlForm(f => ({
                                        ...f,
                                        contactId: sel.contactId || null,
                                        contactName: sel.name || '',
                                        // Assigning a contact replaces the attendee name with the
                                        // contact's display name, so both point at the same person.
                                        // The name stays editable afterwards if it needs tweaking.
                                        name: sel.name || f.name,
                                        // Fill the free-text contact info from the contact's address.
                                        contactInfo: sel.contactInfo || f.contactInfo || '',
                                    }));
                                    setWlContactModalOpen(false);
                                }}
                            />
                        )}

                        {waitlistLoading ? (
                            <div className="text-center py-12 text-gray-500 dark:text-dark-text-muted"><Loader2 className="w-8 h-8 mx-auto mb-2 animate-spin" /> {t('reservations.wl.loading')}</div>
                        ) : shownWaitlist.length === 0 ? (
                            <div className={`${cardCls} text-center py-8 sm:py-12 text-gray-500 dark:text-dark-text-muted`}>
                                <Users className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 text-gray-300 dark:text-dark-border" />
                                <p className="text-base sm:text-lg font-medium">{waitlistView === 'active' ? t('reservations.wl.emptyActive') : t('reservations.wl.emptyHistory')}</p>
                                <p className="text-xs sm:text-sm mt-1">{waitlistView === 'active' ? t('reservations.wl.emptyActiveHint') : t('reservations.wl.emptyHistoryHint')}</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3">
                                {sortedWaitlist.map((entry, idx) => {
                                    const ful = computeEntryFulfillment(entry);
                                    return (
                                    <div key={entry._id} data-testid={`waitlist-entry-${entry._id}`} className={cardCls}>
                                        <div className="p-3 sm:p-4 space-y-2.5">
                                            {/* Card header: entry number + name on the left, the manual
                                                order chevrons pinned to the top-right. */}
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-start gap-2 min-w-0 flex-1">
                                                    <span className="text-xs font-bold text-gray-700 dark:text-dark-text shrink-0 rounded-md px-1.5 py-0.5 bg-gray-200 dark:bg-dark-surface-hover">{idx + 1}</span>
                                                    {/* The name wraps onto a second line when it is long, rather
                                                        than being truncated or pushing the header to a new row. */}
                                                    <div className="flex items-baseline gap-2 flex-wrap min-w-0">
                                                        <div className="font-semibold text-gray-800 dark:text-dark-text min-w-0 break-words">{entry.name}</div>
                                                        {entry.entryDate && (
                                                            <div className="text-xs text-gray-600 dark:text-dark-text-muted shrink-0 flex items-center gap-1"><Calendar size={10} />{formatDate(entry.entryDate)}</div>
                                                        )}
                                                        {entry.contactInfo && (
                                                            <div className="text-xs text-gray-600 dark:text-dark-text-muted shrink-0 truncate">{entry.contactInfo}</div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    {waitlistView === 'history' && <span className="text-[11px] bg-gray-100 dark:bg-dark-surface text-gray-500 dark:text-dark-text-muted px-2 py-0.5 rounded-full">{t('reservations.wl.historyBadge')}</span>}
                                                    {waitlistView === 'active' && (
                                                        <>
                                                            <button onClick={() => idx > 0 && handleWlMoveUp(entry)} disabled={idx === 0} className="flex items-center gap-1 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover px-2 py-1.5 rounded-lg transition disabled:opacity-40" title={t('reservations.wl.moveUp')}><ArrowUp size={12} /></button>
                                                            <button onClick={() => idx < sortedWaitlist.length - 1 && handleWlMoveDown(entry)} disabled={idx === sortedWaitlist.length - 1} className="flex items-center gap-1 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover px-2 py-1.5 rounded-lg transition disabled:opacity-40" title={t('reservations.wl.moveDown')}><ArrowDown size={12} /></button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-dark-text-muted">
                                                {entry.contactId && (
                                                    // The attendee name is replaced with the contact's display name when a
                                                    // contact is assigned, so only show the linked contact when it adds
                                                    // information (e.g. the attendee name was edited afterwards).
                                                    (entry.contactName || entry.contactId?.personalName || t('reservations.wl.linkedContact')) !== entry.name && (
                                                        <span className="flex items-center gap-1 text-green-700 dark:text-green-400">
                                                            <User size={10} />
                                                            {entry.contactName || (entry.contactId?.personalName || t('reservations.wl.linkedContact'))}
                                                        </span>
                                                    )
                                                )}
                                            </div>
                                            <div className="bg-gray-50 dark:bg-dark-surface rounded-lg p-2.5 border border-gray-100 dark:border-dark-border">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {ful.isFulfilled && (
                                                        <span className="inline-flex items-center gap-1 text-[10px] bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-0.5 rounded-full font-medium"><Check size={9} /> {t('reservations.wl.fulfilled')}</span>
                                                    )}
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="text-xs font-medium text-gray-700 dark:text-dark-text">{t('reservations.wl.species')}</span>
                                                        <span className="text-xs text-gray-600 dark:text-dark-text-muted">
                                                            {entry.speciesRequests?.map(r => r.species).filter(Boolean).join(', ') || t('reservations.wl.noSpecies')}
                                                        </span>
                                                    </div>
                                                </div>
                                                {/* Deposit / payment still outstanding across the entry's
                                                    assigned animals (grouped per currency). These mirror the
                                                    separate "Deposit" and "Payment" statuses on the animal
                                                    card, so they are shown as two separate figures. */}
                                                {ful.totals.length > 0 && (
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 pt-2 border-t border-gray-100 dark:border-dark-border">
                                                        {ful.totals.map(tot => (
                                                            <span key={tot.currency} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                                                                {tot.depositDue > 0 && (
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <DollarSign size={9} className="text-amber-600 dark:text-amber-400" />
                                                                        <span className="font-medium text-amber-700 dark:text-amber-300">{getCurrencySymbol(tot.currency)}{tot.depositDue}</span>
                                                                        <span className="text-gray-500 dark:text-dark-text-muted">{t('reservations.wl.depositDue')}</span>
                                                                    </span>
                                                                )}
                                                                {tot.paymentDue > 0 && (
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <DollarSign size={9} className="text-amber-600 dark:text-amber-400" />
                                                                        <span className="font-medium text-amber-700 dark:text-amber-300">{getCurrencySymbol(tot.currency)}{tot.paymentDue}</span>
                                                                        <span className="text-gray-500 dark:text-dark-text-muted">{t('reservations.wl.paymentDue')}</span>
                                                                    </span>
                                                                )}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {(() => {
                                                // One row per species request, with a counter per gender.
                                                // The counters are deliberately uncapped, so an over-assignment
                                                // shows as e.g. 2/1 instead of hiding the extra animals.
                                                const groups = ful.progress.map((p, i) => ({
                                                    key: `${entry._id}::${p.species}::${i}`,
                                                    species: p.species,
                                                    breakdown: p.breakdown || [],
                                                    genderCounters: p.genderCounters || [],
                                                    requested: p.requested,
                                                    matched: p.matched,
                                                    assigned: ful.assigned.filter(a => (a.species || '').toLowerCase() === (p.species || '').toLowerCase() && (p.breakdown || []).some(b => b.gender === 'Any' || b.gender === a.gender)),
                                                }));
                                                if (groups.length === 0) return null;
                                                return (
                                                    <div className="space-y-1.5">
                                                        {groups.map(g => {
                                                            const isOpen = !!expandedSpecGroups[g.key];
                                                            const toggle = () => setExpandedSpecGroups(prev => ({ ...prev, [g.key]: !prev[g.key] }));
                                                            return (
                                                                <div key={g.key} className="rounded-lg border border-gray-100 dark:border-dark-border bg-gray-50/50 dark:bg-dark-surface">
                                                                    <button type="button" onClick={toggle} className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left">
                                                                        <span className="flex items-center gap-1.5 min-w-0">
                                                                            {isOpen ? <ChevronDown size={12} className="shrink-0 text-gray-400" /> : <ChevronRight size={12} className="shrink-0 text-gray-400" />}
                                                                            <span className="text-xs text-gray-700 dark:text-dark-text truncate">{g.species}</span>
                                                                        </span>
                                                                        {/* One counter per gender, so it is clear which gender is
                                                                            short and which is over-assigned. */}
                                                                        <span className="flex items-center gap-1 shrink-0">
                                                                            {g.genderCounters.map(c => {
                                                                                const over = c.matched > c.requested;
                                                                                const done = c.matched >= c.requested;
                                                                                // Over-assignment is never flagged red: the request IS covered
                                                                                // (it is fulfilled), so it keeps the green "done" colour.
                                                                                const cls = done
                                                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                                                                                    : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
                                                                                const Icon = c.gender === 'Male' ? Mars : c.gender === 'Female' ? Venus : Users;
                                                                                return (
                                                                                    <span key={c.gender}
                                                                                        data-testid={`wl-counter-${g.key}-${c.gender}`}
                                                                                        aria-label={t('reservations.wl.counterAria', { gender: t(`reservations.wl.gender_${c.gender}`), matched: c.matched, requested: c.requested })}
                                                                                        className={`inline-flex items-center gap-0.5 text-[11px] font-medium px-1.5 py-0.5 rounded-md ${cls}`}
                                                                                        title={t('reservations.wl.counterTip', { gender: t(`reservations.wl.gender_${c.gender}`), matched: c.matched, requested: c.requested }) + (over ? t('reservations.wl.counterOver') : '')}>
                                                                                        <Icon size={9} />
                                                                                        {c.matched}/{c.requested}
                                                                                    </span>
                                                                                );
                                                                            })}
                                                                        </span>
                                                                    </button>
                                                                    {isOpen && (
                                                                        <div className="px-2.5 pb-2 space-y-1">
                                                                            {g.assigned.length === 0 ? (
                                                                                <div className="text-[10px] text-gray-400 dark:text-dark-text-muted pl-5">{t('reservations.wl.noAssigned')}</div>
                                                                            ) : g.assigned.map(a => (
                                                                                <div key={a.id_public} className="flex items-center gap-1.5 pl-5 py-0.5">
                                                                                    {a.gender === 'Male' ? <Mars size={9} className="text-blue-500 shrink-0" /> : a.gender === 'Female' ? <Venus size={9} className="text-pink-500 shrink-0" /> : <Check size={9} className="text-green-600 dark:text-green-400 shrink-0" />}
                                                                                    <span className="text-xs text-gray-700 dark:text-dark-text truncate flex-1">{formatAnimalDisplayName(a)}</span>
                                                                                    <span className="text-[10px] text-gray-400 dark:text-dark-text-muted shrink-0">{a.id_public}</span>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                );
                                            })()}

                                            {entry.notes && <div className="text-xs text-gray-600 dark:text-dark-text-secondary pt-1 text-[11px]">{entry.notes}</div>}

                                            {waitlistView === 'history' && (
                                                <div className="pt-2 border-t border-gray-100 dark:border-dark-border mt-2">
                                                        <div className="text-gray-500 dark:text-dark-text-muted mb-0.5 text-[10px]">{t('reservations.wl.assignedAnimals')}</div>
                                                        {ful.assigned.length > 0 ? (
                                                            <div className="flex flex-wrap gap-1">
                                                                {ful.assigned.map((a, i) => (
                                                                    <span key={`${a.id_public}-${i}`} className="inline-flex items-center gap-1 text-[10px] bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-0.5 rounded-full font-medium">{a.gender === 'Male' ? <Mars size={10} className="text-blue-500" /> : a.gender === 'Female' ? <Venus size={10} className="text-pink-500" /> : <Check size={10} />} {a.id_public ? `${formatAnimalDisplayName(a)} (${a.id_public})` : formatAnimalDisplayName(a)}</span>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <div className="text-gray-400 dark:text-dark-text-muted italic text-[11px]">{t('reservations.wl.noneAssigned')}</div>
                                                        )}
                                                        {entry.finalizedAt && <div className="text-[11px] text-gray-400 dark:text-dark-text-muted mt-1">{t('reservations.wl.finalizedOn', { date: formatDate(entry.finalizedAt) })}</div>}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Actions live in their own row pinned to the bottom-right of the
                                                card, with extra padding below so the buttons never look like
                                                they are falling out of the card. The extra right padding keeps
                                                the last button (Finalize / Delete) off the card's edge. */}
                                            <div className="w-full min-w-0 border-t border-gray-100 dark:border-dark-border mt-2 pt-2 pb-1 sm:pb-2 pr-2 sm:pr-3">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div className="flex flex-wrap items-center gap-1" />
                                                    {/* Primary actions stay pinned to the bottom-right. */}
                                                    <div className="flex flex-wrap items-center justify-end gap-1 ml-auto">
                                                        {waitlistView === 'active' ? (
                                                            <>
                                                                <button onClick={() => openWlForm(entry)} className="flex items-center gap-1 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover px-2 py-1.5 rounded-lg transition"><Edit size={11} /> {t('reservations.wl.edit')}</button>
                                                                <button onClick={() => handleWlDelete(entry._id)} className="flex items-center gap-1 text-xs text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1.5 rounded-lg transition"><Trash2 size={11} /> {t('reservations.wl.delete')}</button>
                                                                <button onClick={() => handleWlFinalize(entry)} className="flex items-center gap-1 text-xs font-medium text-white bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded-lg transition"><CheckCircle size={11} /> {t('reservations.wl.finalize')}</button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <button onClick={() => handleWlReactivate(entry)} className="flex items-center gap-1 text-xs text-gray-500 dark:text-dark-text-muted hover:text-gray-700 dark:hover:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-surface-hover px-2 py-1.5 rounded-lg transition"><Undo2 size={11} /> {t('reservations.wl.reactivate')}</button>
                                                                <button onClick={() => handleWlDelete(entry._id)} className="flex items-center gap-1 text-xs text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1.5 rounded-lg transition"><Trash2 size={11} /> {t('reservations.wl.delete')}</button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

            </div>
        </div>
    );
};

export default ReservationsPage;

