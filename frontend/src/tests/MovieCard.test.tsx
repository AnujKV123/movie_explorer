import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import MovieCard from '../components/MovieCard';
import { MovieResponse } from '../types/types';
import * as favoritesHook from '../hooks/useFavorites';

// 1. Mock the custom hook module
vi.mock('../hooks/useFavorites');

describe('MovieCard Component', () => {
  const mockMovie: MovieResponse = {
    id: 1,
    title: 'Inception',
    release_year: 2010,
    rating: 8.8,
    poster_url: 'https://example.com/poster.jpg',
    description: 'A movie about a dream within a dream.',
    duration_minutes: 148,
    director: {
      id: 1,
      name: 'Christopher Nolan',
      bio: 'A British-American filmmaker known for his complex storytelling.',
      birth_date: '1970-07-30',
    },
    actors: [
      { id: 1, name: 'Leonardo DiCaprio', bio: 'An actor known for his portrayal of complex characters.', birth_date: '1974-11-11' },
      { id: 2, name: 'Joseph Gordon-Levitt', bio: 'An actor known for his portrayal of complex characters.', birth_date: '1981-06-17' },
    ],
    genres: [
      { id: 1, name: 'Sci-Fi' },
      { id: 2, name: 'Action' }
    ]
  };

  // 2. Setup mock functions
  const mockToggleFavorite = vi.fn();
  const mockIsFavorite = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    // Provide default mock implementation
    (favoritesHook.useFavorites as any).mockReturnValue({
      toggleFavorite: mockToggleFavorite,
      isFavorite: mockIsFavorite,
    });
  });

  const renderComponent = (movie: MovieResponse) => {
    return render(
      <MemoryRouter>
        <MovieCard movie={movie} />
      </MemoryRouter>
    );
  };

  it('renders movie details correctly', () => {
    renderComponent(mockMovie);

    expect(screen.getByText(mockMovie.title)).toBeInTheDocument();
    expect(screen.getByText(/Year: 2010/i)).toBeInTheDocument();
    expect(screen.getByText(/Rating: 8.8\/10/i)).toBeInTheDocument();
    expect(screen.getByText('Sci-Fi')).toBeInTheDocument();
  });

  it('displays "Poster Not Available" when no poster_url is provided', () => {
    const movieNoPoster = { ...mockMovie, poster_url: "" };
    renderComponent(movieNoPoster);
    expect(screen.getByText(/Poster Not Available/i)).toBeInTheDocument();
  });

  it('calls toggleFavorite when the heart button is clicked', () => {
    renderComponent(mockMovie);
    
    const favoriteButton = screen.getByRole('button');
    fireEvent.click(favoriteButton);

    expect(mockToggleFavorite).toHaveBeenCalledWith(mockMovie.id);
  });

  it('applies red background when the movie is a favorite', () => {
    // Force the hook to return true for isFavorite
    mockIsFavorite.mockReturnValue(true);
    
    renderComponent(mockMovie);
    
    const favoriteButton = screen.getByRole('button');
    // Check if the button has the red background class
    expect(favoriteButton).toHaveClass('bg-red-500');
  });

  it('navigates to the correct movie detail path', () => {
    renderComponent(mockMovie);
    
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', `/movies/${mockMovie.id}`);
  });
});