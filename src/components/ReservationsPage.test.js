import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import apiClient from '../utils/apiClient';
import ReservationsPage from './ReservationsPage';
import { generateInvoicePdf } from '../utils/invoicePdf';
import { downloadBlob } from '../utils/nativeDownload';

jest.mock('../utils/apiClient', () => ({
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));
jest.mock('react-router-dom', () => ({ useNavigate: () => jest.fn() }), { virtual: true });
jest.mock('../utils/invoicePdf', () => ({ generateInvoicePdf: jest.fn() }));
jest.mock('../utils/nativeDownload', () => ({ downloadBlob: jest.fn() }));

const animals = [
    { id_public: 'CTC1', name: 'Peanut', species: 'Fancy Rat', gender: 'Female', status: 'Available', imageUrl: null },
    { id_public: 'CTC2', name: 'Butter', species: 'Fancy Rat', gender: 'Male', status: 'Booked', reservedBuyerName: 'Jane', reservedPrice: 40, reservedDeposit: 20, reservedDepositStatus: 'done', reservedPaymentStatus: 'due' },
    { id_public: 'CTC3', name: 'Retired Doe', species: 'Fancy Rat', gender: 'Female', status: 'Retired' },
    { id_public: 'CTC4', name: 'Whiskers', species: 'Fancy Mouse', gender: 'Female', status: 'Available' },
];
const waitlist = [
    { _id: 'W1', name: 'Jane', contactInfo: 'jane@example.com', speciesRequests: [{ species: 'Fancy Rat', genders: ['Female'], amount: 2 }], isActive: true, assignedAnimals: [], entryDate: '2026-01-10', sortOrder: 0 },
    { _id: 'W2', name: 'Sam', contactInfo: 'sam@example.com', speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 3 }], isActive: true, assignedAnimals: [], entryDate: '2026-01-15', sortOrder: 0 },
];

const contacts = [
    { _id: 'C1', personalName: 'Jane Doe', breederName: 'Doe Rats', linkedCTUID: 'CTU-1', isKeeper: true, isBreeder: true, breederStatus: 'active', address: { city: 'Portland', country: 'USA' } },
    { _id: 'C2', personalName: 'Sam Smith', linkedCTUID: 'CTU-2', isKeeper: true, isBreeder: false, breederStatus: 'active', address: {} },
];

const setup = async (overrides = {}) => {
    // Keep a mutable copy of the animals so a PUT (e.g. "Clear") is reflected in the
    // next /animals refetch the page refetches after every reservation change.
    const animalState = (overrides.animals || animals).map(a => ({ ...a }));
    apiClient.get.mockImplementation((url) => {
        if (url === '/animals') return Promise.resolve({ data: animalState.map(a => ({ ...a })) });
        if (url === '/waitlist') return Promise.resolve({ data: overrides.waitlist || waitlist });
        if (url === '/users/profile') return Promise.resolve({ data: { breederName: 'Happy Rats' } });
        if (url === '/species') return Promise.resolve({ data: [{ name: 'Fancy Rat' }, { name: 'Fancy Mouse' }, { name: 'Fancy Gerbil' }] });
        if (url === '/contacts') return Promise.resolve({ data: overrides.contacts || contacts });
        if (url === '/public/profiles/search') return Promise.resolve({ data: overrides.profilesSearch || [] });
        return Promise.resolve({ data: [] });
    });
    apiClient.put.mockImplementation((url, payload) => {
        const id = String(url).split('/').pop();
        const idx = animalState.findIndex(a => a.id_public === id);
        if (idx !== -1) animalState[idx] = { ...animalState[idx], ...payload };
        return Promise.resolve({ data: { animal: { ...animalState[idx] } } });
    });
    apiClient.post.mockImplementation((url, payload) => Promise.resolve({ data: { _id: 'NEW', ...payload } }));
    apiClient.patch.mockImplementation((url, payload) => Promise.resolve({ data: payload }));
    apiClient.delete.mockImplementation(() => Promise.resolve({ data: {} }));
    const showModalMessage = jest.fn();
    const onViewAnimal = jest.fn();
    const utils = render(<ReservationsPage authToken="t" API_BASE_URL="/api" showModalMessage={showModalMessage} onViewAnimal={onViewAnimal} />);
    await screen.findByText('Reservations');
    // Await the async animal data load so assertions run after the cards render.
    await screen.findByText('Peanut');
    return { ...utils, showModalMessage, onViewAnimal };
};

beforeEach(() => {
    jest.clearAllMocks();
    // Tests flip the shared page currency; reset it so each test starts on the USD default.
    localStorage.clear();
});

test('animals tab lists only Available and Booked animals', async () => {
    await setup();
    // Available / Booked animals are each rendered once as a card (no reservation -> no banner)
    expect(screen.getAllByText('Peanut').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Whiskers').length).toBeGreaterThan(0);
    // Butter is rendered as a card
    expect(screen.getAllByText('Butter').length).toBeGreaterThan(0);
    expect(screen.queryByText('Retired Doe')).toBeNull();
});

test('buyer picker only shows waitlist entries fitting the animal species/gender', async () => {
    await setup();
    const peanutCard = screen.getByTestId('animal-card-CTC1');
    fireEvent.click(within(peanutCard).getByText('Assign'));
    // The reservation editor's waitlist picker is labelled "Buyer / Adoptee…"
    const select = screen.getByLabelText('Buyer / Adoptee (from waitlist or manual)');
    fireEvent.click(select);
    // Peanut = Female Fancy Rat: only Jane (Fancy Rat / Female) fits; Sam (Fancy Mouse) does not
    expect(await within(select).findByRole('option', { name: /Jane/ })).toBeTruthy();
    expect(within(select).queryByRole('option', { name: /Sam/ })).toBeNull();
});

test('assigning a buyer saves the reservation via PUT', async () => {
    await setup();
    const peanutCard = screen.getByTestId('animal-card-CTC1');
    fireEvent.click(within(peanutCard).getByText('Assign'));
    fireEvent.change(screen.getByPlaceholderText('Buyer name'), { target: { value: 'Sam' } });
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(apiClient.put).toHaveBeenCalled());
    const [url, payload] = apiClient.put.mock.calls[0];
    expect(url).toBe('/animals/CTC1');
    expect(payload.reservedBuyerName).toBe('Sam');
    expect(payload.status).toBe('Booked');
});

