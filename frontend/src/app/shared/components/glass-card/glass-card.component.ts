import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Glasses } from '../../../core/models/glasses.model';
import { TndPipe } from '../../pipes/tnd.pipe';
@Component({ selector: 'app-glass-card', imports: [RouterLink, TndPipe], templateUrl: './glass-card.component.html', styleUrl: './glass-card.component.scss' })
export class GlassCardComponent { @Input({ required: true }) glass!: Glasses; @Output() readonly selected = new EventEmitter<Glasses>(); }
