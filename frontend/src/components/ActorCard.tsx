import { Link } from 'react-router-dom';
import { ActorResponse } from '../types/types';

interface ActorCardProps {
  actor: ActorResponse;
}

const ActorCard = ({ actor }: ActorCardProps) => {
  return (
    <Link to={`/actors/${actor.id}`}>
      <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition cursor-pointer">
        <h3 className="text-xl font-semibold mb-1">{actor.name}</h3>
        <p className="text-sm text-gray-600">
          Born: {new Date(actor.birth_date).toLocaleDateString()}
        </p>
        <p className="text-gray-700 mt-2 line-clamp-3">
          {actor.bio}
        </p>
        <p className="text-sm text-gray-500 mt-3">
          Movies: {actor.movies.length}
        </p>
      </div>
    </Link>
  );
};

export default ActorCard;
