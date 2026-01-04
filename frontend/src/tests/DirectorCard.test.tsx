import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DirectorCard from '../components/DirectorCard';
import { DirectorResponse } from '../types/types';

describe('DirectorCard Component', () => {
  // Mock data matching the DirectorResponse structure
  const mockDirector: DirectorResponse = {
    id: 5,
    name: 'Christopher Nolan',
    birth_date: '1970-07-30',
    bio: 'A British-American filmmaker known for his complex storytelling.',
    movies: [
      { id: 201, title: 'Oppenheimer', release_year: 2023, poster_url: 'https://example.com/poster.jpg' },
      { id: 202, title: 'The Dark Knight', release_year: 2008, poster_url: 'https://example.com/poster.jpg' },
      { id: 203, title: 'Inception', release_year: 2010, poster_url: 'https://example.com/poster.jpg' }
    ]
  };

  const renderComponent = (director: DirectorResponse) => {
    return render(
      <MemoryRouter>
        <DirectorCard director={director} />
      </MemoryRouter>
    );
  };

  it('renders director name and biography correctly', () => {
    renderComponent(mockDirector);

    expect(screen.getByText(mockDirector.name)).toBeInTheDocument();
    expect(screen.getByText(mockDirector.bio)).toBeInTheDocument();
  });

  it('displays the correct movie count', () => {
    renderComponent(mockDirector);

    // Matches the string "Movies Directed: 3"
    expect(screen.getByText(/Movies Directed: 3/i)).toBeInTheDocument();
  });

  it('formats the birth date accurately for the UI', () => {
    renderComponent(mockDirector);
    
    // We check for the year to ensure date parsing occurred
    expect(screen.getByText(/1970/i)).toBeInTheDocument();
  });

  it('contains a link navigating to the specific director detail page', () => {
    renderComponent(mockDirector);

    const linkElement = screen.getByRole('link');
    expect(linkElement).toHaveAttribute('href', `/directors/${mockDirector.id}`);
  });

  it('renders correctly with zero movies', () => {
    const directorWithNoMovies = { ...mockDirector, movies: [] };
    renderComponent(directorWithNoMovies);

    expect(screen.getByText(/Movies Directed: 0/i)).toBeInTheDocument();
  });
});