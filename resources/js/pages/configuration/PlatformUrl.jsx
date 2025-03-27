import { Head, useForm, usePage } from '@inertiajs/react';

import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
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
import { tnumber } from '@/lib/utils';

const Form = ({ url, categories }) => {
    const { setOpenModal } = useContext(AppContext)

    const { data, setData, post, put, processing, errors } = useForm({
        category_id: url?.category_id || '',
        link: url?.link || ''
    });

    const submit = (e) => {
        e.preventDefault();
        if (url) {
            put(route('platform-urls.update', url.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                    }
                },
            });
        } else {
            post(route('platform-urls.store'), {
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
                    type="url"
                    label="Link"
                    variable="link"
                    value={data.link}
                    error={errors.link}
                    conditions={{ required: true, maxLength: 100 }}
                    onChange={(e) => setData('link', e.target.value)}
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
export default function PlatFormUrl({ urls, categories }) {

    const { setOpenModal } = useContext(AppContext)
    const [url, setUrl] = useState(null)

    const addUrl = () => {
        setUrl(null)
        setOpenModal(true)
    }

    const editUrl = (url) => {
        setUrl(url)
        setOpenModal(true)
    }

    return (
        <ConfigurationLayout>
            <Head title="Platform Urls" />
            <Modal title={url ? 'Edit Platform' : 'Add Platform'}>
                <Form url={url} categories={categories} />
            </Modal>
            <div className="space-y-6">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title="Platform Urls" />
                    <Button onClick={addUrl}>Add</Button>
                </div>

                <TableCard
                    columns={['Link', 'Category']}
                    data={urls}
                    path="platform-urls"
                    rows={[
                        { cell: (url) => url.link },
                        { cell: (url) => url.category?.title },
                    ]}
                    action={{
                        edit: editUrl,
                        delete: true,
                    }}
                />
            </div>
        </ConfigurationLayout>
    );
}