test('the top currency toggle drives every reservation currency dropdown', async () => {
    await setup();
    // Flip the page currency to EUR before touching any animal.
    fireEvent.change(screen.getByTitle(/Sets the currency across this page/), { target: { value: 'EUR' } });
    const peanutCard = screen.getByTestId('animal-card-CTC1');
    fireEvent.click(within(peanutCard).getByText('Assign'));
    // The editor opens on EUR without ever touching the per-animal dropdown…
    expect(within(peanutCard).getByDisplayValue('EUR')).toBeTruthy();
    // …and saving persists EUR to the server.
    fireEvent.change(screen.getByPlaceholderText('Buyer name'), { target: { value: 'Sam' } });
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(apiClient.put).toHaveBeenCalledWith('/animals/CTC1', expect.objectContaining({ reservedPriceCurrency: 'EUR' })));
});

test('changing the top currency rewrites an already-open reservation editor', async () => {
    await setup();
    const butterCard = screen.getByTestId('animal-card-CTC2');
    fireEvent.click(within(butterCard).getByText('Edit'));
    // Editing the buyer name creates a draft seeded with the page currency (USD).
    fireEvent.change(screen.getByPlaceholderText('Buyer name'), { target: { value: 'Jane D' } });
    expect(within(butterCard).getByDisplayValue('USD')).toBeTruthy();
    // Flipping the top toggle must update that open draft too.
    fireEvent.change(screen.getByTitle(/Sets the currency across this page/), { target: { value: 'EUR' } });
    expect(within(butterCard).getByDisplayValue('EUR')).toBeTruthy();
});

test('deposit status only shows when a deposit is actually charged', async () => {
    await setup();
    // Peanut has no deposit: Due/Done means nothing, so the control is hidden.
    const peanutCard = screen.getByTestId('animal-card-CTC1');
    fireEvent.click(within(peanutCard).getByText('Assign'));
    expect(screen.queryByLabelText('Deposit status')).toBeNull();
    // Butter has a 20 deposit: the control shows…
    const butterCard = screen.getByTestId('animal-card-CTC2');
    fireEvent.click(within(butterCard).getByText('Edit'));
    expect(screen.getByLabelText('Deposit status')).toBeTruthy();
    // …hides again when the amount drops to zero, and returns once it is charged.
    fireEvent.change(screen.getByDisplayValue('20'), { target: { value: '0' } });
    expect(screen.queryByLabelText('Deposit status')).toBeNull();
    fireEvent.change(screen.getByDisplayValue('0'), { target: { value: '15' } });
    expect(screen.getByLabelText('Deposit status')).toBeTruthy();
});

test('stats show unassigned, assigned, and paid / due deposits and payments', async () => {
    await setup();
    // Peanut + Whiskers are unassigned; Butter is assigned (price 40, deposit 20 already paid).
    expect(within(screen.getByTestId('stat-unassigned')).getByText('2')).toBeTruthy();
    expect(within(screen.getByTestId('stat-assigned')).getByText('1')).toBeTruthy();
    expect(within(screen.getByTestId('stat-deposits-paid')).getByText('$20')).toBeTruthy();
    expect(within(screen.getByTestId('stat-deposits-due')).getByText('$0')).toBeTruthy();
    // The deposit is part of the price, so the 20 balance is still due and none is paid.
    expect(within(screen.getByTestId('stat-payments-paid')).getByText('$0')).toBeTruthy();
    expect(within(screen.getByTestId('stat-payments-due')).getByText('$20')).toBeTruthy();
});

test('a fully paid reservation moves everything to paid, even with an unpaid deposit', async () => {
    const paid = animals.map(a => (a.id_public === 'CTC2'
        ? { ...a, reservedDepositStatus: 'due', reservedPaymentStatus: 'done' } : a));
    await setup({ animals: paid });
    expect(within(screen.getByTestId('stat-deposits-paid')).getByText('$20')).toBeTruthy();
    expect(within(screen.getByTestId('stat-deposits-due')).getByText('$0')).toBeTruthy();
    expect(within(screen.getByTestId('stat-payments-paid')).getByText('$20')).toBeTruthy();
    expect(within(screen.getByTestId('stat-payments-due')).getByText('$0')).toBeTruthy();
});

test('paid and due add up to the total price', async () => {
    const mixed = [
        ...animals,
        { id_public: 'CTC20', name: 'Pip', species: 'Fancy Rat', gender: 'Male', status: 'Booked', reservedBuyerName: 'Ann', reservedPrice: 15, reservedPaymentStatus: 'done' },
        { id_public: 'CTC21', name: 'Pop', species: 'Fancy Rat', gender: 'Male', status: 'Booked', reservedBuyerName: 'Bo', reservedPrice: 15, reservedDeposit: 7.5, reservedDepositStatus: 'due', reservedPaymentStatus: 'due' },
    ];
    await setup({ animals: mixed });
    // Butter 40 (20 dep paid + 20 due) + Pip 15 paid + Pop 15 (7.5 dep due + 7.5 due) = 70
    expect(within(screen.getByTestId('stat-deposits-paid')).getByText('$20')).toBeTruthy();
    expect(within(screen.getByTestId('stat-deposits-due')).getByText('$7.5')).toBeTruthy();
    expect(within(screen.getByTestId('stat-payments-paid')).getByText('$15')).toBeTruthy();
    expect(within(screen.getByTestId('stat-payments-due')).getByText('$27.5')).toBeTruthy();
});
test('explains that sales only reach the Budget once finalized', async () => {
    await setup();
    expect(screen.getByTestId('reservations-budget-note').textContent).toMatch(/only added to your Budget once it is finalized/);
});

test('shows extra assignments even when more animals are assigned than requested', async () => {
    const wl = [{
        _id: 'W60', name: 'Riley', contactInfo: 'riley@example.com',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }],
        isActive: true, assignedAnimals: [], entryDate: '2026-02-01', sortOrder: 0,
    }];
    const reserved = [
        ...animals,
        { id_public: 'CTC10', name: 'Nibbles', species: 'Fancy Mouse', gender: 'Female', status: 'Booked', reservedBuyerName: 'Riley', reservedWaitlistEntryId: 'W60' },
        { id_public: 'CTC11', name: 'Munch', species: 'Fancy Mouse', gender: 'Male', status: 'Booked', reservedBuyerName: 'Riley', reservedWaitlistEntryId: 'W60' },
    ];
    await setup({ waitlist: wl, animals: reserved });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Riley');
    // Only 1 was requested but 2 are assigned: the "Any" counter must show the full 2/1.
    const count = screen.getByLabelText('Any 2 of 1');
    expect(count).toBeTruthy();
    // Over-assignment is never flagged red the request is still covered, so it
    // keeps the green "done" colour.
    expect(count.className).not.toContain('text-red');
    expect(count.className).toContain('bg-green-100');
    // The request itself is covered, so the entry still counts as fulfilled.
    expect(screen.getByText(/Fulfilled/)).toBeTruthy();
});

