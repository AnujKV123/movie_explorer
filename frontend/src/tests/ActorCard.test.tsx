import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import ActorCard from '../components/ActorCard';
import { ActorResponse } from '../types/types';

describe('ActorCard Component', () => {
  // Mock data following the ActorResponse structure
  const mockActor: ActorResponse = {
    id: 1,
    name: 'Cillian Murphy',
    birth_date: '1976-05-25',
    bio: 'An Irish actor who has appeared in many notable films.',
    movies: [
      { id: 101, title: 'Oppenheimer', release_year: 2023, poster_url: 'https://example.com/poster.jpg' },
      { id: 102, title: 'Inception', release_year: 2010, poster_url: 'https://example.com/poster.jpg' }
    ]
  };

  const renderComponent = (actor: ActorResponse) => {
    return render(
      <MemoryRouter>
        <ActorCard actor={actor} />
      </MemoryRouter>
    );
  };

  it('renders actor information correctly', () => {
    renderComponent(mockActor);

    // Verify Name
    expect(screen.getByText(mockActor.name)).toBeInTheDocument();

    // Verify Bio
    expect(screen.getByText(mockActor.bio)).toBeInTheDocument();

    // Verify Movie Count
    expect(screen.getByText(/Movies: 2/i)).toBeInTheDocument();
  });

  it('formats the birth date correctly', () => {
    renderComponent(mockActor);
    
    // The component uses toLocaleDateString(), so we check if the year exists 
    // to be safe across different locale environments
    expect(screen.getByText(/1976/i)).toBeInTheDocument();
  });

  it('contains a link to the correct actor detail page', () => {
    renderComponent(mockActor);

    const linkElement = screen.getByRole('link');
    expect(linkElement).toHaveAttribute('href', `/actors/${mockActor.id}`);
  });

  it('handles an empty movies list gracefully', () => {
    const actorNoMovies = { ...mockActor, movies: [] };
    renderComponent(actorNoMovies);

    expect(screen.getByText(/Movies: 0/i)).toBeInTheDocument();
  });
});