
import React, { useState, useEffect } from 'react';
import { Goal, Category } from '../types';

interface GoalsModalProps {
    isOpen: boolean;
    onClose: () => void;
    goals: Goal;
    onSave: (goals: Goal) => void;
    categories: Category[];
}

export const GoalsModal: React.FC<GoalsModalProps> = ({ isOpen, onClose, goals, onSave, categories }) => {
    const [monthlySavingsGoal, setMonthlySavingsGoal] = useState(goals.monthlySavingsGoal);
    const [categoryLimits, setCategoryLimits] = useState(goals.categorySpendingLimits);
    
    useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, [categoryLimits]);

    const handleLimitChange = (categoryName: string, value: string) => {
        const newLimits = { ...categoryLimits };
        const amount = parseFloat(value);
        if (!isNaN(amount) && amount > 0) {
            newLimits[categoryName] = amount;
        } else {
            delete newLimits[categoryName];
        }
        setCategoryLimits(newLimits);
    };

    const handleSave = () => {
        onSave({
            monthlySavingsGoal: Number(monthlySavingsGoal) || 0,
            categorySpendingLimits: categoryLimits
        });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={onClose}>
            <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-xl dark:bg-gray-800" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                    <h2 className="text-2xl font-bold">Set Financial Goals</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
                        <i data-lucide="x" className="w-6 h-6"></i>
                    </button>
                </div>
                
                <div className="p-6 max-h-[70vh] overflow-y-auto">
                    <div className="mb-6">
                        <label className="block mb-2 text-lg font-medium">Monthly Savings Goal</label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">R$</span>
                            <input
                                type="number"
                                value={monthlySavingsGoal}
                                onChange={e => setMonthlySavingsGoal(Number(e.target.value))}
                                className="w-full p-2 pl-10 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                                placeholder="e.g., 500"
                            />
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-4 text-lg font-medium">Category Spending Limits</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {categories.map(category => (
                                <div key={category.id}>
                                    <label className="flex items-center mb-1 text-sm font-medium">
                                        <i data-lucide={category.icon} className="w-4 h-4 mr-2"></i>
                                        {category.name}
                                    </label>
                                    <div className="relative">
                                         <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">R$</span>
                                        <input
                                            type="number"
                                            value={categoryLimits[category.name] || ''}
                                            onChange={e => handleLimitChange(category.name, e.target.value)}
                                            className="w-full p-2 pl-10 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                                            placeholder="No limit"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end p-4 space-x-3 bg-gray-50 dark:bg-gray-700/50 rounded-b-lg">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md dark:text-gray-200 dark:bg-gray-600">Cancel</button>
                    <button type="button" onClick={handleSave} className="px-4 py-2 text-white bg-blue-600 rounded-md">Save Goals</button>
                </div>
            </div>
        </div>
    );
};
