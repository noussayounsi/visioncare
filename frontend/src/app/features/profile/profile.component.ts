import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { TestHistoryService } from '../../core/services/test-history.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  template: `
  <div class="wrap page" style="max-width:620px"><div class="page-head"><h1 style="font-size:2.6rem">Votre profil</h1></div>
  <form class="card" [formGroup]="form" (ngSubmit)="save()">
    <div class="field"><label for="a">Prénom</label><input id="a" type="text" formControlName="firstName"></div>
    <div class="field"><label for="b">Nom</label><input id="b" type="text" formControlName="lastName"></div>
    <div class="field"><label for="c">E-mail</label><input id="c" type="email" formControlName="email">@if (form.controls.email.invalid) {<span class="err">Saisissez une adresse valide, par exemple nom&#64;exemple.com.</span>}</div>
    <div class="field"><label for="d">Année de naissance</label><input id="d" type="number" min="1900" max="2100" formControlName="birthYear"></div>
    <p class="muted">Rôle : <strong>{{ auth.user()?.role === 'ADMIN' ? 'Administrateur' : 'Utilisateur' }}</strong></p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="submit">Enregistrer</button><button class="btn ghost" type="button" (click)="wipe()">Effacer mes résultats de tests</button></div>
  </form></div>`,
})
export class ProfileComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly tests = inject(TestHistoryService);
  private readonly toast = inject(ToastService);
  private readonly u = this.auth.user();
  readonly form = inject(FormBuilder).nonNullable.group({
    firstName: [this.u?.firstName ?? ''], lastName: [this.u?.lastName ?? ''],
    email: [this.u?.email ?? '', [Validators.required, Validators.email]],
    birthYear: [this.u?.birthYear ? String(this.u.birthYear) : '', [Validators.min(1900), Validators.max(2100)]],
  });
  save(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.auth.updateProfile({ firstName: v.firstName.trim() || this.u?.firstName || '', lastName: v.lastName.trim(), email: v.email.trim(), birthYear: v.birthYear ? Number(v.birthYear) : null })
      .subscribe({ next: () => this.toast.show('Enregistré'), error: e => this.toast.show(e?.status === 409 ? 'Cette adresse e-mail est déjà utilisée.' : 'Enregistrement impossible. Réessayez.') });
  }
  ngOnInit(): void { this.tests.load(); }
  wipe(): void { this.tests.clear('Résultats supprimés'); }
}
