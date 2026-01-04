import { useQuery } from '@tanstack/react-query';
import { api } from '../api/api';
import { DirectorResponse } from '../types/types';
import DirectorCard from './DirectorCard';

const DirectorsList = () => {
  const { data: directors, isLoading, error } = useQuery<DirectorResponse[]>({
    queryKey: ['directors'],
    queryFn: api.fetchDirectors,
  });

  if (isLoading) {
    return <div className="text-center py-12">Loading directors...</div>;
  }

  if (error || !directors) {
    return <div className="text-center text-red-500">Error loading directors</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4">
      <h1 className="text-3xl font-bold mb-6">Directors</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {directors.map((director) => (
          <DirectorCard key={director.id} director={director} />
        ))}
      </div>
    </div>
  );
};

export default DirectorsList;
