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
import SelectInput from '@/components/SelectInput';

const Form = ({ service, categories }) => {
    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, put, processing, errors } = useForm({
        category_id: service?.category_id || '',
        title: service?.title || '',
        price: service?.price || '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (service) {
            put(route('service.update', service.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        } else {
            post(route('service.store'), {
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
                    conditions={{ required: true, maxLength: 100 }}
                    onChange={(e) => setData('title', e.target.value)}
                />
                <TextInput
                    type="number"
                    label="Price"
                    variable="price"
                    value={data.price}
                    error={errors.price}
                    conditions={{ required: true, min: 0 }}
                    onChange={(e) => setData('price', e.target.value)}
                />
                <SelectInput
                    label="Category"
                    placeholder="Select Category"
                    options={categories}
                    keys={{ valuekey: 'id', titlekey: 'title' }}
                    value={data.category_id.toString()}
                    error={errors.category_id}
                    onValueChange={(value) => setData('category_id', value)}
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

export default function Service({ services, categories }) {

    const { setOpenModal } = useContext(AppContext)
    const [service, setService] = useState(null)

    const addService = () => {
        setService(null)
        setOpenModal(true)
    }

    const editService = (service) => {
        setService(service)
        setOpenModal(true)
    }

    return (
        <ConfigurationLayout>
            <Head title="Services" />
            <Modal title={service ? 'Edit Service' : 'Add Service'}>
                <Form service={service} categories={categories} />
            </Modal>
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Services" />
                    <Button onClick={addService}>Add</Button>
                </div>
                <TableCard
                    columns={['Title', 'Category', 'Price']}
                    data={services}
                    path="service"
                    rows={[
                        { cell: (service) => service.title },
                        { cell: (service) => service.category?.title || 'N/A' },
                        { cell: (service) => `₹ ${service.price}` },
                    ]}
                    action={{
                        edit: editService,
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
