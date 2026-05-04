import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const GenresActions = createActionGroup({
  source: 'Genres',
  events: {
    Load: emptyProps(),
    'Load Success': props<{ entities: Record<number, string> }>(),
    'Load Failure': props<{ error: string }>(),
  },
});
