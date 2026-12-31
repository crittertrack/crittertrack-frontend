import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '../../i18n';
import { memberBadge, BetaMemberLabel } from './MemberBadge';

test.each([
    [{ id_public: 'CTU8', createdAt: '2026-01-01T00:00:00Z' }, 'key'],
    [{ id_public: 'CTU80', createdAt: '2026-12-31T23:59:59Z' }, 'beta'],
    [{ id_public: 'CTU3', creationDate: '2025-12-10T00:00:00Z' }, 'beta'],
    [{ id_public: 'CTU500', createdAt: '2027-01-01T00:00:00Z' }, null],
    [{ id_public: 'CTU500' }, null],
    [null, null],
])('%o gets %s', (user, expected) => expect(memberBadge(user)).toBe(expected));

test('a tap on the label shows the thank-you text', () => {
    render(<BetaMemberLabel user={{ id_public: 'CTU80', createdAt: '2026-05-01T00:00:00Z' }} />);
    expect(screen.queryByText(/Thank you/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Beta member/ }));
    expect(screen.getByText(/Thank you/)).toBeTruthy();
});
