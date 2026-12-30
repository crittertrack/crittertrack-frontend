import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import i18n from '../../i18n';
import { HealthTabContent } from './HealthTabContent';

jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(() => Promise.resolve({ data: [] })) } }));
jest.mock('../../utils/nativeDownload', () => ({ downloadBlob: jest.fn() }));
beforeAll(() => i18n.changeLanguage('en'));

test('shows a prevention schedule, which is a list', () => {
    render(<HealthTabContent animal={{ species: 'Fancy Mouse', parasitePreventionSchedule: [{ treatment: 'Ivermectin', startDate: '2026-01-10', interval: 3, intervalUnit: 'months' }] }} />);
    expect(screen.getByText(/Ivermectin – .* – every 3 months/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Overview for the vet' })).toBeInTheDocument();
});

test('the overview is not offered on a public page', () => {
    render(<HealthTabContent isPublic animal={{ species: 'Fancy Mouse' }} />);
    expect(screen.queryByRole('button', { name: 'Overview for the vet' })).toBeNull();
});
