import { Component, OnInit, computed, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CompareService } from '../../core/services/compare.service';
import { TestHistoryService } from '../../core/services/test-history.service';
import { TrustedHtmlPipe } from '../../shared/pipes/trusted-html.pipe';
import { I } from '../../shared/visual';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, DecimalPipe, TrustedHtmlPipe],
  template: `
  <div class="wrap page"><div class="page-head"><p class="eyebrow">Tableau de bord</p><h1 style="font-size:2.8rem">Bonjour {{ auth.user()?.firstName }}.</h1><p>Voici l’essentiel de votre activité et des accès rapides.</p></div>
  <div class="stats">
    <div class="stat"><div class="n">{{ tests.results().length }}</div>tests réalisés</div>
    <div class="stat"><div class="n">{{ lastAcuity() === null ? '—' : (lastAcuity() | number:'1.1-1':'en') }}</div>dernière acuité indicative</div>
    <div class="stat"><div class="n">{{ lastComfort() === null ? '—' : lastComfort() + '/18' }}</div>dernier score de confort</div>
    <div class="stat"><div class="n">{{ cmp.ids().length }}</div>modèles à comparer</div>
  </div>
  <div class="features" style="margin-bottom:28px">@for (q of quick; track q.path) {<a class="card" [routerLink]="q.path"><div class="ico" [innerHTML]="q.icon | trustedHtml"></div><h3 style="margin:0">{{ q.title }}</h3></a>}</div>
  <div class="two">
    <section class="card"><h3>Derniers résultats</h3>
      @if (last().length) {
        <ul style="padding-left:18px;margin:0">@for (x of last(); track x.id) {<li>{{ x.date | date:'dd/MM/yyyy' }} — @if (x.type === 'LETTERS') {Lettres ({{ x.eyeLabel }}) : acuité {{ x.acuity | number:'1.1-1':'en' }}} @else {Confort : {{ x.score }}/18, {{ x.band }}}</li>}</ul>
      } @else { <div class="empty"><p>Aucun test pour l’instant. Commencez par le test de lecture de lettres.</p><a class="btn sm" routerLink="/tests">Passer un test</a></div> }
    </section>
    <section class="card"><h3>Évolution de l’acuité</h3>
      @if (spark(); as s) {
        <svg class="spark" viewBox="0 0 300 100" role="img" [attr.aria-label]="'Évolution de l’acuité indicative : ' + s.label"><polyline fill="none" stroke="#0B7A84" stroke-width="3" [attr.points]="s.points"/>@for (p of s.dots; track $index) {<circle [attr.cx]="p[0]" [attr.cy]="p[1]" r="4" fill="#102A43"/>}</svg>
      } @else { <p class="muted">Deux tests de lettres suffisent pour afficher une courbe.</p> }
    </section>
  </div></div>`,
})
export class DashboardComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly cmp = inject(CompareService);
  protected readonly tests = inject(TestHistoryService);
  protected readonly quick = [{ path: '/tests', icon: I.test, title: 'Passer un test' }, { path: '/catalogue', icon: I.glasses, title: 'Voir le catalogue' }, { path: '/recommandation', icon: I.star, title: 'Mes recommandations' }, { path: '/oeil-3d', icon: I.eye, title: 'Explorer l’œil' }];
  readonly last = computed(() => this.tests.results().slice(0, 5));
  readonly lastAcuity = computed(() => { const l = this.tests.letters()[0]; return l?.type === 'LETTERS' ? l.acuity : null; });
  readonly lastComfort = computed(() => { const c = this.tests.comfort()[0]; return c?.type === 'COMFORT' ? c.score : null; });
  readonly spark = computed(() => {
    const pts = this.tests.letters().slice().reverse().map(x => x.type === 'LETTERS' ? x.acuity : 0);
    if (pts.length < 2) return null;
    const w = 300, h = 100, xs = (i: number) => 10 + i * (w - 20) / (pts.length - 1), ys = (v: number) => h - 10 - v * (h - 20);
    return { label: pts.join(', '), points: pts.map((v, i) => `${xs(i)},${ys(v)}`).join(' '), dots: pts.map((v, i) => [xs(i), ys(v)]) };
  });
  ngOnInit(): void { this.tests.load(); }
}
