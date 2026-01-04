import { useQuery } from '@tanstack/react-query';
import { api } from '../api/api';
import { MovieResponse } from '../types/types';
import { useFavorites } from '../hooks/useFavorites';
import MovieCard from './MovieCard';

const Favorites = () => {
  const { favorites } = useFavorites();

  const { data: allMovies, isLoading } = useQuery<MovieResponse[]>({
    queryKey: ['movies'],
    queryFn: () => api.fetchMovies(),
  });

  const favoriteMovies = allMovies?.filter(movie => favorites.includes(movie.id)) || [];

  if (isLoading) {
    return <div className="text-center py-12">Loading favorites...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">My Favorite Movies</h1>

      {favoriteMovies.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">You haven't added any favorites yet.</p>
          <p className="text-gray-400 mt-2">Click the heart icon on movie cards to add them here!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoriteMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;