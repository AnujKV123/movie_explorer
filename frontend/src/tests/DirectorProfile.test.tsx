import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import DirectorProfile from '../components/DirectorProfile';
import { api } from '../api/api';

// 1. Mock the API module
vi.mock('../api/api', () => ({
  api: {
    fetchDirectorById: vi.fn(),
  },
}));

// 2. Mock useFavorites (required because MovieCard is rendered inside DirectorProfile)
vi.mock('../hooks/useFavorites', () => ({
  useFavorites: () => ({
    isFavorite: vi.fn().mockReturnValue(false),
    toggleFavorite: vi.fn(),
  }),
}));

describe('DirectorProfile Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    // Create a fresh QueryClient for each test
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
  });

  const renderComponent = (directorId: string) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[`/directors/${directorId}`]}>
          <Routes>
            <Route path="/directors/:id" element={<DirectorProfile />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );
  };

  const mockDirectorData = {
    id: 10,
    name: 'Greta Gerwig',
    birth_date: '1983-08-04',
    bio: 'An American director, screenwriter, and actress.',
    movies: [
      { id: 501, title: 'Barbie', release_year: 2023, poster_url: 'barbie.jpg' },
      { id: 502, title: 'Little Women', release_year: 2019, poster_url: 'women.jpg' },
    ],
  };

  it('renders loading state initially', () => {
    // Mock a pending promise
    (api.fetchDirectorById as any).mockReturnValue(new Promise(() => {}));
    renderComponent('10');
    expect(screen.getByText(/Loading director profile.../i)).toBeInTheDocument();
  });

  it('renders director profile and directed movies successfully', async () => {
    (api.fetchDirectorById as any).mockResolvedValue(mockDirectorData);

    renderComponent('10');

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Greta Gerwig')).toBeInTheDocument();
    });

    expect(screen.getByText(/An American director/i)).toBeInTheDocument();
    expect(screen.getByText('Barbie')).toBeInTheDocument();
    expect(screen.getByText('Little Women')).toBeInTheDocument();
  });

  it('renders error message when the API request fails', async () => {
    // Prevent console errors from cluttering the test log
    vi.spyOn(console, 'error').mockImplementation(() => {});
    (api.fetchDirectorById as any).mockRejectedValue(new Error('Fetch failed'));

    renderComponent('10');

    await waitFor(() => {
      expect(screen.getByText(/Error loading director/i)).toBeInTheDocument();
    });
  });

  it('shows "No movies available" if the director has no movies', async () => {
    const directorWithNoMovies = { ...mockDirectorData, movies: [] };
    (api.fetchDirectorById as any).mockResolvedValue(directorWithNoMovies);

    renderComponent('10');

    await waitFor(() => {
      expect(screen.getByText(/No movies available/i)).toBeInTheDocument();
    });
  });

  it('contains a functional back link to the directors list', async () => {
  (api.fetchDirectorById as any).mockResolvedValue(mockDirectorData);
  
  renderComponent('10');

  // FIX: Use findByText to wait for the loading state to finish 
  // and the actual content to appear.
  const backLink = await screen.findByText(/Back to Directors/i);
  
  expect(backLink).toBeInTheDocument();
  expect(backLink).toHaveAttribute('href', '/directors');
});
});