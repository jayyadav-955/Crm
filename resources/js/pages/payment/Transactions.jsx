import { Head, Link, router } from '@inertiajs/react';
import DataTable from '@/components/DataTable';
import AppLayout from '@/layouts/app-layout';
import { CheckCheckIcon, File } from 'lucide-react';
import Modal from '@/components/Modal';
import PendingPaymentForm from './Components/PendingPaymentForm';
import { useContext, useState } from 'react';
import { AppContext } from '@/context/ContextProvider';
import useRolePermissions from '@/lib/permissionutils';

export default function Transactions({ banks }) {
    const { can } = useRolePermissions();

    const { setOpenModal } = useContext(AppContext)

    const [transaction, setTransaction] = useState()

    const verifyPayment = (data) => {
        if (window.confirm("Are you sure you want to verify this payment?")) {
            router.post(route('transaction.verify', data.id));
        }
        // setTransaction(data)
        // setOpenModal(true)
    }

    return (
        <AppLayout
            headData={{
                title: 'Transactions',
            }}
        >
            <Head title="Transactions" />

            <Modal title="Payment Form">
                <PendingPaymentForm banks={banks} transaction={transaction} />
            </Modal>

            <DataTable
                dataurl={route('transaction.fetch')}
                tableid="transaction_table"
                columns={['Company', 'Transaction Id', 'Transaction Type', 'Bank', 'Amount', 'P. Screenshot', 'Invoice', 'Payment Date', 'Is Verified', 'Entered On', 'Remark']}

                filters={[
                    { name: "is_verified", title: 'Is Verified', type: 'select', options: [{ value: '1', label: 'Yes' }, { value: '2', label: 'No' }], keys: { valuekey: 'value', titlekey: 'label' } },
                    { name: "from", title: 'From', type: 'date' },
                    { name: "to", title: 'To', type: 'date' },
                ]}

                rows={[
                    { accessorKey: "Company", cell: (transaction) => transaction.payments[0]?.company.company_name },
                    { accessorKey: "Transaction Id", cell: (transaction) => transaction.transaction_id },
                    { accessorKey: "Transaction Type", cell: (transaction) => transaction.transaction_type },
                    { accessorKey: "Bank", cell: (transaction) => transaction.bank?.bank_name },
                    { accessorKey: "Amount", cell: (transaction) => transaction.amount },
                    {
                        accessorKey: "P. Screenshot", cell: (transaction) => transaction.screen_shot && (
                            <a href={transaction.screen_shot?.url} target='_blank' className="text-primary hover:text-blue-600 transition">
                                <File />
                            </a>
                        )
                    },
                    {
                        accessorKey: "Invoice", cell: (transaction) => transaction.invoice && (
                            <a href={transaction.invoice?.url} target='_blank' className="text-primary hover:text-blue-600 transition">
                                <File />
                            </a>
                        )
                    },
                    { accessorKey: "Payment Date", cell: (transaction) => transaction.payment_date },
                    { accessorKey: "Is Verified", cell: (transaction) => Boolean(transaction.is_verified) ? <div className="bg-green-300 text-green-900 text-center px-2 py-1 rounded-full text-xs">Yes</div> : <div className='bg-red-300 text-red-900 text-center px-2 py-1 rounded-full text-xs'>No</div> },
                    { accessorKey: "Entered On", cell: (transaction) => new Date(transaction.created_at).toLocaleString() },
                    { accessorKey: "Remark", cell: (transaction) => transaction.remark },
                ]}
                action={{
                    slot: can('approve-payment') ? (transaction) => transaction.is_verified === 0 && <button onClick={() => verifyPayment(transaction)} className="bg-yellow-500 p-1 h-7 w-7 rounded-md flex items-center" title='Verify Payment'>
                        <CheckCheckIcon className="w-6 h-6 text-white hover:" />
                    </button> : null,
                }}
            />
        </AppLayout >
    );
}