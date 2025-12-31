
import { Transaction } from '../types';

export const exportToCSV = (transactions: Transaction[], filename: string) => {
    if (transactions.length === 0) {
        alert("No transactions to export.");
        return;
    }

    const headers = ["ID", "Date", "Type", "Category", "Description", "Amount", "Payment Method"];
    const csvRows = [headers.join(',')];

    for (const transaction of transactions) {
        const values = [
            transaction.id,
            transaction.date,
            transaction.type,
            `"${transaction.category.replace(/"/g, '""')}"`,
            `"${transaction.description.replace(/"/g, '""')}"`,
            transaction.amount,
            `"${transaction.paymentMethod.replace(/"/g, '""')}"`
        ];
        csvRows.push(values.join(','));
    }

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });

    const link = document.createElement("a");
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};
