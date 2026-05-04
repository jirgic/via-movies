import {
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';
import { apiKeyInterceptor } from './core/interceptors/api-key-interceptor';
import { routes } from './app.routes';
import { CollectionsEffects, collectionsFeature } from './store/collections';
import { DiscoverEffects, discoverFeature } from './store/discover';
import { GenresEffects, genresFeature } from './store/genres';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([apiKeyInterceptor])),
    provideStore({
      [discoverFeature.name]: discoverFeature.reducer,
      [genresFeature.name]: genresFeature.reducer,
      [collectionsFeature.name]: collectionsFeature.reducer,
    }),
    provideEffects([DiscoverEffects, GenresEffects, CollectionsEffects]),
  ],
};
