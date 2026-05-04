import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchBar } from './search-bar';

describe('SearchBar', () => {
  let component: SearchBar;
  let fixture: ComponentFixture<SearchBar>;

  beforeEach(async () => {
    jest.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [SearchBar],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchBar);
    fixture.componentRef.setInput('debounceMs', 50);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('emits a debounced, trimmed query on input changes', () => {
    const emissions: string[] = [];
    component.queryChange.subscribe((q) => emissions.push(q));

    component.control.setValue('  matr');
    jest.advanceTimersByTime(20);
    component.control.setValue('  matrix  ');
    jest.advanceTimersByTime(50);

    expect(emissions).toEqual(['matrix']);
  });

  it('deduplicates emissions when the trimmed query is unchanged', () => {
    const emissions: string[] = [];
    component.queryChange.subscribe((q) => emissions.push(q));

    component.control.setValue('matrix');
    jest.advanceTimersByTime(50);
    component.control.setValue('  matrix  ');
    jest.advanceTimersByTime(50);

    expect(emissions).toEqual(['matrix']);
  });

  it('seeds the input with initialQuery without emitting', () => {
    const fresh = TestBed.createComponent(SearchBar);
    fresh.componentRef.setInput('initialQuery', 'preset');
    fresh.componentRef.setInput('debounceMs', 50);
    const emissions: string[] = [];
    fresh.componentInstance.queryChange.subscribe((q) => emissions.push(q));
    fresh.detectChanges();
    jest.advanceTimersByTime(50);

    expect(fresh.componentInstance.control.value).toBe('preset');
    expect(emissions).toEqual([]);
  });
});
