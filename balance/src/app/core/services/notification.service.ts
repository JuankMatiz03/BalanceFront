import { inject, Injectable } from "@angular/core";
import { MatSnackBar } from "@angular/material/snack-bar";

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private snackBar = inject(MatSnackBar);

  showError(msg: string) {
    this.snackBar.open(msg, 'X', { duration: 5000, panelClass: ['error-snackbar'] });
  }

  showSuccess(msg: string) {
    this.snackBar.open(msg, 'OK', { duration: 3000, panelClass: ['success-snackbar'] });
  }
}