import { Genre, Director } from '../types/types';

interface FilterSidebarProps {
  genres: Genre[];
  directors: Director[];
  onFilterChange: (filters: Record<string, string | undefined>) => void;
  currentFilters: {
    genreId?: number;
    directorId?: number;
    search?: string;
    releaseYear?: number;
  };
}

const FilterSidebar = ({
  genres,
  directors,
  onFilterChange,
  currentFilters,
}: FilterSidebarProps) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ search: e.target.value || undefined });
  };

  const handleGenreChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ genre_id: e.target.value || undefined });
  };

  const handleDirectorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ director_id: e.target.value || undefined });
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ release_year: e.target.value || undefined });
  };

  return (
    <aside className="w-72 border-r border-gray-200 bg-white/80 backdrop-blur-md">
      <div className="sticky top-16 h-[calc(100vh-64px)] overflow-y-auto p-6">
        <h2 className="text-lg font-semibold mb-6 text-gray-800">
          Filters
        </h2>

        {/* Search */}
        <div className="mb-5">
          <label htmlFor="search-input" className="block text-xs font-medium text-gray-600 mb-1">
            Search
          </label>
          <input
            type="text"
            id="search-input"
            placeholder="Search movies..."
            value={currentFilters.search || ''}
            onChange={handleSearchChange}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
          />
        </div>

        {/* Genre */}
        <div className="mb-5">
          <label htmlFor="genre-select" className="block text-xs font-medium text-gray-600 mb-1">
            Genre
          </label>
          <select
            id="genre-select"
            value={currentFilters.genreId || ''}
            onChange={handleGenreChange}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
          >
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>

        {/* Director */}
        <div className="mb-5">
          <label htmlFor="director-select" className="block text-xs font-medium text-gray-600 mb-1">
            Director
          </label>
          <select
            id="director-select"
            value={currentFilters.directorId || ''}
            onChange={handleDirectorChange}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
          >
            <option value="">All Directors</option>
            {directors.map((director) => (
              <option key={director.id} value={director.id}>
                {director.name}
              </option>
            ))}
          </select>
        </div>

        {/* Release Year */}
        <div>
          <label htmlFor="year-input" className="block text-xs font-medium text-gray-600 mb-1">
            Release Year
          </label>
          <input
            type="number"
            id="year-input"
            placeholder="e.g. 2020"
            value={currentFilters.releaseYear || ''}
            onChange={handleYearChange}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
          />
        </div>
      </div>
    </aside>
  );
};

export default FilterSidebar;
