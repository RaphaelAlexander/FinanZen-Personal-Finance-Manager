
import React, { useState, useEffect } from 'react';
import { Family, Category } from '../types';

interface FamilyModalProps {
    isOpen: boolean;
    onClose: () => void;
    family: Family;
    onAddMember: (name: string) => void;
    onSaveBudgets: (budgets: Record<string, number>) => void;
    categories: Category[];
}

export const FamilyModal: React.FC<FamilyModalProps> = ({ isOpen, onClose, family, onAddMember, onSaveBudgets, categories }) => {
    const [activeTab, setActiveTab] = useState<'members' | 'budgets'>('members');
    const [newMemberName, setNewMemberName] = useState('');
    const [categoryBudgets, setCategoryBudgets] = useState(family.sharedCategoryBudgets);

    useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, [isOpen, activeTab, family.members]);
    
    useEffect(() => {
        // Reset state when modal opens
        if(isOpen) {
            setCategoryBudgets(family.sharedCategoryBudgets);
            setNewMemberName('');
            setActiveTab('members');
        }
    }, [isOpen, family.sharedCategoryBudgets]);

    const handleAddMember = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMemberName.trim()) {
            onAddMember(newMemberName.trim());
            setNewMemberName('');
        }
    };

    const handleBudgetChange = (categoryName: string, value: string) => {
        const newBudgets = { ...categoryBudgets };
        const amount = parseFloat(value);
        if (!isNaN(amount) && amount > 0) {
            newBudgets[categoryName] = amount;
        } else {
            delete newBudgets[categoryName];
        }
        setCategoryBudgets(newBudgets);
    };

    const handleSave = () => {
        onSaveBudgets(categoryBudgets);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={onClose}>
            <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-xl dark:bg-gray-800" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                    <h2 className="text-2xl font-bold">Gerenciar Família</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
                        <i data-lucide="x" className="w-6 h-6"></i>
                    </button>
                </div>
                
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="flex -mb-px space-x-6 px-6">
                        <button onClick={() => setActiveTab('members')} className={`py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'members' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>Membros</button>
                        <button onClick={() => setActiveTab('budgets')} className={`py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'budgets' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>Orçamentos</button>
                    </nav>
                </div>

                <div className="p-6 max-h-[60vh] overflow-y-auto">
                    {activeTab === 'members' && (
                        <div>
                            <form onSubmit={handleAddMember} className="flex space-x-2 mb-4">
                                <input type="text" value={newMemberName} onChange={e => setNewMemberName(e.target.value)} placeholder="Nome do membro" className="flex-grow p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" />
                                <button type="submit" className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700">Adicionar</button>
                            </form>
                            <ul className="space-y-2">
                                {family.members.map(member => (
                                    <li key={member.id} className="flex items-center justify-between p-2 bg-gray-100 rounded-md dark:bg-gray-700">
                                        <div className="flex items-center">
                                            <i data-lucide="user-circle" className="w-5 h-5 mr-2 text-gray-500"></i>
                                            <span>{member.name}</span>
                                        </div>
                                        {member.role === 'admin' && <span className="text-xs font-semibold text-blue-500 bg-blue-100 dark:bg-blue-900/50 px-2 py-0.5 rounded-full">Admin</span>}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {activeTab === 'budgets' && (
                         <div>
                            <h3 className="mb-4 text-lg font-medium">Orçamentos Compartilhados por Categoria</h3>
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
                                                value={categoryBudgets[category.name] || ''}
                                                onChange={e => handleBudgetChange(category.name, e.target.value)}
                                                className="w-full p-2 pl-10 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                                                placeholder="Sem limite"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-end p-4 space-x-3 bg-gray-50 dark:bg-gray-700/50 rounded-b-lg">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md dark:text-gray-200 dark:bg-gray-600">Fechar</button>
                    {activeTab === 'budgets' && <button type="button" onClick={handleSave} className="px-4 py-2 text-white bg-blue-600 rounded-md">Salvar Orçamentos</button>}
                </div>
            </div>
        </div>
    );
};
