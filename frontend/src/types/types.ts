// Types matching backend Pydantic schemas

export interface Genre {
  id: number;
  name: string;
}

export interface Actor {
  id: number;
  name: string;
  bio: string;
  birth_date: string;
}

export interface Director {
  id: number;
  name: string;
  bio: string;
  birth_date: string;
}

export interface Movie {
  id: number;
  title: string;
  description: string;
  release_year: number;
  rating: number;
  duration_minutes: number;
  director_id: number;
}

export interface MovieCreate {
  title: string;
  description: string;
  release_year: number;
  rating: number;
  duration_minutes: number;
  director_id: number;
  genre_ids: number[];
  actor_ids: number[];
}

export interface MovieResponse {
  id: number;
  title: string;
  description: string;
  release_year: number;
  rating: number;
  duration_minutes: number;
  poster_url: string;
  director: {
    id: number;
    name: string;
    bio: string;
    birth_date: string;
  };
  genres: {
    id: number;
    name: string;
  }[];
  actors: {
    id: number;
    name: string;
    bio: string;
    birth_date: string;
  }[];
}

export interface DirectorResponse {
  id: number;
  name: string;
  bio: string;
  birth_date: string;
  movies: {
    id: number;
    title: string;
    release_year: number;
    poster_url: string;
  }[];
}


export interface ActorResponse {
  id: number;
  name: string;
  bio: string;
  birth_date: string;
  movies: {
    id: number;
    title: string;
    release_year: number;
    poster_url: string;
  }[];
}

export interface MovieFilter {
  genre_id?: number;
  director_id?: number;
  actor_id?: number;
  search?: string;
  release_year?: number;
  skip?: number;
  limit?: number;
}