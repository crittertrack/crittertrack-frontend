import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import HomePage from './HomePage';
import apiClient from '../../../utils/apiClient';

const mockNavigate = jest.fn();
let mockPath = '/faq';
let mockType = 'PUSH';

jest.mock('../../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }));
jest.mock('../../ThemeToggle', () => () => null);
jest.mock('react-router-dom', () => ({
    useLocation: () => ({ pathname: mockPath, search: '' }),
    useNavigate: () => mockNavigate,
    useNavigationType: () => mockType,
    useParams: () => ({}),
    useSearchParams: () => [new URLSearchParams(), () => {}],
    NavLink: ({ children, to }) => <a href={to}>{children}</a>,
    Link: ({ children, to }) => <a href={to}>{children}</a>,
}), { virtual: true });

beforeEach(() => {
    mockPath = '/faq';
    mockType = 'PUSH';
    mockNavigate.mockClear();
    apiClient.get.mockResolvedValue({ data: [] });
    window.scrollTo = jest.fn();
});

test('on phones the menu opens at the current group and closes after a choice', () => {
    render(<HomePage />);
    const button = screen.getByRole('button', { name: 'Navigation' });
    expect(button.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(document.body.style.overflow).toBe('hidden');

    const link = document.querySelector('#morningstar-menu a[href="/care-guidelines"]');
    fireEvent.click(link); // in the same group as the FAQ, so already unfolded
    expect(mockNavigate).toHaveBeenCalledWith('/care-guidelines');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.body.style.overflow).toBe('');
});

test('a new page starts at the top, the back button keeps its place', () => {
    const { rerender } = render(<HomePage />);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    window.scrollTo.mockClear();
    mockPath = '/contact';
    mockType = 'POP';
    rerender(<HomePage />);
    expect(window.scrollTo).not.toHaveBeenCalled();
});
