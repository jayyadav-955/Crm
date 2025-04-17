import TextareaInput from '@/components/TextareaInput';
import TextInput from '@/components/TextInput';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { AppContext } from '@/context/ContextProvider';
import useRolePermissions from '@/lib/permissionutils';
import { useForm } from '@inertiajs/react';
import { DialogClose } from '@radix-ui/react-dialog';
import { useContext, useState } from 'react';
const CallForm = ({ event, formType, fetchEvents, selecteddate }) => {
    console.log('selecteddate ', selecteddate);

    const { can } = useRolePermissions();

    const { setOpenModal } = useContext(AppContext);

    const { data, setData, post, put, processing, reset, errors } = useForm({
        title: event?.title || '',
        agenda: event?.agenda || '',
        start_time: event?.start_time || selecteddate,
        end_time: event?.end_time || selecteddate,
        location: event?.location || '',
        meet_link: event?.meet_link || '',
        is_online: event?.is_online || false,
        type: event?.type || formType,
    });

    const conditions = {
        title: { required: true, maxLength: 50 },
        agenda: { maxLength: 250 },
        start_time: { required: true },
        end_time: { required: true, min: data.start_time },
        // meet_link: { maxLength: 500 },
    };

    const submit = (e) => {
        e.preventDefault();
        console.log('submit click event ', event);
        if (event) {
            put(route('calander.update', event.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                        fetchEvents(); // fetch events here later
                    }
                },
            });
        } else {
            post(route('calander.store'), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        setOpenModal(false);
                        fetchEvents();
                    }
                },
            });
        }
    };

    const [loading, setLoading] = useState(false);

    return (
        <form onSubmit={submit}>
            <div className="space-y-2">
                {formType === 'call' && (
                    <>
                        <TextInput
                            type="text"
                            label="Title"
                            variable="title"
                            value={data.title}
                            error={errors.title}
                            conditions={conditions.title}
                            onChange={(e) => setData('title', e.target.value)}
                        />
                        <TextareaInput
                            label="Agenda"
                            value={data.agenda}
                            error={errors.agenda}
                            conditions={conditions.agenda}
                            onChange={(e) => setData('agenda', e.target.value)}
                        />

                        <TextInput
                            type="datetime-local"
                            label="Start Time"
                            variable="start_time"
                            value={data.start_time}
                            error={errors.start_time}
                            conditions={conditions.start_time}
                            onChange={(e) => setData('start_time', e.target.value)}
                        />
                        <TextInput
                            type="datetime-local"
                            label="End Time"
                            variable="end_time"
                            value={data.end_time}
                            // value={selecteddate}
                            error={errors.end_time}
                            conditions={conditions.end_time}
                            onChange={(e) => setData('end_time', e.target.value)}
                        />
                    </>
                )}

                {formType === 'meeting' && (
                    <>
                        <TextInput
                            type="text"
                            label="Title"
                            variable="title"
                            value={data.title}
                            error={errors.title}
                            conditions={conditions.title}
                            onChange={(e) => setData('title', e.target.value)}
                        />
                        <TextareaInput
                            label="Agenda"
                            value={data.agenda}
                            error={errors.agenda}
                            conditions={conditions.agenda}
                            onChange={(e) => setData('agenda', e.target.value)}
                        />

                        <TextInput
                            type="datetime-local"
                            label="Start Time"
                            variable="start_time"
                            value={data.start_time}
                            error={errors.start_time}
                            conditions={conditions.start_time}
                            onChange={(e) => setData('start_time', e.target.value)}
                        />
                        <TextInput
                            type="datetime-local"
                            label="End Time"
                            variable="end_time"
                            value={data.end_time}
                            error={errors.end_time}
                            conditions={conditions.end_time}
                            onChange={(e) => setData('end_time', e.target.value)}
                        />

                        <TextInput
                            type="text"
                            label="Location"
                            variable="location"
                            value={data.location}
                            error={errors.location}
                            conditions={conditions.location}
                            onChange={(e) => setData('location', e.target.value)}
                        />

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="is_online"
                                name="is_online"
                                checked={data.is_online}
                                onClick={() => setData('is_online', !data.is_online)}
                            />
                            <Label htmlFor="is_online">Online meeting</Label>
                        </div>

                        {data.is_online && (
                            <>
                                <TextInput
                                    type="text"
                                    label="Meet Link"
                                    variable="meet_link"
                                    value={data.meet_link}
                                    error={errors.meet_link}
                                    conditions={conditions.meet_link}
                                    onChange={(e) => setData('meet_link', e.target.value)}
                                />
                            </>
                        )}
                    </>
                )}

                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            Close
                        </Button>
                    </DialogClose>
                    <Button type="submit" disabled={processing}>
                        Submit
                    </Button>
                </DialogFooter>
            </div>
        </form>
    );
};

export default CallForm;
