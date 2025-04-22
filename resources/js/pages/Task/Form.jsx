import SelectInput from '@/components/SelectInput';
import TextareaInput from '@/components/TextareaInput';
import TextInput from '@/components/TextInput';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { AppContext } from '@/context/ContextProvider';
import useRolePermissions from '@/lib/permissionutils';
import { task_status } from '@/lib/utils';
import { useForm, usePage } from '@inertiajs/react';
import { DialogClose } from '@radix-ui/react-dialog';
import { useContext } from 'react';

const TaskForm = ({ task, fetchTasks }) => {
    const { can } = useRolePermissions();

    const hdata = usePage().props;
    const users = hdata.users;

    const { setOpenModal } = useContext(AppContext);

    const { data, setData, post, put, processing, errors } = useForm({
        title: task?.title || '',
        description: task?.description || '',
        assignee: task?.assignee || '',
        start_time: task?.start_time || '',
        end_time: task?.end_time || '',
        status: task?.status || '',
        assignor: task?.assignor,
    });

    const conditions = {
        title: { required: true, maxLength: 50 },
        description: { maxLength: 250 },
        start_time: { required: true },
        end_time: { required: true, min: data.start_time },
    };

    const submit = (e) => {
        e.preventDefault();
        if (task) {
            put(route('task.update', task.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                        fetchTasks();
                    }
                },
            });
        } else {
            post(route('task.store'), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                        fetchTasks();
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
                    label="Title"
                    variable="title"
                    value={data.title}
                    error={errors.title}
                    conditions={conditions.title}
                    onChange={(e) => setData('title', e.target.value)}
                />
                <TextareaInput
                    label="Description"
                    value={data.description}
                    error={errors.description}
                    conditions={conditions.description}
                    onChange={(e) => setData('description', e.target.value)}
                />
                <TextInput
                    type="datetime-local"
                    label="Start Time"
                    variable="start_time"
                    value={data.start_time}
                    error={errors.start_time}
                    conditions={conditions.start_time}
                    onChange={(e) => setData('start_time', e.target.value)}
                />
                <TextInput
                    type="datetime-local"
                    label="End Time"
                    variable="end_time"
                    value={data.end_time}
                    error={errors.end_time}
                    conditions={conditions.end_time}
                    onChange={(e) => setData('end_time', e.target.value)}
                />
                <SelectInput
                    label="Assign To"
                    options={users}
                    keys={{ valuekey: 'id', titlekey: 'name' }}
                    value={data.assignee?.toString()}
                    error={errors.assignee}
                    onValueChange={(value) => setData('assignee', value)}
                />
                {task && (
                    <SelectInput
                        label="Status"
                        options={task_status}
                        keys={{ valuekey: 'value', titlekey: 'label' }}
                        value={data.status}
                        error={errors.status}
                        onValueChange={(value) => setData('status', value)}
                    />
                )}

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

export default TaskForm;
