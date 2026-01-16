import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('../app/features/auth/login/login').then(
            m => m.Login
        )
    },
    {
        path: 'register',
        loadComponent: () => import(
            '../app/features/auth/register/register'
        ).then(m => m.Register)
    },
    {
        path: 'home',
        loadComponent: () => import('../app/features/home/home').then(m => m.Home)
    },
    { path: '', redirectTo: '/login', pathMatch: 'full' }
];