import { Head, Link, router } from '@inertiajs/react';
import { useContext } from 'react';
import { AppContext } from '@/context/ContextProvider';
import DataTable from '@/components/DataTable';
import AppLayout from '@/layouts/app-layout';
import { headbuttonclass } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CreditCardIcon, EditIcon, TrashIcon } from 'lucide-react';
import useRolePermissions from '@/lib/permissionutils';

export default function Index({ business_types }) {
    const { can } = useRolePermissions();

    const { setOpenAlertWarn, setAwData } = useContext(AppContext)

    const deleteCompany = (id) => {
        setAwData({
            path: route('company.destroy', id),
            action: 'explode'
        })
        setOpenAlertWarn(true)
    };

    const columns = ['Name', 'Email', 'Phone', 'Username/s', 'City', 'Website', 'Account Manager']

    return (
        <AppLayout
            headData={{
                title: 'Company',
                button: can('create-company') && <Button className='' onClick={() => router.get(route('company.create'))}>Add New</Button>,
            }}
        >
            <Head title="Company" />
            <DataTable
                dataurl={route('company.fetch')}
                tableid="company_table"
                columns={columns}

                filters={[
                    { name: "business_type", options: business_types, title: 'Business Type', type: 'select', keys: { valuekey: 'id', titlekey: 'title' } },
                ]}

                rows={[
                    { accessorKey: "Name", cell: (company) => <Link href={route('company.show', company.id)} className='underline decoration-primary'>{company.company_name}</Link> },
                    // { accessorKey: "Business Type", cell: (company) => company.business_type?.title },
                    { accessorKey: "Email", cell: (company) => company.email },
                    { accessorKey: "Phone", cell: (company) => company.phone },
                    {
                        accessorKey: "Username/s",
                        cell: (company) => company.services?.map((service, index) => (
                            <div key={index}>
                                <strong>{service.category.title}</strong>: {service.username}
                            </div>
                        ))
                    },
                    { accessorKey: "City", cell: (company) => company.city_state?.district },
                    { accessorKey: "Website", cell: (company) => company.website },
                    { accessorKey: "Account Manager", cell: (company) => company.account_manager.name }
                ]}

                action={{
                    slot: can('create-payment') ? (company) => <Link href={route('payment.create', company.id)} className="bg-yellow-500 p-1 h-7 w-7 rounded-md flex items-center" title='Payment'>
                        <CreditCardIcon className="w-6 h-6 text-white hover:" />
                    </Link> : null,
                    editlink: can('edit-company') ? (id) => route('company.edit', id) : null,
                    delete: can('delete-company') ? (id) => deleteCompany(id) : null
                }}
            />
        </AppLayout >
    );
}