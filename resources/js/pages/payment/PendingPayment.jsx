import { Head, Link, useForm } from '@inertiajs/react';
import { useContext, useState } from 'react';
import { AppContext } from '@/context/ContextProvider';
import DataTable from '@/components/DataTable';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import Modal from '@/components/Modal';
import { payment_methods } from '@/lib/utils';
import SelectInput from '@/components/SelectInput';
import TextInput from '@/components/TextInput';
import TextareaInput from '@/components/TextareaInput';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const Form = ({ banks, pdata }) => {
    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, processing, errors } = useForm({
        company_id: pdata.company_id,
        payment_method: '',
        transaction_id: '',
        bank_id: '',
        amount: pdata.total_pending,
        p_screenshot: '',
        payment_date: '',
        remark: '',
    });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        const maxSize = 2 * 1024 * 1024;
        const allowedTypes = ['application/pdf', 'image/png', 'image/jpg', 'image/jpeg'];

        if (file) {
            if (file.size > maxSize) {
                alert('File size exceeds the 2MB limit.');
                setData('p_screenshot', '');
                return;
            }

            if (!allowedTypes.includes(file.type)) {
                alert('Only .pdf, .png, .jpg, .jpeg files are allowed.');
                setData('p_screenshot', '');
                return;
            }

            setData('p_screenshot', file);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('payment.add'), {
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    setOpenModal(false);
                }
            },
        });
    };

    return (
        <form onSubmit={submit}>
            <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                    <SelectInput
                        label="Transaction Type"
                        placeholder="Select Transaction Type"
                        options={payment_methods}
                        keys={{ titlekey: 'label', valuekey: 'value' }}
                        value={data.payment_method}
                        error={errors.payment_method}
                        onValueChange={(value) => setData('payment_method', value)}
                        disabled={data.payment_type === 'postpaid'}
                    />
                    <SelectInput
                        label="Bank"
                        placeholder="Select Bank"
                        options={banks}
                        keys={{ titlekey: 'bank_name', valuekey: 'id' }}
                        value={data.bank_id.toString()}
                        error={errors.bank_id}
                        onValueChange={(value) => setData('bank_id', value)}
                        disabled={data.payment_type === 'postpaid'}
                    />
                    <TextInput
                        label="Amount Paid"
                        type="number"
                        value={data.amount}
                        onChange={(e) => setData('amount', e.target.value)}
                    />
                    <TextInput
                        label="Transaction Id"
                        value={data.transaction_id}
                        error={errors.transaction_id}
                        onChange={(e) => setData('transaction_id', e.target.value)}
                        disabled={data.payment_type === 'postpaid'}
                    />
                    <TextInput
                        type="file"
                        label="Payment Screenshot"
                        error={errors.p_screenshot}
                        onChange={(e) => handleFileChange(e)}
                        accept="application/pdf, image/png, image/jpg, image/jpeg"
                    />
                    <TextInput
                        type="date"
                        label="Payment Date"
                        value={data.payment_date}
                        max={new Date().toISOString().split('T')[0]}
                        error={errors.payment_date}
                        onChange={(e) => setData('payment_date', e.target.value)}
                    />
                </div>

                <TextareaInput
                    label="Remark"
                    value={data.remark}
                    onChange={(e) => setData('remark', e.target.value)}
                    maxLength={255}
                    required
                />
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            Close
                        </Button>
                    </DialogClose>
                    <Button type="submit" disabled={processing}>Submit</Button>
                </DialogFooter>
            </div>
        </form>
    )
}


export default function PendingPayment({ banks }) {
    const { can } = useRolePermissions();

    const { setOpenModal } = useContext(AppContext)

    const [pendingData, setpendingData] = useState()

    const addPayment = (data) => {
        setpendingData(data)
        setOpenModal(true)
    }

    return (
        <AppLayout
            headData={{
                title: 'Pending Payments',
            }}
        >
            <Head title="Pending Payment" />

            <Modal title="Payment Form">
                <Form pdata={pendingData} banks={banks} />
            </Modal>

            <DataTable
                dataurl={route('payment.pendingfetch')}
                tableid="pending_payment_table"
                columns={['Company Name', 'Account Manager', 'Pending Amount', 'Action']}

                rows={[
                    { accessorKey: "Company Name", cell: (pending) => <Link href={route('company.show', pending.company_id)}>{pending.company.company_name}</Link> },
                    { accessorKey: "Account Manager", cell: (pending) => pending.company.account_manager.name },
                    { accessorKey: "Pending Amount", cell: (pending) => pending.total_pending },
                    { accessorKey: "Action", cell: (pending) => can('approve-payment') && <button className="bg-primary text-white px-2 py-1 rounded-sm" onClick={() => addPayment(pending)}>Add</button> },
                ]}
            />
        </AppLayout >
    );
}