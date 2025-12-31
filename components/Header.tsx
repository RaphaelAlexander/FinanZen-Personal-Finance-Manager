
import React, { useState, useEffect } from 'react';

interface HeaderProps {
    onExport: () => void;
    viewMode: 'personal' | 'family';
    setViewMode: (mode: 'personal' | 'family') => void;
    onManageFamily: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onExport, viewMode, setViewMode, onManageFamily }) => {
    const [isDarkMode, setIsDarkMode] = useState(
        localStorage.getItem('theme') === 'dark' || 
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
    );

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, [isDarkMode, viewMode]);

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    return (
        <header className="sticky top-0 z-10 bg-white shadow-md dark:bg-gray-800">
            <div className="container flex items-center justify-between p-4 mx-auto">
                <div className="flex items-center space-x-2">
                    <i data-lucide="wallet" className="w-8 h-8 text-blue-600"></i>
                    <h1 className="text-xl font-bold text-gray-800 md:text-2xl dark:text-white">
                        FinanZen
                    </h1>
                </div>
                
                <div className="flex-grow flex justify-center">
                    <div className="flex space-x-1 bg-gray-200 rounded-lg dark:bg-gray-700 p-1">
                        <button onClick={() => setViewMode('personal')} className={`px-4 py-1 text-sm font-semibold rounded-md transition-colors ${viewMode === 'personal' ? 'bg-white dark:bg-gray-600 shadow' : 'text-gray-600 dark:text-gray-300'}`}>Pessoal</button>
                        <button onClick={() => setViewMode('family')} className={`px-4 py-1 text-sm font-semibold rounded-md transition-colors ${viewMode === 'family' ? 'bg-white dark:bg-gray-600 shadow' : 'text-gray-600 dark:text-gray-300'}`}>Família</button>
                    </div>
                </div>

                <div className="flex items-center space-x-1 md:space-x-2">
                    <button onClick={onManageFamily} className="p-2 text-gray-600 rounded-full hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700" aria-label="Gerenciar Família">
                        <i data-lucide="users" className="w-5 h-5"></i>
                    </button>
                    <button onClick={onExport} className="p-2 text-gray-600 rounded-full hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700" aria-label="Exportar Dados">
                        <i data-lucide="download" className="w-5 h-5"></i>
                    </button>
                    <button onClick={toggleDarkMode} className="p-2 text-gray-600 rounded-full hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700" aria-label="Alternar Modo Escuro">
                        {isDarkMode ? <i data-lucide="sun" className="w-5 h-5"></i> : <i data-lucide="moon" className="w-5 h-5"></i>}
                    </button>
                </div>
            </div>
        </header>
    );
};
