import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Collection } from '../../../../core/models/collection';
import {
  CollectionsActions,
  collectionsFeature,
  initialCollectionsState,
} from '../../../../store/collections';
import { CollectionManagementPage } from './collection-management-page';

const sample: Collection = { id: 'fixed-id', name: 'Favorites', movies: [] };

describe('CollectionManagementPage', () => {
  let component: CollectionManagementPage;
  let fixture: ComponentFixture<CollectionManagementPage>;
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CollectionManagementPage],
      providers: [
        provideRouter([]),
        provideMockStore({
          initialState: { [collectionsFeature.name]: initialCollectionsState },
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    jest.spyOn(store, 'dispatch');

    fixture = TestBed.createComponent(CollectionManagementPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('dispatches hydrate on init', () => {
    expect(store.dispatch).toHaveBeenCalledWith(CollectionsActions.hydrate());
  });

  it('toggles the form open/closed', () => {
    expect(component.formOpen()).toBe(false);
    component.toggleForm();
    expect(component.formOpen()).toBe(true);
    component.toggleForm();
    expect(component.formOpen()).toBe(false);
  });

  it('does not dispatch add when the input is blank', () => {
    component.nameControl.setValue('   ');
    component.submit();
    expect(store.dispatch).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: CollectionsActions.add.type }),
    );
  });

  it('dispatches add with a trimmed name and a generated id', () => {
    jest
      .spyOn(crypto, 'randomUUID')
      .mockReturnValue(sample.id as `${string}-${string}-${string}-${string}-${string}`);

    component.formOpen.set(true);
    component.nameControl.setValue('  Favorites  ');
    component.submit();

    expect(store.dispatch).toHaveBeenCalledWith(
      CollectionsActions.add({ collection: sample }),
    );
    expect(component.formOpen()).toBe(false);
    expect(component.nameControl.value).toBe('');
  });

  it('dispatches remove only after the user confirms', () => {
    jest.spyOn(window, 'confirm').mockReturnValueOnce(false);
    component.remove('a', 'Favorites');
    expect(store.dispatch).not.toHaveBeenCalledWith(
      CollectionsActions.remove({ id: 'a' }),
    );

    jest.spyOn(window, 'confirm').mockReturnValueOnce(true);
    component.remove('a', 'Favorites');
    expect(store.dispatch).toHaveBeenCalledWith(
      CollectionsActions.remove({ id: 'a' }),
    );
  });
});
