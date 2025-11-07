import React, { useContext } from 'react'
import SelectInput from '@/components/SelectInput';
import TextareaInput from '@/components/TextareaInput';
import TextInput from '@/components/TextInput';
import { Button } from '@/components/ui/button';
import { useForm, usePage } from '@inertiajs/react';
import { AppContext } from '@/context/ContextProvider';
import { DialogFooter } from '@/components/ui/dialog';
const LeadForm = ({ task, fetchTasks }) => {

    const { setOpenModal } = useContext(AppContext);

    const { data, setData, post, put, processing, errors } = useForm({
        id: task?.id || '',
        company: task?.company || '',
        name: task?.name || '',
        designation: task?.designation || '',
        description: task?.description || '',
        phone: task?.phone || '',
        email: task?.email || '',
        address: task?.address || '',
        revenue: task?.revenue || '',
        product: task?.product,
        linkedin: task?.linkedin || '',
        website: task?.website || '',
        companyType: task?.companyType || '',
    });


    const conditions = {
        title: { required: true, maxLength: 50 },
        description: { maxLength: 250 },

    };
    const companyTypes = [
        "Enterprise client",
        "Healthcare client",
        "E-commerce client",
        "Startup client",
        "Education client",
    ];

    const submit = (e) => {
        // console.log('submit called');
        e.preventDefault();
        if (task) {

            put(route('newsales.update'), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                        fetchTasks();
                    }
                },
            });
        } else {
            post(route('newsales.store'), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                        fetchTasks();
                    }
                },
            });
        }
    };


    return (
        <>
            <form onSubmit={submit}>
                <div className="w-full bg-white shadow-md p-4 rounded-sm border h-full">
                    <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                            <TextInput
                                type="text"
                                label="Comapny Name"
                                variable="company"
                                value={data.company}
                                error={errors.company}
                                conditions={conditions.company}
                                onChange={(e) => setData('company', e.target.value)}
                            />
                            <TextInput
                                type="text"
                                label="Name"
                                value={data.name}
                                variable="name"
                                error={errors.name}
                                conditions={conditions.name}
                                onChange={(e) => setData('name', e.target.value)}
                            />
                            <TextInput
                                type="text"
                                label="Designation"
                                variable="designation"
                                value={data.designation}
                                error={errors.designation}
                                conditions={conditions.designation}
                                onChange={(e) => setData('designation', e.target.value)}
                            />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <TextInput
                                type="number"
                                label="Phone"
                                variable="phone"
                                value={data.phone}
                                error={errors.phone}
                                conditions={conditions.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                            />
                            <TextInput
                                type="email"
                                label="Email Id"
                                variable="email"
                                value={data.email}
                                error={errors.email}
                                conditions={conditions.email}
                                onChange={(e) => setData('email', e.target.value)}
                            />

                            <TextInput
                                type="text"
                                label="Address"
                                variable="address"
                                value={data.address}
                                error={errors.address}
                                conditions={conditions.address}
                                onChange={(e) => setData('address', e.target.value)}
                            />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <TextInput
                                type="text"
                                label="Revenue"
                                variable="revenue"
                                value={data.revenue}
                                error={errors.revenue}
                                conditions={conditions.revenue}
                                onChange={(e) => setData('revenue', e.target.value)}
                            />

                            <TextInput
                                type="text"
                                label="Product"
                                variable="product"
                                value={data.product}
                                error={errors.product}
                                conditions={conditions.product}
                                onChange={(e) => setData('product', e.target.value)}
                            />
                            <TextInput
                                type="link"
                                label="linkedin"
                                variable="linkedin"
                                value={data.linkedin}
                                error={errors.linkedin}
                                conditions={conditions.linkedin}
                                onChange={(e) => setData('linkedin', e.target.value)}
                            />
                            <TextInput
                                type="link"
                                label="Website"
                                variable="website"
                                value={data.website}
                                error={errors.website}
                                conditions={conditions.website}
                                onChange={(e) => setData('website', e.target.value)}
                            />

                            <SelectInput
                                label="Company Type"
                                placeholder="Select company type"
                                options={companyTypes}
                                value={data.companyType}
                                onValueChange={(value) => setData('companyType', value)}
                                error={errors.companyType}
                            />



                        </div>
                    </div>
                    <TextareaInput
                        label="Description"
                        value={data.description}
                        error={errors.description}
                        // conditions={conditions.description}
                        onChange={(e) => setData('description', e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-4 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpenModal(false)}
                        >
                            Close
                        </Button>

                        <Button type="submit">
                            Submit
                        </Button>
                    </div>

                </div>

            </form>
        </>
    )
}

export default LeadForm