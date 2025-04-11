import DataTable from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { headbuttonclass, task_status } from '@/lib/utils';
import { Head, Link } from '@inertiajs/react';
import { useContext, useState } from 'react';
import TargetForm from './Form';
import Modal from '@/components/Modal';

export default function Index() {

    const { can } = useRolePermissions();
    const { setOpenModal } = useContext(AppContext);

    const { setOpenAlertWarn, setAwData } = useContext(AppContext);

    const [target, setTarget] = useState('');

    const addTarget = () => {
        setTarget('');
        setOpenModal(true);
    };

    const editTarget = (target) => { 
        setTarget(target);
        setOpenModal(true);
    };

    const deleteTarget = (id) => {
        setAwData({
            path: route('target.destroy', id),
            action: 'explode',
        });
        setOpenAlertWarn(true);
    };

    const getStatusColorAndLabel = (status) => {
        const statusObj = task_status.find(item => item.value === status);
        return statusObj ? { color: statusObj.color, label: statusObj.label } : { color: 'bg-gray-500', label: 'Unknown' }; 
    };

    return (
        <AppLayout
            headData={{
                title: 'Targets',
                button: (
                    <Button className={headbuttonclass} onClick={() => addTarget()}>
                        Add Target
                    </Button>
                ),
            }}
        >
            <Head title="Target" />
            <Modal title={target ? 'Edit Target' : 'Add Target'}>
                <TargetForm target={target} />    
            </Modal>
            <DataTable
                // dataurl={route('target.fetch',task_type)}
                dataurl={route('target.fetch')}

                tableid="target_table"
                columns={['Amount','Descrption','Start Date','End Date','Assignee','Assiginor']}
                rows={[
                    { accessorKey: 'Amount', cell: (target) =>target.amount },
                    { accessorKey: 'Descrption', cell: (target) => target.description },
                    { accessorKey: 'Start Date', cell: (target) => target.start_date },
                    { accessorKey: 'End Date', cell: (target) => target.end_date },
                    { accessorKey: 'Assignee', cell: (target) => target.assignee_user?.name },
                    { accessorKey: 'Assiginor', cell: (target) => target.assignor_user?.name },
                    // { 
                    //     accessorKey: 'Status', 
                    //     cell: (target) => {
                    //         const { color, label } = getStatusColorAndLabel(target.status);
                    //         return (
                    //             <div className={`${color} w-20 text-white text-center px-2 py-1 rounded-full text-xs`}>
                    //                 {label}
                    //             </div>
                    //         );
                    //     }
                    // },
                ]}
                action={{
                    edit: (target) => { editTarget(target) },
                    delete: (target) => { deleteTarget(target) },
                }}
            />
        </AppLayout>
    );
}
