import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ActorsList from '../components/ActorsList';
import { api } from '../api/api';

// 1. Mock the API module
vi.mock('../api/api', () => ({
  api: {
    fetchActors: vi.fn(),
  },
}));

describe('ActorsList Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    // Create a new QueryClient for each test to isolate cache
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
  });

  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <ActorsList />
        </MemoryRouter>
      </QueryClientProvider>
    );
  };

  const mockActorsData = [
    {
      id: 1,
      name: 'Tom Hanks',
      birth_date: '1956-07-09',
      bio: 'Legendary actor.',
      movies: [{ id: 101, title: 'Forrest Gump', release_year: 1994 }]
    },
    {
      id: 2,
      name: 'Meryl Streep',
      birth_date: '1949-06-22',
      bio: 'Highly acclaimed actress.',
      movies: []
    }
  ];

  it('renders loading state initially', () => {
    (api.fetchActors as any).mockReturnValue(new Promise(() => {}));
    renderComponent();
    expect(screen.getByText(/Loading actors.../i)).toBeInTheDocument();
  });

  it('renders a list of actors successfully', async () => {
    (api.fetchActors as any).mockResolvedValue(mockActorsData);

    renderComponent();

    // findByText waits for the loading state to finish and content to appear
    const title = await screen.findByRole('heading', { name: /Actors/i });
    expect(title).toBeInTheDocument();

    expect(screen.getByText('Tom Hanks')).toBeInTheDocument();
    expect(screen.getByText('Meryl Streep')).toBeInTheDocument();
    
    // Verify that ActorCards are rendered (checking movie counts)
    expect(screen.getByText(/Movies: 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Movies: 0/i)).toBeInTheDocument();
  });

  it('renders error state when the API call fails', async () => {
    // Suppress console errors for clean test output
    vi.spyOn(console, 'error').mockImplementation(() => {});
    (api.fetchActors as any).mockRejectedValue(new Error('Network Error'));

    renderComponent();

    const errorMsg = await screen.findByText(/Error loading actors/i);
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg).toHaveClass('text-red-500');
  });

  it('renders no cards when the actor list is empty', async () => {
    (api.fetchActors as any).mockResolvedValue([]);

    renderComponent();

    await screen.findByRole('heading', { name: /Actors/i });
    
    // Ensure no ActorCards are rendered by checking for the "Movies:" text
    const movieCounts = screen.queryAllByText(/Movies:/i);
    expect(movieCounts.length).toBe(0);
  });
});