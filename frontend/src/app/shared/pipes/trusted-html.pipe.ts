import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Angular's sanitizer strips <svg>. Use this pipe ONLY on markup built by our own code
 * (icons, frameSvg) where every user value has been escaped with esc().
 */
@Pipe({ name: 'trustedHtml' })
export class TrustedHtmlPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);
  transform(html: string): SafeHtml { return this.sanitizer.bypassSecurityTrustHtml(html); }
}
