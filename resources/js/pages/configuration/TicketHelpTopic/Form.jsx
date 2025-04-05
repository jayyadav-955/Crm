import { Head, useForm } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import ConfigurationLayout from '@/layouts/configuration/layout';

import TextInput from '@/components/TextInput';
import HeadingSmall from '@/components/heading-small';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import SelectInput from '@/components/SelectInput';
import { Checkbox } from '@/components/ui/checkbox';

export default function HelpTopicForm({ tickethelptopic }) {
    // console.log(tickethelptopic)

    const { data, setData, post, processing, errors } = useForm({
        id: tickethelptopic?.id || '',
        title: tickethelptopic?.title || '',
        status: tickethelptopic?.status ?? true,
        stages: tickethelptopic?.stages.length ? tickethelptopic.stages : [{ title: '', indexno: 1, type: 'open', status: true }]
    });

    const conditions = {
        title: { required: true, maxLength: 50 },
        slug: { required: true, maxLength: 50 },
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('ticket-help-topic.store'));
    };

    const addStage = () => {
        setData('stages', [
            ...data.stages,
            { title: '', indexno: data.stages.length + 1, type: 'open', ispositive: true, status: true }
        ]);
    };

    const removeStage = (index) => {
        const updatedStages = data.stages.filter((_, i) => i !== index);
        setData('stages', updatedStages);
    };

    const updateStage = (index, key, value) => {
        const updatedStages = [...data.stages];
        updatedStages[index][key] = value;
        setData('stages', updatedStages);
    };

    return (
        <ConfigurationLayout>
            <Head title="Add Topic" />
            <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                    <HeadingSmall title={!tickethelptopic ? "Create Help Topic" : "Edit Help Topic"} />
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => window.history.back()}>Back</Button>
                        <Button type="submit" disabled={processing} form="tickethelptopicform">Save</Button>
                    </div>
                </div>
                <form onSubmit={submit} id="tickethelptopicform">
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-3">
                            <TextInput
                                type="text"
                                label="Title"
                                variable="title"
                                value={data.title}
                                error={errors.title}
                                conditions={conditions.title}
                                onChange={(e) => setData('title', e.target.value)}
                            />
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-md font-semibold">Stages</h3>

                            {/* Labels Row */}
                            <div className="flex items-center gap-2 font-semibold text-sm text-gray-600">
                                <div className="w-1/6">Stage Title</div>
                                <div className="w-1/6">Index No</div>
                                <div className="w-1/6">Stage Type</div>
                                <div className="w-1/6">Status</div>
                                <div className="w-1/6">Actions</div>
                            </div>

                            {/* Stages Rows */}
                            {data.stages.map((stage, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <div className="w-1/6">
                                        <TextInput
                                            type="text"
                                            value={stage.title}
                                            onChange={(e) => updateStage(index, 'title', e.target.value)}
                                        />
                                    </div>
                                    <div className="w-1/6">
                                        <TextInput
                                            type="number"
                                            value={stage.indexno}
                                            onChange={(e) => updateStage(index, 'indexno', parseInt(e.target.value))}
                                        />
                                    </div>
                                    <div className="w-1/6">
                                        <SelectInput
                                            options={['open', 'closed']}
                                            value={stage.type}
                                            onValueChange={(value) => updateStage(index, 'type', value)}
                                        />
                                    </div>
                                    <div className="w-1/6">
                                        <Switch
                                            id={`stage-status-${index}`}
                                            checked={stage.status}
                                            onCheckedChange={() => updateStage(index, 'status', !stage.status)}
                                        />
                                    </div>
                                    <div className="w-1/6">
                                        <Button
                                            variant="destructive"
                                            onClick={() => removeStage(index)}
                                            disabled={data.stages.length === 1}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            <Button type="button" onClick={addStage} className="mt-2">Add Stage</Button>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Label htmlFor="status">Status</Label>
                            <Switch id="status" checked={data.status}
                                onCheckedChange={() => setData('status', !data.status)}
                            />
                        </div>
                    </div>
                </form>
            </div>
        </ConfigurationLayout>
    );
}
