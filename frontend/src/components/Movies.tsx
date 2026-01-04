import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/api';
import { MovieResponse, Genre, Director } from '../types/types';
import MovieGrid from './MovieGrid';
import FilterSidebar from './FilterSidebar';

const Movies = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const genreParam = searchParams.get('genre_id');
  const directorParam = searchParams.get('director_id');
  const search = searchParams.get('search') || undefined;
  const releaseYearParam = searchParams.get('release_year');

  const genreId = genreParam ? Number.parseInt(genreParam) : undefined;
  const directorId = directorParam ? Number.parseInt(directorParam) : undefined;
  const releaseYear = releaseYearParam ? Number.parseInt(releaseYearParam) : undefined;

  const { data: movies, isLoading, error } = useQuery<MovieResponse[]>({
    queryKey: ['movies', { genreId, directorId, search, releaseYear }],
    queryFn: () => api.fetchMovies({ genre_id: genreId, director_id: directorId, search, release_year: releaseYear }),
  });

  const { data: genres } = useQuery<Genre[]>({
    queryKey: ['genres'],
    queryFn: api.fetchGenres,
  });

  const { data: directors } = useQuery<Director[]>({
    queryKey: ['directors'],
    queryFn: api.fetchDirectors,
  });

  const handleFilterChange = (newFilters: Record<string, string | undefined>) => {
    const updatedParams = new URLSearchParams(searchParams);
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        updatedParams.set(key, value);
      } else {
        updatedParams.delete(key);
      }
    });
    setSearchParams(updatedParams);
  };

  if (error) {
    return <div className="text-center text-red-500">Error loading movies</div>;
  }

  return (
    <div className="flex">
      <FilterSidebar
        genres={genres || []}
        directors={directors || []}
        onFilterChange={handleFilterChange}
        currentFilters={{ genreId, directorId, search, releaseYear }}
      />
      <div className="flex-1 p-3">
        <h1 className="text-3xl font-bold mb-6">Movies</h1>
        <MovieGrid movies={movies || []} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default Movies;