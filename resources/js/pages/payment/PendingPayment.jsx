import DataTable from '@/components/DataTable';
import Modal from '@/components/Modal';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { Head, Link } from '@inertiajs/react';
import { useContext, useState } from 'react';
import PendingPaymentForm from './Components/PendingPaymentForm';

export default function PendingPayment({ banks }) {
    const { hasAnyPermission } = useRolePermissions();

    const { setOpenModal } = useContext(AppContext);

    const [pendingData, setpendingData] = useState();

    const addPayment = (data) => {
        setpendingData(data);
        setOpenModal(true);
    };

    return (
        <AppLayout
            headData={{
                title: 'Pending Payments',
            }}
        >
            <Head title="Pending Payment" />

            <Modal title="Payment Form">
                <PendingPaymentForm pdata={pendingData} banks={banks} />
            </Modal>

            <DataTable
                dataurl={route('payment.pendingfetch')}
                tableid="pending_payment_table"
                columns={['Company Name', 'Account Manager', 'Pending Amount', 'Action']}
                rows={[
                    {
                        accessorKey: 'Company Name',
                        cell: (pending) => (
                            <Link href={route('company.show', pending.company_id)} className="decoration-primary underline">
                                {pending.company.company_name}
                            </Link>
                        ),
                    },
                    { accessorKey: 'Account Manager', cell: (pending) => pending.company.account_manager.name },
                    { accessorKey: 'Pending Amount', cell: (pending) => pending.total_pending },
                    {
                        accessorKey: 'Action',
                        cell: (pending) =>
                            hasAnyPermission(['create-payment', 'approve-payment']) && (
                                <button className="bg-primary rounded-sm px-2 py-1 text-white" onClick={() => addPayment(pending)}>
                                    Add
                                </button>
                            ),
                    },
                ]}
            />
        </AppLayout>
    );
}