test('the per-species counter shows the full overcount (16/1) instead of capping at the request', async () => {
    const wl = [{
        _id: 'W61', name: 'Over', contactInfo: 'over@example.com',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }],
        isActive: true, assignedAnimals: [], entryDate: '2026-02-02', sortOrder: 0,
    }];
    // 16 animals of the requested species are reserved to the entry, but only 1 was asked for.
    const reserved = [
        ...animals,
        ...Array.from({ length: 16 }, (_, i) => ({
            id_public: `CTCO${i}`, name: `Extra ${i}`, species: 'Fancy Mouse', gender: i % 2 ? 'Male' : 'Female',
            status: 'Booked', reservedBuyerName: 'Over', reservedWaitlistEntryId: 'W61',
        })),
    ];
    await setup({ waitlist: wl, animals: reserved });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Over');
    // The counter is uncapped: 16 assigned against 1 requested, and still not red.
    const count = screen.getByLabelText('Any 16 of 1');
    expect(count).toBeTruthy();
    expect(count.className).not.toContain('text-red');
    // Over-assignment is still fulfilled, so it is green.
    expect(count.className).toContain('bg-green-100');
});

test('counters are per species AND per gender', async () => {
    const wl = [{
        _id: 'W62', name: 'Split', contactInfo: 'split@example.com',
        // 2 females + 1 male of Fancy Mouse, and 1 female of Fancy Rat.
        speciesRequests: [
            { species: 'Fancy Mouse', genderCounts: [{ gender: 'Female', count: 2 }, { gender: 'Male', count: 1 }], genders: ['Female', 'Male'], amount: 3 },
            { species: 'Fancy Rat', genderCounts: [{ gender: 'Female', count: 1 }], genders: ['Female'], amount: 1 },
        ],
        isActive: true, assignedAnimals: [], entryDate: '2026-02-03', sortOrder: 0,
    }];
    const reserved = [
        ...animals,
        { id_public: 'CTC20', name: 'One', species: 'Fancy Mouse', gender: 'Female', status: 'Booked', reservedBuyerName: 'Split', reservedWaitlistEntryId: 'W62' },
        { id_public: 'CTC21', name: 'Two', species: 'Fancy Mouse', gender: 'Male', status: 'Booked', reservedBuyerName: 'Split', reservedWaitlistEntryId: 'W62' },
        { id_public: 'CTC22', name: 'Three', species: 'Fancy Rat', gender: 'Female', status: 'Booked', reservedBuyerName: 'Split', reservedWaitlistEntryId: 'W62' },
    ];
    await setup({ waitlist: wl, animals: reserved });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Split');

    // Fancy Mouse has its own Female and Male counters…
    const mouseKey = 'W62::Fancy Mouse::0';
    expect(screen.getByLabelText('Female 1 of 2')).toBeTruthy();
    expect(screen.getByLabelText('Male 1 of 1')).toBeTruthy();
    // …and Fancy Rat has its own separate Female counter.
    const ratKey = 'W62::Fancy Rat::1';
    expect(screen.getByTestId(`wl-counter-${ratKey}-Female`)).toBeTruthy();
    expect(screen.getByTestId(`wl-counter-${mouseKey}-Female`)).toBeTruthy();
    // The mouse request is not fulfilled yet (1 of 2 females), so no "Fulfilled" badge.
    expect(screen.queryByText(/Fulfilled/)).toBeNull();
});

test('the reservation summary hides "via Waitlist" when it repeats the buyer name', async () => {
    const wl = [{ _id: 'W40', name: 'Kenysha (Bush Garden Animals)', contactInfo: 'k@example.com', speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }], isActive: true, assignedAnimals: [], entryDate: '2026-03-01', sortOrder: 0 }];
    const reserved = [
        ...animals,
        {
            id_public: 'CTC6', name: 'Nibbles', species: 'Fancy Mouse', gender: 'Female', status: 'Booked',
            reservedBuyerName: 'Kenysha (Bush Garden Animals)', reservedWaitlistEntryId: 'W40',
        },
    ];
    await setup({ waitlist: wl, animals: reserved });
    const card = screen.getByTestId('animal-card-CTC6');
    // The buyer name is shown once; the "via Waitlist" row is redundant and hidden.
    expect(within(card).getAllByText('Kenysha (Bush Garden Animals)')).toHaveLength(1);
    expect(within(card).queryByText('via Waitlist')).toBeNull();
});

test('the reservation summary still shows "via Waitlist" when the buyer name differs', async () => {
    const wl = [{ _id: 'W41', name: 'Kenysha', contactInfo: 'k@example.com', speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }], isActive: true, assignedAnimals: [], entryDate: '2026-03-05', sortOrder: 0 }];
    const reserved = [
        ...animals,
        {
            id_public: 'CTC7', name: 'Nibbles', species: 'Fancy Mouse', gender: 'Female', status: 'Booked',
            reservedBuyerName: 'Kenysha (Bush Garden Animals)', reservedWaitlistEntryId: 'W41',
        },
    ];
    await setup({ waitlist: wl, animals: reserved });
    const card = screen.getByTestId('animal-card-CTC7');
    expect(within(card).getByText('via Waitlist')).toBeTruthy();
    expect(within(card).getByText('Kenysha')).toBeTruthy();
});

test('clearing a reservation removes the animal from the waitlist fulfillment count', async () => {
    const wl = [{
        _id: 'W50', name: 'Kenysha (Bush Garden Animals)', contactInfo: 'k@example.com',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 2 }],
        isActive: true, assignedAnimals: [], entryDate: '2026-03-10', sortOrder: 0,
    }];
    const reserved = [
        ...animals,
        {
            id_public: 'CTC9', name: 'Nibbles', species: 'Fancy Mouse', gender: 'Female', status: 'Booked',
            reservedBuyerName: 'Kenysha (Bush Garden Animals)', reservedWaitlistEntryId: 'W50',
        },
    ];
    await setup({ waitlist: wl, animals: reserved });

    // The waitlist entry counts the reserved animal: 1 of 2 filled.
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Kenysha (Bush Garden Animals)');
    expect(screen.getByText(/\b1\/2\b/)).toBeTruthy();
    expect(screen.queryByText(/Fulfilled/)).toBeNull();

    // Unassign the buyer from the animal.
    fireEvent.click(screen.getByText('Animals'));
    await screen.findByText('Nibbles');
    window.confirm = jest.fn(() => true);
    fireEvent.click(within(screen.getByTestId('animal-card-CTC9')).getByText('Clear'));
    await waitFor(() => expect(apiClient.put).toHaveBeenCalledWith('/animals/CTC9', expect.objectContaining({
        reservedWaitlistEntryId: null,
    })));

    // The fulfillment count must drop back to 0 of 2.
    fireEvent.click(screen.getByText('Waitlist'));
    expect(await screen.findByText(/\b0\/2\b/)).toBeTruthy();
    expect(screen.queryByText(/Fulfilled/)).toBeNull();
});

