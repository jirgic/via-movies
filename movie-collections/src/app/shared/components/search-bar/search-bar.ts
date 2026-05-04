import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  input,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

@Component({
  selector: 'app-search-bar',
  imports: [ReactiveFormsModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchBar implements OnInit {
  readonly label = input('Search');
  readonly placeholder = input('Search…');
  readonly debounceMs = input(300);
  readonly initialQuery = input('');
  readonly inputId = input('search-bar-input');

  readonly queryChange = output<string>();

  readonly control = new FormControl('', { nonNullable: true });

  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.control.setValue(this.initialQuery(), { emitEvent: false });

    this.control.valueChanges
      .pipe(
        debounceTime(this.debounceMs()),
        map((q) => q.trim()),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((q) => this.queryChange.emit(q));
  }
}
