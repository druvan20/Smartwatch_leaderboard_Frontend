import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  LoginRequest,
  RegisterRequest,
  SessionInfo,
  TokenResponse,
  User,
} from '../models/auth.models';
import { AuthActions } from '../state/auth/auth.actions';

const SESSION_KEY = 'sw_session';
const USER_KEY = 'sw_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiBaseUrl = environment.apiBaseUrl;
  private readonly store = inject(Store);

  constructor(private readonly http: HttpClient) {
    this.hydrateFromStorage();
  }

  register(payload: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.apiBaseUrl}/auth/register`, payload);
  }

  login(payload: LoginRequest): Observable<SessionInfo> {
    return this.http.post<TokenResponse>(`${this.apiBaseUrl}/auth/login`, payload).pipe(
      tap((response) => {
        const session = this.toSessionInfo(response);
        this.persistSession(session, response.user);
      }),
      map((response) => this.toSessionInfo(response)),
    );
  }

  logout(): Observable<void> {
    return this.http.post<{ message: string }>(`${this.apiBaseUrl}/auth/logout`, {}).pipe(
      map(() => void 0),
      tap(() => this.clearSession()),
    );
  }

  getToken(): string | null {
    return this.getSessionId();
  }

  setToken(sessionId: string): void {
    const rawSession = localStorage.getItem(SESSION_KEY);
    if (!rawSession) {
      return;
    }
    try {
      const session = JSON.parse(rawSession) as SessionInfo;
      const updated = { ...session, sessionId };
      localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
      const rawUser = localStorage.getItem(USER_KEY);
      if (rawUser) {
        const user = JSON.parse(rawUser) as User;
        this.store.dispatch(AuthActions.setSession({ session: updated, user }));
      }
    } catch {
      this.clearSession();
    }
  }

  clearToken(): void {
    this.clearSession();
  }

  getSessionId(): string | null {
    const rawSession = localStorage.getItem(SESSION_KEY);
    if (!rawSession) {
      return null;
    }
    try {
      const session = JSON.parse(rawSession) as SessionInfo;
      return session.sessionId;
    } catch {
      return null;
    }
  }

  isAuthenticated(): boolean {
    return !!this.getSessionId();
  }

  hasRole(role: 'ROLE_ADMIN' | 'ROLE_USER'): boolean {
    const rawSession = localStorage.getItem(SESSION_KEY);
    if (!rawSession) {
      return false;
    }
    try {
      const session = JSON.parse(rawSession) as SessionInfo;
      return session.role === role;
    } catch {
      return false;
    }
  }

  updateStoredUser(user: User): void {
    const rawSession = localStorage.getItem(SESSION_KEY);
    if (!rawSession) {
      return;
    }
    try {
      const session = JSON.parse(rawSession) as SessionInfo;
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      this.store.dispatch(AuthActions.setSession({ session, user }));
    } catch {
      this.clearSession();
    }
  }

  getCurrentUser(): User | null {
    const rawUser = localStorage.getItem(USER_KEY);
    if (!rawUser) {
      return null;
    }
    try {
      return JSON.parse(rawUser) as User;
    } catch {
      return null;
    }
  }

  clearSession(): void {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(USER_KEY);
    this.store.dispatch(AuthActions.clearSession());
  }

  private persistSession(session: SessionInfo, user: User): void {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.store.dispatch(AuthActions.setSession({ session, user }));
  }

  private hydrateFromStorage(): void {
    const rawSession = localStorage.getItem(SESSION_KEY);
    const rawUser = localStorage.getItem(USER_KEY);

    if (!rawSession || !rawUser) {
      return;
    }

    try {
      const session = JSON.parse(rawSession) as SessionInfo;
      const user = JSON.parse(rawUser) as User;
      this.store.dispatch(AuthActions.setSession({ session, user }));
    } catch {
      this.clearSession();
    }
  }

  private toSessionInfo(response: TokenResponse): SessionInfo {
    return {
      sessionId: response.sessionId ?? response.accessToken,
      userId: response.user.id,
      role: response.user.role ?? 'ROLE_USER',
    };
  }
}
