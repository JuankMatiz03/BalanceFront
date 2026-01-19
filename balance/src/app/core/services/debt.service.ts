import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { IDebt } from 'src/app/shared/interfaces/debt.interface';

@Injectable({ providedIn: 'root' })
export class DebtService {
    private apiUrl = `${environment.apiUrl}/debt/`;
    private http = inject(HttpClient);

    private userSubject = new BehaviorSubject<string | null>(null);
    user$ = this.userSubject.asObservable(); 

    create(data: Partial<IDebt>): Observable<IDebt> {
        return this.http.post(this.apiUrl, data)
            .pipe(
                map(res => res as IDebt),
            );
    }

    update(id: string, data: Partial<IDebt>): Observable<any> {
        return this.http.put(`${this.apiUrl}${id}`, data);
    }

    getList(): Observable<Partial<IDebt>[]> {
        return this.http.get(this.apiUrl)
            .pipe(
                map(res => res as Partial<IDebt>[]),
            );
    }

    pay(id: string): Observable<any> {
        const body = {
            "status": "PAID"
        };
        return this.http.post(`${this.apiUrl}${id}/pay`, body)
            .pipe(
                map(res => res),
            );
    }

    delete(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}${id}`)
            .pipe(
                map(res => res),
            );
    }
}