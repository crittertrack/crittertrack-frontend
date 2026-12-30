import React from 'react';
import '../../i18n';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import LittersOverviewPage from './OverviewPage';
import apiClient from '../../utils/apiClient';

// Jest (CRA) can't resolve react-router-dom v7's package exports, and the page only needs navigate().
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }), { virtual: true });
jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() } }));

const litters = [
    { _id: 'a', litter_id_public: 'CTL1', sireId_public: 'CTC1', damId_public: 'CTC2', birthDate: new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10), maleCount: 3, femaleCount: 2, unknownCount: 1, inbreedingCoefficient: 0 },
    { _id: 'b', litter_id_public: 'CTL2', sireId_public: 'CTC1', damId_public: 'CTC2', birthDate: '2026-02-01', maleCount: 1, femaleCount: 1, unknownCount: 0, inbreedingCoefficient: 0 },
];

beforeEach(() => {
    mockNavigate.mockClear();
    apiClient.get.mockImplementation((url) => {
        if (url === '/litters') return Promise.resolve({ data: litters });
        if (url === '/animals') return Promise.resolve({ data: [
            { id_public: 'CTC1', name: 'Sire', species: 'Fancy Rat', gender: 'Male' },
            { id_public: 'CTC2', name: 'Dam', species: 'Fancy Rat', gender: 'Female' },
        ] });
        return Promise.resolve({ data: [] });
    });
    apiClient.delete.mockReset();
    apiClient.delete.mockResolvedValue({ data: { message: 'Litter deleted successfully!' } });
    apiClient.patch.mockReset();
    apiClient.patch.mockResolvedValue({ data: {} });
});

const renderPage = () => render(<LittersOverviewPage showModalMessage={jest.fn()} />);
const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();

