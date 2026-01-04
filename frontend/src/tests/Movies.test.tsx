import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Movies from '../components/Movies';
import { api } from '../api/api';

// 1. Mock the API module
vi.mock('../api/api', () => ({
  api: {
    fetchMovies: vi.fn(),
    fetchGenres: vi.fn(),
    fetchDirectors: vi.fn(),
  },
}));

// 2. Mock child components to isolate the logic of Movies.tsx
// This ensures we are testing the "orchestration" rather than child rendering
vi.mock('./FilterSidebar', () => ({
  default: ({ onFilterChange }: any) => (
    <div data-testid="filter-sidebar">
      <button onClick={() => onFilterChange({ search: 'Inception' })}>Filter Inception</button>
    </div>
  ),
}));

vi.mock('./MovieGrid', () => ({
  default: ({ movies, isLoading }: any) => (
    <div data-testid="movie-grid">
      {isLoading ? 'Loading...' : movies.map((m: any) => <div key={m.id}>{m.title}</div>)}
    </div>
  ),
}));

describe('Movies Page Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });

    // SUCCESSFUL MOCKS
    (api.fetchGenres as any).mockResolvedValue([{ id: 1, name: 'Sci-Fi' }]);
    (api.fetchDirectors as any).mockResolvedValue([{ id: 10, name: 'Nolan' }]);
    
    // FIX: Ensure 'genres' and 'actors' are present to prevent .slice() or .map() crashes
    (api.fetchMovies as any).mockResolvedValue([
        { 
        id: 100, 
        title: 'Mock Movie',
        release_year: 2024,
        rating: 8.5,
        genres: [], // Must be an array, even if empty
        actors: [], // Best practice to include all arrays
        poster_url: null,
        description: 'Test description'
        }
    ]);
  });

  const renderComponent = (initialPath = '/movies') => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/movies" element={<Movies />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );
  };

  it('renders correctly and calls fetchMovies with URL parameters', async () => {
    renderComponent('/movies?search=Interstellar&genre_id=1');

    await waitFor(() => {
      expect(api.fetchMovies).toHaveBeenCalledWith(expect.objectContaining({
        search: 'Interstellar',
        genre_id: 1
      }));
    });

    expect(screen.getByText('Movies')).toBeInTheDocument();
  });

  it('updates the URL when filters are changed', async () => {
    renderComponent('/movies');

    // 1. Wait for the real Sidebar to appear
    const searchInput = await screen.findByPlaceholderText(/Search movies.../i);
    
    // 2. Simulate typing into the search box
    fireEvent.change(searchInput, { target: { value: 'Inception' } });

    // 3. Verify fetchMovies is called with the new search term
    // Note: Depending on your FilterSidebar logic, you might need to wait for a debounce
    await waitFor(() => {
        expect(api.fetchMovies).toHaveBeenCalledWith(expect.objectContaining({
        search: 'Inception'
        }));
    }, { timeout: 2000 });
    });

  it('shows error state when movie fetch fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    (api.fetchMovies as any).mockRejectedValue(new Error('Fetch failed'));

    renderComponent();

    const errorMsg = await screen.findByText(/Error loading movies/i);
    expect(errorMsg).toBeInTheDocument();
  });

  it('correctly handles numeric parsing of URL parameters', async () => {
    renderComponent('/movies?director_id=10&release_year=2024');

    await waitFor(() => {
      expect(api.fetchMovies).toHaveBeenCalledWith(expect.objectContaining({
        director_id: 10,
        release_year: 2024
      }));
    });
  });
});