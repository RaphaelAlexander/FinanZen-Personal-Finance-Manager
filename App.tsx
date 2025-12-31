
import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { SummaryCard } from './components/SummaryCard';
import { CategoryPieChart } from './components/CategoryPieChart';
import { TransactionList } from './components/TransactionList';
import { AddTransactionModal } from './components/AddTransactionModal';
import { useTransactions } from './hooks/useTransactions';
import { generateFinancialAnalysis, generateFamilyFinancialAnalysis } from './services/geminiService';
import { FinancialInsight, Transaction, Goal, Family } from './types';
import { Alerts } from './components/Alerts';
import { MonthlyBarChart } from './components/MonthlyBarChart';
import { GoalsModal } from './components/GoalsModal';
import { FamilyModal } from './components/FamilyModal';
import { exportToCSV } from './services/exportService';
import { useFamily } from './hooks/useFamily';
import { CURRENT_USER } from './constants';

const App: React.FC = () => {
    const {
        transactions,
        addTransaction,
        deleteTransaction,
        categories,
        goals,
        setGoals
    } = useTransactions();

    const { family, addMember, updateSharedBudgets } = useFamily();

    const [viewMode, setViewMode] = useState<'personal' | 'family'>('personal');
    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [isGoalsModalOpen, setGoalsModalOpen] = useState(false);
    const [isFamilyModalOpen, setFamilyModalOpen] = useState(false);
    const [insights, setInsights] = useState<FinancialInsight | null>(null);
    const [isLoadingInsights, setIsLoadingInsights] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

    const handleAddTransaction = (transaction: Transaction) => {
        addTransaction(transaction);
    };

    const handleDeleteTransaction = (id: string) => {
        deleteTransaction(id);
    };

    const handleEditTransaction = (transaction: Transaction) => {
        setSelectedTransaction(transaction);
        setAddModalOpen(true);
    };
    
    const getInsights = async () => {
        setIsLoadingInsights(true);
        setInsights(null);
        try {
            let result;
            if (viewMode === 'personal') {
                 const personalTransactions = transactions.filter(t => t.memberId === CURRENT_USER.id);
                 result = await generateFinancialAnalysis(personalTransactions, goals);
            } else {
                 result = await generateFamilyFinancialAnalysis(transactions, family);
            }
            setInsights(result);
        } catch (error) {
            console.error("Error fetching financial insights:", error);
        } finally {
            setIsLoadingInsights(false);
        }
    };
    
    const displayedTransactions = useMemo(() => {
        return viewMode === 'personal'
            ? transactions.filter(t => t.memberId === CURRENT_USER.id)
            : transactions;
    }, [viewMode, transactions]);

    const summary = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const monthlyTransactions = displayedTransactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
        });

        const income = monthlyTransactions
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + t.amount, 0);

        const expenses = monthlyTransactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0);

        const balance = income - expenses;

        return { income, expenses, balance };
    }, [displayedTransactions]);


    useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, [isAddModalOpen, isGoalsModalOpen, isFamilyModalOpen, insights, viewMode]);
    
    useEffect(() => {
        setInsights(null); // Clear insights when view mode changes
    }, [viewMode]);

    return (
        <div className="min-h-screen text-gray-800 bg-gray-50 dark:bg-gray-900 dark:text-gray-200 font-sans">
            <Header 
                onExport={() => exportToCSV(displayedTransactions, 'transactions.csv')}
                viewMode={viewMode}
                setViewMode={setViewMode}
                onManageFamily={() => setFamilyModalOpen(true)}
            />
            <main className="container p-4 mx-auto md:p-6 lg:p-8">
                <div className="grid grid-cols-1 gap-6 mb-6 md:grid-cols-3">
                    <SummaryCard title="Renda Mensal" amount={summary.income} icon="arrow-up-circle" color="text-green-500" />
                    <SummaryCard title="Despesas Mensais" amount={summary.expenses} icon="arrow-down-circle" color="text-red-500" />
                    <SummaryCard title="Saldo Atual" amount={summary.balance} icon="bar-chart-2" color={summary.balance >= 0 ? 'text-blue-500' : 'text-red-500'} />
                </div>

                <div className="mb-6">
                    <Alerts insights={insights} onGenerate={getInsights} isLoading={isLoadingInsights} viewMode={viewMode} />
                </div>
                
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                    <div className="p-4 bg-white rounded-lg shadow-md lg:col-span-3 dark:bg-gray-800">
                        <h2 className="mb-4 text-xl font-semibold text-gray-700 dark:text-gray-300">Comparativo Mensal</h2>
                        <MonthlyBarChart transactions={displayedTransactions} />
                    </div>
                    <div className="p-4 bg-white rounded-lg shadow-md lg:col-span-2 dark:bg-gray-800">
                        <h2 className="mb-4 text-xl font-semibold text-gray-700 dark:text-gray-300">Distribuição de Despesas</h2>
                        <CategoryPieChart transactions={displayedTransactions} />
                    </div>
                </div>

                <div className="mt-6">
                    <TransactionList 
                        transactions={displayedTransactions} 
                        onDelete={handleDeleteTransaction}
                        onEdit={handleEditTransaction}
                        viewMode={viewMode}
                    />
                </div>
            </main>

            {isAddModalOpen && (
                <AddTransactionModal
                    isOpen={isAddModalOpen}
                    onClose={() => {
                        setAddModalOpen(false);
                        setSelectedTransaction(null);
                    }}
                    onAddTransaction={handleAddTransaction}
                    categories={categories}
                    existingTransaction={selectedTransaction}
                    currentUser={CURRENT_USER}
                />
            )}

            {isGoalsModalOpen && (
                <GoalsModal
                    isOpen={isGoalsModalOpen}
                    onClose={() => setGoalsModalOpen(false)}
                    goals={goals}
                    onSave={setGoals}
                    categories={categories}
                />
            )}
            
            {isFamilyModalOpen && (
                <FamilyModal
                    isOpen={isFamilyModalOpen}
                    onClose={() => setFamilyModalOpen(false)}
                    family={family}
                    onAddMember={addMember}
                    onSaveBudgets={updateSharedBudgets}
                    categories={categories}
                />
            )}

            <div className="fixed bottom-6 right-6 flex flex-col items-center space-y-3">
                 <button onClick={() => setGoalsModalOpen(true)} title="Metas Pessoais" className="flex items-center justify-center w-14 h-14 text-white bg-yellow-500 rounded-full shadow-lg hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 dark:ring-offset-gray-900">
                    <i data-lucide="target" className="w-6 h-6"></i>
                    <span className="sr-only">Metas Pessoais</span>
                </button>
                <button onClick={() => setAddModalOpen(true)} title="Adicionar Transação" className="flex items-center justify-center w-16 h-16 text-white bg-blue-600 rounded-full shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 dark:ring-offset-gray-900">
                    <i data-lucide="plus" className="w-8 h-8"></i>
                    <span className="sr-only">Adicionar Transação</span>
                </button>
            </div>
        </div>
    );
};

export default App;