test('the Clear button resets the whole reservation back to Available', async () => {
    await setup();
    const butterCard = screen.getByTestId('animal-card-CTC2');
    window.confirm = jest.fn(() => true);
    fireEvent.click(within(butterCard).getByText('Clear'));
    await waitFor(() => expect(apiClient.put).toHaveBeenCalled());
    const [url, payload] = apiClient.put.mock.calls[0];
    expect(url).toBe('/animals/CTC2');
    expect(payload).toEqual(expect.objectContaining({
        reservedBuyerName: null,
        reservedBuyerContact: null,
        reservedWaitlistEntryId: null,
        reservedPrice: null,
        reservedDeposit: null,
        reservedDate: null,
        reservedDepositStatus: null,
        reservedPaymentStatus: null,
        status: 'Available',
    }));
});

test('rehomed button promotes the reservation to sale + rehomed status', async () => {
    await setup();
    const butterCard = screen.getByTestId('animal-card-CTC2');
    window.confirm = jest.fn(() => true);
    fireEvent.click(within(butterCard).getByText('Rehomed'));
    await waitFor(() => expect(apiClient.put).toHaveBeenCalled());
    const [url, payload] = apiClient.put.mock.calls[0];
    expect(url).toBe('/animals/CTC2');
    expect(payload.status).toBe('Rehomed');
    expect(payload.archived).toBe(true);
    expect(payload.salePrice).toBe(40);
    expect(payload.buyerName).toBe('Jane');
    expect(payload.saleDate).toBeTruthy();
});

// --- Payments: quick "Paid" action + payment filter -------------------------------------

test('the Paid button marks the reservation payment as done', async () => {
    const { showModalMessage } = await setup();
    const butterCard = screen.getByTestId('animal-card-CTC2');
    fireEvent.click(within(butterCard).getByRole('button', { name: 'Paid' }));
    await waitFor(() => expect(apiClient.put).toHaveBeenCalledWith('/animals/CTC2', { reservedPaymentStatus: 'done' }));
    expect(showModalMessage).toHaveBeenCalledWith('Success', 'Butter marked as paid');
    // After the refetch the payment is done, so the quick action disappears.
    await waitFor(() => expect(within(screen.getByTestId('animal-card-CTC2')).queryByRole('button', { name: 'Paid' })).toBeNull());
});

test('the payment filter separates due from done payments', async () => {
    const mixed = [
        ...animals,
        { id_public: 'CTC13', name: 'Mochi', species: 'Fancy Rat', gender: 'Male', status: 'Booked', reservedBuyerName: 'Kim', reservedPrice: 30, reservedPaymentStatus: 'done' },
    ];
    await setup({ animals: mixed });
    // Done: only Mochi Butter is still due, and unassigned animals have no payment status.
    fireEvent.change(screen.getByLabelText('Payment filter'), { target: { value: 'done' } });
    expect(await screen.findByText('Mochi')).toBeTruthy();
    expect(screen.queryByText('Butter')).toBeNull();
    expect(screen.queryByText('Peanut')).toBeNull();
    // Due: only Butter (shown on the card and in the payments-due banner).
    fireEvent.change(screen.getByLabelText('Payment filter'), { target: { value: 'due' } });
    await waitFor(() => expect(screen.getAllByText('Butter').length).toBeGreaterThan(0));
    expect(screen.queryByText('Mochi')).toBeNull();
    expect(screen.queryByText('Peanut')).toBeNull();
});

// --- Rehome + true transfer to a linked CritterTrack account ----------------------------

// Booked animal whose buyer (Jane Doe) comes from waitlist entry W70, whose contact C1
// is linked to CritterTrack account CTU-1.
const rehomeSetup = (extra = {}) => setup({
    waitlist: [{
        _id: 'W70', name: 'Jane Doe', contactInfo: 'jane@example.com', contactId: 'C1',
        speciesRequests: [{ species: 'Fancy Rat', genders: ['Female'], amount: 1 }],
        isActive: true, assignedAnimals: [], entryDate: '2026-04-01', sortOrder: 0,
    }],
    animals: [
        ...animals,
        { id_public: 'CTC12', name: 'Nibbles', species: 'Fancy Rat', gender: 'Female', status: 'Booked', reservedBuyerName: 'Jane Doe', reservedWaitlistEntryId: 'W70', reservedPrice: 55 },
    ],
    profilesSearch: [{ id_public: 'CTU1', userId_backend: 'USER-BACKEND-1', personalName: 'Jane Doe' }],
    ...extra,
});

test('rehoming a buyer with a linked CTUID offers a true transfer to their account', async () => {
    await rehomeSetup();
    window.confirm = jest.fn(() => true);
    fireEvent.click(within(screen.getByTestId('animal-card-CTC12')).getByText('Rehomed'));
    // The sale is still recorded locally first…
    await waitFor(() => expect(apiClient.put).toHaveBeenCalledWith('/animals/CTC12', expect.objectContaining({ status: 'Rehomed' })));
    // …then a real ownership transfer is requested for the linked account.
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith('/transfers', expect.objectContaining({
        animalId_public: 'CTC12',
        toUserId: 'USER-BACKEND-1',
        transferType: 'sale',
        price: 55,
    })));
    // The user was explicitly asked about the true transfer (second confirm).
    expect(window.confirm.mock.calls.some(([msg]) => /true transfer/i.test(msg))).toBe(true);
});

