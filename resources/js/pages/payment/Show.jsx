import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { File, PencilIcon, UploadCloudIcon } from 'lucide-react';
import TableCard from '@/components/TableCard';
import { capitalize, payment_methods, payment_types, status } from '@/lib/utils';
import Modal from '@/components/Modal';
import { useContext, useState } from 'react';
import { AppContext } from '@/context/ContextProvider';
import ApprovalForm from './ApprovalForm';
import ManagerApprovalForm from './ManagerApprovalForm';
import useRolePermissions from '@/lib/permissionutils';

export default function Show({ order }) {

    const { can, hasRole } = useRolePermissions();

    const { setOpenModal } = useContext(AppContext)

    const [formType, setformType] = useState('accounts')

    const [modalData, setModalData] = useState('');

    return (
        <AppLayout headData={{ title: order.company.company_name }}>
            <Head title="Company Details" />

            <div className="p-6 bg-white shadow-lg rounded-xl space-y-10">

                {/* MODAL FORMS */}
                <Modal title="Payment Approval Form">
                    {formType === 'accounts'
                        ? <ApprovalForm pdata={modalData} />
                        : <ManagerApprovalForm pdata={modalData} />}
                </Modal>

                {/* HEADER INFO */}
                <section className="border p-4 rounded-lg">
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">Order Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-gray-700">
                        {[
                            { label: "Service Name", value: order.service?.title },
                            { label: "Platform", value: order.platform_url?.link },
                            { label: "Username", value: order.username },
                            { label: "Created By", value: order.created_by?.name },
                            { label: "Date", value: new Date(order.created_at).toLocaleString() },
                            { label: "Sale Type", value: order.is_new ? 'New' : 'Renewal (Old)' },
                        ].map((item, index) => (
                            <div key={index}>
                                <h4 className="font-medium">{item.label}</h4>
                                <p className="text-gray-500">{item.value || 'N/A'}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* APPROVAL STATUS */}
                <section className="border p-4 rounded-lg">
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">Approval Status</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {order.manager_status !== null && (
                            <div>
                                <h4 className="font-medium text-gray-700">Manager Approval</h4>
                                <div className="flex items-center gap-2 text-gray-500">
                                    <span>{capitalize(order.manager_status)}</span>
                                    {hasRole('Sales Manager') && order.manager_status !== 'approved' && (
                                        <button
                                            onClick={() => {
                                                setModalData(order);
                                                setformType('manager');
                                                setOpenModal(true);
                                            }}
                                            className="hover:text-blue-500 transition"
                                        >
                                            <PencilIcon size={18} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                        <div>
                            <h4 className="font-medium text-gray-700">Accounts Approval</h4>
                            <div className="flex items-center gap-2 text-gray-500">
                                <span>{capitalize(order.accounts_status)}</span>
                                {(can('approve-payment') && (order.manager_status === 'approved' || order.manager_status === null) && order.accounts_status === 'pending') && (
                                    <button
                                        onClick={() => {
                                            setModalData(order);
                                            setformType('accounts');
                                            setOpenModal(true);
                                        }}
                                        className="hover:text-blue-500 transition"
                                    >
                                        <PencilIcon size={18} />
                                    </button>
                                )}
                            </div>
                        </div>
                        <div>
                            <h4 className="font-medium text-gray-700">Approved/Rejected By</h4>
                            <p className="text-gray-500">{order.accounts_app_rej_by?.name || 'N/A'}</p>
                        </div>
                    </div>
                </section>

                {/* SERVICE ITEMS */}
                <section className="border p-4 rounded-lg space-y-4">
                    <h3 className="text-2xl font-bold text-gray-800">Service Items</h3>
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
                                    ((item.total_amount / (100 + parseFloat(item.tax_percent))) * parseFloat(item.tax_percent)).toFixed(2)
                            },
                            { cell: (item) => item.total_amount }
                        ]}
                    />
                </section>

                {/* PAYMENT DETAILS */}
                <section className="border p-4 rounded-lg">
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">Payment Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-gray-700">
                        <div>
                            <h4 className="font-medium">Payment Type</h4>
                            <p className="text-gray-500">{payment_types.find(item => item.value === order.payment_type)?.label || 'N/A'}</p>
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
                <section className="border p-4 rounded-lg space-y-4">
                    <h3 className="text-2xl font-bold text-gray-800">Transactions</h3>
                    <TableCard
                        columns={['Transaction Id', 'Transaction Type', 'Bank', 'Amount', 'P. Screenshot', 'Invoice', 'Payment Date', 'Entered On', 'Remark']}
                        data={order.transactions}
                        path="transaction"
                        rows={[
                            { cell: (item) => item.transaction_id || 'N/A' },
                            { cell: (item) => payment_methods.find(i => i.value === item.transaction_type)?.label || 'N/A' },
                            { cell: (item) => item.bank?.bank_name },
                            { cell: (item) => item.amount || '0.00' },
                            {
                                cell: (item) =>
                                    item.screen_shot && (
                                        <a href={item.screen_shot?.url} target='_blank' className="text-blue-600 hover:underline">
                                            <File />
                                        </a>
                                    )
                            },
                            {
                                cell: (item) =>
                                    item.invoice && (
                                        <a href={item.invoice?.url} target='_blank' className="text-blue-600 hover:underline">
                                            <File />
                                        </a>
                                    )
                            },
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
