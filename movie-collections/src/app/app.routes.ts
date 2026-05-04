import { Routes } from '@angular/router';

export const routes: Routes = [
    {
    path: '',
    redirectTo: 'discover',
    pathMatch: 'full',
  },
  {
    path: 'discover',
    loadComponent: () =>
      import('./features/discover/pages/discover-list-page/discover-list-page').then(
        (m) => m.DiscoverListPage,
      ),
  },
  {
    path: 'collections',
    loadComponent: () =>
      import('./features/collections/pages/collection-management-page/collection-management-page').then(
        (m) => m.CollectionManagementPage,
      ),
  },
  {
    path: 'collections/:id',
    loadComponent: () =>
      import('./features/collections/pages/collection-detail-view-page/collection-detail-view-page').then(
        (m) => m.CollectionDetailViewPage,
      ),
  },
];
