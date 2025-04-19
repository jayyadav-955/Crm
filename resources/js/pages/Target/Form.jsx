import SelectInput from '@/components/SelectInput';
import TextareaInput from '@/components/TextareaInput';
import TextInput from '@/components/TextInput';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { AppContext } from '@/context/ContextProvider';
import useRolePermissions from '@/lib/permissionutils';
import { task_status, tnumber } from '@/lib/utils';
import { useForm, usePage } from '@inertiajs/react';
import { DialogClose } from '@radix-ui/react-dialog';
import { useContext } from 'react';

const TargetForm = ({ target }) => {
    // console.log(target);
    const { can } = useRolePermissions();

    const hdata = usePage().props;
    const users = hdata.users;

    const { setOpenModal } = useContext(AppContext);

    const { data, setData, post, put, processing, errors } = useForm({
        amount: target?.amount || '',
        description: target?.description || '',
        assignee: target?.assignee || '',
        start_date: target?.start_date || '',
        end_date: target?.end_date || '',
        status: target?.status || '',
    });

    const conditions = {
        amount: { required: true, maxLength: 50 },
        description: { maxLength: 1000 },
        start_date: { required: true },
        assignee: { required: true },
        end_date: { required: true, min: data.start_date },
    };

    const submit = (e) => {
        e.preventDefault();
        if (target) {
            put(route('target.update', target.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        } else {
            post(route('target.store'), {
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
                    label="Amount"
                    variable="amount"
                    value={tnumber(data.amount)}
                    error={errors.amount}
                    conditions={conditions.amount}
                    onChange={(e) => setData('amount', e.target.value)}
                />
                <TextInput
                    type="date"
                    label="Start Date"
                    variable="start_date"
                    value={data.start_date}
                    error={errors.start_date}
                    conditions={conditions.start_date}
                    onChange={(e) => setData('start_date', e.target.value)}
                />
                <TextInput
                    type="date"
                    label="End Date"
                    variable="end_date"
                    value={data.end_date}
                    error={errors.end_date}
                    conditions={conditions.end_date}
                    onChange={(e) => setData('end_date', e.target.value)}
                />
                <SelectInput
                    label="Assign To"
                    placeholder="Select User"
                    options={users}
                    keys={{ valuekey: 'id', titlekey: 'name' }}
                    value={data.assignee?.toString()}
                    error={errors.assignee}
                    onValueChange={(value) => setData('assignee', value)}
                />
                <TextareaInput
                    label="Description"
                    value={data.description}
                    error={errors.description}
                    conditions={conditions.description}
                    onChange={(e) => setData('description', e.target.value)}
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
};

export default TargetForm;