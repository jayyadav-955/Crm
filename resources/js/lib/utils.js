import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export const tnumber = (input) => {
    return input ? input.toString().replace(/\D/g, '') : '';
};

export const capitalize = (s) => {
    return s && String(s[0]).toUpperCase() + String(s).slice(1);
};

export const currencyfy = (amount) => {
    return Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(amount)
}


export const document_types = [
    { value: 'aadhar', label: 'Aadhar' },
    { value: 'pan', label: 'Pan' },
    { value: 'gst', label: 'GST' },
    { value: 'dlt', label: 'DLT' }
];

export const payment_types = [
    { value: 'prepaid', label: 'Prepaid' },
    { value: 'postpaid', label: 'Postpaid' },
    { value: 'partial_paid', label: 'Partial Paid' },
];

export const payment_methods = [
    { value: 'neft', label: 'NEFT' },
    { value: 'imps', label: 'IMPS' },
    { value: 'cheque', label: 'CHEQUE' },
    { value: 'cash_deposit', label: 'Cash Deposit' },
    { value: 'upi', label: 'UPI' },
    { value: 'shedule_neft', label: 'Shedule NEFT' },
];

export const credit_days = [
    { value: '0', label: 'No Credit' },
    { value: '7', label: '7 days' },
    { value: '15', label: '15 days' },
    { value: '30', label: '30 days' },
    { value: '45', label: '45 days' },
    { value: '60', label: '60 days' },
    { value: '90', label: '90 days' },
];

export const status = [
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'pending', label: 'Pending' },
];

export const task_status = [
    { value: 'pending', label: 'Pending', color: 'bg-yellow-500' },
    { value: 'in_progress', label: 'In-Progress', color: 'bg-blue-500' },
    { value: 'completed', label: 'Completed', color: 'bg-green-500' },
    { value: 'dropped', label: 'Dropped', color: 'bg-red-500' },
];

export const getStatusMeta = (status) => {
    return task_status.find((s) => s.value === status) || {
        label: status,
        color: 'bg-gray-300',
    };
};

export const headbuttonclass = 'bg-white text-[#ff522c] hover:bg-[#ff522c] hover:text-white border hover:border-white';
