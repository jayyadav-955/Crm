import { Head, Link } from '@inertiajs/react';

import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import ConfigurationLayout from '@/layouts/configuration/layout'
import useRolePermissions from '@/lib/permissionutils';
import Status from '@/components/Status';
import TableCard from '@/components/TableCard';

export default function Index({ pipelines }) {

    const { can } = useRolePermissions();

    return (
        <ConfigurationLayout>
            <Head title="Pipeline" />

            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Pipeline" />
                    <Button asChild>
                        <Link href={route('pipeline.create')}>Add</Link>
                    </Button>
                </div>

                <TableCard
                    columns={['Title', 'Status']}
                    data={pipelines}
                    path="pipeline"
                    rows={[
                        { cell: (pipeline) => pipeline.title },
                        { cell: (pipeline) => <Status status={pipeline.status} /> },
                    ]}
                    action={{
                        editlink: (id) => route('pipeline.edit', id),
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
