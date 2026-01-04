import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/api';
import { MovieResponse } from '../types/types';

const MovieDetail = () => {
  const { id } = useParams<{ id: string }>();
  const movieId = parseInt(id!);

  const { data: movie, isLoading, error } = useQuery<MovieResponse>({
    queryKey: ['movie', movieId],
    queryFn: () => api.fetchMovieById(movieId),
  });

  if (isLoading) {
    return <div className="text-center py-12">Loading movie details...</div>;
  }

  if (error || !movie) {
    return <div className="text-center text-red-500">Error loading movie or movie not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/movies" className="text-blue-600 hover:underline">&larr; Back to Movies</Link>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Poster */}
        <div className="h-96 bg-gray-200 flex items-center justify-center">
          {movie.poster_url ? (
            <img src={movie.poster_url} alt={movie.title} className="h-full w-auto object-cover" />
          ) : (
            <span className="text-gray-500 text-xl">No Poster Available</span>
          )}
        </div>

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-2">{movie.title}</h1>
          <div className="flex items-center gap-4 mb-4 text-gray-600">
            <span>Year: {movie.release_year}</span>
            <span>Rating: {movie.rating}/10</span>
            <span>Duration: {movie.duration_minutes} min</span>
          </div>

          <p className="text-gray-700 mb-6">{movie.description}</p>

          {/* Director */}
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">Director</h2>
            <Link
              to={`/directors/${movie.director.id}`}
              className="text-blue-600 hover:underline"
            >
              {movie.director.name}
            </Link>
          </div>

          {/* Genres */}
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">Genres</h2>
            <div className="flex flex-wrap gap-2">
              {movie.genres.map((genre) => (
                <span key={genre.id} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                  {genre.name}
                </span>
              ))}
            </div>
          </div>

          {/* Cast */}
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">Cast</h2>
            <div className="flex flex-wrap gap-2">
              {movie.actors.map((actor) => (
                <Link
                  key={actor.id}
                  to={`/actors/${actor.id}`}
                  className="text-blue-600 hover:underline"
                >
                  {actor.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetail;
