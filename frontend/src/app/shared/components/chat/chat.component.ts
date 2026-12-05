import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';
import { Glasses, GlassesType } from '../../../core/models/glasses.model';
import { CompareService } from '../../../core/services/compare.service';
import { GlassesService } from '../../../core/services/glasses.service';
import { TndPipe } from '../../pipes/tnd.pipe';
import { LabelPipe } from '../../pipes/label.pipe';
import { TrustedHtmlPipe } from '../../pipes/trusted-html.pipe';
import { I, frameSvg, norm } from '../../visual';

interface Msg { from: 'bot' | 'me'; text: string; typing?: boolean; done?: boolean; links?: [string, string][]; cards?: Glasses[]; source?: string; }

const ANATOMY: [RegExp, string][] = [[/cornee/, 'Cornée'], [/iris/, 'Iris'], [/pupille/, 'Pupille'], [/cristallin/, 'Cristallin'], [/retine/, 'Rétine'], [/nerf optique/, 'Nerf optique'], [/sclere|blanc de l/, 'Sclère']];

/**
 * Assistant of the reference model. The answer text comes from the backend (POST /api/ai/chat: the API key never
 * reaches the browser); the shortcut links and frame suggestions are added here, as in the model.
 */
@Component({
  selector: 'app-chat',
  imports: [RouterLink, TndPipe, LabelPipe, TrustedHtmlPipe],
  host: { '(document:keydown.escape)': 'escape()' },
  template: `
  <button #fab class="fab" type="button" [attr.aria-expanded]="open()" aria-controls="chat" aria-label="Ouvrir l’assistant" (click)="toggle()" [innerHTML]="icon | trustedHtml"></button>
  <section class="chat" id="chat" [class.open]="open()" aria-label="Assistant VisionCare">
    <header><strong>Assistant VisionCare</strong><small>Informations générales, pas de diagnostic</small></header>
    <div class="msgs" #box aria-live="polite">
      @for (m of messages(); track $index) {
        <div class="msg" [class.bot]="m.from === 'bot'" [class.me]="m.from === 'me'">
          @if (m.typing) { <span class="dots"><span></span><span></span><span></span></span> }
          @else {
            <span>{{ m.text }}</span>
            @if (m.done) {
              @if (m.source) { <div class="muted" style="font-size:.8rem;margin-top:6px">Source : {{ m.source }}</div> }
              @for (g of m.cards ?? []; track g.id) {
                <button class="mini" type="button" (click)="openCard(g)"><span [innerHTML]="svg(g) | trustedHtml"></span><span><strong>{{ g.name }}</strong> · {{ g.priceTnd | tnd }}<br><small class="muted">{{ g.brandName }}, {{ g.frameShape | label }}</small></span></button>
              }
              @if (m.links?.length) { <div class="links">@for (l of m.links; track l[0]) {<a class="btn soft sm" [routerLink]="l[0]">{{ l[1] }}</a>}</div> }
            }
          }
        </div>
      }
    </div>
    <div class="suggest">@if (messages().length === 1) { @for (s of suggestions; track s) {<button class="chip" type="button" (click)="ask(s)">{{ s }}</button>} }</div>
    <form (submit)="submit($event)"><label class="sr" for="cin">Votre question</label><input #cin id="cin" type="text" maxlength="500" autocomplete="off" placeholder="Posez une question…" [value]="input()" (input)="input.set($any($event.target).value)"><button class="btn sm" type="submit">Envoyer</button></form>
    <p class="disc">Réponses générées : vérifiez auprès d’un professionnel de la vue.</p>
  </section>`,
})
export class ChatComponent {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cmp = inject(CompareService);
  private readonly glasses = inject(GlassesService);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private readonly fab = viewChild.required<ElementRef<HTMLButtonElement>>('fab');
  private readonly cin = viewChild.required<ElementRef<HTMLInputElement>>('cin');
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  readonly icon = I.chat;
  readonly svg = frameSvg;
  readonly open = signal(false);
  readonly input = signal('');
  readonly messages = signal<Msg[]>([{ from: 'bot', text: 'Bonjour ! Je réponds à vos questions sur l’œil, les tests et le choix de lunettes.', done: true }]);
  readonly suggestions = ['Comment fonctionne le cristallin ?', 'Lunettes rondes à moins de 150 TND', 'Que mesure le test de lettres ?'];

  toggle(): void { this.open.update(v => !v); if (this.open()) setTimeout(() => this.cin().nativeElement.focus()); }
  escape(): void { if (this.open()) { this.open.set(false); this.fab().nativeElement.focus(); } }
  submit(e: Event): void { e.preventDefault(); const v = this.input(); this.input.set(''); this.ask(v); }
  openCard(g: Glasses): void { this.router.navigateByUrl('/catalogue').then(() => setTimeout(() => this.cmp.detailId.set(g.id), 80)); }

