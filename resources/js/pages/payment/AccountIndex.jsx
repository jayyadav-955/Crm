import DataTable from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { headbuttonclass } from '@/lib/utils';
import { Head, Link, router } from '@inertiajs/react';
import { useContext } from 'react';

export default function Index({ sales_users }) {
    const { can } = useRolePermissions();
    const { setOpenAlertWarn, setAwData } = useContext(AppContext);
    console.log("can('approve-payment')", can('approve-payment'));

    const deleteOrder = (id) => {
        console.log('delete order with id ', id);
        setAwData({
            path: route('payment.delete_order', id),
            action: 'explode',
        });
        setOpenAlertWarn(true);
    };

    return (
        <AppLayout
            headData={{
                title: 'Payments',
                button: can('create-company') && (
                    <Button className={headbuttonclass} onClick={() => router.get(route('company.create'))}>
                        Add New
                    </Button>
                ),
            }}
        >
            <Head title="Payment" />
            <DataTable
                dataurl={route('payment.accountfetch')}
                tableid="acc_payment_table"
                columns={[
                    'Company Name',
                    'Service',
                    'Platform',
                    'Approval Status',
                    'Payment Type',
                    'Total Amount',
                    'Amount Pending',
                    'Payment Status',
                    'Created At',
                ]}
                filters={[
                    {
                        name: 'created_by',
                        options: sales_users,
                        keys: { valuekey: 'id', titlekey: 'name' },
                        title: 'Sales User',
                        type: 'select',
                    },
                ]}
                rows={[
                    {
                        accessorKey: 'Company Name',
                        cell: (order) => (
                            <Link href={route('payment.show', order.id)} className="decoration-primary underline">
                                {order.company.company_name}
                            </Link>
                        ),
                    },
                    { accessorKey: 'Service', cell: (order) => order.service.title },
                    { accessorKey: 'Platform', cell: (order) => order.platform_url.link },
                    {
                        accessorKey: 'Approval Status',
                        cell: (order) => {
                            if (order.accounts_status === 'pending') {
                                return <div className="w-20 rounded-full bg-yellow-500 px-2 py-1 text-center text-xs text-white">Pending</div>;
                            }
                            if (order.accounts_status === 'approved') {
                                return <div className="w-20 rounded-full bg-green-500 px-2 py-1 text-center text-xs text-white">Approved</div>;
                            }
                            if (order.accounts_status === 'rejected') {
                                return <div className="w-20 rounded-full bg-red-500 px-2 py-1 text-center text-xs text-white">Rejected</div>;
                            }
                            return <div className="w-20 rounded-full bg-gray-400 px-2 py-1 text-center text-xs text-white">Unknown</div>;
                        },
                    },
                    { accessorKey: 'Total Amount', cell: (order) => order.total_amount },
                    { accessorKey: 'Amount Pending', cell: (order) => order.amount_pending },
                    {
                        accessorKey: 'Payment Status',
                        cell: (order) =>
                            order.amount_pending == 0 ? (
                                <div className="w-20 rounded-full bg-green-500 px-2 py-1 text-center text-xs text-white">Paid</div>
                            ) : (
                                <div className="w-20 rounded-full bg-red-500 px-2 py-1 text-center text-xs text-white">Pending</div>
                            ),
                    },
                    { accessorKey: 'Created At', cell: (order) => new Date(order.created_at).toLocaleString() },
                ]}
                action={{
                    delete: can('approve-payment') ? (order_id) => deleteOrder(order_id) : null,
                }}
            />
        </AppLayout>
    );
}
