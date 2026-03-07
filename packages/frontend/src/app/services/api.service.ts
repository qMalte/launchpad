import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApiResponse } from '@shipkit/shared';

function getApiUrl(): string {
  if (environment.production) {
    return `${window.location.origin}/api`;
  }
  return `${environment.apiUrl}/api`;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = getApiUrl();

  constructor(private http: HttpClient) {}

  get<T>(endpoint: string): Observable<T> {
    return this.http
      .get<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, {
        withCredentials: true,
      })
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.error || 'Request failed');
          }
          return response.data as T;
        }),
        catchError(this.handleError)
      );
  }

  post<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http
      .post<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, body, {
        withCredentials: true,
      })
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.error || 'Request failed');
          }
          return response.data as T;
        }),
        catchError(this.handleError)
      );
  }

  put<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http
      .put<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, body, {
        withCredentials: true,
      })
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.error || 'Request failed');
          }
          return response.data as T;
        }),
        catchError(this.handleError)
      );
  }

  delete<T>(endpoint: string, body?: unknown): Observable<T> {
    return this.http
      .request<ApiResponse<T>>('DELETE', `${this.baseUrl}${endpoint}`, {
        body,
        withCredentials: true,
      })
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.error || 'Request failed');
          }
          return response.data as T;
        }),
        catchError(this.handleError)
      );
  }

  getRaw<T>(endpoint: string): Observable<T> {
    return this.http
      .get<T>(`${this.baseUrl}${endpoint}`, {
        withCredentials: true,
      })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else if (error.error?.error) {
      errorMessage = error.error.error;
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    console.error('API Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
