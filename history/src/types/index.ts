export interface Person {
  id: string;
  name: string;
  title: string;
  birthYear?: number;
  deathYear?: number;
  description: string;
  achievement: string;
  avatar: string;
}

export interface Event {
  id: string;
  name: string;
  year: number;
  description: string;
  impact: string;
}

export interface Dynasty {
  id: string;
  name: string;
  startYear: number;
  endYear: number;
  duration: number;
  capital: string;
  founder: string;
  primaryColor: string;
  secondaryColor: string;
  description: string;
  influence: string;
  territory: string;
  persons: Person[];
  events: Event[];
}
