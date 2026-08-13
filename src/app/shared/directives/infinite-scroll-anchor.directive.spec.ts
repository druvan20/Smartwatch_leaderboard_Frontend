import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InfiniteScrollAnchorDirective } from './infinite-scroll-anchor.directive';

@Component({
  standalone: true,
  imports: [InfiniteScrollAnchorDirective],
  template: `<div appInfiniteScrollAnchor (scrolled)="onScroll()"></div>`,
})
class HostComponent {
  readonly hits = signal(0);
  onScroll(): void {
    this.hits.update((n) => n + 1);
  }
}

describe('InfiniteScrollAnchorDirective', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('creates host with anchor', () => {
    expect(fixture.nativeElement.querySelector('[appInfiniteScrollAnchor]')).toBeTruthy();
  });
});
