import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({ selector: 'app-home', imports: [RouterLink], templateUrl: './home.component.html', styleUrl: './home.component.scss' })
export class HomeComponent {
  readonly focusLevel = signal(58);
  readonly focusLabel = computed(() => {
    const level = this.focusLevel();
    if (level < 35) return 'Exploration douce';
    if (level < 70) return 'Mise au point en cours';
    return 'Vue claire';
  });

  updateFocusFromPointer(event: PointerEvent): void {
    const stage = event.currentTarget as HTMLElement;
    const bounds = stage.getBoundingClientRect();
    const value = ((event.clientX - bounds.left) / bounds.width) * 100;
    this.focusLevel.set(Math.round(Math.max(0, Math.min(100, value))));
  }

  updateFocusFromKeyboard(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.focusLevel.set(Number(input.value));
  }
}
