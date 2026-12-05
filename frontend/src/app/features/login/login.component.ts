import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { TrustedHtmlPipe } from '../../shared/pipes/trusted-html.pipe';
import { I } from '../../shared/visual';

/** Model's login card. Real accounts: the role is decided by the server, never chosen in the form. */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, TrustedHtmlPipe],
  template: `
  <div class="wrap page" style="max-width:520px"><div class="page-head"><h1 style="font-size:2.6rem">{{ register() ? 'Inscription' : 'Connexion' }}</h1><p>Connectez-vous ou créez un compte pour retrouver vos tests et vos préférences.</p></div>
  <form class="card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
    <div class="field"><span class="label" id="rl">Compte</span><div class="seg" role="group" aria-labelledby="rl"><button type="button" [attr.aria-pressed]="!register()" (click)="register.set(false)">J’ai un compte</button><button type="button" [attr.aria-pressed]="register()" (click)="register.set(true)">Créer un compte</button></div></div>
    @if (register()) {
      <div class="field"><label for="fn">Prénom</label><input id="fn" type="text" autocomplete="given-name" formControlName="firstName"><span class="err">{{ submitted() && !form.value.firstName?.trim() ? 'Indiquez votre prénom.' : '' }}</span></div>
      <div class="field"><label for="ln">Nom</label><input id="ln" type="text" autocomplete="family-name" formControlName="lastName"><span class="err">{{ submitted() && !form.value.lastName?.trim() ? 'Indiquez votre nom.' : '' }}</span></div>
    }
    <div class="field"><label for="em">E-mail</label><input id="em" type="email" autocomplete="email" aria-describedby="e2" formControlName="email"><span class="err" id="e2">{{ submitted() && form.controls.email.invalid ? 'Saisissez une adresse valide, par exemple nom@exemple.com.' : '' }}</span></div>
    <div class="field"><label for="pw">Mot de passe</label><input id="pw" type="password" [attr.autocomplete]="register() ? 'new-password' : 'current-password'" aria-describedby="e3" formControlName="password"><span class="err" id="e3">{{ submitted() && form.controls.password.invalid ? 'Au moins 8 caractères.' : '' }}</span></div>
    @if (error()) {<p class="err" role="alert">{{ error() }}</p>}
    <button class="btn" type="submit" [disabled]="auth.loading()">{{ register() ? 'Créer mon compte' : 'Se connecter' }} <span style="display:contents" [innerHTML]="arrow | trustedHtml"></span></button>
  </form></div>`,
})
export class LoginComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly arrow = I.arrow;
  readonly register = signal(false);
  readonly submitted = signal(false);
  readonly error = signal('');
  readonly form = inject(FormBuilder).nonNullable.group({
    firstName: [''], lastName: [''],
    email: ['', [Validators.required, Validators.pattern(/^\S+@\S+\.\S+$/)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });
  submit(): void {
    this.submitted.set(true); this.error.set('');
    const v = this.form.getRawValue();
    if (this.form.invalid || (this.register() && (!v.firstName.trim() || !v.lastName.trim()))) return;
    const req = this.register() ? this.auth.register(v.firstName.trim(), v.lastName.trim(), v.email.trim(), v.password) : this.auth.login(v.email.trim(), v.password);
    req.subscribe({
      next: u => { this.toast.show(`Bienvenue, ${u.firstName}.`); this.router.navigateByUrl('/tableau-de-bord'); },
      error: e => this.error.set(e?.status === 409 ? 'Cette adresse e-mail est déjà utilisée.' : 'Connexion impossible. Vérifiez vos informations et réessayez.'),
    });
  }
}
