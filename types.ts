
export interface Transaction {
    id: string;
    type: 'income' | 'expense';
    amount: number;
    category: string;
    date: string; // ISO string
    description: string;
    paymentMethod: string;
    memberId: string;
    memberName: string;
}

export interface Category {
    id: string;
    name: string;
    icon: string; // lucide icon name
}

export interface Goal {
    monthlySavingsGoal: number;
    categorySpendingLimits: Record<string, number>;
}

export interface FinancialInsight {
    overBudgetCategory: string | null;
    unusualSpendingPattern: string | null;
    savingsRisk: boolean;
    financialTip: string;
    proactiveAlert: string | null;
}

export interface Member {
    id: string;
    name: string;
    role: 'admin' | 'member';
}

export interface Family {
    members: Member[];
    sharedCategoryBudgets: Record<string, number>;
}


// This is a global declaration to extend the Window interface
declare global {
    interface Window {
        lucide: any;
    }
}
