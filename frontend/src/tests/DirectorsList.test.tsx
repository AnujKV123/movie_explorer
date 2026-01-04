import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import DirectorsList from '../components/DirectorsList';
import { api } from '../api/api';

// 1. Mock the API module
vi.mock('../api/api', () => ({
  api: {
    fetchDirectors: vi.fn(),
  },
}));

describe('DirectorsList Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    // Fresh QueryClient for every test to prevent cache pollution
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
          <DirectorsList />
        </MemoryRouter>
      </QueryClientProvider>
    );
  };

  const mockDirectorsData = [
    {
      id: 1,
      name: 'Christopher Nolan',
      birth_date: '1970-07-30',
      bio: 'Known for mind-bending films.',
      movies: [{ id: 101, title: 'Inception', release_year: 2010 }]
    },
    {
      id: 2,
      name: 'Greta Gerwig',
      birth_date: '1983-08-04',
      bio: 'Known for Barbie and Little Women.',
      movies: []
    }
  ];

  it('renders loading state initially', () => {
    (api.fetchDirectors as any).mockReturnValue(new Promise(() => {}));
    renderComponent();
    expect(screen.getByText(/Loading directors.../i)).toBeInTheDocument();
  });

  it('renders a list of directors successfully', async () => {
    (api.fetchDirectors as any).mockResolvedValue(mockDirectorsData);

    renderComponent();

    // findByRole waits for the loading state to disappear
    const title = await screen.findByRole('heading', { name: /Directors/i });
    expect(title).toBeInTheDocument();

    expect(screen.getByText('Christopher Nolan')).toBeInTheDocument();
    expect(screen.getByText('Greta Gerwig')).toBeInTheDocument();
    
    // Verify specific movie count text rendered in DirectorCard
    expect(screen.getByText(/Movies Directed: 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Movies Directed: 0/i)).toBeInTheDocument();
  });

  it('renders error message when the API call fails', async () => {
    // Silence console error for a clean test log
    vi.spyOn(console, 'error').mockImplementation(() => {});
    (api.fetchDirectors as any).mockRejectedValue(new Error('Fetch Error'));

    renderComponent();

    const errorMsg = await screen.findByText(/Error loading directors/i);
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg).toHaveClass('text-red-500');
  });

  it('renders empty list gracefully when no directors are returned', async () => {
    (api.fetchDirectors as any).mockResolvedValue([]);

    renderComponent();

    await screen.findByRole('heading', { name: /Directors/i });
    
    // Check that no DirectorCards are found by querying for common card text
    const movieCounts = screen.queryAllByText(/Movies Directed:/i);
    expect(movieCounts.length).toBe(0);
  });
});