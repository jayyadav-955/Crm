import SelectInput from '@/components/SelectInput';
import TextareaInput from '@/components/TextareaInput';
import TextInput from '@/components/TextInput';
import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { AppContext } from '@/context/ContextProvider';
import { status } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { useContext } from 'react';

export default function ApprovalForm({ pdata }) {
    const { setOpenModal } = useContext(AppContext);

    const { data, setData, post, processing, errors } = useForm({
        accounts_status: pdata.accounts_status || '',
        invoice_file: '',
        transaction_remark: '',
        invoice_number: '',
        invoice_date: '',
    });

    // payment_type: pdata?.payment_type || '',
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        const maxSize = 2 * 1024 * 1024;
        const allowedTypes = ['application/pdf'];

        if (file) {
            if (file.size > maxSize) {
                alert('File size exceeds the 2MB limit.');
                setData('invoice_file', '');
                return;
            }

            if (!allowedTypes.includes(file.type)) {
                alert('Only .pdf files are allowed.');
                setData('invoice_file', '');
                return;
            }

            setData('invoice_file', file);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('payment.accstatus', pdata.id), {
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    setOpenModal(false);
                }
            },
        });
    };

    return (
        <form onSubmit={submit}>
            <div className="space-y-3">
                <SelectInput
                    label="Status"
                    placeholder="Select Status"
                    options={status}
                    keys={{ valuekey: 'value', titlekey: 'label' }}
                    value={data.accounts_status}
                    error={errors.accounts_status}
                    onValueChange={(value) => setData('accounts_status', value)}
                    disabled={data.accounts_status && data.accounts_status !== 'pending' && data.accounts_status !== 'rejected'}
                />
                <TextInput
                    type="text"
                    label="Invoice Number"
                    value={data.invoice_number}
                    error={errors.invoice_number}
                    onChange={(e) => setData('invoice_number', e.target.value)}
                />
                <TextInput
                    type="date"
                    label="Invoice Date"
                    value={data.invoice_date}
                    error={errors.invoice_date}
                    onChange={(e) => setData('invoice_date', e.target.value)}
                />
                <TextareaInput
                    label="Remark"
                    value={data.transaction_remark}
                    onChange={(e) => setData('transaction_remark', e.target.value)}
                    maxLength={255}
                    required
                />
                <TextInput
                    type="file"
                    label="Invoice"
                    value={data.invoice}
                    error={errors.invoice_file}
                    onChange={(e) => handleFileChange(e)}
                    accept="application/pdf, image/png, image/jpg, image/jpeg"
                    disabled={data.accounts_status !== 'approved'}
                />
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            Close
                        </Button>
                    </DialogClose>
                    <Button type="submit" disabled={processing}>
                        Submit
                    </Button>
                </DialogFooter>
            </div>
        </form>
    );
}
