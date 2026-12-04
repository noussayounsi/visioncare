import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  readonly focusLevel = signal(58);
  readonly chart = [['F', 'P'], ['T', 'O', 'Z'], ['L', 'P', 'E', 'D'], ['P', 'E', 'C', 'F', 'D'], ['E', 'D', 'F', 'C', 'Z', 'P'], ['F', 'E', 'L', 'O', 'P', 'Z', 'D']];
  updateFocusFromPointer(event: PointerEvent): void {
    const stage = event.currentTarget as HTMLElement;
    const bounds = stage.getBoundingClientRect();
    this.focusLevel.set(Math.round(Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100))));
  }
  updateFocusFromKeyboard(event: Event): void {
    this.focusLevel.set(Number((event.target as HTMLInputElement).value));
  }
}
