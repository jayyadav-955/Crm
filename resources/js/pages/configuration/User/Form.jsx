import { Head, useForm } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import ConfigurationLayout from '@/layouts/configuration/layout';

import TextInput from '@/components/TextInput';
import HeadingSmall from '@/components/heading-small';
import { tnumber } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import SelectInput from '@/components/SelectInput';
import MultiSelectInput from '@/components/MultiSelectInput';

export default function UserForm({ user, users, teams, roles }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: user?.name || '',
        team_id: user?.team_id || '',
        role_ids: user?.role_ids || [],
        manager_id: user?.manager_id || '',
        email: user?.email || '',
        phone: user?.phone || '',
        password: '',
        password_confirmation: '',
        status: user?.status ?? true
    });

    const conditions = {
        name: { required: true, maxLength: 100 },
        email: { required: true, maxLength: 100 },
        phone_no: { required: false, minLength: 10, maxLength: 10 },
        password: { required: !user, maxLength: 50 },
        password_confirmation: { required: data.password, maxLength: 50 }
    };

    const submit = (e) => {
        e.preventDefault();
        if (user) {
            put(route('users.update', user.id));
        } else {
            post(route('users.store'));
        }
    };

    return (
        <ConfigurationLayout>
            <Head title="User" />
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title={!user ? "Create User" : "Edit User"} />
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => window.history.back()}>Back</Button>
                        <Button type="submit" disabled={processing} form="userform">Save</Button>
                    </div>
                </div>
                <form onSubmit={submit} id="userform">
                    <div className="space-y-2">
                        <TextInput
                            type="text"
                            label="Name"
                            variable="name"
                            value={data.name}
                            error={errors.name}
                            conditions={conditions.name}
                            onChange={(e) => setData('name', e.target.value)}
                        />
                        <div className="grid grid-cols-3 gap-3">
                            <SelectInput
                                label="Team"
                                placeholder="Select Team"
                                options={teams}
                                keys={{ valuekey: 'id', titlekey: 'name' }}
                                value={data.team_id.toString()}
                                error={errors.team_id}
                                onValueChange={(value) => setData('team_id', value)}
                            />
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
                            <SelectInput
                                label="Manager"
                                placeholder="Select Manager"
                                options={users}
                                keys={{ valuekey: 'id', titlekey: 'name' }}
                                value={data.manager_id.toString()}
                                error={errors.manager_id}
                                onValueChange={(value) => setData('manager_id', value)}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <TextInput
                                type="email"
                                label="Email"
                                variable="email"
                                value={data.email}
                                error={errors.email}
                                conditions={conditions.email}
                                onChange={(e) => setData('email', e.target.value)}
                            />
                            <TextInput
                                type="text"
                                label="Phone"
                                variable="phone_no"
                                value={tnumber(data.phone_no)}
                                error={errors.phone_no}
                                conditions={conditions.phone_no}
                                onChange={(e) => setData('phone_no', e.target.value)}
                            />
                            <TextInput
                                type="password"
                                label="Password"
                                variable="password"
                                value={data.password}
                                error={errors.password}
                                conditions={conditions.password}
                                onChange={(e) => setData('password', e.target.value)}
                                autoComplete="password"
                            />
                            <TextInput
                                type="password"
                                label="Confirm Password"
                                variable="password_confirmation"
                                value={data.password_confirmation}
                                error={errors.password_confirmation}
                                conditions={conditions.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                autoComplete="confirm-password"
                            />
                            <div className="flex items-center space-x-2">
                                <Label htmlFor="status">Status</Label>
                                <Switch id="status" checked={data.status}
                                    onCheckedChange={() => setData('status', !data.status)}
                                />
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </ConfigurationLayout>
    );
}
