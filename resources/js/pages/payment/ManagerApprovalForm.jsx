import SelectInput from "@/components/SelectInput";
import TextareaInput from "@/components/TextareaInput";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { AppContext } from "@/context/ContextProvider";
import { status } from "@/lib/utils";
import { useForm } from "@inertiajs/react";
import { useContext } from "react";

export default function ManagerApprovalForm({ pdata }) {

    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, processing, errors } = useForm({
        manager_status: pdata.manager_status ?? '',
        manager_remark: pdata.manager_remark ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('payment.managerstatus', pdata.id), {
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
                    value={data.manager_status}
                    error={errors.manager_status}
                    onValueChange={(value) => setData('manager_status', value)}
                />
                <TextareaInput
                    label="Remark"
                    value={data.manager_remark}
                    onChange={(e) => setData('manager_remark', e.target.value)}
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