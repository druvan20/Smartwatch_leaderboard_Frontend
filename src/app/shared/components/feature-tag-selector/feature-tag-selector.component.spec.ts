import { ListboxValueChangeEvent } from '@angular/cdk/listbox';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FeatureTagSelectorComponent } from './feature-tag-selector.component';

function listboxChange(value: string[]): ListboxValueChangeEvent<string> {
  return { value } as unknown as ListboxValueChangeEvent<string>;
}

describe('FeatureTagSelectorComponent', () => {
  let fixture: ComponentFixture<FeatureTagSelectorComponent>;
  let component: FeatureTagSelectorComponent;
  let onChange: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeatureTagSelectorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeatureTagSelectorComponent);
    component = fixture.componentInstance;
    onChange = jasmine.createSpy();
    component.registerOnChange(onChange);
    fixture.detectChanges();
  });

  it('writes and emits selected tags via CDK listbox', () => {
    component.writeValue(['STEPS', 'HRM']);
    fixture.detectChanges();
    expect(component.isSelected('STEPS')).toBe(true);

    component.onListboxChange(listboxChange(['STEPS']));
    expect(onChange).toHaveBeenCalledWith(['STEPS']);
  });

  it('respects disabled state', () => {
    component.setDisabledState(true);
    component.onListboxChange(listboxChange(['GPS']));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('exposes selected values for the listbox', () => {
    component.writeValue(['STEPS', 'GPS']);
    expect(component.selectedValues).toEqual(jasmine.arrayContaining(['STEPS', 'GPS']));
  });
});
