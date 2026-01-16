import { inject, Injectable } from '@angular/core';
import { ILogin } from '../../shared/interfaces/auth.interface';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private apiUrl = `${environment.apiUrl}/auth`;
    private http = inject(HttpClient);

    private userSubject = new BehaviorSubject<any>(null);
    user$ = this.userSubject.asObservable(); 

    login(credentials: ILogin): Observable<any> {
        const user = { name: 'Usuario Pro', role: 'Admin' };
        this.userSubject.next(user);
        return this.http.post(`${this.apiUrl}/login`, credentials);
    }

    logout() {
        this.userSubject.next(null);
    }
}