import { Head, useForm, usePage } from '@inertiajs/react';

import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import ConfigurationLayout from '@/layouts/configuration/layout';

import {
    DialogClose,
    DialogFooter
} from "@/components/ui/dialog"
import TextInput from '@/components/TextInput';
import TableCard from '@/components/TableCard';
import { useContext, useState } from 'react';
import Modal from '@/components/Modal';
import { AppContext } from '@/context/ContextProvider';

const Form = ({ team }) => {
    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, put, processing, errors } = useForm({
        name: team?.name || '',
        slug: team?.slug || '',
    });

    const conditions = {
        name: { required: true, maxLength: 50 },
        slug: { required: true, maxLength: 50 },
    };

    const submit = (e) => {
        e.preventDefault();
        if (team) {
            put(route('team.update', team.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        } else {
            post(route('team.store'), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        }
    };

    return (
        <form onSubmit={submit} id="teamform">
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
                <TextInput
                    type="text"
                    label="Slug"
                    variable="slug"
                    value={data.slug}
                    error={errors.slug}
                    conditions={conditions.slug}
                    onChange={(e) => setData('slug', e.target.value)}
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

export default function Team({ teams }) {

    const { setOpenModal } = useContext(AppContext)

    const [team, setTeam] = useState('')

    const addTeam = () => {
        setTeam('')
        setOpenModal(true)
    }

    const editTeam = (team) => {
        setTeam(team)
        setOpenModal(true)
    }

    return (
        <ConfigurationLayout>
            <Head title="Teams" />
            <Modal title={team ? 'Edit Team' : 'Add Team'}>
                <Form team={team} />
            </Modal>
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Teams" />
                    <Button onClick={() => addTeam()}>Add</Button>
                </div>

                <TableCard
                    columns={['Name', 'Slug']}
                    data={teams}
                    path="team"
                    rows={[
                        { cell: (team) => team.name },
                        { cell: (team) => team.slug },
                    ]}
                    action={{
                        edit: (team) => { editTeam(team) },
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