test('declining the transfer prompt still rehomes without requesting a transfer', async () => {
    const { showModalMessage } = await rehomeSetup();
    window.confirm = jest.fn()
        .mockReturnValueOnce(true)   // mark as Rehomed…
        .mockReturnValueOnce(false); // …but skip the true transfer
    fireEvent.click(within(screen.getByTestId('animal-card-CTC12')).getByText('Rehomed'));
    await waitFor(() => expect(apiClient.put).toHaveBeenCalledWith('/animals/CTC12', expect.objectContaining({ status: 'Rehomed' })));
    // The rehome completed and the success message is the one shown (the transfer never ran).
    expect(showModalMessage).toHaveBeenCalledWith('Success', expect.stringMatching(/Nibbles marked as Rehomed/));
    expect(apiClient.post).not.toHaveBeenCalledWith('/transfers', expect.anything());
});

test('waitlist tab shows active/history toggle and entry details', async () => {
    await setup();
    fireEvent.click(screen.getByText('Waitlist'));
    expect(await screen.findByText('Jane')).toBeTruthy();
    // "Fancy Rat" appears in the species summary and again on the species counter row.
    expect(screen.getAllByText('Fancy Rat').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText(/History \(0\)/));
    expect(await screen.findByText('No history yet')).toBeTruthy();
});

test('adding a multi-species waitlist entry posts speciesRequests array', async () => {
    await setup();
    fireEvent.click(screen.getByText('Waitlist'));
    fireEvent.click(screen.getByText('Add to Waitlist'));
    await screen.findByText('New Waitlist Entry');
    fireEvent.change(screen.getByPlaceholderText('e.g. Jane Doe'), { target: { value: 'Test Buyer' } });
    // Species row 1: Fancy Mouse, 3 Male + 2 Female
    fireEvent.change(screen.getAllByPlaceholderText('e.g. Fancy Mouse')[0], { target: { value: 'Fancy Mouse' } });
    fireEvent.change(screen.getAllByLabelText('Male count')[0], { target: { value: '3' } });
    fireEvent.change(screen.getAllByLabelText('Female count')[0], { target: { value: '2' } });
    // Species row 2: Fancy Rat, 7 of any gender
    fireEvent.click(screen.getByText('+ Add species'));
    fireEvent.change(screen.getAllByPlaceholderText('e.g. Fancy Mouse')[1], { target: { value: 'Fancy Rat' } });
    fireEvent.change(screen.getAllByLabelText('Any count')[1], { target: { value: '7' } });
    fireEvent.click(screen.getByText('Add'));
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith('/waitlist', expect.objectContaining({
        name: 'Test Buyer',
        speciesRequests: [
            expect.objectContaining({
                species: 'Fancy Mouse',
                amount: 5,
                genderCounts: [{ gender: 'Male', count: 3 }, { gender: 'Female', count: 2 }],
            }),
            expect.objectContaining({
                species: 'Fancy Rat',
                amount: 7,
                genderCounts: [{ gender: 'Any', count: 7 }],
            }),
        ],
    })));
});

test('adding a waitlist entry preserves its selected entry date in the request', async () => {
    await setup();
    fireEvent.click(screen.getByText('Waitlist'));
    fireEvent.click(screen.getByText('Add to Waitlist'));
    await screen.findByText('New Waitlist Entry');
    fireEvent.change(screen.getByPlaceholderText('e.g. Jane Doe'), { target: { value: 'Test Buyer' } });
    fireEvent.change(screen.getAllByPlaceholderText('e.g. Fancy Mouse')[0], { target: { value: 'Fancy Mouse' } });
    fireEvent.change(screen.getByText('Entry Date').parentElement.querySelector('input'), { target: { value: '2024-06-15' } });

    fireEvent.click(screen.getByText('Add'));
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith('/waitlist', expect.objectContaining({
        name: 'Test Buyer',
        entryDate: '2024-06-15',
    })));
});

test('waitlist card shows the per-gender split and fulfillment respects it', async () => {
    const split = [{
        _id: 'W9', name: 'Pat', speciesRequests: [{ species: 'Fancy Mouse', genderCounts: [{ gender: 'Male', count: 3 }, { gender: 'Female', count: 2 }], amount: 5 }],
        isActive: true, entryDate: '2026-05-01', sortOrder: 0,
        // 2 males assigned -> only 2/5 filled; a third female must not count toward the male slots
        assignedAnimals: [
            { id_public: 'A1', species: 'Fancy Mouse', gender: 'Male' },
            { id_public: 'A2', species: 'Fancy Mouse', gender: 'Male' },
        ],
    }];
    await setup({ waitlist: split });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Pat');
    // The counters are per gender: 2 of the 3 male slots are filled, and the
    // 2 requested females have none assigned yet.
    expect(screen.getByLabelText('Male 2 of 3')).toBeTruthy();
    expect(screen.getByLabelText('Female 0 of 2')).toBeTruthy();
});

test('active waitlist entry counts live animals reserved to it via reservedWaitlistEntryId', async () => {
    const live = [{
        _id: 'W10', name: 'Lee', contactInfo: 'lee@example.com',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Female'], amount: 1 }],
        isActive: true, entryDate: '2026-05-05', sortOrder: 0,
        // No snapshot yet: the backend only writes assignedAnimals when the entry is finalized.
        assignedAnimals: [],
    }];
    const reservedAnimals = [
        ...animals,
        { id_public: 'CTC5', name: 'Nibbles', species: 'Fancy Mouse', gender: 'Female', status: 'Booked', reservedWaitlistEntryId: 'W10' },
    ];
    await setup({ waitlist: live, animals: reservedAnimals });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Lee');
    // The live reservation counts toward the fulfillment, so the entry reads 1/1 and is fulfilled.
    expect(screen.getByText(/\b1\/1\b/)).toBeTruthy();
    expect(screen.getByText(/Fulfilled/)).toBeTruthy();
});

test('finalizing a waitlist entry calls the finalize endpoint', async () => {
    await setup();
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Jane');
    window.confirm = jest.fn(() => true);
    // Scope the Finalize button to Jane's entry (rows for Jane + Sam both render a button)
    const janeCard = screen.getByTestId('waitlist-entry-W1');
    fireEvent.click(within(janeCard).getByText('Finalize'));
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith('/waitlist/W1/finalize'));
});

// --- Waitlist: assigning an existing contact -----------------------------------------------

// Opens the waitlist tab, opens the new-entry form and returns the form element.
const openNewWaitlistForm = async () => {
    fireEvent.click(screen.getByText('Waitlist'));
    fireEvent.click(screen.getByText('Add to Waitlist'));
    return await screen.findByText('New Waitlist Entry');
};

