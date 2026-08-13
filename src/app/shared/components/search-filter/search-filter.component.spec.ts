import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { SearchFilterComponent } from './search-filter.component';

describe('SearchFilterComponent', () => {
  let fixture: ComponentFixture<SearchFilterComponent>;
  let emitted = '';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchFilterComponent, ReactiveFormsModule, NoopAnimationsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchFilterComponent);
    fixture.componentInstance.registerOnChange((v) => {
      emitted = v;
    });
    fixture.detectChanges();
  });

  it('registers change handler and renders search input', () => {
    expect(fixture.nativeElement.querySelector('input')).toBeTruthy();
    fixture.componentInstance.registerOnTouched(() => undefined);
    fixture.componentInstance.setDisabledState(true);
    expect(fixture.componentInstance.disabled).toBe(true);
  });

  it('writes external values into the input', () => {
    fixture.componentInstance.writeValue('steps');
    expect(fixture.nativeElement.querySelector('input')?.value).toBe('steps');
  });
});
