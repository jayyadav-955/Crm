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

const Form = ({ ticketSource }) => {
    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, put, processing, errors } = useForm({
        title: ticketSource?.title || '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (ticketSource) {
            put(route('ticket-source.update', ticketSource.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        } else {
            post(route('ticket-source.store'), {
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

export default function TicketSource({ ticketSources }) {

    const { setOpenModal } = useContext(AppContext)

    const [ticketSource, SetTicketSource] = useState('')

    const addticketSource = () => {
        SetTicketSource('')
        setOpenModal(true)
    }

    const editticketSource = (ticketSource) => {
        SetTicketSource(ticketSource)
        setOpenModal(true)
    }

    return (
        <ConfigurationLayout>
            <Head title="Ticket Sources" />
            <Modal title={ticketSource ? 'Edit Ticket Source' : 'Add Ticket Source'}>
                <Form ticketSource={ticketSource} />
            </Modal>
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Ticket Sources" />
                    <Button onClick={() => addticketSource()}>Add</Button>
                </div>

                <TableCard
                    columns={['Title']}
                    data={ticketSources}
                    path="ticket-source"
                    rows={[
                        { cell: (ticketSource) => ticketSource.title },
                    ]}
                    action={{
                        edit: (ticketSource) => { editticketSource(ticketSource) },
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