test('assigning a contact to a new waitlist entry posts its contactId', async () => {
    await setup();
    await openNewWaitlistForm();
    fireEvent.change(screen.getByPlaceholderText('e.g. Jane Doe'), { target: { value: 'Test Buyer' } });
    fireEvent.change(screen.getAllByPlaceholderText('e.g. Fancy Mouse')[0], { target: { value: 'Fancy Mouse' } });

    // Open the contact picker and choose an existing Contacts record.
    fireEvent.click(screen.getByText('Click to assign a contact'));
    await screen.findByText('Jane Doe (Doe Rats)');
    fireEvent.click(screen.getByText('Jane Doe (Doe Rats)'));

    // The form now shows the assigned contact and the address was copied into Contact Info.
    expect(screen.getByText('Jane Doe (Doe Rats)')).toBeTruthy();
    expect(screen.getByDisplayValue('Portland, USA')).toBeTruthy();

    fireEvent.click(screen.getByText('Add'));
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith('/waitlist', expect.objectContaining({
        // The typed name was replaced by the contact's display name on assignment.
        name: 'Jane Doe (Doe Rats)',
        contactId: 'C1',
    })));
});

test('assigning a contact replaces the attendee name with the contact display name', async () => {
    await setup();
    await openNewWaitlistForm();
    fireEvent.change(screen.getByPlaceholderText('e.g. Jane Doe'), { target: { value: 'Test Buyer' } });
    fireEvent.change(screen.getAllByPlaceholderText('e.g. Fancy Mouse')[0], { target: { value: 'Fancy Mouse' } });

    fireEvent.click(screen.getByText('Click to assign a contact'));
    await screen.findByText('Jane Doe (Doe Rats)');
    fireEvent.click(screen.getByText('Jane Doe (Doe Rats)'));

    // The attendee name field now holds the contact's display name.
    expect(screen.getByPlaceholderText('e.g. Jane Doe').value).toBe('Jane Doe (Doe Rats)');

    fireEvent.click(screen.getByText('Add'));
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith('/waitlist', expect.objectContaining({
        name: 'Jane Doe (Doe Rats)',
        contactId: 'C1',
    })));
});

test('the name stays editable after a contact is assigned', async () => {
    await setup();
    await openNewWaitlistForm();
    fireEvent.change(screen.getAllByPlaceholderText('e.g. Fancy Mouse')[0], { target: { value: 'Fancy Mouse' } });

    fireEvent.click(screen.getByText('Click to assign a contact'));
    await screen.findByText('Jane Doe (Doe Rats)');
    fireEvent.click(screen.getByText('Jane Doe (Doe Rats)'));

    // The user can still adjust the attendee name afterwards.
    fireEvent.change(screen.getByPlaceholderText('e.g. Jane Doe'), { target: { value: 'Jane D.' } });
    expect(screen.getByPlaceholderText('e.g. Jane Doe').value).toBe('Jane D.');

    fireEvent.click(screen.getByText('Add'));
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith('/waitlist', expect.objectContaining({
        name: 'Jane D.',
        contactId: 'C1',
    })));
});

test('the contact picker only offers existing contact records', async () => {
    await setup();
    await openNewWaitlistForm();
    fireEvent.click(screen.getByText('Click to assign a contact'));
    await screen.findByText('Jane Doe (Doe Rats)');
    // No "Search User"/"Manual Entry" modes in the waitlist picker.
    expect(screen.queryByText('Search User')).toBeNull();
    expect(screen.queryByText('Manual Entry')).toBeNull();
});

test('editing a waitlist entry shows the linked contact and can change it', async () => {
    const linked = [{
        _id: 'W20', name: 'Pat', contactInfo: 'pat@example.com',
        contactId: { _id: 'C2', personalName: 'Sam Smith' }, contactName: 'Sam Smith',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }],
        isActive: true, assignedAnimals: [], entryDate: '2026-05-10T00:00:00.000Z', sortOrder: 0,
    }];
    await setup({ waitlist: linked });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Pat');
    fireEvent.click(screen.getByText('Edit'));
    await screen.findByText('Edit Waitlist Entry');

    // The current link is displayed both on the card and in the edit form.
    expect(screen.getAllByText('Sam Smith').length).toBeGreaterThan(0);
    expect(screen.getByDisplayValue('2026-05-10').type).toBe('date');

    // Change it to a different contact.
    fireEvent.click(screen.getByText('Change'));
    await screen.findByText('Jane Doe (Doe Rats)');
    fireEvent.click(screen.getByText('Jane Doe (Doe Rats)'));

    fireEvent.click(screen.getByText('Update'));
    await waitFor(() => expect(apiClient.patch).toHaveBeenCalledWith('/waitlist/W20', expect.objectContaining({
        contactId: 'C1',
        entryDate: '2026-05-10',
    })));
});

test('the card shows the linked contact only when it differs from the attendee name', async () => {
    const same = [{
        _id: 'W30', name: 'Sam Smith', contactInfo: 'sam@example.com',
        contactId: { _id: 'C2', personalName: 'Sam Smith' }, contactName: 'Sam Smith',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }],
        isActive: true, assignedAnimals: [], entryDate: '2026-06-01', sortOrder: 0,
    }];
    await setup({ waitlist: same });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Sam Smith');
    // The attendee name already is the contact name, so it is not repeated.
    expect(screen.getAllByText('Sam Smith')).toHaveLength(1);
});

test('unlinking a contact sends contactId null', async () => {
    const linked = [{
        _id: 'W21', name: 'Lee', contactInfo: 'lee@example.com',
        contactId: { _id: 'C2', personalName: 'Sam Smith' }, contactName: 'Sam Smith',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }],
        isActive: true, assignedAnimals: [], entryDate: '2026-06-05', sortOrder: 0,
    }];
    await setup({ waitlist: linked });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Lee');
    fireEvent.click(screen.getByText('Edit'));
    await screen.findByText('Edit Waitlist Entry');

    fireEvent.click(screen.getByTitle('Unlink contact'));
    expect(screen.getByText('Click to assign a contact')).toBeTruthy();

    fireEvent.click(screen.getByText('Update'));
    await waitFor(() => expect(apiClient.patch).toHaveBeenCalledWith('/waitlist/W21', expect.objectContaining({
        contactId: null,
    })));
});

// --- Animals tab: filters + opening the full animal modal ---------------------------------
const cardIds = () => screen.queryAllByTestId(/^animal-card-/).map(c => c.getAttribute('data-testid').replace('animal-card-', ''));
const pick = (label, value) => fireEvent.change(screen.getByLabelText(`${label} filter`), { target: { value } });

