import DataTable from '@/components/DataTable';
import Modal from '@/components/Modal';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { Head, router } from '@inertiajs/react';
import { CheckCheckIcon, File, Hash } from 'lucide-react';
import { useContext, useState } from 'react';
import PendingPaymentForm from './Components/PendingPaymentForm';

export default function Transactions({ banks, sales_users }) {
    const { can, hasAnyRole } = useRolePermissions();

    const { setOpenModal } = useContext(AppContext);

    const [transaction, setTransaction] = useState();

    const verifyPayment = (data) => {
        if (window.confirm('Are you sure you want to verify this payment?')) {
            router.post(route('transaction.verify', data.id));
        }
        // setTransaction(data)
        // setOpenModal(true)
    };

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
                columns={[
                    'Company',
                    'Transaction Id',
                    'Transaction Type',
                    'Bank',
                    'Amount',
                    'P. Screenshot',
                    'Invoice',
                    'Order(S)',
                    'Payment Date',
                    'Created By',
                    'Is Verified',
                    'Entered On',
                    'Remark',
                ]}
                filters={[
                    {
                        name: 'is_verified',
                        title: 'Is Verified',
                        type: 'select',
                        options: [
                            { value: '1', label: 'Yes' },
                            { value: '2', label: 'No' },
                        ],
                        keys: { valuekey: 'value', titlekey: 'label' },
                    },
                    { name: 'from', title: 'From', type: 'date' },
                    { name: 'to', title: 'To', type: 'date' },
                    hasAnyRole(['Sales Manager', 'Account Executive']) && {
                        name: 'created_by',
                        options: sales_users,
                        title: 'Created By',
                        type: 'select',
                        keys: { valuekey: 'id', titlekey: 'name' },
                    },
                ].filter(Boolean)}
                rows={[
                    {
                        accessorKey: 'Company',
                        cell: (transaction) => transaction.payments[0]?.company.company_name,
                    },
                    { accessorKey: 'Transaction Id', cell: (transaction) => transaction.transaction_id },
                    { accessorKey: 'Transaction Type', cell: (transaction) => transaction.transaction_type },
                    { accessorKey: 'Bank', cell: (transaction) => transaction.bank?.bank_name },
                    { accessorKey: 'Amount', cell: (transaction) => transaction.amount },
                    {
                        accessorKey: 'P. Screenshot',
                        cell: (transaction) =>
                            transaction.screen_shot && (
                                <a href={transaction.screen_shot?.url} target="_blank" className="text-primary transition hover:text-blue-600">
                                    <File />
                                </a>
                            ),
                    },
                    {
                        accessorKey: 'Invoice',
                        cell: (transaction) => {
                            const invoiceUrl = transaction.payments?.[0]?.invoice?.url;

                            return invoiceUrl ? (
                                <a href={invoiceUrl} target="_blank" className="text-primary transition hover:text-blue-600">
                                    <File />
                                </a>
                            ) : (
                                <span className="text-gray-500"></span>
                            );
                        },
                    },
                    {
                        accessorKey: 'Order(S)',
                        cell: (transaction) => (
                            <div className="flex w-[100px] flex-col space-y-1">
                                {transaction.payments.map((payment) => (
                                    <a
                                        key={payment.id}
                                        href={route('payment.show', payment.id)}
                                        target="_blank"
                                        className="flex items-center space-x-1 text-blue-600 underline"
                                    >
                                        <Hash size={14} />
                                        <span>{'Order-' + payment.id}</span>
                                    </a>
                                ))}
                            </div>
                        ),
                    },

                    { accessorKey: 'Payment Date', cell: (transaction) => transaction.payment_date },
                    { accessorKey: 'Created By', cell: (transaction) => transaction.payments[0]?.created_by.name },

                    {
                        accessorKey: 'Is Verified',
                        cell: (transaction) =>
                            Boolean(transaction.is_verified) ? (
                                <div className="rounded-full bg-green-300 px-2 py-1 text-center text-xs text-green-900">Yes</div>
                            ) : (
                                <div className="rounded-full bg-red-300 px-2 py-1 text-center text-xs text-red-900">No</div>
                            ),
                    },
                    { accessorKey: 'Entered On', cell: (transaction) => new Date(transaction.created_at).toLocaleString() },
                    { accessorKey: 'Remark', cell: (transaction) => transaction.remark },
                ]}
                action={{
                    slot: can('approve-payment')
                        ? (transaction) =>
                              transaction.is_verified === 0 && (
                                  <button
                                      onClick={() => verifyPayment(transaction)}
                                      className="flex h-7 w-7 items-center rounded-md bg-yellow-500 p-1"
                                      title="Verify Payment"
                                  >
                                      <CheckCheckIcon className="hover: h-6 w-6 text-white" />
                                  </button>
                              )
                        : null,
                }}
            />
        </AppLayout>
    );
}
