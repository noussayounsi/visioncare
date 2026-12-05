import { Component, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { DatePipe, DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { TestHistoryService } from '../../core/services/test-history.service';
import { ToastService } from '../../core/services/toast.service';
import { TrustedHtmlPipe } from '../../shared/pipes/trusted-html.pipe';
import { I, cap } from '../../shared/visual';

const ACU = [.1, .2, .3, .4, .5, .7, .8, 1.0], SLOAN = 'CDHKNORSVZ'.split('');
const EYES = { RIGHT: 'œil droit', LEFT: 'œil gauche', BOTH: 'les deux yeux' } as const;
type Eye = keyof typeof EYES;
/** Height of a letter (px) for a decimal acuity at a distance (m), given the screen's px per mm. */
const letterH = (d: number, a: number, pxmm: number) => 1.4544 * d / a * pxmm;
function rng(seed: number) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const COMFORT_Q = ['Mes yeux sont fatigués en fin de journée.', 'J’ai mal à la tête après un long moment devant un écran.', 'Mes yeux piquent ou sont secs.', 'Ma vision de près devient floue.', 'Ma vision de loin devient floue.', 'Je suis gêné(e) par l’éblouissement, surtout la nuit.'];
const COMFORT_TIP = ['Faites une pause toutes les 20 minutes : regardez à 6 m pendant 20 secondes.', 'Réduisez la luminosité de l’écran et placez-le à bout de bras.', 'Clignez volontairement plus souvent et aérez la pièce.', 'Éloignez légèrement l’écran et augmentez la taille du texte.', 'Notez dans quelles situations la gêne apparaît pour en parler à un professionnel.', 'Évitez les écrans lumineux dans le noir et privilégiez un éclairage indirect.'];

@Component({
  selector: 'app-tests',
  imports: [DatePipe, DecimalPipe, NgTemplateOutlet, TrustedHtmlPipe],
  templateUrl: './tests.component.html',
})
export class TestsComponent implements OnInit {
  protected readonly history = inject(TestHistoryService);
  private readonly toast = inject(ToastService);
  protected readonly arrow = I.arrow;
  protected readonly cap = cap;
  readonly tab = signal<'letters' | 'comfort' | 'history'>('letters');
  readonly tabs = [['letters', 'Lecture de lettres'], ['comfort', 'Confort visuel'], ['history', 'Historique']] as const;

  // ----- Letter reading -----
  readonly eyes = Object.entries(EYES) as [Eye, string][];
  readonly step = signal<'setup' | 'run' | 'done'>('setup');
  readonly pxmm = signal(3.78);
  readonly dist = signal(2);
  readonly eye = signal<Eye>('BOTH');
  readonly row = signal(0);
  readonly start = signal(0);
  readonly passed = signal(-1);
  private sets: string[][] = [];
  readonly letters = computed(() => this.sets[this.row()] ?? []);
  readonly fontSize = computed(() => (letterH(this.dist(), ACU[this.row()], this.pxmm()) / .72).toFixed(1));
  readonly progress = computed(() => (this.row() - this.start()) / (ACU.length - this.start()) * 100);
  readonly lineCount = computed(() => ACU.length - this.start());
  readonly acuity = computed(() => this.passed() >= 0 ? ACU[this.passed()] : .05);
  readonly letterMsg = computed(() => { const a = this.acuity(); return a >= .8 ? 'Votre résultat est dans la plage attendue.' : a >= .5 ? 'Une légère gêne est possible. Un contrôle peut être utile si vous ressentez de la fatigue.' : 'Nous vous conseillons un contrôle par un professionnel de la vue.'; });
  readonly eyeLabel = computed(() => EYES[this.eye()]);
  private readonly host = viewChild<ElementRef<HTMLElement>>('pane');
  private readonly ans = viewChild<ElementRef<HTMLInputElement>>('ans');

  begin(): void {
    const avail = Math.max(280, (this.host()?.nativeElement.clientWidth ?? 600) - 60);
    let s = ACU.findIndex(a => letterH(this.dist(), a, this.pxmm()) / .72 * 5.45 <= avail);
    if (s < 0) s = ACU.length - 1;
    const rnd = rng(Date.now() % 100000);
    const mkRow = () => { const out: string[] = []; while (out.length < 5) { const l = SLOAN[Math.floor(rnd() * SLOAN.length)]; if (out[out.length - 1] !== l) out.push(l); } return out; };
    this.sets = ACU.map(mkRow); this.start.set(s); this.row.set(s); this.passed.set(s - 1); this.step.set('run'); this.focusAnswer();
  }
  answer(e: Event): void {
    e.preventDefault();
    const input = this.ans()!.nativeElement, v = input.value.toUpperCase().replace(/[^A-Z]/g, '');
    const correct = this.letters().filter((l, i) => v[i] === l).length;
    input.value = '';
    this.next(correct >= 3);
  }
  next(ok: boolean): void {
    if (ok) { this.passed.set(this.row()); if (this.row() < ACU.length - 1) { this.row.update(r => r + 1); this.focusAnswer(); return; } }
    this.step.set('done');
    this.history.saveLetters(this.acuity(), this.eyeLabel()).subscribe({ error: () => this.toast.show('Résultat non enregistré. Vérifiez votre connexion.') });
  }
  private focusAnswer(): void { setTimeout(() => this.ans()?.nativeElement.focus()); }

  // ----- Comfort questionnaire -----
  readonly questions = COMFORT_Q;
  readonly levels = ['Jamais', 'Parfois', 'Souvent', 'Très souvent'];
  readonly alert = signal<string | null>(null);
  readonly answers = signal<(number | null)[]>(COMFORT_Q.map(() => null));
  readonly comfortError = signal('');
  readonly comfortResult = signal<{ score: number; band: string; alert: boolean; tips: string[] } | null>(null);
  setAnswer(i: number, v: number): void { this.answers.update(a => a.map((x, k) => k === i ? v : x)); }
  submitComfort(e: Event): void {
    e.preventDefault();
    const vals = this.answers();
    if (this.alert() === null || vals.some(v => v === null)) { this.comfortError.set('Répondez à toutes les questions pour obtenir un résultat.'); return; }
    this.comfortError.set('');
    const nums = vals as number[], score = nums.reduce((a, b) => a + b, 0);
    const band = score <= 5 ? 'confort satisfaisant' : score <= 11 ? 'gêne modérée' : 'gêne marquée';
    const tips = nums.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).filter(x => x[0] > 0).map(([, i]) => COMFORT_TIP[i]);
    this.comfortResult.set({ score, band, alert: this.alert() === '1', tips });
    this.history.saveComfort(score, band).subscribe({ error: () => this.toast.show('Résultat non enregistré. Vérifiez votre connexion.') });
  }
  restartComfort(): void { this.alert.set(null); this.answers.set(COMFORT_Q.map(() => null)); this.comfortResult.set(null); }

  // ----- History -----
  ngOnInit(): void { this.history.load(); }
  setTab(t: 'letters' | 'comfort' | 'history'): void {
    this.tab.set(t);
    if (t === 'letters') this.step.set('setup');
    if (t === 'comfort') this.restartComfort();
  }
  exportCsv(): void {
    const rows = [['date', 'test', 'resultat'], ...this.history.results().map(x => [x.date, x.type, x.type === 'LETTERS' ? x.acuity : x.score])].map(a => a.join(';')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows], { type: 'text/csv' })); a.download = 'visioncare-resultats.csv'; a.click();
  }
  clearAll(): void { this.history.clear('Historique effacé'); }
}