test('filter by species narrows the list and only offers species that exist', async () => {
    await setup();
    const speciesSelect = screen.getByLabelText('Species filter');
    // Retired Doe is a Fancy Rat too, but only Rat + Mouse exist among sale animals
    expect(Array.from(speciesSelect.options).map(o => o.value)).toEqual(['', 'Fancy Mouse', 'Fancy Rat']);
    pick('Species', 'Fancy Mouse');
    expect(cardIds()).toEqual(['CTC4']);
    pick('Species', 'Fancy Rat');
    expect(cardIds().sort()).toEqual(['CTC1', 'CTC2']);
});

test('filter by gender', async () => {
    await setup();
    pick('Gender', 'Male');
    expect(cardIds()).toEqual(['CTC2']);
    pick('Gender', 'Female');
    expect(cardIds().sort()).toEqual(['CTC1', 'CTC4']);
});

test('filter by status (Available / Booked)', async () => {
    await setup();
    pick('Status', 'Booked');
    expect(cardIds()).toEqual(['CTC2']);
    pick('Status', 'Available');
    expect(cardIds().sort()).toEqual(['CTC1', 'CTC4']);
});

test('filter by assigned / unassigned', async () => {
    await setup();
    pick('Assigned', 'assigned');
    expect(cardIds()).toEqual(['CTC2']);
    pick('Assigned', 'unassigned');
    expect(cardIds().sort()).toEqual(['CTC1', 'CTC4']);
    pick('Assigned', 'all');
    expect(cardIds()).toHaveLength(3);
});

test('filters combine, show a count, and Clear filters resets them', async () => {
    await setup();
    pick('Species', 'Fancy Rat');
    pick('Assigned', 'unassigned');
    expect(cardIds()).toEqual(['CTC1']);
    expect(screen.getByText('Showing 1 of 3 animals')).toBeTruthy();
    // A combination with no matches shows the empty state instead of a blank page
    pick('Gender', 'Male');
    expect(cardIds()).toEqual([]);
    fireEvent.click(screen.getByText('Clear filters'));
    expect(cardIds()).toHaveLength(3);
    expect(screen.queryByText('Clear filters')).toBeNull();
});

// --- Waitlist: custom ordering, layout and display names -------------------------------

// The names of the waitlist cards in their current display order.
const waitlistNames = () => screen.getAllByTestId(/^waitlist-entry-/).map(c => {
    const nameEl = c.querySelector('.font-semibold');
    return nameEl ? nameEl.textContent.trim() : '';
});

test('the order chevrons sit in the card header, not in the action row', async () => {
    await setup();
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Jane');
    const card = screen.getByTestId('waitlist-entry-W1');
    // The chevrons are in the header (the first block of the card)…
    const header = card.querySelector('.p-3 > div');
    expect(within(header).getByTitle('Move up')).toBeTruthy();
    expect(within(header).getByTitle('Move down')).toBeTruthy();
    // …and Edit lives with Delete / Finalize in the bottom action row.
    const actions = card.querySelector('.border-t');
    expect(within(actions).getByText('Edit')).toBeTruthy();
    expect(within(actions).getByText('Delete')).toBeTruthy();
    expect(within(actions).getByText('Finalize')).toBeTruthy();
});

test('moving an entry down persists the new order and switches to the custom order', async () => {
    await setup();
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Jane');
    expect(waitlistNames()).toEqual(['Jane', 'Sam']);

    // Move Jane down one position.
    fireEvent.click(within(screen.getByTestId('waitlist-entry-W1')).getByTitle('Move down'));
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith('/waitlist/reorder', expect.objectContaining({
        orderedIds: expect.arrayContaining(['W2', 'W1']),
    })));
    // The order is now the custom one, and the sort toggle reflects it.
    expect(localStorage.getItem('wlSort')).toBe('manual');
});

test('the custom order toggle is available next to the oldest/newest options', async () => {
    await setup();
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Jane');
    expect(screen.getByText('Oldest → Newest')).toBeTruthy();
    expect(screen.getByText('Newest → Oldest')).toBeTruthy();
    expect(screen.getByText('Custom order')).toBeTruthy();
});

test('unpositioned entries go last in the custom order, not first', async () => {
    const wl = [
        { _id: 'WA', name: 'First', speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }], isActive: true, entryDate: '2026-01-01', sortOrder: 0 },
        { _id: 'WB', name: 'Second', speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }], isActive: true, entryDate: '2026-01-02', sortOrder: 2 },
        { _id: 'WC', name: 'Third', speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }], isActive: true, entryDate: '2026-01-03', sortOrder: 1 },
    ];
    await setup({ waitlist: wl });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('First');
    fireEvent.click(screen.getByText('Custom order'));
    await waitFor(() => expect(waitlistNames()).toEqual(['Third', 'Second', 'First']));
});

test('assigned animals show their prefix and suffix', async () => {
    const wl = [{
        _id: 'W70', name: 'Named', contactInfo: 'n@example.com',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }],
        isActive: true, entryDate: '2026-02-04', sortOrder: 0,
        assignedAnimals: [{ id_public: 'CTC30', name: 'Nibbles', prefix: 'Fancy', suffix: 'of Windwhistle', species: 'Fancy Mouse', gender: 'Female' }],
    }];
    await setup({ waitlist: wl });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Named');
    // Expand the species group so the assigned animals are listed.
    fireEvent.click(screen.getByRole('button', { name: /Fancy Mouse/ }));
    // The full display name (prefix + name + suffix) is shown.
    expect(screen.getByText('Fancy Nibbles of Windwhistle')).toBeTruthy();
});

test('the entry number is rendered larger and darker than the surrounding text', async () => {
    await setup();
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Jane');
    const number = screen.getByText('1');
    expect(number.className).toContain('text-xs');
    expect(number.className).toContain('font-bold');
    expect(number.className).toContain('text-gray-700');
});

