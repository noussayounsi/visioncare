import { Component, computed, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GlassesType } from '../../core/models/glasses.model';
import { GlassesService } from '../../core/services/glasses.service';
import { GlassCardComponent } from '../../shared/components/glass-card/glass-card.component';

@Component({ selector: 'app-catalog', imports: [FormsModule, GlassCardComponent], templateUrl: './catalog.component.html', styleUrl: './catalog.component.scss' })
export class CatalogComponent implements OnInit {
  readonly query = signal(''); readonly type = signal<'ALL' | GlassesType>('ALL');
  readonly filteredGlasses = computed(() => { const q = this.query().trim().toLowerCase(); const kind = this.type(); return this.glassesService.glasses().filter((glass) => (!q || `${glass.name} ${glass.brandName} ${glass.style || ''}`.toLowerCase().includes(q)) && (kind === 'ALL' || glass.type === kind)); });
  constructor(protected readonly glassesService: GlassesService) {}
  ngOnInit(): void { this.glassesService.loadAll(); }
  setType(value: 'ALL' | GlassesType): void { this.type.set(value); }
}
