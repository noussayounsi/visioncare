import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Glasses } from '../../core/models/glasses.model';
import { GlassesService } from '../../core/services/glasses.service';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

@Component({ selector: 'app-glass-detail', imports: [RouterLink, TndPipe], templateUrl: './glass-detail.component.html', styleUrl: './glass-detail.component.scss' })
export class GlassDetailComponent implements OnInit {
  readonly glass = signal<Glasses | null>(null); readonly error = signal<string | null>(null);
  constructor(private readonly route: ActivatedRoute, private readonly glassesService: GlassesService) {}
  ngOnInit(): void { const id = Number(this.route.snapshot.paramMap.get('id')); if (!Number.isInteger(id)) { this.error.set('Cette monture n’existe pas.'); return; } this.glassesService.findById(id).subscribe({ next: (value) => this.glass.set(value), error: () => this.error.set('Cette monture est introuvable.') }); }
}
