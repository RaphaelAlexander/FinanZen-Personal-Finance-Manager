
import { Category, Member } from './types';

export const CURRENT_USER: Member = {
    id: 'user_1',
    name: 'Você',
    role: 'admin'
};

export const DEFAULT_CATEGORIES: Category[] = [
    { id: 'cat1', name: 'Alimentação', icon: 'utensils' },
    { id: 'cat2', name: 'Moradia', icon: 'home' },
    { id: 'cat3', name: 'Transporte', icon: 'bus' },
    { id: 'cat4', name: 'Lazer', icon: 'gamepad-2' },
    { id: 'cat5', name: 'Saúde', icon: 'heart-pulse' },
    { id: 'cat6', name: 'Educação', icon: 'book-open' },
    { id: 'cat7', name: 'Assinaturas', icon: 'refresh-cw' },
    { id: 'cat8', name: 'Investimentos', icon: 'trending-up' },
    { id: 'cat9', name: 'Compras', icon: 'shopping-cart' },
    { id: 'cat10', name: 'Outros', icon: 'more-horizontal' },
];

export const PAYMENT_METHODS: string[] = [
    'Cartão de Crédito',
    'Cartão de Débito',
    'Dinheiro',
    'PIX',
    'Transferência Bancária'
];

export const CATEGORY_COLORS: string[] = [
  '#3b82f6', // blue-500
  '#ef4444', // red-500
  '#22c55e', // green-500
  '#eab308', // yellow-500
  '#8b5cf6', // violet-500
  '#f97316', // orange-500
  '#ec4899', // pink-500
  '#14b8a6', // teal-500
  '#6366f1', // indigo-500
  '#6b7280', // gray-500
];
