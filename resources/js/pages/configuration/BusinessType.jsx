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

const Form = ({ businessType }) => {
    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, put, processing, errors } = useForm({
        title: businessType?.title || '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (businessType) {
            put(route('business-type.update', businessType.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        } else {
            post(route('business-type.store'), {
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

export default function BusinessType({ businesstypes }) {

    const { setOpenModal } = useContext(AppContext)

    const [businessType, setbusinessType] = useState('')

    const addBusinessType = () => {
        setbusinessType('')
        setOpenModal(true)
    }

    const editBusinessType = (businessType) => {
        setbusinessType(businessType)
        setOpenModal(true)
    }

    return (
        <ConfigurationLayout>
            <Head title="Business Type" />

            <Modal title={businessType ? 'Edit Business Type' : 'Add Business Type'}>
                <Form businessType={businessType} />
            </Modal>
            <div className="space-y-6">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Business Type" />
                    <Button onClick={() => addBusinessType()}>Add</Button>
                </div>

                <TableCard
                    columns={['Title']}
                    data={businesstypes}
                    path="business-type"
                    rows={[
                        { cell: (businessType) => businessType.title },
                    ]}
                    action={{
                        edit: (businessType) => { editBusinessType(businessType) },
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
