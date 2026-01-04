import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import FilterSidebar from '../components/FilterSidebar';

describe('FilterSidebar Component', () => {
  const mockGenres = [
    { id: 1, name: 'Action' },
    { id: 2, name: 'Comedy' },
  ];

  const mockDirectors = [
    { id: 10, name: 'Christopher Nolan', bio: '', birth_date: '' },
    { id: 11, name: 'Greta Gerwig', bio: '', birth_date: '' },
  ];

  const mockOnFilterChange = vi.fn();

  const defaultProps = {
    genres: mockGenres,
    directors: mockDirectors,
    onFilterChange: mockOnFilterChange,
    currentFilters: {},
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all filter fields correctly', () => {
    render(<FilterSidebar {...defaultProps} />);

    expect(screen.getByPlaceholderText(/Search movies.../i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Genre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Director/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e.g. 2020/i)).toBeInTheDocument();
  });

  it('calls onFilterChange when search input changes', () => {
    render(<FilterSidebar {...defaultProps} />);
    const searchInput = screen.getByPlaceholderText(/Search movies.../i);

    fireEvent.change(searchInput, { target: { value: 'Inception' } });

    expect(mockOnFilterChange).toHaveBeenCalledWith({ search: 'Inception' });
  });

  it('calls onFilterChange when genre selection changes', () => {
    render(<FilterSidebar {...defaultProps} />);
    
    // Use getByRole instead of getByLabelText
    const genreSelect = screen.getByRole('combobox', { name: /genre/i });

    fireEvent.change(genreSelect, { target: { value: '1' } });
    expect(mockOnFilterChange).toHaveBeenCalledWith({ genre_id: '1' });
  });

  it('calls onFilterChange when director selection changes', () => {
    render(<FilterSidebar {...defaultProps} />);
    
    // Alternative: If the label link is broken, select by the default option text
    const directorSelect = screen.getByDisplayValue(/All Directors/i);

    fireEvent.change(directorSelect, { target: { value: '11' } });
    expect(mockOnFilterChange).toHaveBeenCalledWith({ director_id: '11' });
  });

  it('calls onFilterChange when year input changes', () => {
    render(<FilterSidebar {...defaultProps} />);
    const yearInput = screen.getByPlaceholderText(/e.g. 2020/i);

    fireEvent.change(yearInput, { target: { value: '2024' } });

    expect(mockOnFilterChange).toHaveBeenCalledWith({ release_year: '2024' });
  });

  it('passes undefined when an input is cleared', () => {
    render(<FilterSidebar {...defaultProps} currentFilters={{ search: 'Batman' }} />);
    const searchInput = screen.getByPlaceholderText(/Search movies.../i);

    fireEvent.change(searchInput, { target: { value: '' } });

    expect(mockOnFilterChange).toHaveBeenCalledWith({ search: undefined });
  });

  it('displays the current filter values from props', () => {
    const filters = {
        search: 'Interstellar',
        genreId: 1,
        releaseYear: 2014,
    };

    render(<FilterSidebar {...defaultProps} currentFilters={filters} />);

    expect(screen.getByPlaceholderText(/Search movies.../i)).toHaveValue('Interstellar');
    
    // Select by the option text currently displayed
    expect(screen.getByDisplayValue('Action')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e.g. 2020/i)).toHaveValue(2014);
  });
});