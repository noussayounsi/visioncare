import { Component, computed, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GlassesType, Glasses } from '../../core/models/glasses.model';
import { GlassesService } from '../../core/services/glasses.service';
import { TndPipe } from '../../shared/pipes/tnd.pipe';
import { GlassCardComponent } from '../../shared/components/glass-card/glass-card.component';

@Component({selector:'app-catalog',standalone:true,imports:[FormsModule,TndPipe,GlassCardComponent],templateUrl:'./catalog.component.html',styleUrl:'./catalog.component.scss'})
export class CatalogComponent implements OnInit {
 readonly query=signal(''); readonly type=signal<'ALL'|GlassesType>('ALL'); readonly shape=signal(''); readonly material=signal('');
 readonly lastSelected=signal<Glasses|null>(null); readonly selectedIds=signal<number[]>([]); readonly compareOpen=signal(false); readonly color=signal(''); readonly maxPrice=signal(1000);
 readonly filteredGlasses=computed(()=>{const q=this.query().trim().toLowerCase(),kind=this.type(),shape=this.shape(),material=this.material(),color=this.color(),max=this.maxPrice();return this.glassesService.glasses().filter(g=>(!q||`${g.name} ${g.brandName} ${g.style||''}`.toLowerCase().includes(q))&&(kind==='ALL'||g.type===kind)&&(!shape||g.frameShape===shape)&&(!material||g.material===material)&&(!color||g.color===color)&&(max===0||g.priceTnd<=max));});
 readonly selectedGlasses=computed(()=>this.glassesService.glasses().filter(g=>this.selectedIds().includes(g.id)));
 constructor(protected readonly glassesService:GlassesService){}
 ngOnInit():void{this.glassesService.loadAll();}
 setType(v:'ALL'|GlassesType):void{this.type.set(v);}
 toggleCompare(id:number):void{this.selectedIds.update(ids=>ids.includes(id)?ids.filter(x=>x!==id):ids.length<3?[...ids,id]:ids);}
 isCompared(id:number):boolean{return this.selectedIds().includes(id);}
 rememberSelected(glass:Glasses):void{this.lastSelected.set(glass);}
}
