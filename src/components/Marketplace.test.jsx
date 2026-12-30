import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AnimalPhoto } from './Marketplace';

jest.mock('react-router-dom', () => ({ useNavigate: () => () => {} }), { virtual: true });
jest.mock('./AnimalDetail/ViewAnimalModalV2', () => () => null);
jest.mock('../utils/apiClient', () => ({}));
jest.mock('axios', () => ({}));

it('shows an icon instead of a photo that cannot be loaded, and tries a new photo again', () => {
  const { container, rerender } = render(<AnimalPhoto animal={{ name: 'Mimi', imageUrl: '/gone.jpg' }} />);
  fireEvent.error(screen.getByAltText('Mimi'));
  expect(screen.queryByAltText('Mimi')).toBeNull();
  expect(container.querySelector('svg')).not.toBeNull();

  rerender(<AnimalPhoto animal={{ name: 'Mimi', imageUrl: '/new.jpg' }} />);
  expect(screen.getByAltText('Mimi').getAttribute('src')).toBe('/new.jpg');
});
