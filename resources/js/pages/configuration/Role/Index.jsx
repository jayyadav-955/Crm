import { Head, Link } from '@inertiajs/react';

import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import ConfigurationLayout from '@/layouts/configuration/layout'
import TableCard from '@/components/TableCard';
export default function Index({ roles }) {

    return (
        <ConfigurationLayout>
            <Head title="Roles" />
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Roles" />
                    <Button asChild>
                        <Link href={route('roles.create')}>Add</Link>
                    </Button>
                </div>

                <TableCard
                    columns={['Name']}
                    data={roles}
                    path="roles"
                    rows={[
                        { cell: (role) => role.name },
                    ]}
                    action={{
                        editlink: (id) => route('roles.edit', id),
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
