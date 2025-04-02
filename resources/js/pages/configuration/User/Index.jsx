import { Head, Link, useForm } from '@inertiajs/react';

import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import ConfigurationLayout from '@/layouts/configuration/layout'
import TableCard from '@/components/TableCard';
import MultiSelectInput from '@/components/MultiSelectInput';
import Modal from '@/components/Modal';
import { AppContext } from '@/context/ContextProvider';
import { useContext, useState } from 'react';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { PlusIcon } from 'lucide-react';
import useRolePermissions from '@/lib/permissionutils';

const RoleForm = ({ user, roles }) => {

    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, processing, errors } = useForm({
        user_id: user.id || '',
        role_ids: user.roles?.map(role => role.id) || [],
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
                    values={data.role_ids?.filter(id => !roles.includes(id))}
                    error={errors.role_ids}
                    setdata={(values) => setData(prevData => ({ ...prevData, role_ids: values }))}
                    required
                />

                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            Close
                        </Button>
                    </DialogClose>
                    <Button type="submit" disabled={processing}>Submit</Button>
                </DialogFooter>
            </div>
        </form>
    )
}

export default function Index({ users, roles }) {

    const { can } = useRolePermissions();

    const { setOpenModal } = useContext(AppContext)

    const [user, setUser] = useState('')

    const roleModify = (user) => {
        setUser(user)
        setOpenModal(true)
    }

    return (
        <ConfigurationLayout>
            <Head title="Users" />

            <Modal title="User Roles">
                <RoleForm user={user} roles={roles} />
            </Modal>

            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Users" />
                    <Button asChild>
                        <Link href={route('users.create')}>Add</Link>
                    </Button>
                </div>

                <TableCard
                    columns={['Name', 'Email', 'Phone', 'Team', 'Manager', 'Role']}
                    data={users}
                    path="users"
                    rows={[
                        { cell: (user) => user.name },
                        { cell: (user) => user.email },
                        { cell: (user) => user.phone_no },
                        { cell: (user) => user.team?.name },
                        { cell: (user) => user.manager?.name },
                        {
                            cell: (user) => (
                                <div className="flex gap-2 items-center">
                                    {user.roles?.map((role) => role.name).join(', ')}
                                    {can('roles-management') && <button onClick={() => roleModify(user)}>
                                        <PlusIcon color="blue" />
                                    </button>}
                                </div>
                            )
                        },
                    ]}
                    action={{
                        editlink: (id) => route('users.edit', id),
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
