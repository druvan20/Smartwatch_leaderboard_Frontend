import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { PlaceholderPageComponent } from './placeholder-page.component';

describe('PlaceholderPageComponent', () => {
  it('uses route data when provided', async () => {
    await TestBed.configureTestingModule({
      imports: [PlaceholderPageComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { data: { title: 'Tasks', subtitle: 'Soon' } } },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(PlaceholderPageComponent);
    expect(fixture.componentInstance.title).toBe('Tasks');
    expect(fixture.componentInstance.subtitle).toBe('Soon');
  });

  it('falls back to default copy', async () => {
    await TestBed.configureTestingModule({
      imports: [PlaceholderPageComponent],
      providers: [{ provide: ActivatedRoute, useValue: { snapshot: { data: {} } } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(PlaceholderPageComponent);
    expect(fixture.componentInstance.title).toBe('Coming Soon');
  });
});
