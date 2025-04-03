import DataTable from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { headbuttonclass, task_status } from '@/lib/utils';
import { Head, Link } from '@inertiajs/react';
import { useContext, useState } from 'react';
import TaskForm from './Form';
import Modal from '@/components/Modal';

export default function Index() {
    const task_type = route().params.task_type;

    const { can } = useRolePermissions();
    const { setOpenModal } = useContext(AppContext);

    const { setOpenAlertWarn, setAwData } = useContext(AppContext);

    const [task, setTask] = useState('');

    const addTask = () => {
        setTask('');
        setOpenModal(true);
    };

    const editTask = (task) => { 
        setTask(task);
        setOpenModal(true);
    };

    const deleteTask = (id) => {
        setAwData({
            path: route('task.destroy', id),
            action: 'explode',
        });
        setOpenAlertWarn(true);
    };

    const getStatusColorAndLabel = (status) => {
        const statusObj = task_status.find(item => item.value === status);
        return statusObj ? { color: statusObj.color, label: statusObj.label } : { color: 'bg-gray-500', label: 'Unknown' }; // Default to gray if status not found
    };

    return (
        <AppLayout
            headData={{
                title: 'Tasks',
                button: (
                    <Button className={headbuttonclass} onClick={() => addTask()}>
                        Add New
                    </Button>
                ),
            }}
        >
            <Head title="Task" />
            <Modal title={task ? 'Edit Task' : 'Add Task'}>
                <TaskForm task={task} />
            </Modal>
            <DataTable
                dataurl={route('task.fetch',task_type)}
                tableid="task_table"
                columns={['Title','Descrption','Start Time','End Time','Assignee','Assiginor','Status']}
                rows={[
                    { accessorKey: 'Title', cell: (task) =>task.title },
                    { accessorKey: 'Descrption', cell: (task) => task.description },
                    { accessorKey: 'Start Time', cell: (task) => task.start_time },
                    { accessorKey: 'End Time', cell: (task) => task.end_time },
                    { accessorKey: 'Assignee', cell: (task) => task.assignee_user?.name },
                    { accessorKey: 'Assiginor', cell: (task) => task.assignor_user?.name },
                    { 
                        accessorKey: 'Status', 
                        cell: (task) => {
                            const { color, label } = getStatusColorAndLabel(task.status);
                            return (
                                <span className={`${color} w-20 text-white text-center px-2 py-1 rounded-full text-xs`}>
                                    {label}
                                </span>
                            );
                        }
                    },
                ]}
                action={{
                    edit: (task) => { editTask(task) },
                    delete: (task) => { deleteTask(task) },
                }}
            />
        </AppLayout>
    );
}
