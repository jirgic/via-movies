import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { Collection } from '../../../../core/models/collection';
import { Movie, MovieWithGenres } from '../../../../core/models/movie';
import { MovieCard } from '../../../../shared/components/movie-card/movie-card';
import { SearchBar } from '../../../../shared/components/search-bar/search-bar';
import {
  CollectionsActions,
  selectCollections,
} from '../../../../store/collections';
import { DiscoverActions, discoverFeature } from '../../../../store/discover';
import { selectMoviesWithGenres } from '../../../../store/selectors';

@Component({
  selector: 'app-discover-list-page',
  imports: [MovieCard, AsyncPipe, SearchBar],
  templateUrl: './discover-list-page.html',
  styleUrl: './discover-list-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closePopover()',
  },
})
export class DiscoverListPage implements OnInit {
  private readonly store = inject(Store);

  readonly movies$ = this.store.select(selectMoviesWithGenres);
  readonly loading$ = this.store.select(discoverFeature.selectLoading);
  readonly error$ = this.store.select(discoverFeature.selectError);
  readonly collections = toSignal(this.store.select(selectCollections), {
    initialValue: [] as readonly Collection[],
  });
  readonly openPopoverFor = signal<number | null>(null);

  ngOnInit(): void {
    this.store.dispatch(DiscoverActions.load({}));
    this.store.dispatch(CollectionsActions.hydrate());
  }

  onQueryChange(query: string): void {
    if (query.length === 0) {
      this.store.dispatch(DiscoverActions.load({}));
    } else {
      this.store.dispatch(DiscoverActions.search({ query }));
    }
  }

  collectionsWithout(movieId: number): readonly Collection[] {
    return this.collections().filter(
      (c) => !c.movies.some((m) => m.id === movieId),
    );
  }

  togglePopover(movieId: number): void {
    this.openPopoverFor.update((current) => (current === movieId ? null : movieId));
  }

  closePopover(): void {
    this.openPopoverFor.set(null);
  }

  addToCollection(collectionId: string, movie: MovieWithGenres): void {
    if (!collectionId) {
      return;
    }
    const { id, title, release_date, poster_path, vote_average, genre_ids } = movie;
    const stripped: Movie = {
      id,
      title,
      release_date,
      poster_path,
      vote_average,
      genre_ids,
    };
    this.store.dispatch(
      CollectionsActions.addMovie({ collectionId, movie: stripped }),
    );
    this.closePopover();
  }
}
