import { Link } from 'react-router-dom';
import { MovieResponse } from '../types/types';
import { useFavorites } from '../hooks/useFavorites';

interface MovieCardProps {
  movie: MovieResponse;
}

const MovieCard = ({ movie }: MovieCardProps) => {
  const { toggleFavorite, isFavorite } = useFavorites();

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation
    toggleFavorite(movie.id);
  };

  return (
    <Link to={`/movies/${movie.id}`} className="block">
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow relative">
        {/* Favorites button */}
        <button
          onClick={handleFavoriteClick}
          className={`absolute top-2 right-2 flex items-center justify-center
            w-9 h-9 rounded-full
            ${isFavorite(movie.id) ? 'bg-red-500 text-white' : 'bg-white text-gray-400'}
            hover:bg-red-500 hover:text-white
            shadow-md transition-colors`}
        >
          ♥
        </button>
        {/* Poster */}
        <div className="h-64 bg-gray-200 flex items-center justify-center">
          {movie.poster_url ? (
            <img src={movie.poster_url} alt={movie.title} className="h-full w-auto object-cover" />
          ) : (
            <span className="text-gray-500">Poster Not Available</span>
          )}
        </div>

        <div className="p-4">
          <h3 className="text-lg font-semibold mb-2">{movie.title}</h3>
          <p className="text-sm text-gray-600 mb-1">Year: {movie.release_year}</p>
          <p className="text-sm text-gray-600 mb-2">Rating: {movie.rating}/10</p>
          
          <div className="flex flex-wrap gap-1">
            {movie.genres.slice(0, 3).map((genre) => (
              <span key={genre.id} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                {genre.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
