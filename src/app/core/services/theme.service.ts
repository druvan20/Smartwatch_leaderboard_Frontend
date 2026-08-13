import { Injectable, signal } from '@angular/core';

const THEME_KEY = 'sw_theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly isDark = signal(this.readInitialTheme());

  constructor() {
    this.applyTheme(this.isDark());
  }

  toggle(): void {
    const next = !this.isDark();
    this.isDark.set(next);
    localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
    this.applyTheme(next);
  }

  setDark(dark: boolean): void {
    this.isDark.set(dark);
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    this.applyTheme(dark);
  }

  private readInitialTheme(): boolean {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark') {
      return true;
    }
    if (stored === 'light') {
      return false;
    }
    return false;
  }

  private applyTheme(dark: boolean): void {
    const themeClass = dark ? 'theme-dark' : 'theme-light';
    const root = document.documentElement;
    const body = document.body;

    root.classList.remove('theme-light', 'theme-dark');
    body.classList.remove('theme-light', 'theme-dark');
    root.classList.add(themeClass);
    body.classList.add(themeClass);
    root.style.colorScheme = dark ? 'dark' : 'light';
  }
}
