import { Head, useForm } from '@inertiajs/react';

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

const Form = ({ leadSource }) => {
    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, put, processing, errors } = useForm({
        title: leadSource?.title || '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (leadSource) {
            put(route('lead-source.update', leadSource.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        } else {
            post(route('lead-source.store'), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        }
    };

    return (
        <form onSubmit={submit}>
            <div className="space-y-2">
                <TextInput
                    type="text"
                    label="Title"
                    variable="title"
                    value={data.title}
                    error={errors.title}
                    conditions={{ required: true, maxLength: 20 }}
                    onChange={(e) => setData('title', e.target.value)}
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

export default function LeadSource({ leadSources }) {

    const { setOpenModal } = useContext(AppContext)

    const [leadSource, setLeadSource] = useState('')

    const addleadSource = () => {
        setLeadSource('')
        setOpenModal(true)
    }

    const editleadSource = (leadSource) => {
        setLeadSource(leadSource)
        setOpenModal(true)
    }

    return (
        <ConfigurationLayout>
            <Head title="Lead Sources" />
            <Modal title={leadSource ? 'Edit Lead Source' : 'Add Lead Source'}>
                <Form leadSource={leadSource} />
            </Modal>
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Lead Sources" />
                    <Button onClick={() => addleadSource()}>Add</Button>
                </div>

                <TableCard
                    columns={['Title']}
                    data={leadSources}
                    path="lead-source"
                    rows={[
                        { cell: (leadSource) => leadSource.title },
                    ]}
                    action={{
                        edit: (leadSource) => { editleadSource(leadSource) },
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
