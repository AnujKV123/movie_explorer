import { useState, useEffect } from 'react';

const FAVORITES_KEY = 'movie-explorer-favorites';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(FAVORITES_KEY);
    if (stored) {
      try {
        setFavorites(JSON.parse(stored));
      } catch (error) {
        console.error('Error parsing favorites from localStorage:', error);
      }
    }
  }, []);

  const addFavorite = (movieId: number) => {
    setFavorites(prev => {
      if (!prev.includes(movieId)) {
        const newFavorites = [...prev, movieId];
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
        return newFavorites;
      }
      return prev;
    });
  };

  const removeFavorite = (movieId: number) => {
    setFavorites(prev => {
      const newFavorites = prev.filter(id => id !== movieId);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
      return newFavorites;
    });
  };

  const toggleFavorite = (movieId: number) => {
    if (favorites.includes(movieId)) {
      removeFavorite(movieId);
    } else {
      addFavorite(movieId);
    }
  };

  const isFavorite = (movieId: number) => favorites.includes(movieId);

  return {
    favorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
  };
};