test('the waitlist entry totals the deposit and payment still due across its animals', async () => {
    const wl = [{
        _id: 'W80', name: 'Payer', contactInfo: 'payer@example.com',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 2 }],
        isActive: true, entryDate: '2026-02-05', sortOrder: 0, assignedAnimals: [],
    }];
    const reserved = [
        ...animals,
        // $40 price, $20 deposit, both still due.
        { id_public: 'CTC40', name: 'One', species: 'Fancy Mouse', gender: 'Female', status: 'Booked', reservedBuyerName: 'Payer', reservedWaitlistEntryId: 'W80', reservedPrice: 40, reservedPriceCurrency: 'USD', reservedDeposit: 20, reservedDepositStatus: 'due', reservedPaymentStatus: 'due' },
        // $30 price, $15 deposit, both already paid.
        { id_public: 'CTC41', name: 'Two', species: 'Fancy Mouse', gender: 'Male', status: 'Booked', reservedBuyerName: 'Payer', reservedWaitlistEntryId: 'W80', reservedPrice: 30, reservedPriceCurrency: 'USD', reservedDeposit: 15, reservedDepositStatus: 'done', reservedPaymentStatus: 'done' },
    ];
    await setup({ waitlist: wl, animals: reserved });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Payer');

    // Only the animal that is still unpaid contributes to the totals.
    expect(screen.getByText('deposit due')).toBeTruthy();
    expect(screen.getByText('payment due')).toBeTruthy();
    // The deposit is part of the price: $20 deposit due + $20 balance (40 - 20) payment due.
    expect(screen.getAllByText('$20')).toHaveLength(2);
    expect(screen.queryByText('$40')).toBeNull();
    // The paid animal's amounts are not counted.
    expect(screen.queryByText('$15')).toBeNull();
    expect(screen.queryByText('$30')).toBeNull();
});

test('no deposit/payment totals are shown when everything is already paid', async () => {
    const wl = [{
        _id: 'W81', name: 'Settled', contactInfo: 's@example.com',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 1 }],
        isActive: true, entryDate: '2026-02-06', sortOrder: 0, assignedAnimals: [],
    }];
    const reserved = [
        ...animals,
        { id_public: 'CTC42', name: 'Paid', species: 'Fancy Mouse', gender: 'Female', status: 'Booked', reservedBuyerName: 'Settled', reservedWaitlistEntryId: 'W81', reservedPrice: 40, reservedPriceCurrency: 'USD', reservedDeposit: 20, reservedDepositStatus: 'done', reservedPaymentStatus: 'done' },
    ];
    await setup({ waitlist: wl, animals: reserved });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Settled');
    expect(screen.queryByText('deposit due')).toBeNull();
    expect(screen.queryByText('payment due')).toBeNull();
});

test('totals are kept separate per currency', async () => {
    const wl = [{
        _id: 'W82', name: 'Mixed', contactInfo: 'm@example.com',
        speciesRequests: [{ species: 'Fancy Mouse', genders: ['Any'], amount: 2 }],
        isActive: true, entryDate: '2026-02-07', sortOrder: 0, assignedAnimals: [],
    }];
    const reserved = [
        ...animals,
        { id_public: 'CTC43', name: 'Dollar', species: 'Fancy Mouse', gender: 'Female', status: 'Booked', reservedBuyerName: 'Mixed', reservedWaitlistEntryId: 'W82', reservedPrice: 40, reservedPriceCurrency: 'USD', reservedDeposit: 20, reservedDepositStatus: 'due', reservedPaymentStatus: 'due' },
        { id_public: 'CTC44', name: 'Euro', species: 'Fancy Mouse', gender: 'Male', status: 'Booked', reservedBuyerName: 'Mixed', reservedWaitlistEntryId: 'W82', reservedPrice: 50, reservedPriceCurrency: 'EUR', reservedDeposit: 25, reservedDepositStatus: 'due', reservedPaymentStatus: 'due' },
    ];
    await setup({ waitlist: wl, animals: reserved });
    fireEvent.click(screen.getByText('Waitlist'));
    await screen.findByText('Mixed');
    // The two currencies are totalled separately, not added together.
    // Deposit is part of the price, so each currency shows deposit + balance (price - deposit).
    expect(screen.getAllByText('$20')).toHaveLength(2);
    expect(screen.getAllByText('€25')).toHaveLength(2);
    expect(screen.queryByText('$40')).toBeNull();
    expect(screen.queryByText('€50')).toBeNull();
});

test('clicking the animal image opens the full animal modal for that animal', async () => {
    const { onViewAnimal } = await setup();
    fireEvent.click(within(screen.getByTestId('animal-card-CTC2')).getByLabelText('Open Butter'));
    expect(onViewAnimal).toHaveBeenCalledTimes(1);
    expect(onViewAnimal.mock.calls[0][0]).toEqual(expect.objectContaining({ id_public: 'CTC2', name: 'Butter' }));
});

test('edits made in the animal modal (animal-updated) are reflected in the list', async () => {
    await setup();
    // Booked -> filter shows Butter; modal changes Peanut to Booked, so it now matches too
    pick('Status', 'Booked');
    expect(cardIds()).toEqual(['CTC2']);
    window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: 'CTC1', status: 'Booked' } }));
    await waitFor(() => expect(cardIds().sort()).toEqual(['CTC1', 'CTC2']));
    // ...and moving Butter to Retired drops it from the sale list entirely
    window.dispatchEvent(new CustomEvent('animal-updated', { detail: { id_public: 'CTC2', status: 'Retired' } }));
    await waitFor(() => expect(cardIds()).toEqual(['CTC1']));
});
test('an invoice can be downloaded for a reservation with a price, and is not saved to the Budget', async () => {
    generateInvoicePdf.mockResolvedValue({ blob: new Blob(['x']), filename: 'invoice-CTC2.pdf' });
    await setup();
    // Peanut has no reservation, so only Butter (Booked, price 40) offers an invoice.
    expect(screen.queryByTestId('invoice-CTC1')).toBeNull();
    await waitFor(() => expect(apiClient.get).toHaveBeenCalledWith('/users/profile'));
    fireEvent.click(screen.getByTestId('invoice-CTC2'));

    await waitFor(() => expect(downloadBlob).toHaveBeenCalledWith(expect.any(Blob), 'invoice-CTC2.pdf'));
    const args = generateInvoicePdf.mock.calls[0][0];
    expect(args.transaction).toMatchObject({ type: 'sale', price: 40, buyer: 'Jane', reservedDeposit: 20, reservedDepositStatus: 'done' });
    expect(args.currencySymbol).toBe('$');
    // Nothing is created in the Budget by an invoice.
    expect(apiClient.post).not.toHaveBeenCalledWith(expect.stringContaining('/budget'), expect.anything());
});

test('the invoice button is hidden when there is no price to bill', async () => {
    const noPrice = animals.map(a => (a.id_public === 'CTC2' ? { ...a, reservedPrice: null, reservedDeposit: null } : a));
    await setup({ animals: noPrice });
    expect(screen.queryByTestId('invoice-CTC2')).toBeNull();
});
