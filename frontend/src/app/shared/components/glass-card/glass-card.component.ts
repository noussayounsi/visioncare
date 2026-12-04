import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Glasses } from '../../../core/models/glasses.model';
import { TndPipe } from '../../pipes/tnd.pipe';

@Component({
 selector:'app-glass-card',standalone:true,imports:[RouterLink,TndPipe],
 template:`
 <article class="gcard">
  <a class="pic" [routerLink]="['/catalogue',glass.id]" (click)="selected.emit(glass)" [attr.aria-label]="'Voir '+glass.name">
   <svg viewBox="0 0 240 100" aria-hidden="true"><g fill="rgba(255,255,255,.35)" [attr.stroke]="glass.color==='noir'?'#202020':'#6b5540'" stroke-width="5"><ellipse cx="62" cy="50" rx="40" ry="31"/><ellipse cx="178" cy="50" rx="40" ry="31"/><path d="M102 48 Q120 38 138 48" fill="none"/></g></svg>
  </a>
  <div class="body"><span class="brandline">{{glass.brandName}}</span><h3>{{glass.name}}</h3><span class="tag">{{glass.type==='SUNGLASSES'?'Solaire':'Vue'}}</span><strong class="price">{{glass.priceTnd|tnd}}</strong>
   <div class="row"><a class="btn soft sm" [routerLink]="['/catalogue',glass.id]" (click)="selected.emit(glass)">Détails</a><label class="cmp"><input type="checkbox" [checked]="compared" [disabled]="compareDisabled&&!compared" (change)="compareChange.emit(glass.id)"> Comparer</label></div>
  </div>
 </article>`,
 styleUrl:'./glass-card.component.scss'
})
export class GlassCardComponent {
 @Input({required:true}) glass!:Glasses;
 @Input() compared=false;
 @Input() compareDisabled=false;
 @Output() readonly selected=new EventEmitter<Glasses>();
 @Output() readonly compareChange=new EventEmitter<number>();
}
