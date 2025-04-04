import TextareaInput from '@/components/TextareaInput';
import TextInput from '@/components/TextInput';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DialogFooter } from '@/components/ui/dialog';
import { AppContext } from '@/context/ContextProvider';
import useRolePermissions from '@/lib/permissionutils';
import { useForm } from '@inertiajs/react';
import { DialogClose } from '@radix-ui/react-dialog';
import { Label } from '@radix-ui/react-dropdown-menu';
import { useContext } from 'react';

const NoteForm = ({ note, model_type, model_id,fetchNotes }) => {

    const { can } = useRolePermissions();

    const { setOpenModal } = useContext(AppContext);

    const { data, setData, post, put, processing, errors, setError } = useForm({
        model_type: model_type,
        model_id: model_id,
        title: note?.title || '',
        description: note?.description || '',
        pinned: Boolean(note?.pinned) || false,
        notefile: note?.notefile || '',
    });

    const conditions = {
        title: { required: true, maxLength: 50 },
        description: { required: true },
    };

    const handleFileChange = (e, fieldName) => {
        const file = e.target.files[0];
        const maxSize = 2 * 1024 * 1024; // 2MB

        // Updated allowed types to include CSV, XLSX, and XLS
        let allowedTypes = [
            'application/pdf',
            'image/png',
            'image/jpg',
            'image/jpeg',
            'text/csv', // for .csv files
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // for .xlsx files
            'application/vnd.ms-excel', // for .xls files
        ];

        if (file) {
            // Check for file size
            if (file.size > maxSize) {
                setError(fieldName, 'File size exceeds the 2MB limit.');
                setData(fieldName, '');
                return;
            }

            // Check for allowed file types
            if (!allowedTypes.includes(file.type)) {
                setError(fieldName, 'Only .pdf, .png, .jpg, .jpeg, .csv, .xlsx, and .xls files are allowed.');
                setData(fieldName, '');
                return;
            }

            // If file is valid, set the data
            setData(fieldName, file);
            return;
        }
    };

    const submit = (e) => {
        e.preventDefault();
        if (note) {
            put(route('note.update', note.id), {
                onSuccess: (page) => {
                    if (page.props.flash.success) {
                        fetchNotes();
                        setOpenModal(false);
                    }
                },
            });
        } else {
            post(route('note.store'), {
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
                    conditions={conditions.title}
                    onChange={(e) => setData('title', e.target.value)}
                />
                <TextareaInput
                    label="Description"
                    value={data.description}
                    error={errors.description}
                    conditions={conditions.description}
                    onChange={(e) => setData('description', e.target.value)}
                />

                {/* <TextInput
                    type="file"
                    label="Attachment"
                    // value={data.notefile}
                    error={errors.notefile}
                    onChange={(e) => handleFileChange(e, 'notefile')}
                    accept="application/pdf, image/png, image/jpg, image/jpeg text/csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                /> */}

                <div className="flex items-center space-x-3">
                    <Label htmlFor="pinned">Pin</Label>
                    <Checkbox id="pinned" name="pinned" checked={data.pinned} onClick={() => setData('pinned', !data.pinned)} />
                </div>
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

export default NoteForm;
