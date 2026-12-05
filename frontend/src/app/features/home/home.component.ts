import { AfterViewInit, Component, ElementRef, OnDestroy, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TrustedHtmlPipe } from '../../shared/pipes/trusted-html.pipe';
import { I, clamp } from '../../shared/visual';

const CHART = [['F', 'P'], ['T', 'O', 'Z'], ['L', 'P', 'E', 'D'], ['P', 'E', 'C', 'F', 'D'], ['E', 'D', 'F', 'C', 'Z', 'P'], ['F', 'E', 'L', 'O', 'P', 'Z', 'D'], ['D', 'E', 'F', 'P', 'O', 'T', 'E', 'C']];
const CHART_SIZES = [15, 12.5, 9.5, 7.5, 6, 4.8, 3.8];

/** Home page: the "mise au point" scene — what you see through the lenses becomes sharp. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, TrustedHtmlPipe],
  templateUrl: './home.component.html',
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  protected readonly icons = I;
  protected readonly rows = CHART.map((letters, i) => ({ letters, size: CHART_SIZES[i] }));
  protected readonly features = [
    { path: '/oeil-3d', icon: I.eye, title: 'L’œil couche par couche', text: 'Éclatez le modèle et suivez le trajet de la lumière, de la cornée au nerf optique.' },
    { path: '/tests', icon: I.test, title: 'Tests indicatifs', text: 'Lecture de lettres et questionnaire de confort, avec historique.' },
    { path: '/catalogue', icon: I.glasses, title: 'Catalogue', text: 'Filtrez par prix, forme, matière et comparez jusqu’à 3 modèles.' },
    { path: '/recommandation', icon: I.star, title: 'Pour vous', text: 'Un classement selon votre budget et vos goûts, expliqué.' },
  ];
  private readonly scene = viewChild.required<ElementRef<HTMLElement>>('scene');
  private readonly sharp = viewChild.required<ElementRef<HTMLElement>>('sharp');
  private readonly gl = viewChild.required<ElementRef<SVGSVGElement>>('gl');
  private readonly gx = viewChild.required<ElementRef<HTMLInputElement>>('gx');
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private W = 0; private H = 0; private tx = .5; private ty = .56; private cx = this.reduced ? .5 : .38; private cy = .56; private raf = 0;
  private ro?: ResizeObserver; private t0?: ReturnType<typeof setTimeout>;

  ngAfterViewInit(): void {
    const sc = this.scene().nativeElement;
    this.ro = new ResizeObserver(() => { const r = sc.getBoundingClientRect(); this.W = r.width; this.H = r.height; this.paint(); });
    this.ro.observe(sc);
    const r0 = sc.getBoundingClientRect(); this.W = r0.width; this.H = r0.height; this.paint();
    this.t0 = setTimeout(() => this.kick(), 450);
  }
  ngOnDestroy(): void { cancelAnimationFrame(this.raf); clearTimeout(this.t0); this.ro?.disconnect(); }

  onPointer(e: PointerEvent): void {
    const r = this.scene().nativeElement.getBoundingClientRect();
    this.tx = clamp((e.clientX - r.left) / r.width, .4, .6); this.ty = clamp((e.clientY - r.top) / r.height, .25, .78); this.kick();
  }
  onSlider(e: Event): void { this.tx = +(e.target as HTMLInputElement).value / 100; this.kick(); }

  private paint(): void {
    const { W, H } = this, sh = this.sharp().nativeElement, gl = this.gl().nativeElement;
    const sw = W * .8, shh = sw * 100 / 240, px = this.cx * W, py = this.cy * H;
    gl.style.width = sw + 'px'; gl.style.left = (px - sw / 2) + 'px'; gl.style.top = (py - shh / 2) + 'px';
    const rx = (46 - 3) / 240 * sw, ry = (40 - 3) / 100 * shh;
    const mask = [62, 178].map(v => `radial-gradient(ellipse ${rx}px ${ry}px at ${px + (v - 120) / 240 * sw}px ${py}px, #000 96%, transparent 100%)`).join(',');
    sh.style.setProperty('-webkit-mask-image', mask); sh.style.maskImage = mask;
    this.gx().nativeElement.value = String(Math.round(this.cx * 1000) / 10);
  }
  private loop = (): void => {
    this.cx += (this.tx - this.cx) * .14; this.cy += (this.ty - this.cy) * .14; this.paint();
    this.raf = (Math.abs(this.tx - this.cx) > .0008 || Math.abs(this.ty - this.cy) > .0008) ? requestAnimationFrame(this.loop) : 0;
  };
  private kick(): void {
    if (this.reduced) { this.cx = this.tx; this.cy = this.ty; this.paint(); }
    else if (!this.raf) this.raf = requestAnimationFrame(this.loop);
  }
}
