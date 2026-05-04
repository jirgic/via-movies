import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Collection } from '../../core/models/collection';
import { Movie } from '../../core/models/movie';

export const CollectionsActions = createActionGroup({
  source: 'Collections',
  events: {
    Hydrate: emptyProps(),
    'Hydrate Success': props<{ collections: readonly Collection[] }>(),
    Add: props<{ collection: Collection }>(),
    Remove: props<{ id: string }>(),
    'Add Movie': props<{ collectionId: string; movie: Movie }>(),
    'Remove Movie': props<{ collectionId: string; movieId: number }>(),
  },
});
