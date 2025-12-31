
import React, { useEffect } from 'react';

interface SummaryCardProps {
    title: string;
    amount: number;
    icon: string;
    color: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ title, amount, icon, color }) => {
     useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, []);

    return (
        <div className="p-4 bg-white rounded-lg shadow-md dark:bg-gray-800">
            <div className="flex items-center">
                <div className={`flex items-center justify-center w-12 h-12 mr-4 rounded-full bg-gray-100 dark:bg-gray-700 ${color}`}>
                   <i data-lucide={icon} className="w-6 h-6"></i>
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
                    <p className="text-2xl font-semibold text-gray-700 dark:text-gray-200">
                        {amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                </div>
            </div>
        </div>
    );
};
