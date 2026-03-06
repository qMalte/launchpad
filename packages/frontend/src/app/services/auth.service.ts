import { Injectable, signal } from '@angular/core';
import { createAuthClient } from 'better-auth/client';
import { passkeyClient } from '@better-auth/passkey/client';
import { anonymousClient } from 'better-auth/client/plugins';
import { environment } from '../../environments/environment';

interface User {
  id: string;
  name?: string;
  email?: string;
  isAnonymous?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

function getAuthBaseUrl(): string {
  // In production, use current origin; in dev, use configured URL
  if (environment.production) {
    return `${window.location.origin}/api/auth`;
  }
  return environment.authBaseUrl;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private client = createAuthClient({
    baseURL: getAuthBaseUrl(),
    plugins: [passkeyClient(), anonymousClient()],
    fetchOptions: {
      credentials: 'include' // Important for cookie-based sessions
    }
  });

  isAuthenticated = signal(false);
  isLoading = signal(false);
  user = signal<User | null>(null);
  error = signal<string | null>(null);

  /**
   * Single method for both login and registration.
   * - Tries to login with existing passkey
   * - If no passkey found, creates anonymous user + registers new passkey
   */
  async authenticateWithPasskey(): Promise<boolean> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      // 1. Try login with existing passkey
      const { data: loginData, error: loginError } = await this.client.signIn.passkey();

      if (loginData) {
        this.isAuthenticated.set(true);
        this.user.set(loginData.user as User);
        return true;
      }

      // 2. No passkey found - Register new user
      const { data: anonData, error: anonError } = await this.client.signIn.anonymous();

      if (anonError || !anonData) {
        this.error.set('Failed to create anonymous user');
        return false;
      }

      // 3. Register passkey for the new user
      const { data: passkeyData, error: passkeyError } = await this.client.passkey.addPasskey({
        authenticatorAttachment: 'platform'
      });

      if (passkeyError || !passkeyData) {
        this.error.set('Failed to register passkey');
        return false;
      }

      this.isAuthenticated.set(true);
      this.user.set(anonData.user as User);
      return true;

    } catch (err) {
      this.error.set('Authentication failed. Please try again.');
      console.error('Authentication error:', err);
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  async logout(): Promise<void> {
    this.isLoading.set(true);
    try {
      await this.client.signOut();
      this.isAuthenticated.set(false);
      this.user.set(null);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async checkSession(): Promise<boolean> {
    try {
      const { data } = await this.client.getSession();
      if (data?.session) {
        this.isAuthenticated.set(true);
        this.user.set(data.user as User);
        return true;
      }
      this.isAuthenticated.set(false);
      this.user.set(null);
      return false;
    } catch (err) {
      this.isAuthenticated.set(false);
      this.user.set(null);
      return false;
    }
  }
}
