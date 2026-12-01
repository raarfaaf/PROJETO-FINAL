export type FestivalParticipation = 'Seleção oficial' | 'Competição' | 'Exibição especial' | 'Mostra paralela';

export type FestivalEntry = {
  id: string;
  festival: string;
  city: string;
  country: string;
  year: number;
  edition: string;
  participation: FestivalParticipation;
  award?: string;
  detail: string;
  period: string;
  source: string;
  sourceLabel: string;
};

export type Movie = {
  id: string;
  title: string;
  originalTitle: string;
  year: number;
  country: string;
  runtime: string;
  genres: string[];
  synopsis: string;
  poster: string;
  backdrop: string;
  accent: string;
  director: string;
  festivalHistory: FestivalEntry[];
  tmdbUrl: string;
};

export type Filme = {
  Title: string;
  imdbID: string;
  Year: string;
  Genre: string;
  Director: string;
  Actors: string;
  Country: string;
  Plot: string;
  Poster: string;
};

export type ListaFilme = {
  Search: Filme[];
};
