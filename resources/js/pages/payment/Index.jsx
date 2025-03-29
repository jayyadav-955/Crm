import { Head, Link, router } from '@inertiajs/react';
import { useContext } from 'react';
import { AppContext } from '@/context/ContextProvider';
import DataTable from '@/components/DataTable';
import AppLayout from '@/layouts/app-layout';
import { headbuttonclass } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CreditCardIcon } from 'lucide-react';
import useRolePermissions from '@/lib/permissionutils';

export default function Index() {
    const { can } = useRolePermissions();

    const { setOpenAlertWarn, setAwData } = useContext(AppContext)

    const deleteCompany = (id) => {
        setAwData({
            path: route('payment.destroy', id),
            action: 'explode'
        })
        setOpenAlertWarn(true)
    };

    const columns = can('create-payment') ? ['Name', 'Email', 'Phone', 'City', 'Website', 'Payment +'] : ['Name', 'Email', 'Phone', 'City', 'Website']

    return (
        <AppLayout
            headData={{
                title: 'Payments',
                // button: can('create-company') && <Button className={headbuttonclass} onClick={() => router.get(route('company.create'))}>Add New</Button>,
            }}
        >
            <Head title="Payment" />
            <DataTable
                dataurl={route('payment.fetch')}
                tableid="payment_table"
                columns={['Company Name', 'Service', 'Platform', 'Approval Status', 'Payment Type', 'Total Amount', 'Amount Pending', 'Payment Status','Created At']}

                rows={[
                    { accessorKey: "Company Name", cell: (order) => <Link href={route('payment.show', order.id)}>{order.company.company_name}</Link> },
                    { accessorKey: "Service", cell: (order) => order.service.title },
                    { accessorKey: "Platform", cell: (order) => order.platform_url.link },
                    {
                        accessorKey: "Approval Status",
                        cell: (order) => {
                            if (order.accounts_status === 'pending') {
                                return <div className="w-20 bg-yellow-500 text-white text-center px-2 py-1 rounded-full text-xs">Pending</div>;
                            }
                            if (order.accounts_status === 'approved') {
                                return <div className="w-20 bg-green-500 text-white text-center px-2 py-1 rounded-full text-xs">Approved</div>;
                            }
                            if (order.accounts_status === 'rejected') {
                                return <div className="w-20 bg-red-500 text-white text-center px-2 py-1 rounded-full text-xs">Rejected</div>;
                            }
                            return <div className="w-20 bg-gray-400 text-white text-center px-2 py-1 rounded-full text-xs">Unknown</div>;
                        }
                    },
                    { accessorKey: "Total Amount", cell: (order) => order.total_amount },
                    { accessorKey: "Amount Pending", cell: (order) => order.amount_pending },
                    {
                        accessorKey: "Payment Status", cell: (order) => (order.amount_pending == 0 ?
                            <div className="w-20 bg-green-500 text-white text-center px-2 py-1 rounded-full text-xs">Paid</div>
                            : <div className="w-20 bg-red-500 text-white text-center px-2 py-1 rounded-full text-xs">Pending</div>
                        ),
                    },
                    { accessorKey: "Created At", cell: (order) => new Date(order.created_at).toLocaleString() },
                ]}

                action={{
                    editlink: can('edit-company') ? (id) => route('company.edit', id) : null,
                    delete: can('delete-company') ? (id) => deleteCompany(id) : null
                }}
            />
        </AppLayout >
    );
}