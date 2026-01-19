import { DebtStatus } from "../enums/debt.enum";

export interface IDebt {
    id: string;
    description: string;
    amount: number;
    status: string;
    createdAt: string;
    updatedAt: string;
    userId: string;
}



