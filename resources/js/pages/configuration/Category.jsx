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

const Form = ({ category }) => {
    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, put, processing, errors } = useForm({
        title: category?.title || '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (category) {
            put(route('category.update', category.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        } else {
            post(route('category.store'), {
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

export default function Category({ categories }) {

    const { setOpenModal } = useContext(AppContext)

    const [category, setCategory] = useState('')

    const addCategory = () => {
        setCategory('')
        setOpenModal(true)
    }

    const editCategory = (category) => {
        setCategory(category)
        setOpenModal(true)
    }

    return (
        <ConfigurationLayout>
            <Head title="Categories" />
            <Modal title={category ? 'Edit Category' : 'Add Category'}>
                <Form category={category} />
            </Modal>
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Categories" />
                    <Button onClick={() => addCategory()}>Add</Button>
                </div>

                <TableCard
                    columns={['Title']}
                    data={categories}
                    path="category"
                    rows={[
                        { cell: (category) => category.title },
                    ]}
                    action={{
                        edit: (category) => { editCategory(category) },
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
