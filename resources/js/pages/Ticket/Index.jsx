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

    return (
        <AppLayout
            headData={{
                title: "Support Ticket",
                // button: can('create-ticket') && <Button className={headbuttonclass} onClick={() => router.get(route('ticket.create', route().params.pipeline))}>Add New</Button>,
            }}
        >
            <Head title="Tickets" />
            <DataTable
                dataurl={route('ticket.fetch')}
                tableid="ticket_table"

                columns={['Ticket No.', 'Helptopic','Company Name', 'Company Phone', 'Agent', 'Stage']}

                rows={[
                    { accessorKey: "Ticket No.", cell: (ticket) => <Link href={route('ticket.show', ticket.id)} className='underline decoration-primary'>{ticket.ticketno}</Link> },
                    { accessorKey: "Subject", cell: (ticket) => <Link href={route('ticket.show', ticket.id)}>{ticket.subject}</Link> },
                    { accessorKey: "Helptopic", cell: (ticket) => ticket.helptopic.title },
                    { accessorKey: "Company Name", cell: (ticket) => ticket.company.company_name },
                    { accessorKey: "Company Phone", cell: (ticket) => ticket.company.phone },
                    { accessorKey: "Agent", cell: (ticket) => ticket.agent?.name },
                    { accessorKey: "Stage", cell: (ticket) => ticket.stage.title }
                ]}

                action={{
                    // editlink: can('edit-ticket') ? (id) => route('ticket.edit', id) : null,
                    // delete: can('delete-ticket') ? (id) => deleteCompany(id) : null
                }}
            />
        </AppLayout >
    );
}