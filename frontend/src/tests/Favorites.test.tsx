import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Favorites from '../components/Favorites';
import { api } from '../api/api';
import * as favoritesHook from '../hooks/useFavorites';

// 1. Mock the API and the custom hook
vi.mock('../api/api', () => ({
  api: {
    fetchMovies: vi.fn(),
  },
}));

vi.mock('../hooks/useFavorites', () => ({
  useFavorites: vi.fn(),
}));

describe('Favorites Page Component', () => {
  let queryClient: QueryClient;

  const mockMovies = [
    { 
      id: 1, 
      title: 'Inception', 
      release_year: 2010, 
      rating: 8.8, 
      genres: [], 
      actors: [], 
      poster_url: null 
    },
    { 
      id: 2, 
      title: 'The Dark Knight', 
      release_year: 2008, 
      rating: 9.0, 
      genres: [], 
      actors: [], 
      poster_url: null 
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
  });

  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <Favorites />
        </MemoryRouter>
      </QueryClientProvider>
    );
  };

  it('renders loading state initially', () => {
    (favoritesHook.useFavorites as any).mockReturnValue({ favorites: [] });
    (api.fetchMovies as any).mockReturnValue(new Promise(() => {}));
    
    renderComponent();
    expect(screen.getByText(/Loading favorites.../i)).toBeInTheDocument();
  });

  it('renders only the movies that are marked as favorites', async () => {
    // Set favorite ID to 1 (Inception)
    (favoritesHook.useFavorites as any).mockReturnValue({
      favorites: [1],
      isFavorite: (id: number) => id === 1,
      toggleFavorite: vi.fn(),
    });
    
    (api.fetchMovies as any).mockResolvedValue(mockMovies);

    renderComponent();

    // Wait for the favorite movie to appear
    const movieTitle = await screen.findByText('Inception');
    expect(movieTitle).toBeInTheDocument();

    // The Dark Knight (ID: 2) should NOT be in the document
    expect(screen.queryByText('The Dark Knight')).not.toBeInTheDocument();
  });

  it('renders empty state message when there are no favorites', async () => {
    (favoritesHook.useFavorites as any).mockReturnValue({
      favorites: [],
      isFavorite: () => false,
    });
    
    (api.fetchMovies as any).mockResolvedValue(mockMovies);

    renderComponent();

    const emptyMessage = await screen.findByText(/You haven't added any favorites yet/i);
    expect(emptyMessage).toBeInTheDocument();
  });

  it('renders empty state when movie list is empty but IDs exist in favorites', async () => {
    // Edge case: User has IDs saved but API returns nothing
    (favoritesHook.useFavorites as any).mockReturnValue({ favorites: [1, 2] });
    (api.fetchMovies as any).mockResolvedValue([]);

    renderComponent();

    const emptyMessage = await screen.findByText(/You haven't added any favorites yet/i);
    expect(emptyMessage).toBeInTheDocument();
  });
});