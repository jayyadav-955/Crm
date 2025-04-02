import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import TextInput from '@/components/TextInput';
import AppLayout from '@/layouts/app-layout';
import TextareaInput from '@/components/TextareaInput';
import SelectInput from '@/components/SelectInput';
import { headbuttonclass } from '@/lib/utils';
import useRolePermissions from '@/lib/permissionutils';
import SearchSelect from '@/components/SearchSelect';
import MultiSelectInput from '@/components/MultiSelectInput';

const CompanyForm = ({ pipeline, lead, agents, stages, leadsources, categories }) => {

    const { can } = useRolePermissions()

    const { data, setData, post, put, processing, errors } = useForm({
        title: '',
        pipeline_id: pipeline.id,
        company_id: '',
        agent_id: '',
        stage_id: '',
        source_id: '',
        category_ids: [],
        description: '',

        ...lead
    });

    const conditions = {
        title: { required: true, maxLength: 50 },
        description: { maxLength: 250 },
    };

    const submit = (e) => {
        e.preventDefault();
        if (lead) {
            put(route('lead.update', lead.id));
        } else {
            post(route('lead.store'));
        }
    };

    return (
        <AppLayout
            headData={{
                title: `${pipeline?.title} Leads`,
                button: <Button className={headbuttonclass} type="submit" form="companyForm" disabled={processing}>Save</Button>,
            }}
        >
            <Head title="Create Company" />
            <div className="w-full lg:w-3/4 bg-white shadow-md p-4 rounded-sm border">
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
                            label="Agent"
                            placeholder="Select Agent"
                            options={agents}
                            keys={{ valuekey: 'id', titlekey: 'name' }}
                            value={data.agent_id.toString()}
                            error={errors.agent_id}
                            onValueChange={(value) => setData('agent_id', value)}
                        />

                        {/* <SelectInput
                            label="Stage"
                            placeholder="Select Stage"
                            options={stages}
                            keys={{ valuekey: 'id', titlekey: 'title' }}
                            value={data.stage_id.toString()}
                            error={errors.stage_id}
                            onValueChange={(value) => setData('stage_id', value)}
                        /> */}

                        <div>
                            <SearchSelect
                                label="Company"
                                path={route('company.search')}
                                keys={{ valuekey: 'id', titlekey: 'company_name' }}
                                datavalue={data.company_id}
                                // selectedData={leadFormdata?.lead_customer}
                                setdata={(value) => setData(prevData => ({ ...prevData, company_id: value }))}
                            />
                            <a href={route('company.create')} target='_blank' className="mt-0.5 text-xs font-bold ms-2 text-primary">Add New Company</a>
                        </div>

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
                            label="Category/s"
                            keys={{ valuekey: 'id', titlekey: 'title' }}
                            placeholder="Select Category/s"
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
                    />
                </form>
            </div>
        </AppLayout>

    );
};

export default CompanyForm;