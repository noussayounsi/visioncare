import { Component, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../core/services/auth.service';
import { GlassesService } from '../core/services/glasses.service';

@Component({standalone:true,selector:'app-dashboard',imports:[CommonModule,RouterLink],template:`
<section class="wrap page"><div class="page-head"><p class="eyebrow">Votre espace</p><h1>Tableau de bord</h1><p>Retrouvez vos activités et poursuivez votre exploration.</p></div>
<div class="stats"><article class="stat"><span class="muted">Montures au catalogue</span><div class="n">{{ glasses.glasses().length }}</div></article><article class="stat"><span class="muted">Tests enregistrés</span><div class="n">{{ attempts() }}</div></article><article class="stat"><span class="muted">Votre espace</span><div class="n" style="font-size:1.3rem">{{ auth.user()?.role === 'ADMIN' ? 'Administrateur' : 'Membre' }}</div></article></div>
<div class="features"><a class="card" routerLink="/tests"><h3>Continuer les tests</h3><p class="muted">Lecture de lettres et confort visuel.</p></a><a class="card" routerLink="/recommandation"><h3>Vos recommandations</h3><p class="muted">Trouvez des montures selon vos préférences.</p></a><a class="card" routerLink="/profil"><h3>Votre profil</h3><p class="muted">Consultez vos informations de compte.</p></a></div>
</section>`})
export class DashboardComponent { readonly attempts=signal(0); constructor(public auth:AuthService,public glasses:GlassesService,http:HttpClient){glasses.loadAll();http.get<any[]>('/api/tests/history').subscribe({next:v=>this.attempts.set(v.length),error:()=>{}});} }

@Component({standalone:true,selector:'app-eye3d',imports:[CommonModule],template:`
<section class="wrap page"><div class="page-head"><p class="eyebrow">Explorer</p><h1>L’œil, couche par couche.</h1><p>Sélectionnez une structure pour comprendre son rôle dans le trajet de la lumière.</p></div>
<div class="eye-layout"><div><div class="xstage"><div class="xwrap" [style.--ry]="rotation()+'deg'" (pointermove)="move($event)" (pointerup)="stop()" (pointerleave)="stop()">
<svg viewBox="0 0 900 540" role="img" aria-label="Illustration anatomique simplifiée de l’œil">
<defs><radialGradient id="eyeball"><stop stop-color="#fff" offset="0"/><stop stop-color="#e4eee4" offset="1"/></radialGradient><radialGradient id="vitreous"><stop stop-color="#ffffff" stop-opacity=".95"/><stop stop-color="#dfe6ea" stop-opacity=".55"/></radialGradient><linearGradient id="retina"><stop stop-color="#d4784f"/><stop stop-color="#b25f3a"/></linearGradient></defs>
<g [attr.transform]="spread(-.15,-.1)" [class.layer-sel]="selected()==='sclera'"><ellipse cx="430" cy="270" rx="300" ry="190" fill="url(#eyeball)" stroke="#17403b" stroke-width="5"/></g>
<g [attr.transform]="spread(-.55,.05)" [class.layer-sel]="selected()==='vitreous'"><ellipse cx="470" cy="270" rx="185" ry="125" fill="url(#vitreous)" stroke="#b9c8c9" stroke-width="2"/></g>
<g [attr.transform]="spread(.35,-.45)" [class.layer-sel]="selected()==='choroid'"><path d="M625 112 Q765 270 625 428" fill="none" stroke="#7a1f2d" stroke-width="13"/></g>
<g [attr.transform]="spread(-.35,-.25)" [class.layer-sel]="selected()==='ciliary'"><ellipse cx="390" cy="270" rx="70" ry="102" fill="none" stroke="#b3382e" stroke-width="11"/></g>
<g [attr.transform]="spread(-.8,-.2)" [class.layer-sel]="selected()==='cornea'"><path d="M150 270 Q210 100 360 110 Q500 120 690 270 Q500 420 360 430 Q210 440 150 270Z" fill="#dfeaf0" stroke="#17403b" stroke-width="4"/><path d="M160 270 Q205 160 270 170 Q320 270 270 370 Q205 380 160 270Z" fill="#bfe3f2" stroke="#3f7f7a" stroke-width="6"/></g>
<g [attr.transform]="spread(-.45,.25)" [class.layer-sel]="selected()==='iris'"><ellipse cx="300" cy="270" rx="43" ry="76" fill="#3f7f7a" stroke="#17403b" stroke-width="5"/></g>
<g [attr.transform]="spread(-.25,.55)" [class.layer-sel]="selected()==='pupil'"><ellipse cx="310" cy="270" [attr.rx]="16-light()*.10" [attr.ry]="44-light()*.2" fill="#111"/></g>
<g [attr.transform]="spread(.15,-.35)" [class.layer-sel]="selected()==='lens'"><ellipse cx="390" cy="270" rx="42" ry="70" fill="#f2dc8a" stroke="#b97a12" stroke-width="5"/></g>
<g [attr.transform]="spread(.7,-.15)" [class.layer-sel]="selected()==='retina'"><path d="M690 120 Q790 270 690 420" fill="none" stroke="url(#retina)" stroke-width="28"/></g>
<g [attr.transform]="spread(1,.25)" [class.layer-sel]="selected()==='optic_nerve'"><path d="M700 270 L850 270" stroke="#e8d9a8" stroke-width="28" stroke-linecap="round"/></g>
<g fill="#17403b" font-family="DM Sans" font-size="18"><text x="120" y="80">Avant</text><text x="660" y="80">Fond de l’œil</text></g>
<g fill="none" stroke="#17403b" stroke-width="2"><path d="M220 180 L180 120"/><path d="M300 190 L300 125"/><path d="M390 190 L410 120"/><path d="M690 160 L730 110"/></g>
</svg></div></div><div class="eye-tools"><button class="btn sm" (click)="explosion.set(explosion()===0?100:0)">{{explosion()===0?'Éclater':'Assembler'}}</button><label>Éclatement <input type="range" min="0" max="100" [value]="explosion()" (input)="explosion.set(+$any($event.target).value)"></label><label>Lumière <input type="range" min="0" max="100" [value]="light()" (input)="light.set(+$any($event.target).value)"></label><label>Rotation <input type="range" min="-35" max="35" [value]="rotation()" (input)="rotation.set(+$any($event.target).value)"></label><button class="btn soft sm" (click)="followLight()">Suivre la lumière</button><button class="btn ghost sm" (click)="rotation.set(0);explosion.set(0)">Réinitialiser</button></div></div>
<aside><ul class="parts">@for(p of parts();track p.id){<li><button type="button" [attr.aria-pressed]="selected()===p.id" (click)="selected.set(p.id)"><i [style.background]="p.color"></i>{{p.name}}</button></li>}</ul><article class="partinfo"><p class="eyebrow">Structure sélectionnée</p><h3>{{ current().name }}</h3><p>{{ current().role }}</p><p class="fact">{{ current().fact }}</p></article></aside></div>
<p class="notice">Modèle pédagogique simplifié. Il ne représente pas un examen médical ni une imagerie anatomique clinique.</p></section>`})
export class Eye3DComponent implements OnDestroy {
 readonly rotation=signal(0); readonly selected=signal('cornea'); readonly explosion=signal(100); readonly light=signal(30); private trailTimer:any=null; readonly parts=signal<any[]>([
 {id:'cornea',name:'Cornée',color:'#bfe3f2',role:'Fenêtre transparente à l’avant de l’œil. Elle assure environ les deux tiers du pouvoir de focalisation.',fact:'Elle ne contient aucun vaisseau sanguin.'},
 {id:'iris',name:'Iris',color:'#3f7f7a',role:'Disque coloré qui règle la quantité de lumière entrant dans l’œil.',fact:'Sa couleur dépend de la quantité de mélanine.'},
 {id:'pupil',name:'Pupille',color:'#111111',role:'Ouverture au centre de l’iris. Elle se contracte en pleine lumière et se dilate dans la pénombre.',fact:'Son diamètre varie aussi avec l’attention et l’émotion.'},
 {id:'lens',name:'Cristallin',color:'#f2dc8a',role:'Lentille souple derrière l’iris. Elle change de forme pour faire la mise au point.',fact:'Avec l’âge, il perd progressivement sa souplesse.'},
 {id:'vitreous',name:'Humeur vitrée',color:'#dde4e8',role:'Gel transparent qui remplit le centre de l’œil et laisse passer la lumière jusqu’à la rétine.',fact:'Il est composé d’environ 99 % d’eau.'},
 {id:'retina',name:'Rétine',color:'#d96b5b',role:'Tissu sensible à la lumière au fond de l’œil. Ses cellules transforment la lumière en signaux nerveux.',fact:'Elle contient des cônes et des bâtonnets.'},
 {id:'sclera',name:'Sclère',color:'#f4f1ea',role:'Coque blanche et résistante qui protège l’œil et maintient sa forme.',fact:'C’est le blanc de l’œil.'},
 {id:'optic_nerve',name:'Nerf optique',color:'#e8d9a8',role:'Faisceau de fibres qui transmet les signaux de la rétine vers le cerveau.',fact:'Il contient plus d’un million de fibres nerveuses.'}]);
 constructor(http:HttpClient){http.get<any[]>('/api/eye-parts').subscribe({next:v=>this.parts.set(v)});}
 ngOnDestroy(){if(this.trailTimer)clearInterval(this.trailTimer);}
 current(){return this.parts().find(p=>p.id===this.selected())!;}
 spread(x:number,y:number){const d=this.explosion()*.55;return `translate(${x*d} ${y*d})`;}
 followLight(){if(this.trailTimer)clearInterval(this.trailTimer);let i=0;this.selected.set(this.parts()[0].id);this.trailTimer=setInterval(()=>{i++;if(i>=this.parts().length){clearInterval(this.trailTimer);this.trailTimer=null;return;}this.selected.set(this.parts()[i].id);},900);}
 move(e:PointerEvent){if(e.buttons!==1)return;this.rotation.update(v=>Math.max(-35,Math.min(35,v+e.movementX*.25)));}
 stop(){}
}

@Component({standalone:true,selector:'app-tests',imports:[CommonModule,FormsModule],template:`
<section class="wrap page"><div class="page-head"><p class="eyebrow">Auto-évaluation</p><h1>Tests visuels indicatifs</h1><p>Deux exercices simples pour sensibiliser à la lecture et au confort visuel.</p></div>
<div class="notice"><strong>Important.</strong> Ces exercices ne mesurent pas votre acuité visuelle clinique, ne diagnostiquent aucune pathologie et ne remplacent pas un examen chez un ophtalmologiste.</div>
<div class="tabs"><button class="btn" [class.soft]="mode()!=='letters'" (click)="mode.set('letters')">Lecture de lettres</button><button class="btn" [class.soft]="mode()!=='comfort'" (click)="mode.set('comfort')">Confort visuel</button><button class="btn ghost" (click)="showHistory.set(!showHistory())">Historique</button></div>
@if(showHistory()){<article class="card"><h2>Historique</h2>@if(history().length){@for(h of history();track h.id){<p>{{h.test_type}} · {{h.result_score}}/100 · {{h.completedAt | date:'short'}}</p>}}@else{<p class="muted">Aucun résultat enregistré pour le moment.</p>}</article>}
@else if(mode()==='letters'){<article class="test-card"><p class="eyebrow">Exercice de lecture</p><div class="letters-row" [style.fontSize.rem]="letterSize()">{{currentLetters()}}</div><label>Lisibilité <input type="range" min="1.2" max="4" step=".1" [value]="letterSize()" (input)="letterSize.set(+$any($event.target).value)"></label><div class="chips"><button class="chip" (click)="answer('clear')">Je lis facilement</button><button class="chip" (click)="answer('hard')">C’est difficile</button></div><p class="muted">Ajustez la taille des caractères pour observer le confort de lecture. Cet exercice n’est pas un test d’acuité.</p><button class="btn" (click)="save('LETTER_READING',score())">Enregistrer mon ressenti</button></article>}
@else{<article class="card"><h2>Questionnaire de confort</h2><p>Au cours des derniers jours, à quelle fréquence avez-vous ressenti les situations suivantes ?</p>@for(q of questions;track q){<fieldset class="likert"><legend>{{q}}</legend><div class="chips">@for(v of levels;track v){<button type="button" class="chip" [attr.aria-pressed]="answers()[q]===v" (click)="setAnswer(q,v)">{{v}}</button>}</div></fieldset>}<button class="btn" [disabled]="answered()!==questions.length" (click)="save('COMFORT_QUESTIONNAIRE',score())">Terminer le questionnaire</button></article>}
@if(result()){<article class="result"><p class="eyebrow">Votre ressenti est enregistré</p><div class="big">{{result()}}/100</div><p>Ce score est un indicateur de questionnaire, pas une mesure médicale.</p></article>}
</section>`})
export class TestsComponent {
 readonly mode=signal<'letters'|'comfort'>('letters'); readonly letterSize=signal(2.5); readonly showHistory=signal(false); readonly result=signal<number|null>(null); readonly history=signal<any[]>([]);
 readonly letterRows=['F   P','T   O   Z','L   P   E   D','P   E   C   F   D','E   D   F   C   Z   P']; readonly letterIndex=signal(0); currentLetters(){return this.letterRows[this.letterIndex()];} readonly letterAnswers=signal<boolean[]>([]); readonly questions=['Fatigue visuelle après les écrans','Sécheresse ou irritation des yeux','Difficulté à maintenir la concentration visuelle','Maux de tête après une activité visuelle']; readonly levels=['Jamais','Rarement','Parfois','Souvent','Très souvent']; readonly answers=signal<Record<string,string>>({});
 constructor(private http:HttpClient,private auth:AuthService,private router:Router){this.loadHistory();}
 answered(){return Object.keys(this.answers()).length;}
 setAnswer(q:string,v:string){this.answers.update(a=>({...a,[q]:v}));}
 score(){if(this.mode()==='letters')return this.letterSize()>=2.5?80:55;const n=this.questions.reduce((s,q)=>s+Math.max(0,this.levels.indexOf(this.answers()[q]||'Jamais')),0);return Math.max(0,100-Math.round(n/16*100));}
 answer(v:string){this.letterAnswers.update(a=>[...a,v==='clear']);if(this.letterIndex()<this.letterRows.length-1)this.letterIndex.update(i=>i+1);else this.save('LETTER_READING',Math.round(this.letterAnswers().filter(Boolean).length/this.letterRows.length*100));}
 save(type:string,score:number){if(!this.auth.user()){this.router.navigateByUrl('/connexion');return;}this.result.set(score);this.http.post('/api/tests/attempts',{testCode:type==='LETTER_READING'?'LETTER-READING':'COMFORT-QUESTIONNAIRE',resultScore:score,interpretation:'Résultat indicatif, non diagnostique.'}).subscribe({next:()=>this.loadHistory(),error:()=>{}});}
 loadHistory(){this.http.get<any[]>('/api/tests/history').subscribe({next:v=>this.history.set(v),error:()=>this.history.set([])});}
}

@Component({standalone:true,selector:'app-login',imports:[CommonModule,ReactiveFormsModule,FormsModule],template:`
<div class="wrap page" style="max-width:560px"><div class="page-head"><p class="eyebrow">Votre compte</p><h1>{{registerMode()?'Créer un compte':'Bienvenue'}}</h1><p>Connectez-vous pour retrouver votre tableau de bord et vos tests.</p></div>
<div class="seg"><button type="button" [attr.aria-pressed]="!registerMode()" (click)="registerMode.set(false)">Connexion</button><button type="button" [attr.aria-pressed]="registerMode()" (click)="registerMode.set(true)">Inscription</button></div>
<form class="card" [formGroup]="form" (ngSubmit)="submit()">
@if(registerMode()){<div class="field"><label>Prénom</label><input formControlName="firstName" autocomplete="given-name"></div><div class="field"><label>Nom</label><input formControlName="lastName" autocomplete="family-name"></div>}
<div class="field"><label>E-mail</label><input type="email" formControlName="email" autocomplete="email"></div><div class="field"><label>Mot de passe</label><input type="password" formControlName="password" autocomplete="current-password"></div>
@if(error()){<p class="err">{{error()}}</p>}<button class="btn" [disabled]="form.invalid||auth.loading()">{{registerMode()?'Créer mon compte':'Se connecter'}}</button></form></div>`})
export class LoginComponent {
 readonly registerMode=signal(false); readonly error=signal('');
 readonly form:FormGroup;
 constructor(private fb:FormBuilder,public auth:AuthService,private router:Router){this.form=fb.group({firstName:[''],lastName:[''],email:['',[Validators.required,Validators.email]],password:['',[Validators.required,Validators.minLength(8)]]});}
 submit(){if(this.form.invalid)return;const v=this.form.getRawValue();const request=this.registerMode()?this.auth.register(v.firstName||'',v.lastName||'',v.email!,v.password!):this.auth.login(v.email!,v.password!);request.subscribe({next:()=>this.router.navigateByUrl('/tableau-de-bord'),error:()=>this.error.set('Connexion impossible. Vérifiez vos informations et réessayez.')});}
}

@Component({standalone:true,selector:'app-profile',imports:[CommonModule],template:`
<section class="wrap page" style="max-width:720px"><div class="page-head"><p class="eyebrow">Compte</p><h1>Votre profil</h1></div><article class="card">@if (auth.user(); as u){<p><strong>Prénom</strong><br>{{u.firstName}}</p><p><strong>Nom</strong><br>{{u.lastName}}</p><p><strong>E-mail</strong><br>{{u.email}}</p><p><strong>Rôle</strong><br>{{u.role==='ADMIN'?'Administrateur':'Utilisateur'}}</p>}@else{<p>Vous n’êtes pas connecté.</p>}</article></section>`})
export class ProfileComponent {constructor(public auth:AuthService){}}

@Component({standalone:true,selector:'app-admin',imports:[CommonModule,FormsModule],template:`
<section class="wrap page"><div class="page-head"><p class="eyebrow">Espace réservé</p><h1>Administration</h1><p>Gérez le catalogue et suivez les indicateurs de VisionCare.</p></div>
<div class="stats"><article class="stat"><span class="muted">Montures</span><div class="n">{{stats().glasses??'—'}}</div></article><article class="stat"><span class="muted">Marques</span><div class="n">{{stats().brands??'—'}}</div></article><article class="stat"><span class="muted">Comptes</span><div class="n">{{stats().users??'—'}}</div></article><article class="stat"><span class="muted">Tests réalisés</span><div class="n">{{stats().testAttempts??'—'}}</div></article></div>
<div class="tabs"><button class="btn" [class.soft]="tab()!=='glasses'" (click)="tab.set('glasses')">Lunettes</button><button class="btn" [class.soft]="tab()!=='brands'" (click)="tab.set('brands')">Marques</button></div>
@if(tab()==='glasses'){<article class="card"><h2>{{editingGlass()?'Modifier la monture':'Ajouter une monture'}}</h2><div class="two">
<label class="field">Nom<input [(ngModel)]="g.name"></label><label class="field">Référence<input [(ngModel)]="g.reference"></label><label class="field">Marque<select [(ngModel)]="g.brandId">@for(b of brands();track b.id){<option [ngValue]="b.id">{{b.name}}</option>}</select></label><label class="field">Prix (TND)<input type="number" min="0" step=".001" [(ngModel)]="g.priceTnd"></label>
<label class="field">Type<select [(ngModel)]="g.type"><option value="PRESCRIPTION">Vue</option><option value="SUNGLASSES">Soleil</option></select></label><label class="field">Forme<input [(ngModel)]="g.frameShape"></label><label class="field">Matière<input [(ngModel)]="g.material"></label><label class="field">Couleur<input [(ngModel)]="g.color"></label><label class="field">Style<input [(ngModel)]="g.style"></label><label class="field">Image URL<input [(ngModel)]="g.imageUrl"></label></div>
<div class="row"><button class="btn" (click)="saveGlass()">{{editingGlass()?'Enregistrer':'Ajouter'}}</button>@if(editingGlass()){<button class="btn ghost" (click)="cancelGlass()">Annuler</button>}</div></article>
<div class="table-wrap" style="margin-top:20px"><table><thead><tr><th>Monture</th><th>Référence</th><th>Prix</th><th>Type</th><th>Actions</th></tr></thead><tbody>@for(item of glasses.glasses();track item.id){<tr><td>{{item.name}}</td><td>{{item.reference}}</td><td>{{item.priceTnd}} TND</td><td>{{item.type}}</td><td><div class="row-actions"><button class="btn soft sm" (click)="editGlass(item)">Modifier</button><button class="btn danger sm" (click)="deleteGlass(item.id)">Supprimer</button></div></td></tr>}</tbody></table></div>}
@else{<article class="card"><h2>{{editingBrand()?'Modifier la marque':'Ajouter une marque'}}</h2><label class="field">Nom<input [(ngModel)]="brand.name"></label><label class="field">Pays<input [(ngModel)]="brand.country"></label><label class="field">Description<textarea [(ngModel)]="brand.description"></textarea></label><div class="row"><button class="btn" (click)="saveBrand()">{{editingBrand()?'Enregistrer':'Ajouter'}}</button>@if(editingBrand()){<button class="btn ghost" (click)="cancelBrand()">Annuler</button>}</div></article>
<div class="table-wrap" style="margin-top:20px"><table><thead><tr><th>ID</th><th>Marque</th><th>Pays</th><th>Description</th><th>Actions</th></tr></thead><tbody>@for(b of brands();track b.id){<tr><td>{{b.id}}</td><td>{{b.name}}</td><td>{{b.country}}</td><td>{{b.description}}</td><td><div class="row-actions"><button class="btn soft sm" (click)="editBrand(b)">Modifier</button><button class="btn danger sm" (click)="deleteBrand(b.id)">Supprimer</button></div></td></tr>}</tbody></table></div>}</section>`})
export class AdminComponent {
 readonly tab=signal<'glasses'|'brands'>('glasses'); readonly brands=signal<any[]>([]); readonly stats=signal<any>({});
 readonly editingGlass=signal<number|null>(null); readonly editingBrand=signal<number|null>(null);
 g:any={name:'',reference:'',brandId:1,priceTnd:120,type:'PRESCRIPTION',frameShape:'ronde',material:'acetate',color:'noir',style:'classique',imageUrl:'',available:true};
 brand:any={name:'',country:'Tunisie',description:''};
 constructor(public glasses:GlassesService,private http:HttpClient){glasses.loadAll();this.loadBrands();this.http.get<any>('/api/admin/stats').subscribe({next:v=>this.stats.set(v),error:()=>{}});}
 loadBrands(){this.http.get<any[]>('/api/brands').subscribe({next:v=>this.brands.set(v),error:()=>{}});}
 saveGlass(){const id=this.editingGlass();const req=id?this.http.put('/api/glasses/'+id,this.g):this.http.post('/api/glasses',this.g);req.subscribe({next:()=>{this.cancelGlass();this.glasses.loadAll();},error:()=>alert('Enregistrement impossible : vérifiez les champs et le rôle administrateur.')});}
 editGlass(item:any){this.editingGlass.set(item.id);this.g={brandId:item.brandId,name:item.name,reference:item.reference,description:item.description,priceTnd:item.priceTnd,type:item.type,frameShape:item.frameShape,material:item.material,color:item.color,style:item.style,imageUrl:item.imageUrl,available:item.available};}
 cancelGlass(){this.editingGlass.set(null);this.g={name:'',reference:'',brandId:1,priceTnd:120,type:'PRESCRIPTION',frameShape:'ronde',material:'acetate',color:'noir',style:'classique',imageUrl:'',available:true};}
 deleteGlass(id:number){if(confirm('Supprimer cette monture ?'))this.http.delete('/api/glasses/'+id).subscribe({next:()=>this.glasses.loadAll(),error:()=>alert('Suppression impossible.')});}
 saveBrand(){const id=this.editingBrand();const req=id?this.http.put('/api/brands/'+id,this.brand):this.http.post('/api/brands',this.brand);req.subscribe({next:()=>{this.cancelBrand();this.loadBrands();},error:()=>alert('Enregistrement impossible.')});}
 editBrand(b:any){this.editingBrand.set(b.id);this.brand={name:b.name,country:b.country,description:b.description};}
 cancelBrand(){this.editingBrand.set(null);this.brand={name:'',country:'Tunisie',description:''};}
 deleteBrand(id:number){if(confirm('Supprimer cette marque ? Les marques utilisées par des montures ne peuvent pas être supprimées.'))this.http.delete('/api/brands/'+id).subscribe({next:()=>this.loadBrands(),error:()=>alert('Suppression impossible : la marque est peut-être utilisée.')});}
}
