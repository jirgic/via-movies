import { Movie } from './movie';

export interface Collection {
  readonly id: string;
  readonly name: string;
  readonly movies: readonly Movie[];
}
