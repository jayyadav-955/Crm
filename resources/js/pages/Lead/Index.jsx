import { Head, Link, router } from '@inertiajs/react';
import { useContext } from 'react';
import { AppContext } from '@/context/ContextProvider';
import DataTable from '@/components/DataTable';
import AppLayout from '@/layouts/app-layout';
import { headbuttonclass } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CreditCardIcon } from 'lucide-react';
import useRolePermissions from '@/lib/permissionutils';

export default function Index({ pipeline }) {

    const { can } = useRolePermissions();

    const { setOpenAlertWarn, setAwData } = useContext(AppContext)

    const deleteCompany = (id) => {
        setAwData({
            path: route('company.destroy', id),
            action: 'explode'
        })
        setOpenAlertWarn(true)
    };

    return (
        <AppLayout
            headData={{
                title: `${pipeline?.title} Leads`,
                button: can('create-lead') && <Button className={headbuttonclass} onClick={() => router.get(route('lead.create', route().params.pipeline))}>Add New</Button>,
            }}
        >
            <Head title="Company" />
            <DataTable
                dataurl={route('lead.fetch', pipeline.id)}
                tableid={`lead_table_${pipeline.id}`}

                columns={['Title', 'Company Name', 'Company Phone', 'Agent', 'Stage']}

                rows={[
                    { accessorKey: "Title", cell: (lead) => <Link href={route('lead.show', lead.id)}>{lead.company.company_name}</Link> },
                    { accessorKey: "Company Name", cell: (lead) => lead.company.company_name },
                    { accessorKey: "Company Phone", cell: (lead) => lead.company.phone },
                    { accessorKey: "Agent", cell: (lead) => lead.agent?.name },
                    { accessorKey: "Stage", cell: (lead) => lead.stage.title }
                ]}

                action={{
                    // editlink: can('edit-lead') ? (id) => route('lead.edit', id) : null,
                    // delete: can('delete-lead') ? (id) => deleteCompany(id) : null
                }}
            />
        </AppLayout >
    );
}