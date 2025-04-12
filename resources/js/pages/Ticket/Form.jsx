import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import TextInput from '@/components/TextInput';
import AppLayout from '@/layouts/app-layout';
import TextareaInput from '@/components/TextareaInput';
import SelectInput from '@/components/SelectInput';
import { headbuttonclass } from '@/lib/utils';
import useRolePermissions from '@/lib/permissionutils';
import SearchSelect from '@/components/SearchSelect';

const TicketForm = ({ ticket = null, agents, categories, helptopics, ticketsources }) => {
    const { can } = useRolePermissions();
console.log(ticket)
    const { data, setData, post, put, processing, errors } = useForm({
        subject: '',
        lead_id: ticket?.lead_id || '',
        stage_id: '',
        agent_id: '',
        company_id: '',
        service_id: '',
        source_id: '',
        help_topic_id: '',
        description: '',

        ...ticket
    });

    const conditions = {
        subject: { required: true, maxLength: 50 },
        description: { required: false, maxLength: 255 }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('ticket.store'));
    };

    return (
        <AppLayout
            headData={{
                title: ticket ? 'Edit Ticket' : 'Create Ticket',
                button: <Button className={headbuttonclass} type="submit" form="ticketForm" disabled={processing}>Save</Button>,
            }}
        >
            <Head title={ticket ? "Edit Ticket" : "Create Ticket"} />

            <div className="w-full lg:w-3/4 bg-white shadow-md p-4 rounded-sm border">
                <form onSubmit={submit} id="ticketForm" className="space-y-4">
                    <div className="space-y-2">
                        <TextInput
                            label="Subject"
                            value={data.subject}
                            error={errors.subject}
                            conditions={conditions.subject}
                            onChange={(e) => setData('subject', e.target.value)}
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <SelectInput
                                label="Agent"
                                placeholder="Select Agent"
                                options={agents}
                                keys={{ valuekey: 'id', titlekey: 'name' }}
                                value={data.agent_id?.toString()}
                                error={errors.agent_id}
                                onValueChange={(value) => setData('agent_id', value)}
                                className="col-span-1"
                            />

                            <SearchSelect
                                label="Company"
                                path={route('company.search')}
                                keys={{ valuekey: 'id', titlekey: 'company_name' }}
                                datavalue={data.company_id}
                                setdata={(value) => setData('company_id', value)}
                                selectedData={ticket.company}
                                disabled={ticket}
                            />

                            <SelectInput
                                label="Service"
                                placeholder="Select Service"
                                options={categories}
                                keys={{ valuekey: 'id', titlekey: 'title' }}
                                value={data.service_id?.toString()}
                                error={errors.service_id}
                                onValueChange={(value) => setData('service_id', value)}
                                disabled={ticket}
                            />

                            <SelectInput
                                label="Ticket Source"
                                placeholder="Select Source"
                                options={ticketsources}
                                keys={{ valuekey: 'id', titlekey: 'title' }}
                                value={data.source_id?.toString()}
                                error={errors.source_id}
                                onValueChange={(value) => setData('source_id', value)}
                                disabled={ticket}
                            />

                            <SelectInput
                                label="Help Topic"
                                placeholder="Select Topic"
                                options={helptopics}
                                keys={{ valuekey: 'id', titlekey: 'title' }}
                                value={data.help_topic_id?.toString()}
                                error={errors.help_topic_id}
                                onValueChange={(value) => setData('help_topic_id', value)}
                                disabled={ticket}
                            />
                        </div>
                        <TextareaInput
                            label="Description"
                            value={data.description}
                            error={errors.description}
                            conditions={conditions.description}
                            onChange={(e) => setData('description', e.target.value)}
                        />
                    </div>
                </form>
            </div>
        </AppLayout>
    );
};

export default TicketForm;
