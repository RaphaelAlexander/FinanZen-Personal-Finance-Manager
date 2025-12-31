
import React, { useEffect, useMemo, useState } from 'react';
import { Transaction } from '../types';

interface TransactionListProps {
    transactions: Transaction[];
    onDelete: (id: string) => void;
    onEdit: (transaction: Transaction) => void;
    viewMode: 'personal' | 'family';
}

const TransactionRow: React.FC<{ transaction: Transaction; onDelete: (id: string) => void; onEdit: (transaction: Transaction) => void; viewMode: 'personal' | 'family'; }> = ({ transaction, onDelete, onEdit, viewMode }) => {
    const isIncome = transaction.type === 'income';
    
    useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, []);
    
    return (
        <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700">
            <td className="px-4 py-3">
                <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-3 ${isIncome ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <div>
                        <p className="font-semibold">{transaction.description}</p>
                        <div className="flex items-center space-x-2">
                           <p className="text-xs text-gray-500">{transaction.category}</p>
                           {viewMode === 'family' && (
                                <>
                                 <span className="text-xs text-gray-400 dark:text-gray-500">&bull;</span>
                                 <p className="text-xs text-blue-500 font-medium">{transaction.memberName}</p>
                                </>
                           )}
                        </div>
                    </div>
                </div>
            </td>
            <td className={`px-4 py-3 font-medium ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
                {isIncome ? '+' : '-'} {transaction.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </td>
            <td className="hidden px-4 py-3 text-gray-600 md:table-cell dark:text-gray-400">{new Date(transaction.date).toLocaleDateString('pt-BR')}</td>
            <td className="hidden px-4 py-3 text-gray-600 lg:table-cell dark:text-gray-400">{transaction.paymentMethod}</td>
            <td className="px-4 py-3">
                <div className="flex items-center space-x-2">
                    <button onClick={() => onEdit(transaction)} className="p-1 text-gray-500 rounded hover:bg-gray-200 dark:hover:bg-gray-600">
                        <i data-lucide="edit-2" className="w-4 h-4"></i>
                    </button>
                    <button onClick={() => onDelete(transaction.id)} className="p-1 text-red-500 rounded hover:bg-red-100 dark:hover:bg-red-900/50">
                        <i data-lucide="trash-2" className="w-4 h-4"></i>
                    </button>
                </div>
            </td>
        </tr>
    );
};


export const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete, onEdit, viewMode }) => {
    const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
    
    const sortedTransactions = useMemo(() => {
        return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [transactions]);
    
    const filteredTransactions = useMemo(() => {
       if (filter === 'all') return sortedTransactions;
       return sortedTransactions.filter(t => t.type === filter);
    }, [sortedTransactions, filter]);

    return (
        <div className="p-4 bg-white rounded-lg shadow-md dark:bg-gray-800">
            <div className="flex flex-col justify-between mb-4 sm:flex-row sm:items-center">
                <h2 className="mb-2 text-xl font-semibold text-gray-700 sm:mb-0 dark:text-gray-300">Transações Recentes</h2>
                 <div className="flex space-x-1 bg-gray-200 rounded-lg dark:bg-gray-700 p-1">
                    <button onClick={() => setFilter('all')} className={`px-3 py-1 text-sm rounded-md ${filter === 'all' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}>Todas</button>
                    <button onClick={() => setFilter('income')} className={`px-3 py-1 text-sm rounded-md ${filter === 'income' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}>Rendas</button>
                    <button onClick={() => setFilter('expense')} className={`px-3 py-1 text-sm rounded-md ${filter === 'expense' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}>Despesas</button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-4 py-3">Descrição</th>
                            <th scope="col" className="px-4 py-3">Valor</th>
                            <th scope="col" className="hidden px-4 py-3 md:table-cell">Data</th>
                             <th scope="col" className="hidden px-4 py-3 lg:table-cell">Pagamento</th>
                            <th scope="col" className="px-4 py-3">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTransactions.length > 0 ? (
                            filteredTransactions.map(t => <TransactionRow key={t.id} transaction={t} onDelete={onDelete} onEdit={onEdit} viewMode={viewMode}/>)
                        ) : (
                            <tr>
                                <td colSpan={5} className="py-8 text-center text-gray-500">Nenhuma transação ainda.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
