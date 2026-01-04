import { 
  MovieResponse, 
  MovieFilter, 
  ActorResponse, 
  DirectorResponse, 
  Genre 
} from '../types/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const api = {
  // Movies
  async fetchMovies(filters: MovieFilter = {}): Promise<MovieResponse[]> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });
    const response = await fetch(`${API_BASE_URL}/movies?${params}`);
    if (!response.ok) throw new Error('Failed to fetch movies');
    return response.json();
  },

  async fetchMovieById(id: number): Promise<MovieResponse> {
    const response = await fetch(`${API_BASE_URL}/movies/${id}`);
    if (!response.ok) throw new Error('Failed to fetch movie');
    return response.json();
  },

  async createMovie(movie: Omit<MovieResponse, 'id'>): Promise<MovieResponse> {
    const response = await fetch(`${API_BASE_URL}/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(movie),
    });
    if (!response.ok) throw new Error('Failed to create movie');
    return response.json();
  },

  // Actors
  async fetchActors(): Promise<ActorResponse[]> {
    const response = await fetch(`${API_BASE_URL}/actors`);
    if (!response.ok) throw new Error('Failed to fetch actors');
    return response.json();
  },

  async fetchActorById(id: number): Promise<ActorResponse> {
    const response = await fetch(`${API_BASE_URL}/actors/${id}`);
    if (!response.ok) throw new Error('Failed to fetch actor');
    return response.json();
  },

  async createActor(actor: Omit<ActorResponse, 'id'>): Promise<ActorResponse> {
    const response = await fetch(`${API_BASE_URL}/actors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(actor),
    });
    if (!response.ok) throw new Error('Failed to create actor');
    return response.json();
  },

  // Directors
  async fetchDirectors(): Promise<DirectorResponse[]> {
    const response = await fetch(`${API_BASE_URL}/directors`);
    if (!response.ok) throw new Error('Failed to fetch directors');
    return response.json();
  },

  async fetchDirectorById(id: number): Promise<DirectorResponse> {
    const response = await fetch(`${API_BASE_URL}/directors/${id}`);
    if (!response.ok) throw new Error('Failed to fetch director');
    return response.json();
  },

  // Fixed: Replaced any with DirectorResponse and Partial input
  async createDirector(director: Omit<DirectorResponse, 'id'>): Promise<DirectorResponse> {
    const response = await fetch(`${API_BASE_URL}/directors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(director),
    });
    if (!response.ok) throw new Error('Failed to create director');
    return response.json();
  },

  // Genres
  async fetchGenres(): Promise<Genre[]> {
    const response = await fetch(`${API_BASE_URL}/genres`);
    if (!response.ok) throw new Error('Failed to fetch genres');
    return response.json();
  },

  async createGenre(genre: Omit<Genre, 'id'>): Promise<Genre> {
    const response = await fetch(`${API_BASE_URL}/genres`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(genre),
    });
    if (!response.ok) throw new Error('Failed to create genre');
    return response.json();
  },
};