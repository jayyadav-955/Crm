import { Head, Link } from '@inertiajs/react';
import DataTable from '@/components/DataTable';
import AppLayout from '@/layouts/app-layout';
import { File } from 'lucide-react';

export default function Transactions({ banks }) {

    return (
        <AppLayout
            headData={{
                title: 'Transactions',
            }}
        >
            <Head title="Transactions" />

            <DataTable
                dataurl={route('transaction.fetch')}
                tableid="transaction_table"
                columns={['Company', 'Transaction Id', 'Transaction Type', 'Bank', 'Amount', 'P. Screenshot', 'Invoice', 'Payment Date', 'Entered On', 'Remark']}

                filters={[
                    { name: "from", title: 'From', type: 'date' },
                    { name: "to", title: 'To', type: 'date' },
                ]}

                rows={[
                    { accessorKey: "Company", cell: (transaction) => transaction.payments[0].company.company_name },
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
                    { accessorKey: "Entered On", cell: (transaction) => new Date(transaction.created_at).toLocaleString() },
                    { accessorKey: "Remark", cell: (transaction) => transaction.remark },
                ]}
            />
        </AppLayout >
    );
}