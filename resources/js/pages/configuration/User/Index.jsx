import { Head, Link, useForm } from '@inertiajs/react';

import DataTable from '@/components/DataTable';
import HeadingSmall from '@/components/heading-small';
import Modal from '@/components/Modal';
import MultiSelectInput from '@/components/MultiSelectInput';
import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { AppContext } from '@/context/ContextProvider';
import ConfigurationLayout from '@/layouts/configuration/layout';
import useRolePermissions from '@/lib/permissionutils';
import { PlusIcon } from 'lucide-react';
import { useContext, useState } from 'react';

const RoleForm = ({ user, roles }) => {
    const { setOpenModal } = useContext(AppContext);

    const { data, setData, post, processing, errors } = useForm({
        user_id: user.id || '',
        role_ids: user.roles?.map((role) => role.id) || [],
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('roles.assign'), {
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    setOpenModal(false);
                }
            },
        });
    };

    return (
        <form onSubmit={submit}>
            <div className="space-y-2">
                <MultiSelectInput
                    label="Roles"
                    keys={{ valuekey: 'id', titlekey: 'name' }}
                    placeholder="Select Role/s"
                    options={roles}
                    values={data.role_ids?.filter((id) => !roles.includes(id))}
                    error={errors.role_ids}
                    setdata={(values) => setData((prevData) => ({ ...prevData, role_ids: values }))}
                    required
                />

                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            Close
                        </Button>
                    </DialogClose>
                    <Button type="submit" disabled={processing}>
                        Submit
                    </Button>
                </DialogFooter>
            </div>
        </form>
    );
};

export default function Index({ teams, roles }) {
    const { can } = useRolePermissions();

    const { setOpenModal, setOpenAlertWarn, setAwData } = useContext(AppContext);

    const [user, setUser] = useState('');

    const roleModify = (user) => {
        setUser(user);
        setOpenModal(true);
    };

    const deleteUser = (id) => {
        setAwData({
            path: route('users.destroy', id),
            action: 'explode'
        })
        setOpenAlertWarn(true)
    };

    return (
        <ConfigurationLayout>
            <Head title="Users" />

            <Modal title="User Roles">
                <RoleForm user={user} roles={roles} />
            </Modal>

            <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                    <HeadingSmall title="Users" />
                    <Button asChild>
                        <Link href={route('users.create')}>Add</Link>
                    </Button>
                </div>

                <div>
                    <DataTable
                        dataurl={route('users.fetch')}
                        tableid="users_table"
                        columns={['Name', 'Email', 'Phone', 'Team', 'Manager', 'Role']}
                        filters={[
                            { name: 'team', options: teams, title: 'Team', type: 'select', keys: { valuekey: 'id', titlekey: 'name' }},
                            { name: 'role', options: roles, title: 'Role', type: 'select', keys: { valuekey: 'id', titlekey: 'name' }}
                        ]}
                        rows={[
                            { accessorKey: 'Name', cell: (user) => user.name },
                            { accessorKey: 'Email', cell: (user) => user.email },
                            { accessorKey: 'Phone', cell: (user) => user.phone_no },
                            { accessorKey: 'Team', cell: (user) => user.team?.name },
                            { accessorKey: 'Manager', cell: (user) => user.manager?.name },
                            {
                                accessorKey: 'Role',
                                cell: (user) => (
                                    <div className="flex items-center gap-2">
                                        {user.roles?.map((role) => role.name).join(', ')}
                                        {can('roles-management') && (
                                            <button onClick={() => roleModify(user)}>
                                                <PlusIcon color="blue" />
                                            </button>
                                        )}
                                    </div>
                                ),
                            },
                        ]}
                        action={{
                            editlink: (id) => route('users.edit', id),
                            delete: (id) => deleteUser(id),
                        }}
                    />
                </div>
            </div>
        </ConfigurationLayout>
    );
}
