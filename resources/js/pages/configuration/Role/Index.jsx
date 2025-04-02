import { Head, Link } from '@inertiajs/react';

import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import ConfigurationLayout from '@/layouts/configuration/layout'
import TableCard from '@/components/TableCard';
export default function Index({ teams }) {

    return (
        <ConfigurationLayout>
            <Head title="Roles" />
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Teams" />
                    <Button asChild>
                        <Link href={route('team.create')}>Add</Link>
                    </Button>
                </div>

                <TableCard
                    columns={['Name', 'Slug']}
                    data={teams}
                    path="team"
                    rows={[
                        { cell: (team) => team.name },
                        { cell: (team) => team.slug }
                    ]}
                    action={{
                        editlink: (id) => route('team.edit', id),
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
