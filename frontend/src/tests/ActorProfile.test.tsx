import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ActorProfile from '../components/ActorProfile';
import { api } from '../api/api';

// 1. Mock the API module
vi.mock('../api/api', () => ({
  api: {
    fetchActorById: vi.fn(),
  },
}));

// 2. Mock useFavorites for the child MovieCard components
vi.mock('../hooks/useFavorites', () => ({
  useFavorites: () => ({
    isFavorite: vi.fn().mockReturnValue(false),
    toggleFavorite: vi.fn(),
  }),
}));

describe('ActorProfile Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    // Create a fresh QueryClient for each test to avoid cache contamination
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
  });

  const renderComponent = (actorId: string) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[`/actors/${actorId}`]}>
          <Routes>
            <Route path="/actors/:id" element={<ActorProfile />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );
  };

  const mockActorData = {
    id: 1,
    name: 'Cillian Murphy',
    birth_date: '1976-05-25',
    bio: 'Irish actor known for Peaky Blinders.',
    movies: [
      { id: 101, title: 'Oppenheimer', release_year: 2023, poster_url: 'image.jpg' },
    ],
  };

  it('renders loading state initially', () => {
    // Return a promise that doesn't resolve immediately
    (api.fetchActorById as any).mockReturnValue(new Promise(() => {}));
    renderComponent('1');
    expect(screen.getByText(/Loading actor profile.../i)).toBeInTheDocument();
  });

  it('renders actor profile and movies after successful fetch', async () => {
    (api.fetchActorById as any).mockResolvedValue(mockActorData);

    renderComponent('1');

    // Wait for the async data to populate the screen
    await waitFor(() => {
      expect(screen.getByText('Cillian Murphy')).toBeInTheDocument();
    });

    expect(screen.getByText(/Irish actor known for Peaky Blinders/i)).toBeInTheDocument();
    expect(screen.getByText('Oppenheimer')).toBeInTheDocument();
  });

  it('renders error state when API fails', async () => {
    // Silence console error for clean test output
    vi.spyOn(console, 'error').mockImplementation(() => {});
    (api.fetchActorById as any).mockRejectedValue(new Error('API Error'));

    renderComponent('1');

    await waitFor(() => {
      expect(screen.getByText(/Error loading actor/i)).toBeInTheDocument();
    });
  });

  it('renders "No movies available" if actor has an empty movie list', async () => {
    const actorNoMovies = { ...mockActorData, movies: [] };
    (api.fetchActorById as any).mockResolvedValue(actorNoMovies);

    renderComponent('1');

    await waitFor(() => {
      expect(screen.getByText(/No movies available/i)).toBeInTheDocument();
    });
  });
});