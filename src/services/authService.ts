import { User, UserRole } from '../data/types';
import { campusDataService } from './campusDataService';

const SESSION_KEY = 'campusnav_auth_session_v2';
const REMEMBER_KEY = 'campusnav_remember_me_v2';

export interface AuthSession {
  user: User;
  token: string;
  loginTime: number;
}

class AuthService {
  private currentSession: AuthSession | null = null;

  constructor() {
    this.currentSession = this.loadSession();
  }

  private loadSession(): AuthSession | null {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to parse auth session from localStorage:', e);
    }
    return null;
  }

  public getSession(): AuthSession | null {
    return this.currentSession;
  }

  public getUser(): User | null {
    return this.currentSession?.user || null;
  }

  public isAuthenticated(): boolean {
    return Boolean(this.currentSession);
  }

  public hasRole(role: UserRole): boolean {
    return this.currentSession?.user.role === role;
  }

  public async login(
    email: string,
    roleExpected: UserRole,
    rememberMe: boolean = true
  ): Promise<{ success: boolean; user?: User; error?: string }> {
    // In mock/seed mode: match against seedUsers
    const config = campusDataService.getConfig();
    const cleanEmail = email.trim().toLowerCase();
    const matchedUser = config.seedUsers.find(
      (u) => u.email.toLowerCase() === cleanEmail
    );

    if (!matchedUser) {
      return {
        success: false,
        error: `No account found with email ${email}. Please use demo credentials displayed below.`,
      };
    }

    if (matchedUser.role !== roleExpected && matchedUser.role !== 'admin') {
      return {
        success: false,
        error: `This account is registered as a ${matchedUser.role}. Please log in via the /${matchedUser.role}/login portal.`,
      };
    }

    const session: AuthSession = {
      user: matchedUser,
      token: `mock_jwt_token_${Date.now()}_${matchedUser.id}`,
      loginTime: Date.now(),
    };

    this.currentSession = session;
    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      localStorage.setItem(REMEMBER_KEY, cleanEmail);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    return { success: true, user: matchedUser };
  }

  public logout(): void {
    this.currentSession = null;
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  }

  public getRememberedEmail(): string | null {
    return localStorage.getItem(REMEMBER_KEY);
  }

  public updateUserProfile(updated: Partial<User>): User | null {
    if (!this.currentSession) return null;
    const newUser: User = { ...this.currentSession.user, ...updated };
    this.currentSession.user = newUser;
    localStorage.setItem(SESSION_KEY, JSON.stringify(this.currentSession));
    return newUser;
  }
}

export const authService = new AuthService();
