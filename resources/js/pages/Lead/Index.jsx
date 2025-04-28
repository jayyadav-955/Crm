import DataTable from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { headbuttonclass } from '@/lib/utils';
import { Head, Link, router } from '@inertiajs/react';
import { useContext } from 'react';

export default function Index({ pipeline, canDelete }) {
    const { can } = useRolePermissions();

    const { setOpenAlertWarn, setAwData } = useContext(AppContext);

    const deleteLead = (id) => {
        setAwData({
            path: route('lead.destroy', id),
            action: 'explode',
        });
        setOpenAlertWarn(true);
    };

    return (
        <AppLayout
            headData={{
                title: `${pipeline?.title} Leads`,
                button: can('create-lead') && (
                    <Button className={headbuttonclass} onClick={() => router.get(route('lead.create', route().params.pipeline))}>
                        Add New
                    </Button>
                ),
            }}
        >
            <Head title="Company" />
            <DataTable
                dataurl={route('lead.fetch', pipeline.id)}
                tableid={`lead_table_${pipeline.id}`}
                columns={['Title', 'Company Name', 'Company Phone', 'Agent', 'Stage']}
                rows={[
                    {
                        accessorKey: 'Title',
                        cell: (lead) => (
                            <Link href={route('lead.show', lead.id)} className="decoration-primary underline">
                                {lead.title}
                            </Link>
                        ),
                    },
                    { accessorKey: 'Company Name', cell: (lead) => lead.company.company_name },
                    { accessorKey: 'Company Phone', cell: (lead) => lead.company.phone },
                    { accessorKey: 'Agent', cell: (lead) => lead.agent?.name },
                    { accessorKey: 'Stage', cell: (lead) => lead.stage.title },
                ]}
                action={{
                    delete: can('delete-lead')? (id) => deleteLead(id) : null,
                }}
            />
        </AppLayout>
    );
}
