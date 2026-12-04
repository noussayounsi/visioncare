import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { GlassesService } from '../../core/services/glasses.service';
import { RecommendationComponent } from './recommendation.component';

describe('RecommendationComponent', () => {
  let fixture: ComponentFixture<RecommendationComponent>;
  const glassesServiceMock = {
    glasses: () => [],
    loadAll: () => undefined,
    loading: () => false,
    error: () => null,
    findById: () => of({}),
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecommendationComponent],
      providers: [
        provideRouter([]),
        { provide: GlassesService, useValue: glassesServiceMock },
        { provide: HttpClient, useValue: { post: () => of([]) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(RecommendationComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });
  it('should create the recommendation screen', () => expect(fixture.componentInstance).toBeTruthy());
  it('should reject a budget outside the supported range', () => {
    fixture.componentInstance.form.controls.budget.setValue(6000);
    expect(fixture.componentInstance.form.controls.budget.hasError('budgetRange')).toBe(true);
  });
});
