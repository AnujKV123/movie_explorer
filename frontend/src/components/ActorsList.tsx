import { useQuery } from '@tanstack/react-query';
import { api } from '../api/api';
import { ActorResponse } from '../types/types';
import ActorCard from './ActorCard';

const ActorsList = () => {
  const { data: actors, isLoading, error } = useQuery<ActorResponse[]>({
    queryKey: ['actors'],
    queryFn: api.fetchActors,
  });

  if (isLoading) {
    return <div className="text-center py-12">Loading actors...</div>;
  }

  if (error || !actors) {
    return <div className="text-center text-red-500">Error loading actors</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-6">Actors</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {actors.map((actor) => (
          <ActorCard key={actor.id} actor={actor} />
        ))}
      </div>
    </div>
  );
};

export default ActorsList;
