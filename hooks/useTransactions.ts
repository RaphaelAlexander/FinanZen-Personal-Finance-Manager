
import { useState, useEffect } from 'react';
import { Transaction, Category, Goal } from '../types';
import { DEFAULT_CATEGORIES } from '../constants';

export const useLocalStorage = <T,>(key: string, initialValue: T) => {
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error)
{
            console.error(error);
            return initialValue;
        }
    });

    const setValue = (value: T | ((val: T) => T)) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (error) {
            console.error(error);
        }
    };

    return [storedValue, setValue] as const;
};

export const useTransactions = () => {
    const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
    const [categories, setCategories] = useLocalStorage<Category[]>('categories', DEFAULT_CATEGORIES);
    const [goals, setGoals] = useLocalStorage<Goal>('goals', { monthlySavingsGoal: 500, categorySpendingLimits: {} });

    const addTransaction = (transaction: Transaction) => {
        if (transaction.id && transactions.some(t => t.id === transaction.id)) {
            // It's an update
            setTransactions(prev => prev.map(t => t.id === transaction.id ? transaction : t));
        } else {
            // It's a new transaction
            setTransactions(prev => [...prev, { ...transaction, id: transaction.id || new Date().toISOString() }]);
        }
    };

    const deleteTransaction = (id: string) => {
        setTransactions(prev => prev.filter(t => t.id !== id));
    };

    // Add more functions to manage categories if needed
    
    return {
        transactions,
        addTransaction,
        deleteTransaction,
        categories,
        setCategories,
        goals,
        setGoals,
    };
};
