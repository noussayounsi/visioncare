import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, WritableSignal, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Glasses, GlassesType } from '../../core/models/glasses.model';
import { GlassesService } from '../../core/services/glasses.service';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

const budgetRangeValidator: ValidatorFn = (control): ValidationErrors | null => {
 const value=Number(control.value); return Number.isFinite(value)&&value>=0&&value<=5000?null:{budgetRange:true};
};
type Recommendation={glass:Glasses;score:number;reasons:string[];compromise:string|null};
@Component({selector:'app-recommendation',standalone:true,imports:[CommonModule,ReactiveFormsModule,RouterLink,TndPipe],templateUrl:'./recommendation.component.html',styleUrl:'./recommendation.component.scss'})
export class RecommendationComponent implements OnInit {
 private readonly fb=inject(FormBuilder); private readonly destroyRef=inject(DestroyRef); private readonly http=inject(HttpClient);
 protected readonly glassesService=inject(GlassesService);
 readonly budget=signal(150); readonly type=signal<'ALL'|GlassesType>('ALL'); readonly shapes=signal<string[]>([]); readonly materials=signal<string[]>([]); readonly colors=signal<string[]>([]); readonly brands=signal<string[]>([]); readonly styles=signal<string[]>([]);
 readonly recommendations=signal<Recommendation[]>([]); readonly loading=signal(false);
 readonly form=this.fb.group({budget:[150,[budgetRangeValidator]]});
 readonly shapeOptions=['ronde','ovale','carree','rectangulaire','papillon','aviateur'];
 readonly materialOptions=['acetate','bio-acetate','metal','titane'];
 readonly colorOptions=['noir','ecaille','bleu','vert','rose','argent','or','rouge','gris'];
 readonly brandOptions=['Atelier Nord','Norvik','Maré','Solène','Lunetier Tunis','NOVA Vision','Aurelia','Atlas Optics'];
 readonly styleOptions=['classique','moderne','audacieux','minimaliste','sportif'];
 ngOnInit():void{
  this.glassesService.loadAll(); this.refresh();
  this.form.controls.budget.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(v=>{if(!this.form.controls.budget.invalid){this.budget.set(Number(v));this.refresh();}});
 }
 setType(t:'ALL'|GlassesType):void{this.type.set(t);this.refresh();}
 toggle(values:WritableSignal<string[]>,value:string):void{values.update(c=>c.includes(value)?c.filter(x=>x!==value):[...c,value]);this.refresh();}
 isSelected(values:WritableSignal<string[]>,value:string):boolean{return values().includes(value);}
 private refresh():void{
  this.loading.set(true);
  this.http.post<any[]>('/api/recommendations',{budgetTnd:this.budget(),type:this.type()==='ALL'?null:this.type(),shapes:this.shapes(),materials:this.materials(),colors:this.colors(),brands:this.brands(),styles:this.styles()})
   .subscribe({next:items=>{this.recommendations.set(items.map(x=>({glass:x.glasses,score:x.score,reasons:x.reasons??[],compromise:x.compromise??null})));this.loading.set(false);},error:()=>{this.recommendations.set([]);this.loading.set(false);}});
 }
}
