import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    document.body.className = '';
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  it('toggles dark mode', () => {
    const initial = service.isDark();
    service.toggle();
    expect(service.isDark()).toBe(!initial);
  });

  it('persists dark theme selection', () => {
    service.setDark(true);
    expect(localStorage.getItem('sw_theme')).toBe('dark');
    expect(document.documentElement.classList.contains('theme-dark')).toBe(true);
    expect(document.body.classList.contains('theme-dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('clears dark theme', () => {
    service.setDark(false);
    expect(service.isDark()).toBe(false);
    expect(localStorage.getItem('sw_theme')).toBe('light');
  });

  it('reads light theme from storage', () => {
    localStorage.setItem('sw_theme', 'light');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const lightService = TestBed.inject(ThemeService);
    expect(lightService.isDark()).toBe(false);
  });
});
