import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Contact from './Contact';

const mockPosts = [];
let mockAnswer;
jest.mock('react-router-dom', () => ({ NavLink: ({ children }) => <span>{children}</span> }), { virtual: true });
jest.mock('../../../utils/apiClient', () => ({
  __esModule: true,
  default: { post: (url, body) => { mockPosts.push({ url, body }); return mockAnswer(); } },
}));
jest.mock('react-i18next', () => ({
  Trans: () => null,
  useTranslation: () => ({ t: (key) => key.split('.').pop(), i18n: { language: 'nl' } }),
}));

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const fillForm = () => {
  fill(/^name/, 'Anna');
  fill(/^emailAddress/, 'anna@example.com');
  fill(/^subject/, 'health');
  fill(/^noticed/, 'She sneezes');
  fill(/^sex/, 'Female');
};

beforeEach(() => { mockPosts.length = 0; mockAnswer = async () => ({ data: {} }); });

test('sends the answers of the chosen topic and shows a confirmation', async () => {
  render(<Contact />);
  fillForm();
  fireEvent.submit(screen.getByText('send').closest('form'));
  await screen.findByText('sentTitle');
  expect(mockPosts).toHaveLength(1);
  expect(mockPosts[0].url).toBe('/enquiries/contact');
  expect(mockPosts[0].body).toMatchObject({
    name: 'Anna', email: 'anna@example.com', topic: 'health', contactPreference: 'Email', language: 'nl', website: '',
    answers: { question: 'She sneezes', sex: 'Female' },
  });
});

test('keeps the text and shows an error when sending fails', async () => {
  mockAnswer = async () => { throw Object.assign(new Error('x'), { response: { status: 500, data: { message: 'Failed' } } }); };
  render(<Contact />);
  fillForm();
  fireEvent.submit(screen.getByText('send').closest('form'));
  await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('errorSending'));
  expect(screen.getByLabelText(/^noticed/).value).toBe('She sneezes');
});
