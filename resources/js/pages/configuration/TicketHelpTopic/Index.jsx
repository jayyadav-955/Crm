import { Head, Link } from '@inertiajs/react';

import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import ConfigurationLayout from '@/layouts/configuration/layout'
import useRolePermissions from '@/lib/permissionutils';
import Status from '@/components/Status';
import TableCard from '@/components/TableCard';

export default function Index({ tickethelptopics }) {

    const { can } = useRolePermissions();

    return (
        <ConfigurationLayout>
            <Head title="Ticket Help Topic" />

            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Ticket Help Topic" />
                    <Button asChild>
                        <Link href={route('ticket-help-topic.create')}>Add</Link>
                    </Button>
                </div>

                <TableCard
                    columns={['Title', 'Status']}
                    data={tickethelptopics}
                    path="ticket-help-topic"
                    rows={[
                        { cell: (tickethelptopics) => tickethelptopics.title },
                        { cell: (tickethelptopics) => <Status status={tickethelptopics.status} /> },
                    ]}
                    action={{
                        editlink: (id) => route('ticket-help-topic.edit', id),
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
