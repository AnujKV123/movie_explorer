import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/api';
import { ActorResponse, MovieResponse } from '../types/types';
import MovieCard from './MovieCard';

const ActorProfile = () => {
  const { id } = useParams<{ id: string }>();
  const actorId = parseInt(id!);

  const { data: actor, isLoading, error } = useQuery<ActorResponse>({
    queryKey: ['actor', actorId],
    queryFn: () => api.fetchActorById(actorId),
  });

  /**
   * Now using the real movie data from the actor's response
   * to populate the "Known For" movies section.
   */
  const knownForMovies: MovieResponse[] = actor
    ? actor.movies.map((movie) => ({
        id: movie.id,
        title: movie.title,
        description: 'Description not available', // You might need to fetch a description here if available.
        release_year: movie.release_year,
        rating: 8.0, // You can replace this with actual ratings if you have that info
        duration_minutes: 120, // Duration might need to be fetched if available
        poster_url: movie.poster_url,
        director: {
          id: 0,
          name: 'Unknown', // Replace with actual director if available
          bio: '',
          birth_date: '',
        },
        genres: [
          {
            id: 0,
            name: 'Unknown', // Replace with actual genres if available
          },
        ],
        actors: [
          {
            id: actor.id,
            name: actor.name,
            bio: actor.bio,
            birth_date: actor.birth_date,
          },
        ],
      }))
    : [];

  if (isLoading) {
    return <div className="text-center py-12">Loading actor profile...</div>;
  }

  if (error || !actor) {
    return <div className="text-center text-red-500">Error loading actor or actor not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/actors" className="text-blue-600 hover:underline">
          &larr; Back to Actors
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h1 className="text-3xl font-bold mb-2">{actor.name}</h1>
        <p className="text-gray-600 mb-2">
          Born: {new Date(actor.birth_date).toLocaleDateString()}
        </p>
        <p className="text-gray-700">{actor.bio}</p>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">Known For</h2>
        {knownForMovies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {knownForMovies.map((movie) => (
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

export default ActorProfile;
