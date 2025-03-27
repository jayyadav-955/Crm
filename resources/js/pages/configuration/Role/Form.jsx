import { Head, Link, useForm } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import ConfigurationLayout from '@/layouts/configuration/layout';

import {
    DialogClose,
    DialogFooter
} from "@/components/ui/dialog"
import TextInput from '@/components/TextInput';
import { useContext, useEffect, useState } from 'react';
import { AppContext } from '@/context/ContextProvider';
import SelectInput from '@/components/SelectInput';
import { Checkbox } from '@/components/ui/checkbox';
import HeadingSmall from '@/components/heading-small';

export default function RoleForm({ role, permissions, rolePermissions }) {

    const { setOpenModal } = useContext(AppContext)
    const [selectedPermissions, setSelectedPermissions] = useState({});

    const { data, setData, post, processing, errors } = useForm({
        id: role?.id || '',
        name: role?.name || '',
        permissions: rolePermissions || []
    });

    useEffect(() => {
        const initializePermissions = () => {
            if (rolePermissions) {
                const newSelectedPermissions = {};

                Object.entries(permissions).forEach(([group, perms]) => {
                    const groupPermissions = {};
                    perms.forEach(permission => {
                        if (rolePermissions.includes(permission.id)) {
                            groupPermissions[permission.id] = true;
                        }
                    });

                    newSelectedPermissions[group] = groupPermissions;
                    newSelectedPermissions[`${group}-all`] = perms.every(permission => groupPermissions[permission.id]);
                });

                setSelectedPermissions(newSelectedPermissions);
            }
        };

        initializePermissions();
    }, []);

    useEffect(() => {
        const permissionIds = Object.entries(selectedPermissions)
            .flatMap(([key, value]) =>
                typeof value === 'object' ?
                    Object.entries(value)
                        .filter(([_, val]) => val === true)
                        .map(([id]) => id)
                    : []
            );

        setData('permissions', permissionIds);
    }, [selectedPermissions]);

    const groupedPermissions = Object.entries(permissions);

    const handlePermissionChange = (group, permissionId) => {
        setSelectedPermissions(prevState => {
            const newGroupState = {
                ...prevState[group],
                [permissionId]: !prevState[group]?.[permissionId]
            };

            const allSelected = permissions[group].every(permission => newGroupState[permission.id]);

            return {
                ...prevState,
                [group]: newGroupState,
                [`${group}-all`]: allSelected
            };
        });
    };

    const handleGroupChange = (group) => {
        const allSelected = selectedPermissions[group] && Object.values(selectedPermissions[group]).every(val => val);
        setSelectedPermissions(prevState => ({
            ...prevState,
            [group]: permissions[group].reduce((acc, permission) => {
                acc[permission.id] = !allSelected;
                return acc;
            }, {}),
            [`${group}-all`]: !allSelected
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('roles.store'), {
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    setOpenModal(false);
                }
            },
        });
    };

    return (
        <ConfigurationLayout>
            <Head title="Role" />
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title={!role ? "Create Role" : "Edit Role"} />
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => window.history.back()}>Back</Button>
                        <Button type="submit" disabled={processing} form="roleform">Submit</Button>
                    </div>
                </div>
                <form onSubmit={submit} id="roleform">
                    <div className="space-y-2">
                        <TextInput
                            type="text"
                            label="Name"
                            variable="name"
                            value={data.name}
                            error={errors.name}
                            conditions={{ required: true, maxLength: 20 }}
                            onChange={(e) => setData('name', e.target.value)}
                        />

                        <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-6 gap-2">
                            {groupedPermissions.map(([group, perms], groupIndex) => (
                                <div key={groupIndex} className="mb-1 p-4 border rounded shadow-md">
                                    <label className="flex items-center mb-2">
                                        <Checkbox
                                            className="mr-2"
                                            checked={selectedPermissions[`${group}-all`] || false}
                                            onCheckedChange={() => handleGroupChange(group)}
                                        />
                                        <span className="font-semibold text-lg">{group.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}</span>
                                    </label>
                                    <div className="ml-4 grid grid-cols-1 gap-2">
                                        {perms.map((permission, index) => (
                                            <label className="flex items-center" key={index}>
                                                <Checkbox
                                                    className="mr-2"
                                                    checked={!!selectedPermissions[group]?.[permission.id]}
                                                    onCheckedChange={() => handlePermissionChange(group, permission.id)}
                                                />
                                                <span>{permission.name.replace('_', ' ')}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </form>
            </div>
        </ConfigurationLayout>
    );
}
