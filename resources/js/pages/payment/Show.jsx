import Modal from '@/components/Modal';
import TableCard from '@/components/TableCard';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { capitalize, payment_methods, payment_types } from '@/lib/utils';
import { Head, Link } from '@inertiajs/react';
import { File, PencilIcon, PenIcon } from 'lucide-react';
import { useContext, useState } from 'react';
import ApprovalForm from './ApprovalForm';
import ManagerApprovalForm from './ManagerApprovalForm';

export default function Show({ order }) {
    console.log(JSON.stringify(order));
    const orderCreatedAt = new Date(order.created_at); // Assuming order.created_at is a valid date string
    const now = new Date();

    const diffInMs = now - orderCreatedAt;
    const hoursDiff = diffInMs / (1000 * 60 * 60);

    const { can, hasRole } = useRolePermissions();
    const { setOpenModal } = useContext(AppContext);

    const [formType, setformType] = useState('accounts');

    const [modalData, setModalData] = useState('');

    return (
        <AppLayout headData={{ title: order.company.company_name }}>
            <Head title="Company Details" />

            <div className="space-y-10 rounded-xl bg-white p-6 shadow-lg">
                {/* MODAL FORMS */}
                <Modal title="Payment Approval Form">
                    {formType === 'accounts' ? <ApprovalForm pdata={modalData} /> : <ManagerApprovalForm pdata={modalData} />}
                </Modal>
                {/* HEADER INFO */}
                <section className="rounded-lg border p-4">
                    <h3 className="mb-4 text-2xl font-bold text-gray-800">Order Details</h3>
                    <div className="grid grid-cols-1 gap-4 text-gray-700 md:grid-cols-4">
                        {[
                            { label: 'Service Name', value: order.service?.title },
                            { label: 'Platform', value: order.platform_url?.link },
                            { label: 'Username', value: order.username },
                            { label: 'Created By', value: order.created_by?.name },
                            { label: 'Date', value: new Date(order.created_at).toLocaleString() },
                            { label: 'Sale Type', value: order.is_new ? 'New' : 'Renewal (Old)' },
                            {
                                label: 'Invoice File',
                                value: order.invoice?.url ? (
                                    <a href={order.invoice.url} target="_blank" className="text-blue-600 hover:underline">
                                        <File />
                                    </a>
                                ) : (
                                    'N/A'
                                ),
                            },
                        ].map((item, index) => (
                            <div key={index}>
                                <h4 className="font-medium">{item.label}</h4>
                                <p className="text-gray-500">{item.value || 'N/A'}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* APPROVAL STATUS */}
                <section className="rounded-lg border p-4">
                    <h3 className="mb-4 text-2xl font-bold text-gray-800">Approval Status</h3>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        {order.manager_status !== null && (
                            <div>
                                <h4 className="font-medium text-gray-700">Manager Approval</h4>
                                <div className="flex items-center gap-2 text-gray-500">
                                    <span>{capitalize(order.manager_status)}</span>
                                    {hasRole('Sales Manager') &&
                                        order.manager_status !== 'approved' &&
                                        (hoursDiff < 24 || order.payment_type === 'postpaid') && (
                                            <button
                                                onClick={() => {
                                                    setModalData(order);
                                                    setformType('manager');
                                                    setOpenModal(true);
                                                }}
                                                className="transition hover:text-blue-500"
                                            >
                                                <PencilIcon size={18} />
                                            </button>
                                        )}
                                </div>
                                {order.manager_status !== 'approved' &&
                                    order.accounts_status !== 'approved' &&
                                    hoursDiff > 24 &&
                                    order.payment_type !== 'postpaid' && (
                                        <span className="text-sm text-red-500">Transactions older than 24 hours cannot be approved.</span>
                                    )}
                            </div>
                        )}
                        <div>
                            <h4 className="font-medium text-gray-700">Accounts Approval</h4>
                            <div className="flex items-center gap-2 text-gray-500">
                                <span>{capitalize(order.accounts_status)}</span>
                                {can('approve-payment') &&
                                    (order.manager_status === 'approved' || order.manager_status === null) &&
                                    (order.payment_type === 'postpaid' || hoursDiff < 24) &&
                                    order.accounts_status === 'pending' && (
                                        <button
                                            onClick={() => {
                                                setModalData(order);
                                                setformType('accounts');
                                                setOpenModal(true);
                                            }}
                                            className="transition hover:text-blue-500"
                                        >
                                            <PencilIcon size={18} />
                                        </button>
                                    )}
                            </div>
                            {(order.manager_status === 'approved' || order.manager_status === null) &&
                                order.accounts_status !== 'approved' &&
                                hoursDiff > 24 &&
                                order.payment_type !== 'postpaid' && (
                                    <span className="text-sm text-red-500">Transactions older than 24 hours cannot be approved.</span>
                                )}
                        </div>
                        <div>
                            <h4 className="font-medium text-gray-700">Approved/Rejected By</h4>
                            <p className="text-gray-500">{order.accounts_app_rej_by?.name || 'N/A'}</p>
                        </div>
                    </div>
                </section>
                {/* SERVICE ITEMS */}
                <section className="space-y-4 rounded-lg border p-4">
                    <div className="flex justify-between">
                        <h3 className="text-2xl font-bold text-gray-800">Service Items</h3>

                        {can('approve-payment') && order.payment_type === 'postpaid' && order.transactions.length === 0 && (
                            <Link href={route('payment.edit', order.id)}>
                                <PenIcon />
                            </Link>
                        )}
                    </div>

                    <TableCard
                        columns={['Title', 'Quantity', 'Extra Qty', 'Total Qty', 'Unit Price', 'GST Amount', 'Total Amount']}
                        data={order.order_items}
                        path="orderitems"
                        rows={[
                            { cell: (item) => item.service_name },
                            { cell: (item) => item.quantity },
                            { cell: (item) => item.extra_quantity },
                            { cell: (item) => item.quantity + item.extra_quantity },
                            { cell: (item) => item.unit_price },
                            {
                                cell: (item) =>
                                    ((item.total_amount / (100 + parseFloat(item.tax_percent))) * parseFloat(item.tax_percent)).toFixed(2),
                            },
                            { cell: (item) => item.total_amount },
                        ]}
                    />
                </section>
                {/* PAYMENT DETAILS */}
                <section className="rounded-lg border p-4">
                    <h3 className="mb-4 text-2xl font-bold text-gray-800">Payment Details</h3>
                    <div className="grid grid-cols-1 gap-4 text-gray-700 md:grid-cols-3">
                        <div>
                            <h4 className="font-medium">Payment Type</h4>
                            <p className="text-gray-500">{payment_types.find((item) => item.value === order.payment_type)?.label || 'N/A'}</p>
                        </div>
                        <div>
                            <h4 className="font-medium">Total Amount (inc. Tax)</h4>
                            <p className="text-gray-500">{order.total_amount}</p>
                        </div>
                        <div>
                            <h4 className="font-medium">Pending Amount</h4>
                            <p className="text-gray-500">{order.amount_pending}</p>
                        </div>
                    </div>
                </section>
                {/* TRANSACTIONS */}
                <section className="space-y-4 rounded-lg border p-4">
                    <h3 className="text-2xl font-bold text-gray-800">Transactions</h3>
                    <TableCard
                        columns={[
                            'Transaction Id',
                            'Transaction Type',
                            'Bank',
                            'Amount',
                            'P. Screenshot',
                            // 'Invoice',
                            'Payment Date',
                            'Entered On',
                            'Remark',
                        ]}
                        data={order.transactions}
                        path="transaction"
                        rows={[
                            { cell: (item) => item.transaction_id || 'N/A' },
                            { cell: (item) => payment_methods.find((i) => i.value === item.transaction_type)?.label || 'N/A' },
                            { cell: (item) => item.bank?.bank_name },
                            { cell: (item) => item.amount || '0.00' },
                            {
                                cell: (item) =>
                                    item.screen_shot && (
                                        <a href={item.screen_shot?.url} target="_blank" className="text-blue-600 hover:underline">
                                            <File />
                                        </a>
                                    ),
                            },
                            // {
                            //     cell: (item) =>
                            //         item.invoice && (
                            //             <a href={item.invoice?.url} target="_blank" className="text-blue-600 hover:underline">
                            //                 <File />
                            //             </a>
                            //         ),
                            // },
                            // {
                            //     cell: (item) => {
                            //         const isPostpaid = order.payment_type === 'postpaid';
                            //         const invoice = isPostpaid ? order.invoice : item.invoice;
                            
                            //         return invoice?.url ? (
                            //             <a href={invoice.url} target="_blank" className="text-blue-600 hover:underline">
                            //                 <File />
                            //             </a>
                            //         ) : (
                            //             <span className="text-gray-500">N/A</span>
                            //         );
                            //     },
                            // },
                            { cell: (item) => item.payment_date },
                            { cell: (item) => new Date(item.created_at).toLocaleString() },
                            { cell: (item) => item.remark },
                        ]}
                    />
                </section>
            </div>
        </AppLayout>
    );
}
