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

            <div className="p-6 bg-white shadow-lg rounded-xl space-y-8">
                {formType === 'accounts' ? <Modal title="Payment Approval Form">
                    <ApprovalForm pdata={modalData} />
                </Modal> :
                    <Modal title="Payment Approval Form">
                        <ManagerApprovalForm pdata={modalData} />
                    </Modal>
                }

                {/* HEADER INFO */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">Service Name</h2>
                        <p className="text-gray-500">{order.service?.title || 'N/A'}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">Platform</h2>
                        <p className="text-gray-500">{order.platform_url?.link || 'N/A'}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">Username</h2>
                        <p className="text-gray-500">{order.username || 'N/A'}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">Created By</h2>
                        <p className="text-gray-500">{order.created_by?.name || 'N/A'}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">Date</h2>
                        <p className="text-gray-500">{new Date(order.created_at).toLocaleString()}</p>
                    </div>
                </div>

                {/* ORDER INFO */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {order.manager_status !== null && <div>
                        <h2 className="text-xl font-semibold text-gray-700">Manager Approval</h2>
                        <div className="flex gap-2 items-center">
                            <p className="text-gray-500">{capitalize(order.manager_status)}</p>
                            {hasRole('Sales Manager') && order.manager_status !== 'approved' && <button onClick={() => { setModalData(order); setformType('manager'); setOpenModal(true) }}>
                                <PencilIcon size={18} color="blue" />
                            </button>}
                        </div>
                    </div>}

                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">Accounts Approval</h2>
                        <div className="flex gap-2 items-center">
                            <p className="text-gray-500">{capitalize(order.accounts_status)}</p>
                            {(can('approve-payment') && (order.manager_status === 'approved' || order.manager_status === null) && order.accounts_status === 'pending') && <button onClick={() => { setModalData(order); setformType('accounts'); setOpenModal(true) }}>
                                <PencilIcon size={18} color="blue" />
                            </button>}
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">Approved/Rejected By</h2>
                        <p className="text-gray-500">{order.accounts_app_rej_by?.name || 'N/A'}</p>
                    </div>
                </div>

                {/* SERVICE ITEMS TABLE */}
                <div className="space-y-4">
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
                            { cell: (item) => ((item.total_amount / (100 + parseFloat(item.tax_percent))) * parseFloat(item.tax_percent)).toFixed(2) },
                            { cell: (item) => item.total_amount }
                        ]}
                    // action={{
                    //     edit: (item) => { console.log('Edit', item); },
                    //     delete: true,
                    // }}
                    />
                </div>

                {/* PAYMENT DETAILS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">Payment Type</h2>
                        <p className="text-gray-500">{payment_types.find(item => item.value === order.payment_type)?.label || 'N/A'}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">Total Amount (inc. Tax)</h2>
                        <p className="text-gray-500">{order.total_amount}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">Pending Amount</h2>
                        <p className="text-gray-500">{order.amount_pending}</p>
                    </div>
                </div>

                {/* TRANSACTION TABLE */}
                <div className="space-y-4">
                    <h3 className="text-2xl font-bold text-gray-800">Transactions</h3>
                    <TableCard
                        columns={['Transaction Id', 'Transaction Type', 'Bank', 'Amount', 'P. Screenshot', 'Invoice', 'Payment Date']}
                        data={order.transactions}
                        path="transaction"
                        rows={[
                            { cell: (item) => item.transaction_id || 'N/A' },
                            { cell: (item) => payment_methods.find(i => i.value === item.transaction_type)?.label || 'N/A' },
                            { cell: (item) => item.bank?.bank_name },
                            { cell: (item) => item.amount || '0.00' },
                            {
                                cell: (item) => (
                                    item.screen_shot && (
                                        <a href={item.screen_shot?.url} target='_blank' className="text-primary hover:text-blue-600 transition">
                                            <File />
                                        </a>
                                    )
                                )
                            },
                            {
                                cell: (item) => (
                                    item.invoice && (
                                        <a href={item.invoice?.url} target='_blank' className="text-primary hover:text-blue-600 transition">
                                            <File />
                                        </a>
                                    )
                                )
                            },
                            { cell: (item) => item.payment_date }
                        ]}
                    />
                </div>
            </div>
        </AppLayout>
    );
}
