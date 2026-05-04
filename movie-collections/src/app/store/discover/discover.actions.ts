import { createActionGroup, props } from '@ngrx/store';
import { Movie } from '../../core/models/movie';

export const DiscoverActions = createActionGroup({
  source: 'Discover Page',
  events: {
    Load: props<{ page?: number }>(),
    Search: props<{ query: string; page?: number }>(),
    'Load Success': props<{
      movies: readonly Movie[];
      page: number;
      totalPages: number;
    }>(),
    'Load Failure': props<{ error: string }>(),
  },
});
