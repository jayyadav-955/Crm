import { Head, Link, router, useForm } from '@inertiajs/react';

import DataTable from '@/components/DataTable';
import HeadingSmall from '@/components/heading-small';
import Modal from '@/components/Modal';
import MultiSelectInput from '@/components/MultiSelectInput';
import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { AppContext } from '@/context/ContextProvider';
import ConfigurationLayout from '@/layouts/configuration/layout';
import useRolePermissions from '@/lib/permissionutils';
import { Copy, KeyRoundIcon, Loader2Icon, PlusIcon } from 'lucide-react';
import { useContext, useEffect, useState } from 'react';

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

const OtLogin = ({ user }) => {
    const [loginLink, setLoginLink] = useState(null);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!user?.id) return;

        setLoading(true);

        router.post(
            route('users.createmglink'),
            { user_id: user.id },
            {
                onSuccess: (page) => {
                    const link = page.props.flash?.response?.login_link;
                    if (link) setLoginLink(link);
                    setLoading(false);
                },
                onError: () => setLoading(false),
            }
        );
    }, [user]);

    const handleCopy = () => {
        if (loginLink) {
            navigator.clipboard.writeText(loginLink).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            });
        }
    };

    return (
        <div className="p-4 rounded-lg border shadow-sm bg-white max-w-xl mx-auto">

            {loading && (
                <div className="flex items-center space-x-2 text-gray-600">
                    <Loader2Icon className="animate-spin w-5 h-5" />
                    <span>Generating secure link...</span>
                </div>
            )}

            {loginLink && !loading && (
                <div className="flex items-center gap-2 bg-gray-100 rounded-md">
                    {/* <span
                        className="text-blue-600 underline"
                    >
                        {loginLink}
                    </span> */}

                    <button
                        // onClick={() =>window.open(
                        //     loginLink,
                        //     '_blank',
                        //     'scrollbars=yes,resizable=yes,width=600,height=600'
                        // )}
                        className="text-blue-600 underline"
                        title="Open one-time login link in new tab"
                    >
                        {loginLink}
                    </button>
                    <button
                        onClick={handleCopy}
                        className="text-gray-600 hover:text-blue-600 transition"
                        title="Copy to clipboard"
                    >
                        <Copy className="w-5 h-5" />
                    </button>
                    {copied && (
                        <span className="text-sm text-green-600 ml-2">Copied!</span>
                    )}
                </div>
            )}
        </div>
    );
};

export default function Index({ teams, roles }) {

    const [formType, setFormType] = useState('');

    const { can } = useRolePermissions();

    const { setOpenModal, setOpenAlertWarn, setAwData } = useContext(AppContext);

    const [user, setUser] = useState('');

    const roleModify = (user) => {
        setFormType('roleform')
        setUser(user);
        setOpenModal(true);
    };

    const otlogin = (user) => {
        setFormType('otloginform')
        setUser(user);
        setOpenModal(true);
    }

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

            <Modal title={formType === 'roleform' ? 'User Roles' : 'One-Time Login Link'}>
                {formType == 'roleform' ?
                    <RoleForm user={user} roles={roles} /> :
                    <OtLogin user={user} />
                }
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
                        columns={['Name', 'Email', 'Phone', 'Direct Login', 'Team', 'Manager', 'Role']}
                        filters={[
                            { name: 'team', options: teams, title: 'Team', type: 'select', keys: { valuekey: 'id', titlekey: 'name' } },
                            { name: 'role', options: roles, title: 'Role', type: 'select', keys: { valuekey: 'id', titlekey: 'name' } }
                        ]}
                        rows={[
                            { accessorKey: 'Name', cell: (user) => user.name },
                            { accessorKey: 'Email', cell: (user) => user.email },
                            { accessorKey: 'Phone', cell: (user) => user.phone_no },
                            { accessorKey: 'Direct Login', cell: (user) => <button onClick={() => otlogin(user)}><KeyRoundIcon size={18} /></button> },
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
