
import React, { useEffect } from 'react';
import { FinancialInsight } from '../types';

interface AlertsProps {
    insights: FinancialInsight | null;
    onGenerate: () => void;
    isLoading: boolean;
    viewMode: 'personal' | 'family';
}

const AlertItem: React.FC<{ icon: string; color: string; children: React.ReactNode }> = ({ icon, color, children }) => {
     useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, []);

    return (
        <div className={`flex items-start p-3 space-x-3 text-sm rounded-lg bg-opacity-10 ${color}`}>
            <i data-lucide={icon} className="flex-shrink-0 w-5 h-5 mt-0.5"></i>
            <p>{children}</p>
        </div>
    );
};

export const Alerts: React.FC<AlertsProps> = ({ insights, onGenerate, isLoading, viewMode }) => {
    return (
        <div className="p-4 bg-white rounded-lg shadow-md dark:bg-gray-800">
            <div className="flex flex-col justify-between mb-3 sm:flex-row sm:items-center">
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Assistente Financeiro IA</h3>
                <button 
                    onClick={onGenerate} 
                    disabled={isLoading}
                    className="flex items-center px-3 py-1 mt-2 text-sm font-medium text-white bg-blue-600 rounded-md sm:mt-0 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
                >
                    {isLoading ? (
                        <>
                            <div className="w-4 h-4 mr-2 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                            Analisando...
                        </>
                    ) : (
                        <>
                           <i data-lucide="sparkles" className="w-4 h-4 mr-2"></i>
                            Gerar Insights
                        </>
                    )}
                </button>
            </div>

            {insights ? (
                <div className="space-y-3">
                    {insights.proactiveAlert && (
                        <AlertItem icon="trending-up" color="text-purple-600 bg-purple-500 dark:text-purple-400">
                            <strong>Alerta Proativo:</strong> {insights.proactiveAlert}
                        </AlertItem>
                    )}
                    {insights.overBudgetCategory && (
                         <AlertItem icon="credit-card" color="text-red-600 bg-red-500 dark:text-red-400">
                            <strong>Orçamento Excedido:</strong> Os gastos na categoria <strong>{insights.overBudgetCategory}</strong> ultrapassaram o limite definido.
                        </AlertItem>
                    )}
                    {insights.savingsRisk && viewMode === 'personal' && (
                         <AlertItem icon="alert-triangle" color="text-yellow-600 bg-yellow-500 dark:text-yellow-400">
                            <strong>Alerta de Economia:</strong> Você corre o risco de não atingir sua meta de economia mensal. Considere rever seus gastos.
                        </AlertItem>
                    )}
                    {insights.unusualSpendingPattern && (
                         <AlertItem icon="zap" color="text-indigo-600 bg-indigo-500 dark:text-indigo-400">
                            <strong>Padrão de Gastos:</strong> {insights.unusualSpendingPattern}
                        </AlertItem>
                    )}
                    <AlertItem icon="lightbulb" color="text-green-600 bg-green-500 dark:text-green-400">
                        <strong>Dica Financeira:</strong> {insights.financialTip}
                    </AlertItem>
                </div>
            ) : (
                <p className="text-sm text-gray-500">Clique em "Gerar Insights" para obter uma análise proativa de suas finanças {viewMode === 'personal' ? 'pessoais' : 'familiares'} com IA.</p>
            )}
        </div>
    );
};
