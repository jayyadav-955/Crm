import DataTable from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { headbuttonclass } from '@/lib/utils';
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

    return (
        <AppLayout
            headData={{
                title: 'Targets',
                button: (
                    can('create-target') && <Button className={headbuttonclass} onClick={() => addTarget()}>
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
                dataurl={route('target.fetch')}
                tableid="target_table"
                columns={['Amount', 'Start Date', 'End Date', 'Assignee', 'Assiginor', 'Achieved', 'Descrption']}
                rows={[
                    { accessorKey: 'Amount', cell: (target) => `₹ ${target.amount}` },
                    { accessorKey: 'Start Date', cell: (target) => target.start_date },
                    { accessorKey: 'End Date', cell: (target) => target.end_date },
                    { accessorKey: 'Assignee', cell: (target) => target.assignee_user?.name },
                    { accessorKey: 'Assiginor', cell: (target) => target.assignor_user?.name },
                    {
                        accessorKey: 'Achieved', cell: (target) => {
                            const achieved = target.achieved_amount ?? 0;
                            const amount = target.amount ?? 0;
                            const percentage = amount > 0 ? (achieved / amount) * 100 : 0;

                            let barColor = 'bg-red-500';
                            if (percentage >= 75) {
                                barColor = 'bg-green-500';
                            } else if (percentage >= 40) {
                                barColor = 'bg-yellow-500';
                            }

                            return (
                                <div className="w-full">
                                    <div className="relative h-5 w-full rounded bg-gray-200 overflow-hidden">
                                        <div
                                            className={`absolute top-0 left-0 h-full ${barColor}`}
                                            style={{ width: `${Math.min(percentage, 100)}%` }}
                                        ></div>
                                        <div className="absolute w-full h-full flex items-center justify-center text-xs font-semibold text-white">
                                            {percentage.toFixed(1)}%
                                        </div>
                                    </div>
                                </div>
                            );
                        },
                    },
                    { accessorKey: 'Descrption', cell: (target) => target.description }
                ]}
                action={{
                    edit: (target) => { editTarget(target) },
                    delete: (target) => { deleteTarget(target) },
                }}
            />
        </AppLayout>
    );
}
