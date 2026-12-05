import { AfterViewInit, Component, ElementRef, OnDestroy, output, viewChild } from '@angular/core';

/** Reusable dialog (model's openModal): Escape, backdrop click, focus on "Fermer", focus restored on close. */
@Component({
  selector: 'app-modal',
  host: { '(document:keydown.escape)': 'closed.emit()' },
  template: `<div class="modal-bg" role="dialog" aria-modal="true" (click)="onBackdrop($event)"><div class="modal"><button #close class="btn ghost sm x" type="button" aria-label="Fermer" (click)="closed.emit()">Fermer</button><ng-content /></div></div>`,
})
export class ModalComponent implements AfterViewInit, OnDestroy {
  readonly closed = output<void>();
  private readonly closeBtn = viewChild.required<ElementRef<HTMLButtonElement>>('close');
  private readonly previous = document.activeElement as HTMLElement | null;
  ngAfterViewInit(): void { this.closeBtn().nativeElement.focus(); }
  ngOnDestroy(): void { this.previous?.focus?.(); }
  onBackdrop(e: MouseEvent): void { if ((e.target as HTMLElement).classList.contains('modal-bg')) this.closed.emit(); }
}
