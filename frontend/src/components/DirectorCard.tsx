import { Link } from 'react-router-dom';
import { DirectorResponse } from '../types/types';

interface DirectorCardProps {
  director: DirectorResponse;
}

const DirectorCard = ({ director }: DirectorCardProps) => {
  return (
    <Link to={`/directors/${director.id}`}>
      <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition cursor-pointer">
        <h3 className="text-xl font-semibold mb-1">{director.name}</h3>
        <p className="text-sm text-gray-600">
          Born: {new Date(director.birth_date).toLocaleDateString()}
        </p>
        <p className="text-gray-700 mt-2 line-clamp-3">
          {director.bio}
        </p>
        <p className="text-sm text-gray-500 mt-3">
          Movies Directed: {director.movies.length}
        </p>
      </div>
    </Link>
  );
};

export default DirectorCard;
