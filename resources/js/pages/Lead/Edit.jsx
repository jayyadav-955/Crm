import { Head, useForm, usePage, WhenVisible } from '@inertiajs/react';
import TextInput from '@/components/TextInput';
import TextareaInput from '@/components/TextareaInput';
import SelectInput from '@/components/SelectInput';
import useRolePermissions from '@/lib/permissionutils';
import MultiSelectInput from '@/components/MultiSelectInput';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AppContext } from '@/context/ContextProvider';
import { useContext } from 'react';

export default function LeadEdit({ lead }) {

    const { setOpenModal } = useContext(AppContext)

    const { leadsources, categories = [] } = usePage().props

    const { data, setData, put, processing, errors, reset } = useForm({
        title: lead?.title,
        source_id: lead?.source_id,
        category_ids: lead?.categories?.map(item => item.id) || [],
        description: lead?.description
    });

    const conditions = {
        title: { required: true, maxLength: 50 },
        description: { maxLength: 250 },
    };

    const submit = (e) => {
        e.preventDefault();

        put(route('lead.update', lead.id), {
            only: ['lead', 'flash'],
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    reset()
                    setOpenModal(false);
                }
            },
        });
    };

    return (
        <form onSubmit={submit} id="companyForm" className="space-y-4">
            <TextInput
                label="Title"
                value={data.title}
                error={errors.title}
                conditions={conditions.title}
                onChange={(e) => setData('title', e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
                <SelectInput
                    label="Lead Source"
                    placeholder="Select Source"
                    options={leadsources}
                    keys={{ valuekey: 'id', titlekey: 'title' }}
                    value={data.source_id.toString()}
                    error={errors.source_id}
                    onValueChange={(value) => setData('source_id', value)}
                />

                <MultiSelectInput
                    label="Product/s"
                    keys={{ valuekey: 'id', titlekey: 'title' }}
                    placeholder="Select Product/s"
                    options={categories}
                    values={data.category_ids}
                    error={errors.category_ids}
                    setdata={(values) => setData(prevData => ({ ...prevData, category_ids: values }))}
                    required
                />
            </div>

            <TextareaInput
                label="Description"
                value={data.description}
                error={errors.description}
                conditions={conditions.description}
                onChange={(e) => setData('description', e.target.value)}
                rows={4}
            />
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline">
                        Close
                    </Button>
                </DialogClose>
                <Button type="submit" disabled={processing}>Submit</Button>
            </DialogFooter>
        </form>
    );
};