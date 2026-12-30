import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import i18n from '../i18n';
import DatePicker from './DatePicker';

afterEach(() => i18n.changeLanguage('en'));

it('follows the app language for the date order and the month names', async () => {
  const { container } = render(<DatePicker value="2026-05-03" onChange={() => {}} />);
  const input = container.querySelector('input');
  expect(input.value).toBe('05/03/2026');

  await act(async () => { await i18n.changeLanguage('nl'); });
  expect(input.value).toBe('03/05/2026');
  fireEvent.click(input);
  expect(screen.getAllByText('mei').length).toBeGreaterThan(0);
});
