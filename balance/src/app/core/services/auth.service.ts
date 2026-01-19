import { inject, Injectable } from '@angular/core';
import { ILogin } from '../../shared/interfaces/auth.interface';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { IResponse } from 'src/app/shared/interfaces/response.interface';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private apiUrl = `${environment.apiUrl}/auth`;
    private http = inject(HttpClient);

    private tokenSubject = new BehaviorSubject<string | null>(
        localStorage.getItem('accessToken')
    );
    token$ = this.tokenSubject.asObservable();

    login(credentials: ILogin): Observable<IResponse> {
        return this.http.post(`${this.apiUrl}/login`, credentials)
        .pipe(
            map(res => res as IResponse),
        );
    }

    logout() {
        localStorage.removeItem('accessToken');
        this.tokenSubject.next(null);
    }

    register(credentials: ILogin) {
        return this.http.post(`${this.apiUrl}/register`, credentials);
    }

    saveToken(token: string) {
        localStorage.setItem('accessToken', token);
        this.tokenSubject.next(token);
    }

    getToken(): string | null {
        return localStorage.getItem('accessToken');
    }
}