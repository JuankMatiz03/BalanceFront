import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IDebt } from 'src/app/shared/interfaces/debt.interface';
import { DebtStatus } from 'src/app/shared/enums/debt.enum';
import { DebtService } from 'src/app/core/services/debt.service';
import { map, Subject, takeUntil } from 'rxjs';
import { NotificationService } from 'src/app/core/services/notification.service';
import { MatDialog } from '@angular/material/dialog';
import { DebtForm } from 'src/app/shared/components/debt-form/debt-form';
import { AuthService } from 'src/app/core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, 
    MatTableModule, 
    MatButtonModule, 
    MatIconModule, 
    MatCardModule, 
    MatSelectModule, 
    MatTooltipModule
  ],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class Home implements OnInit {
  private readonly $unsubscribe = new Subject<void>();
  private authService = inject(AuthService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  
  displayedColumns: string[] = ['description', 'amount', 'status', 'actions'];
  dataSource = new MatTableDataSource<Partial<IDebt>>([]);
  debtService = inject(DebtService)
  toast = inject(NotificationService);
  data: Partial<IDebt>[] = [];

  ngOnInit() {
    this.fetchList();
  }

  fetchList() {
    this.debtService.getList()
    .pipe(
      takeUntil(this.$unsubscribe), 
      map((res: any) => { 
        return res.map((debt: any) => ({
          ...debt,
          status: debt.status === 'PAID' ? 'Pago' : 
            debt.status === 'PENDING' ? 'Pendiente' : 'Cancelado'
        }));
      })
    )
    .subscribe({
      next: result => {
        this.data = result;
        this.dataSource.data = result;
      },
      error: err => {
        this.toast.showError(err.error.message)
        console.error(err)
      }
    })
  }

  applyFilter(status: string) {
    if (status === 'all') {
      this.dataSource.data = this.data;
    } else {
      this.dataSource.data = this.data.filter(d => d.status === status);
    }
  }

  onLogout(): void {
    this.authService.logout(); 
    this.toast.showSuccess("Sesión cerrada correctamente");
    this.router.navigate(['/login']);
  }

  openDebtDialog(debt?: Partial<IDebt>, isReadOnly: boolean = false) {
    const dialogRef = this.dialog.open(DebtForm, {
      width: '400px',
      data: { ...debt, isReadOnly },
      disableClose: true
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe(result => {
      if (result && !isReadOnly) {
        if (debt) {
          this.updateDebt(debt.id ?? '', result);
          console.log("editar", debt.id,result);
        } else {
          this.createNewDebt(result);
          console.log("crear", result);
        }
      }
    });
  }

  view(debt: IDebt) {
    this.openDebtDialog(debt, true);
  }

  updateDebt(id: string, debt: any) {
    const sts =
      debt.status === 'Pago' ? 'PAID' :
      debt.status === 'Pendiente' ? 'PENDING' : 'CANCELLED';

    const payload = {
      ...debt,
      status: sts
    };

    this.debtService.update(id, payload)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (_) => {
          const index = this.data.findIndex(d => d.id === id);

          if (index !== -1) {
            this.data[index] = {
              ...this.data[index],
              ...debt
            };
          }

          this.dataSource.data = [...this.data];

          this.toast.showSuccess('Deuda actualizada correctamente');
        },
        error: () => {
          this.toast.showError('Error al actualizar la deuda');
        }
      });
  }

  createNewDebt(debt: any) {
    const sts = debt?.status === 'Pago' ? 'PAID' : (
      debt.status === 'Pendiente' ? 'PENDING' : 'CANCELLED'
    );
    const payload = {
      ...debt,
      status: sts
    };

    this.debtService.create(payload)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (result) => {
          console.log("result", result)
          debt.id = result.id
          this.data = [...this.data, debt];
          this.dataSource.data = [...this.data];
          this.toast.showSuccess("Deuda creada correctamente");
        },
        error: (_) => {
          this.toast.showError("Error al crear la deuda");
        }
      });
  }

  addDebt() {  
    this.openDebtDialog();
  }

  edit(debt: IDebt) { 
    this.openDebtDialog(debt);
  }

  pay(debt: any) { 
    this.debtService.pay(debt.id)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (_) => {
          const index = this.data.findIndex(d => d.id === debt.id);

          const newOBJ = {
            ...debt,
            status: 'Pago'
          }

          if (index !== -1) {
            this.data[index] = {
              ...this.data[index],
              ...newOBJ
            };
          }

          this.dataSource.data = [...this.data];

          this.toast.showSuccess('Deuda pagada correctamente');
        },
        error: () => {
          this.toast.showError('Error al pagar la deuda');
        }
      });
  }

  deleteDebt(debt: IDebt) {
    this.debtService.delete(debt.id)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: () => {
          this.data = this.data.filter(d => d.id !== debt.id);
          this.dataSource.data = [...this.data];
          this.toast.showSuccess('Deuda eliminada correctamente');
        },
        error: () => {
          this.toast.showError('Error al eliminar la deuda');
        }
      });
  }


  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }
}