describe('Litters overview layout', () => {
    it('has a button to the trial pairs with their number, except in Lite mode', async () => {
        const get = apiClient.get.getMockImplementation();
        apiClient.get.mockImplementation((url) => (url === '/pairing-ideas/count' ? Promise.resolve({ data: { count: 3 } }) : get(url)));
        const { unmount } = renderPage();
        fireEvent.click(await screen.findByRole('button', { name: 'Trial pairs (3)' }));
        expect(mockNavigate).toHaveBeenCalledWith('/litters/ideas');
        unmount();
        render(<LittersOverviewPage showModalMessage={jest.fn()} userProfile={{ uiMode: 'lite' }} />);
        await screen.findAllByTestId('litter-card');
        expect(screen.queryByRole('button', { name: /Trial pairs/ })).toBeNull();
    });

    it('shows and saves the independent auto-calculation switches for eligible accounts', async () => {
        const setUserProfile = jest.fn();
        render(<LittersOverviewPage
            showModalMessage={jest.fn()}
            userProfile={{ autoCalcAvailable: true, uiPreferences: { autoCalcDueDate: false } }}
            setUserProfile={setUserProfile}
        />);

        const dueDateSwitch = await screen.findByRole('switch', { name: 'Auto due date' });
        const weaningDateSwitch = screen.getByRole('switch', { name: 'Auto weaning date' });
        expect(dueDateSwitch.checked).toBe(false);
        expect(weaningDateSwitch.checked).toBe(true);

        fireEvent.click(dueDateSwitch);
        await waitFor(() => expect(apiClient.patch).toHaveBeenCalledWith('/users/preferences', { autoCalcDueDate: true }));
        expect(setUserProfile).toHaveBeenCalled();
    });

    it('puts the title, search and cards inside one white parent container', async () => {
        renderPage();
        const cards = await screen.findAllByTestId('litter-card');
        const container = screen.getByTestId('litters-container');
        expect(container.className).toMatch(/\bbg-white\b/);
        expect(container.contains(screen.getByText('Litters', { selector: 'h1' }))).toBe(true);
        expect(container.contains(screen.getByPlaceholderText(/search by id/i))).toBe(true);
        cards.forEach(card => expect(container.contains(card)).toBe(true));
    });

    it('renders every card with a white background, whatever its status', async () => {
        renderPage();
        const cards = await screen.findAllByTestId('litter-card');
        expect(cards).toHaveLength(2);
        cards.forEach(card => {
            expect(card.className).toMatch(/\bbg-white\b/);
            expect(card.className).not.toMatch(/bg-(indigo|sky|pink)-/);
        });
    });

    it('shows the stats row with the coloured lucide gender icons and summed counts', async () => {
        renderPage();
        const stats = await screen.findByTestId('litter-stats');
        expect(text(stats)).toContain('2 litters');
        expect(text(stats.querySelector('[title="Males"]'))).toBe('4');
        expect(text(stats.querySelector('[title="Females"]'))).toBe('3');
        expect(text(stats.querySelector('[title="Unknown sex"]'))).toBe('1');

        // lucide renders <svg class="lucide lucide-mars text-primary ...">, same colours as the animal cards
        expect(stats.querySelector('[title="Males"] svg.lucide-mars.text-primary')).not.toBeNull();
        expect(stats.querySelector('[title="Females"] svg.lucide-venus.text-accent')).not.toBeNull();
        expect(stats.querySelector('[title="Unknown sex"] svg.lucide-circle')).not.toBeNull();

        // No text glyphs standing in for the icons.
        expect(stats.textContent).not.toMatch(/[\u2642\u2640]/);
    });

    it('uses the same icons, and no text glyphs, on the cards', async () => {
        renderPage();
        const [card] = await screen.findAllByTestId('litter-card');
        await waitFor(() => expect(card.querySelector('svg.lucide-mars.text-primary')).not.toBeNull());
        expect(card.querySelector('svg.lucide-venus.text-accent')).not.toBeNull();
        expect(card.textContent).not.toMatch(/[\u2642\u2640]/);
    });

    it('shows the name and photo of a private parent that only the server resolved (sold/transferred animal)', async () => {
        // The user does not own CTC9 and it is not public, so /animals and /public/animals cannot see it;
        // GET /litters still returns it as litter.sire / litter.dam.
        apiClient.get.mockImplementation((url) => {
            if (url === '/litters') return Promise.resolve({ data: [{
                _id: 'p', litter_id_public: 'CTL9', sireId_public: 'CTC9', damId_public: 'CTC2', birthDate: '2026-02-01',
                sire: { id_public: 'CTC9', name: 'Hidden Sire', prefix: 'MM', imageUrl: 'https://example.com/sire.jpg', species: 'Fancy Rat', gender: 'Male' },
                dam: null,
            }] });
            if (url === '/animals') return Promise.resolve({ data: [{ id_public: 'CTC2', name: 'Dam', species: 'Fancy Rat', gender: 'Female' }] });
            return Promise.resolve({ data: [] });
        });
        renderPage();
        const card = await screen.findByTestId('litter-card');
        await waitFor(() => expect(text(card)).toContain('MM Hidden Sire'));
        expect(text(card)).not.toMatch(/\bCTC9\b/);
        expect(card.querySelector('img[src="https://example.com/sire.jpg"]')).not.toBeNull();
        expect(text(card)).toContain('Dam');
    });

    it('navigates on card click, but not from Edit, visibility or status-action buttons', async () => {
        renderPage();
        const cards = await screen.findAllByTestId('litter-card');
        const card = cards.find(c => text(c).includes('CTL1'));
        fireEvent.click(within(card).getByLabelText('Edit litter'));
        expect(mockNavigate).toHaveBeenCalledTimes(1);
        expect(mockNavigate).toHaveBeenLastCalledWith('/litters/CTL1/edit');
        mockNavigate.mockClear();

        fireEvent.click(within(card).getByTitle(/click to/i));
        fireEvent.click(within(card).getByText('Mark as Weaned'));
        expect(mockNavigate).not.toHaveBeenCalled();

        fireEvent.click(card);
        expect(mockNavigate).toHaveBeenCalledWith('/litters/CTL1', {
            state: {
                litterPreview: expect.objectContaining({ litter_id_public: 'CTL1' }),
                litterList: expect.arrayContaining([expect.objectContaining({ litter_id_public: 'CTL1' })]),
            },
        });
    });

    it('confirms litter deletion, removes the litter, and preserves offspring records', async () => {
        const showModalMessage = jest.fn();
        const confirm = jest.spyOn(window, 'confirm').mockReturnValue(true);
        render(<LittersOverviewPage showModalMessage={showModalMessage} />);
        const cards = await screen.findAllByTestId('litter-card');
        const card = cards.find(c => text(c).includes('CTL1'));
        fireEvent.click(within(card).getByRole('button', { name: 'Delete litter' }));

        await waitFor(() => expect(apiClient.delete).toHaveBeenCalledWith('/litters/a'));
        expect(confirm).toHaveBeenCalledWith(expect.stringContaining('offspring animal records will not be deleted'));
        await waitFor(() => expect(screen.queryByText(/CTL1/)).toBeNull());
        expect(showModalMessage).toHaveBeenCalledWith('Success', expect.stringContaining('Offspring animal records were not deleted.'));
        expect(mockNavigate).not.toHaveBeenCalled();
        confirm.mockRestore();
    });

    it('does not delete a litter when confirmation is declined', async () => {
        const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
        renderPage();
        const cards = await screen.findAllByTestId('litter-card');
        const card = cards.find(c => text(c).includes('CTL1'));
        fireEvent.click(within(card).getByRole('button', { name: 'Delete litter' }));

        expect(apiClient.delete).not.toHaveBeenCalled();
        expect(screen.getAllByTestId('litter-card')).toHaveLength(2);
        confirm.mockRestore();
    });

    it('shows labelled stats and gender distribution for born litters', async () => {
        renderPage();
        const cards = await screen.findAllByTestId('litter-card');
        const card = cards.find(c => text(c).includes('CTL1'));
        expect(text(card)).toContain('Total Born');
        expect(text(card)).toContain('3 males');
        expect(text(card)).toContain('2 females');
        expect(text(card)).toContain('1 unknown');
    });
});
