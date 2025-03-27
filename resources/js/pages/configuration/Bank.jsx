import { Head, useForm, usePage } from '@inertiajs/react';

import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import ConfigurationLayout from '@/layouts/configuration/layout';

import {
    DialogClose,
    DialogFooter
} from "@/components/ui/dialog"
import TextInput from '@/components/TextInput';
import TableCard from '@/components/TableCard';
import { useContext, useState } from 'react';
import Modal from '@/components/Modal';
import { AppContext } from '@/context/ContextProvider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import Status from '@/components/Status';

const Form = ({ bank }) => {
    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, put, processing, errors } = useForm({
        bank_name: bank?.bank_name || '',
        branch_name: bank?.branch_name || '',
        ifsc_code: bank?.ifsc_code || '',
        account_number: bank?.account_number || '',
        account_holder_name: bank?.account_holder_name || '',
        status: bank?.status ?? true
    });

    const submit = (e) => {
        e.preventDefault();
        if (bank) {
            put(route('bank.update', bank.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        } else {
            post(route('bank.store'), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        }
    };

    return (
        <form onSubmit={submit}>
            <div className="space-y-2">
                <TextInput
                    type="text"
                    label="Bank Name"
                    variable="bank_name"
                    value={data.bank_name}
                    error={errors.bank_name}
                    conditions={{ required: true, maxLength: 100 }}
                    onChange={(e) => setData('bank_name', e.target.value)}
                />
                <TextInput
                    type="text"
                    label="Branch Name"
                    variable="branch_name"
                    value={data.branch_name}
                    error={errors.branch_name}
                    conditions={{ required: false, maxLength: 100 }}
                    onChange={(e) => setData('branch_name', e.target.value)}
                />
                <TextInput
                    type="text"
                    label="IFSC Code"
                    variable="ifsc_code"
                    value={data.ifsc_code}
                    error={errors.ifsc_code}
                    conditions={{ required: false, maxLength: 50 }}
                    onChange={(e) => setData('ifsc_code', e.target.value)}
                />
                <TextInput
                    type="number"
                    label="Account Number"
                    variable="account_number"
                    value={data.account_number}
                    error={errors.account_number}
                    conditions={{ required: false, maxLength: 50 }}
                    onChange={(e) => setData('account_number', e.target.value)}
                />
                <TextInput
                    type="text"
                    label="Account Holder's Name"
                    variable="account_holder_name"
                    value={data.account_holder_name}
                    error={errors.account_holder_name}
                    conditions={{ required: false, maxLength: 100 }}
                    onChange={(e) => setData('account_holder_name', e.target.value)}
                />
                <div className="flex items-center space-x-2">
                    <Label htmlFor="status">Status</Label>
                    <Switch id="status" checked={data.status}
                        onCheckedChange={() => setData('status', !data.status)}
                    />
                </div>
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

export default function Bank({ banks }) {

    const { setOpenModal } = useContext(AppContext)

    const [bank, setBank] = useState('')

    const addBank = () => {
        setBank('')
        setOpenModal(true)
    }

    const editBank = (bank) => {
        setBank(bank)
        setOpenModal(true)
    }

    return (
        <ConfigurationLayout>
            <Head title="Banks" />
            <Modal title={bank ? 'Edit Bank' : 'Add Bank'}>
                <Form bank={bank} />
            </Modal>
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Banks" />
                    <Button onClick={() => addBank()}>Add</Button>
                </div>

                <TableCard
                    columns={['Bank Name', 'Branch Name', 'IFSC Code', 'Account Number', 'Account Holder Name', 'Status']}
                    data={banks}
                    path="bank"
                    rows={[
                        { cell: (bank) => bank.bank_name },
                        { cell: (bank) => bank.branch_name },
                        { cell: (bank) => bank.ifsc_code },
                        { cell: (bank) => bank.account_number },
                        { cell: (bank) => bank.account_holder_name },
                        { cell: (bank) => <Status status={bank.status} /> },
                        
                    ]}
                    action={{
                        edit: (bank) => { editBank(bank) },
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
