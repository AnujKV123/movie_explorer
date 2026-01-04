import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import MovieDetail from '../components/MovieDetail';
import { api } from '../api/api';

// 1. Mock the API module
vi.mock('../api/api', () => ({
  api: {
    fetchMovieById: vi.fn(),
  },
}));

describe('MovieDetail Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    // Fresh client for every test with retries disabled for speed/predictability
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
  });

  const renderComponent = (movieId: string) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[`/movies/${movieId}`]}>
          <Routes>
            <Route path="/movies/:id" element={<MovieDetail />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );
  };

  const mockMovieData = {
    id: 1,
    title: 'Interstellar',
    description: 'A team of explorers travel through a wormhole in space.',
    release_year: 2014,
    rating: 8.7,
    duration_minutes: 169,
    poster_url: 'https://example.com/interstellar.jpg',
    director: { id: 10, name: 'Christopher Nolan' },
    genres: [
      { id: 1, name: 'Sci-Fi' },
      { id: 2, name: 'Drama' }
    ],
    actors: [
      { id: 50, name: 'Matthew McConaughey' },
      { id: 51, name: 'Anne Hathaway' }
    ]
  };

  it('renders loading state initially', () => {
    (api.fetchMovieById as any).mockReturnValue(new Promise(() => {}));
    renderComponent('1');
    expect(screen.getByText(/Loading movie details.../i)).toBeInTheDocument();
  });

  it('renders all movie details correctly after successful fetch', async () => {
    (api.fetchMovieById as any).mockResolvedValue(mockMovieData);

    renderComponent('1');

    // Use findBy to wait for the success state
    const title = await screen.findByRole('heading', { level: 1 });
    expect(title).toHaveTextContent('Interstellar');
    
    expect(screen.getByText(/Year: 2014/i)).toBeInTheDocument();
    expect(screen.getByText(/Rating: 8.7\/10/i)).toBeInTheDocument();
    expect(screen.getByText(mockMovieData.description)).toBeInTheDocument();
    
    // Check Director link
    const directorLink = screen.getByRole('link', { name: 'Christopher Nolan' });
    expect(directorLink).toHaveAttribute('href', '/directors/10');

    // Check Genres
    expect(screen.getByText('Sci-Fi')).toBeInTheDocument();
    expect(screen.getByText('Drama')).toBeInTheDocument();

    // Check Cast links
    expect(screen.getByRole('link', { name: 'Matthew McConaughey' })).toHaveAttribute('href', '/actors/50');
  });

  it('renders "No Poster Available" when poster_url is missing', async () => {
    const movieNoPoster = { ...mockMovieData, poster_url: null };
    (api.fetchMovieById as any).mockResolvedValue(movieNoPoster);

    renderComponent('1');

    expect(await screen.findByText(/No Poster Available/i)).toBeInTheDocument();
  });

  it('renders error state when API fails', async () => {
    // Suppress console error for a clean test log
    vi.spyOn(console, 'error').mockImplementation(() => {});
    (api.fetchMovieById as any).mockRejectedValue(new Error('Fetch failed'));

    renderComponent('1');

    expect(await screen.findByText(/Error loading movie/i)).toBeInTheDocument();
  });

  it('contains a functional back link to the movies list', async () => {
    (api.fetchMovieById as any).mockResolvedValue(mockMovieData);
    renderComponent('1');

    const backLink = await screen.findByText(/Back to Movies/i);
    expect(backLink).toHaveAttribute('href', '/movies');
  });
});