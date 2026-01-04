import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/api';
import { DirectorResponse, MovieResponse } from '../types/types';
import MovieCard from './MovieCard';

const DirectorProfile = () => {
  const { id } = useParams<{ id: string }>();
  const directorId = Number(id);

  const { data: director, isLoading, error } = useQuery<DirectorResponse>({
    queryKey: ['director', directorId],
    queryFn: () => api.fetchDirectorById(directorId),
  });

  const directedMovies: MovieResponse[] = director
    ? director.movies.map((movie) => ({
        id: movie.id,
        title: movie.title,
        description: 'Description not available',
        release_year: movie.release_year,
        rating: 8.0,
        duration_minutes: 120,
        poster_url: movie.poster_url,
        director: {
          id: director.id,
          name: director.name,
          bio: director.bio,
          birth_date: director.birth_date,
        },
        genres: [
          {
            id: 0,
            name: 'Unknown',
          },
        ],
        actors: [],
      }))
    : [];

  if (isLoading) {
    return <div className="text-center py-12">Loading director profile...</div>;
  }

  if (error || !director) {
    return (
      <div className="text-center text-red-500">
        Error loading director or director not found
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/directors" className="text-blue-600 hover:underline">
          &larr; Back to Directors
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h1 className="text-3xl font-bold mb-2">{director.name}</h1>
        <p className="text-gray-600 mb-2">
          Born: {new Date(director.birth_date).toLocaleDateString()}
        </p>
        <p className="text-gray-700">{director.bio}</p>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">Directed Movies</h2>

        {directedMovies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {directedMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No movies available</p>
        )}
      </div>
    </div>
  );
};

export default DirectorProfile;
