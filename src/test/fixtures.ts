import type { Character, CharactersResponse } from '../types/character';

export const mockRick: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Mock Earth (C-137)', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  image: 'https://rickandmortyapi.com/',
};

export const mockMorty: Character = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'unknown', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  image: 'https://rickandmortyapi.com/',
};

export const mockPage1Response: CharactersResponse = {
  info: {
    count: 40,
    pages: 2,
    next: 'https://rickandmortyapi.com/',
    prev: null,
  },
  results: [mockRick, mockMorty],
};

export const mockPage2Response: CharactersResponse = {
  info: {
    count: 40,
    pages: 2,
    next: 'https://rickandmortyapi.com/',
    prev: null,
  },
  results: [
    {
      ...mockRick,
      id: 3,
      name: 'Summer Smith',
    },
  ],
};
