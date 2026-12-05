import { Pipe, PipeTransform } from '@angular/core';
import { cap, label } from '../visual';

/** Shows a catalogue value (stored without accents) in French: 'carree' → 'carrée', with ':cap' → 'Carrée'. */
@Pipe({ name: 'label' })
export class LabelPipe implements PipeTransform {
  transform(value: string | null | undefined, mode?: 'cap'): string { const v = label(value); return mode === 'cap' ? cap(v) : v; }
}
