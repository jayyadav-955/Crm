import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import TextInput from '@/components/TextInput';
import AppLayout from '@/layouts/app-layout';
import TextareaInput from '@/components/TextareaInput';
import SelectInput from '@/components/SelectInput';
import { headbuttonclass } from '@/lib/utils';
import useRolePermissions from '@/lib/permissionutils';
import SearchSelect from '@/components/SearchSelect';

const TicketForm = ({ ticket = null, agents, categories, sources, helptopics }) => {
    const { can } = useRolePermissions();

    const { data, setData, post, put, processing, errors } = useForm({
        subject: '',
        stage_id: '',
        agent_id: '',
        company_id: '',
        service_id: '',
        ticket_source_id: '',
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
        if (ticket) {
            put(route('ticket.update', ticket.id));
        } else {
            post(route('ticket.store'));
        }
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

                            {/* <SelectInput
                            label="Stage"
                            placeholder="Select Stage"
                            options={stages}
                            keys={{ valuekey: 'id', titlekey: 'title' }}
                            value={data.stage_id?.toString()}
                            error={errors.stage_id}
                            onValueChange={(value) => setData('stage_id', value)}
                        /> */}

                            <SearchSelect
                                label="Customer"
                                path={route('company.search')}
                                keys={{ valuekey: 'id', titlekey: 'name' }}
                                datavalue={data.company_id}
                                setdata={(value) => setData('company_id', value)}
                            />

                            <SelectInput
                                label="Service"
                                placeholder="Select Service"
                                options={categories}
                                keys={{ valuekey: 'id', titlekey: 'title' }}
                                value={data.service_id?.toString()}
                                error={errors.service_id}
                                onValueChange={(value) => setData('service_id', value)}
                            />

                            <SelectInput
                                label="Ticket Source"
                                placeholder="Select Source"
                                options={sources}
                                keys={{ valuekey: 'id', titlekey: 'title' }}
                                value={data.ticket_source_id?.toString()}
                                error={errors.ticket_source_id}
                                onValueChange={(value) => setData('ticket_source_id', value)}
                            />

                            <SelectInput
                                label="Help Topic"
                                placeholder="Select Topic"
                                options={helptopics}
                                keys={{ valuekey: 'id', titlekey: 'title' }}
                                value={data.help_topic_id?.toString()}
                                error={errors.help_topic_id}
                                onValueChange={(value) => setData('help_topic_id', value)}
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
