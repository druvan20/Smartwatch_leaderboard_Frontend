import { FeatureTagBadgeComponent } from './feature-tag-badge.component';

describe('FeatureTagBadgeComponent', () => {
  it('maps scope and status variants to css classes', () => {
    const component = new FeatureTagBadgeComponent();
    component.label = 'GLOBAL';
    component.variant = 'GLOBAL';
    expect(component.cssClass).toBe('scope-global');

    component.variant = 'status-active';
    expect(component.cssClass).toBe('status-active');

    component.variant = 'REGIONAL';
    expect(component.cssClass).toBe('scope-regional');

    component.variant = 'FRIENDLY';
    expect(component.cssClass).toBe('scope-friendly');

    component.variant = 'status-closed';
    expect(component.cssClass).toBe('status-closed');

    component.variant = 'tag';
    expect(component.cssClass).toBe('tag-default');
  });
});
