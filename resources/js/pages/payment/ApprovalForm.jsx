import SelectInput from "@/components/SelectInput";
import TextareaInput from "@/components/TextareaInput";
import TextInput from "@/components/TextInput";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { AppContext } from "@/context/ContextProvider";
import { status } from "@/lib/utils";
import { useForm } from "@inertiajs/react";
import { useContext } from "react";

export default function ApprovalForm({ pdata }) {
    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, processing, errors } = useForm({
        accounts_status: '',
        invoice_file: '',
        transaction_remark: '',
    });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        const maxSize = 2 * 1024 * 1024;
        const allowedTypes = ['application/pdf', 'image/png', 'image/jpg', 'image/jpeg'];

        if (file) {
            if (file.size > maxSize) {
                alert('File size exceeds the 2MB limit.');
                setData('invoice_file', '');
                return;
            }

            if (!allowedTypes.includes(file.type)) {
                alert('Only .pdf, .png, .jpg, .jpeg files are allowed.');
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
                    error={errors.invoice}
                    onChange={(e) => handleFileChange(e)}
                    accept="application/pdf, image/png, image/jpg, image/jpeg"
                    disabled={pdata.payment_type === 'postpaid' || data.accounts_status !== 'approved'}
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