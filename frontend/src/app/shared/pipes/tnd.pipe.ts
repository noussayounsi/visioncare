import { Pipe, PipeTransform } from '@angular/core';
@Pipe({ name: 'tnd' })
export class TndPipe implements PipeTransform { transform(value: number | null | undefined): string { if (value === null || value === undefined) return '—'; return new Intl.NumberFormat('fr-TN', { style: 'currency', currency: 'TND', minimumFractionDigits: 3 }).format(value); } }