  ask(q: string): void {
    q = q.trim(); if (!q) return;
    this.push({ from: 'me', text: q });
    const index = this.push({ from: 'bot', text: '', typing: true });
    const { extras, cards } = this.extras(q);
    const started = Date.now();
    forkJoin({
      answer: this.http.post<{ answer: string }>('/api/ai/chat', { message: q }).pipe(map(r => r.answer)),
      cards: cards.pipe(catchError(() => of([] as Glasses[]))),
    }).subscribe({
      next: r => this.reveal(index, r.answer, { ...extras, cards: r.cards }, started),
      error: err => this.reveal(index, err?.status === 429 ? 'Limite de messages atteinte. Réessayez dans quelques minutes.' : 'L’assistant est temporairement indisponible. Réessayez dans un instant.', { links: [] }, started),
    });
  }

  /** Model's word-by-word display, then sources, cards and links. */
  private reveal(index: number, text: string, extras: Partial<Msg>, started: number): void {
    const words = text.split(' ');
    const wait = this.reduced ? 0 : Math.max(0, 450 - (Date.now() - started));
    setTimeout(() => {
      if (this.reduced) { this.patch(index, { typing: false, text, done: true, ...extras }); return; }
      let i = 0; this.patch(index, { typing: false, text: '' });
      const iv = setInterval(() => {
        this.patch(index, { text: words.slice(0, ++i).join(' ') });
        if (i >= words.length) { clearInterval(iv); this.patch(index, { done: true, ...extras }); }
      }, 28);
    }, wait);
  }

  /** Same intent detection as the model's reply(): links, source and up to 3 frame suggestions. */
  private extras(text: string): { extras: Partial<Msg>; cards: Observable<Glasses[]> } {
    const t = norm(text);
    const none = of([] as Glasses[]);
    const only = (extras: Partial<Msg>) => ({ extras, cards: none });
    if (/(perte brutale|soudain|eclair|voile noir|douleur (intense|forte|vive)|traumatisme|coup dans l)/.test(t)) return only({ links: [] });
    if (/(diagnostic|suis[- ]je (myope|hypermetrope)|maladie|traitement|medicament|collyre|glaucome|cataracte)/.test(t)) return only({ links: [['/tests', 'Voir les tests']] });
    const part = ANATOMY.find(([re]) => re.test(t));
    if (part) return only({ links: [['/oeil-3d', 'Voir en 3D']], source: part[1] });
    const budget = (t.match(/(\d{2,4})\s*(tnd|dt|dinar|€|euro|eur)/) || [])[1];
    const shapes = ['ronde', 'ovale', 'carree', 'rectangulaire', 'papillon', 'aviateur'].filter(s => t.includes(s));
    const materials = ['titane', 'bio-acetate', 'acetate', 'metal'].filter(s => t.includes(s));
    const sun = /(soleil|solaire)/.test(t);
    if (/(lunette|monture|cherche|propose|recommand|conseille)/.test(t) || budget || shapes.length) {
      const type: GlassesType | null = sun ? 'SUNGLASSES' : /vue|correcti/.test(t) ? 'PRESCRIPTION' : null;
      const cards = this.http.post<{ glasses: Glasses }[]>('/api/recommendations', { budgetTnd: budget ? +budget : 0, type, shapes, materials, colors: [], brands: [], styles: [] })
        .pipe(map(r => { this.glasses.loadAll(); return r.slice(0, 3).map(x => x.glasses); }));
      return { extras: { links: [['/recommandation', 'Affiner mes préférences']] }, cards };
    }
    if (/(test|acuite|resultat|lettre|confort)/.test(t)) return only({ links: [['/tests', 'Passer un test'], ['/tableau-de-bord', 'Mes résultats']], source: 'Tests visuels' });
    if (/(comment|ou |utiliser|application|page|comparer|compare)/.test(t)) return only({ links: [['/oeil-3d', 'Œil 3D'], ['/catalogue', 'Catalogue'], ['/recommandation', 'Pour vous']] });
    return only({ links: [] });
  }

  private push(m: Msg): number { let i = 0; this.messages.update(v => { i = v.length; return [...v, m]; }); this.scroll(); return i; }
  private patch(i: number, p: Partial<Msg>): void { this.messages.update(v => v.map((m, k) => k === i ? { ...m, ...p } : m)); this.scroll(); }
  private scroll(): void { setTimeout(() => { const b = this.box().nativeElement; b.scrollTop = b.scrollHeight; }); }
}
