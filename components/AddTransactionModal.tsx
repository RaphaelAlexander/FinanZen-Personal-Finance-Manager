
import React, { useState, useEffect, useCallback } from 'react';
import { Transaction, Category, Member } from '../types';
import { PAYMENT_METHODS } from '../constants';
import { suggestCategoryForDescription } from '../services/geminiService';

interface AddTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddTransaction: (transaction: Transaction) => void;
    categories: Category[];
    existingTransaction: Transaction | null;
    currentUser: Member;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ isOpen, onClose, onAddTransaction, categories, existingTransaction, currentUser }) => {
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [description, setDescription] = useState('');
    const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
    const [isSuggesting, setIsSuggesting] = useState(false);

    useEffect(() => {
        if (existingTransaction) {
            setType(existingTransaction.type);
            setAmount(String(existingTransaction.amount));
            setCategory(existingTransaction.category);
            setDate(new Date(existingTransaction.date).toISOString().split('T')[0]);
            setDescription(existingTransaction.description);
            setPaymentMethod(existingTransaction.paymentMethod);
        } else {
            setType('expense');
            setAmount('');
            setCategory(categories.length > 0 ? categories[0].name : '');
            setDate(new Date().toISOString().split('T')[0]);
            setDescription('');
            setPaymentMethod(PAYMENT_METHODS[0]);
        }
    }, [existingTransaction, categories, isOpen]);

    const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDescription(e.target.value);
    };
    
    const fetchCategorySuggestion = useCallback(async () => {
        if (description.length < 5) return;
        setIsSuggesting(true);
        try {
            const categoryNames = categories.map(c => c.name);
            const suggested = await suggestCategoryForDescription(description, categoryNames);
            if (suggested) {
                setCategory(suggested);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsSuggesting(false);
        }
    }, [description, categories]);

    useEffect(() => {
        const handler = setTimeout(() => {
            if (description && !existingTransaction) {
                fetchCategorySuggestion();
            }
        }, 1000);

        return () => clearTimeout(handler);
    }, [description, fetchCategorySuggestion, existingTransaction]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount || !category) return;

        onAddTransaction({
            id: existingTransaction ? existingTransaction.id : new Date().toISOString(),
            type,
            amount: parseFloat(amount),
            category,
            date,
            description,
            paymentMethod,
            memberId: existingTransaction ? existingTransaction.memberId : currentUser.id,
            memberName: existingTransaction ? existingTransaction.memberName : currentUser.name,
        });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={onClose}>
            <div className="relative w-full max-w-lg p-6 bg-white rounded-lg shadow-xl dark:bg-gray-800" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
                    <i data-lucide="x" className="w-6 h-6"></i>
                </button>
                <h2 className="mb-4 text-2xl font-bold">{existingTransaction ? 'Editar' : 'Adicionar'} Transação</h2>
                <form onSubmit={handleSubmit}>
                    <div className="flex mb-4 space-x-2 bg-gray-200 rounded-lg dark:bg-gray-700 p-1">
                        <button type="button" onClick={() => setType('expense')} className={`w-full py-2 text-sm rounded-md ${type === 'expense' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}>Despesa</button>
                        <button type="button" onClick={() => setType('income')} className={`w-full py-2 text-sm rounded-md ${type === 'income' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}>Renda</button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <label className="block mb-1 text-sm font-medium">Valor</label>
                            <input type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" required />
                        </div>
                         <div>
                            <label className="block mb-1 text-sm font-medium">Data</label>
                            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" required />
                        </div>
                    </div>
                    
                    <div className="mt-4">
                        <label className="block mb-1 text-sm font-medium">Descrição</label>
                        <input type="text" value={description} onChange={handleDescriptionChange} placeholder="Ex: Café com amigos" className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" required />
                    </div>

                    <div className="grid grid-cols-1 gap-4 mt-4 md:grid-cols-2">
                         <div>
                            <label className="flex items-center mb-1 text-sm font-medium">
                                Categoria 
                                {isSuggesting && <div className="w-4 h-4 ml-2 border-2 border-blue-500 rounded-full border-t-transparent animate-spin"></div>}
                            </label>
                            <select value={category} onChange={e => setCategory(e.target.value)} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" required>
                                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block mb-1 text-sm font-medium">Método de Pagamento</label>
                            <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" required>
                                {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end mt-6 space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md dark:text-gray-200 dark:bg-gray-600">Cancelar</button>
                        <button type="submit" className="px-4 py-2 text-white bg-blue-600 rounded-md">{existingTransaction ? 'Salvar' : 'Adicionar'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
