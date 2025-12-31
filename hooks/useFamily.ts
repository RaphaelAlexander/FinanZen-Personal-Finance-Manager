
import { useLocalStorage } from './useTransactions';
import { Family, Member } from '../types';
import { CURRENT_USER } from '../constants';

const initialFamilyState: Family = {
    members: [CURRENT_USER],
    sharedCategoryBudgets: {
        'Alimentação': 2500,
        'Moradia': 3000,
        'Transporte': 800,
        'Lazer': 1000,
    }
};

export const useFamily = () => {
    const [family, setFamily] = useLocalStorage<Family>('family', initialFamilyState);

    const addMember = (name: string) => {
        if (name && !family.members.some(m => m.name.toLowerCase() === name.toLowerCase())) {
            const newMember: Member = {
                id: `user_${new Date().getTime()}`,
                name,
                role: 'member'
            };
            setFamily(prev => ({ ...prev, members: [...prev.members, newMember] }));
        }
    };
    
    const updateSharedBudgets = (budgets: Record<string, number>) => {
        setFamily(prev => ({ ...prev, sharedCategoryBudgets: budgets }));
    };

    return { family, addMember, updateSharedBudgets };
};
