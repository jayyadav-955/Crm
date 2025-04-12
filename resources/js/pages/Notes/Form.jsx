import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { AppContext } from '@/context/ContextProvider';
import useRolePermissions from '@/lib/permissionutils';
import { useForm } from '@inertiajs/react';
import { DialogClose } from '@radix-ui/react-dialog';
import { useContext, useState } from 'react';

const NoteForm = ({ note, model_type, model_id, fetchNotes }) => {
    const { can } = useRolePermissions();

    const { setOpenModal } = useContext(AppContext);

    const [showCollaborator, setShowCollaborator] = useState(false);

    const { data, setData, put, processing, errors, setError } = useForm({
        title: note?.title || '',
        description: note?.description || '',
        pinned: Boolean(note?.pinned) || false,
        notefile: note?.notefile || '',
    });

    const addCollaborator = (e) => {
        e.preventDefault();
        // Add logic to add collaborator
        console.log('Collaborator added:', e.target.value);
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
        put(route('note.update', note.id), {
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    fetchNotes();
                    setOpenModal(false);
                }
            },
        });
    };

    return (
        <form onSubmit={submit}>
            <div className="space-y-2">
                <div className="rounded-2xl border bg-white p-4 transition-all duration-300">
                    <input
                        name="title"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        placeholder="Title"
                        maxLength={50}
                        className="mb-2 w-full text-lg font-semibold outline-none"
                    />
                    <textarea
                        name="description"
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        rows={5}
                        maxLength={1000}
                        className="w-full resize-none text-gray-800 outline-none placeholder:text-gray-500"
                    />
                    <div className="mt-3 flex items-center justify-between">
                        <div className="flex space-x-3 text-gray-500">
                            {/* <button className="hover:text-black" onClick={() => setShowCollaborator((prev) => !prev)}>
                                <UserPlus size={18} />
                            </button> */}
                            {/* <button className="hover:text-black">
                                <Image size={18} />
                            </button> */}
                            {/* <button className="hover:text-black">
                                <BellPlus size={18} />
                            </button> */}
                        </div>
                    </div>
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
