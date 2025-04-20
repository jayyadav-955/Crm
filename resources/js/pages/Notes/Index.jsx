import Modal from '@/components/Modal';
import SelectInput from '@/components/SelectInput';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Pencil, PinIcon, Trash2Icon } from 'lucide-react';
import { useContext, useEffect, useState } from 'react';
import NoteForm from './Form';

export default function Index({ pinnedNotes }) {
    const { flash } = usePage().props;

    const { setOpenAlertWarn, setAwData } = useContext(AppContext)

    const [isExpanded, setIsExpanded] = useState(false);

    const { data, setData, post, processing, errors, reset, setError } = useForm({
        title: '',
        description: '',
        notefile: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('note.store'), {
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    reset();
                    setIsExpanded(false);
                }
            },
        });
    };

    const handleClose = (e) => {
        e.preventDefault()
        reset();
        setIsExpanded(false);
    };

    const { setOpenModal } = useContext(AppContext);
    const [notes, setNotes] = useState([]);
    const [editingNote, setEditingNote] = useState('');

    const editNote = (note) => {
        setEditingNote(note);
        setOpenModal(true);
    };

    const pinNote = (noteId) => {
        router.get(route('note.pin', noteId));
    };

    const fetchNotes = async () => {
        try {
            const { data } = await axios.get(route('note.fetch'), {
                params: parameters, // Set per_page to 12
            });

            setNotes(data);
        } catch (error) {
            console.error('Error loading notes:', error);
        }
    };

    const [parameters, setParameters] = useState({
        page: 1,
        perpage: 12,
        filter: {
            search: '',
        },
        sort: [],
    });

    useEffect(() => {
        fetchNotes();
    }, [parameters]);

    useEffect(() => {
        const successMessage = flash?.success ?? null;
        if (successMessage) {
            fetchNotes();
        }
    }, [flash]);

    const deleteNote = (note_id) => {
        setOpenAlertWarn(true)
        setAwData({
            path: route('note.destroy', note_id),
            action: 'explode'
        })
    }

    return (
        <AppLayout headData={{ title: 'Notes' }}>
            <Head title="Notes" />

            {/* Modal for Adding/Editing Notes */}

            <Modal title={editingNote ? 'Edit Note' : 'Add Note'}>
                <NoteForm note={editingNote} fetchNotes={fetchNotes} />
            </Modal>

            <div className="mx-auto mb-3 w-full max-w-lg">
                <form onSubmit={submit}>
                    <div className="rounded-2xl bg-white p-4 shadow-md transition-all duration-300">
                        {isExpanded && (
                            <input
                                name="title"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="Title"
                                className="mb-2 w-full text-lg font-semibold outline-none"
                                maxLength={50}
                            />
                        )}
                        <textarea
                            name="content"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            onFocus={() => setIsExpanded(true)}
                            placeholder="Take a note..."
                            rows={isExpanded ? 3 : 1}
                            className="w-full resize-none text-gray-800 outline-none placeholder:text-gray-500"
                            maxLength={1000}
                        />
                        {isExpanded && (
                            <div className="space-x-2 mt-2 flex justify-end">
                                <button onClick={handleClose} className="text-sm font-medium text-red-600 hover:underline">
                                    Close
                                </button>
                                <button className="text-sm font-medium text-blue-600 hover:underline" disabled={processing}>
                                    Submit
                                </button>
                            </div>
                        )}
                    </div>
                </form>
            </div>

            {/* pinnedNotes */}
            <div>
                <div className="inline-block rounded bg-blue-200 px-2 py-0.5 text-xs font-semibold text-blue-500">Pinned</div>
            </div>

            <div class="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4 p-4">
                {pinnedNotes?.map((note) => (
                    <div key={note.id} className="group break-inside-avoid relative rounded-2xl bg-blue-100 p-4 shadow-sm transition-all duration-200 hover:shadow-md">
                        <div className="flex flex-col gap-2">
                            <h3 className="text-lg font-semibold text-blue-950">{note.title}</h3>
                            <p className="break-all text-gray-700">{note.description}</p>
                        </div>

                        {/* Icons container */}
                        <div className="absolute top-2 right-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                            <button onClick={() => pinNote(note.id)} className="rounded-full bg-yellow-100 p-1 shadow hover:bg-yellow-200">
                                <PinIcon className="text-yellow-800" fill="currentColor" size={18} />
                            </button>
                            <button onClick={() => editNote(note)} className="rounded-full bg-yellow-100 p-1 shadow hover:bg-yellow-200">
                                <Pencil className="text-yellow-800" size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div>
                <div className="inline-block rounded bg-blue-200 px-2 py-0.5 text-xs font-semibold text-blue-500">Others</div>
            </div>
            {/* Other Notes */}
            <div class="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4 p-4">
                {notes?.items?.map((note) => (
                    <div key={note.id} className="group break-inside-avoid relative rounded-2xl bg-blue-100 p-4 shadow-sm transition-all duration-200 hover:shadow-md">
                        <div className="flex flex-col gap-2">
                            <h3 className="text-lg font-semibold text-blue-950">{note.title}</h3>
                            <p className="break-all text-gray-700">{note.description}</p>
                        </div>

                        {/* Icons container */}
                        <div className="absolute top-2 right-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                            <button onClick={() => pinNote(note.id)} className="rounded-full bg-yellow-100 p-1 shadow hover:bg-yellow-200">
                                <PinIcon className="text-yellow-800" size={18} />
                            </button>
                            <button onClick={() => editNote(note)} className="rounded-full bg-yellow-100 p-1 shadow hover:bg-yellow-200">
                                <Pencil className="text-yellow-800" size={18} />
                            </button>
                            <button onClick={() => deleteNote(note.id)} className="rounded-full bg-red-100 p-1 shadow hover:bg-red-200">
                                <Trash2Icon className="text-red-800" size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {notes?.pagination && (
                <div className="flex items-center justify-end space-x-2">
                    <div className="text-muted-foreground flex-1 text-sm">
                        Showing {notes.pagination.from} to {notes.pagination.to} of {notes.pagination.total}
                    </div>
                    <SelectInput
                        variable="pageno"
                        options={Array.from({ length: notes.pagination.total_pages }, (_, index) => index + 1)}
                        value={parameters.page}
                        onValueChange={(value) => {
                            setParameters({ ...parameters, page: value });
                        }}
                    />
                    <div>
                        <Pagination>
                            <PaginationContent>
                                {notes.pagination.prev_page && (
                                    <PaginationItem>
                                        <PaginationPrevious
                                            className="cursor-pointer"
                                            onClick={() => setParameters({ ...parameters, page: notes.pagination.prev_page })}
                                        />
                                    </PaginationItem>
                                )}

                                {notes.pagination.prev_page && (
                                    <PaginationItem>
                                        <PaginationEllipsis />
                                    </PaginationItem>
                                )}

                                {notes.pagination.prev_page && (
                                    <PaginationItem>
                                        <PaginationLink
                                            className="cursor-pointer"
                                            onClick={() => setParameters({ ...parameters, page: notes.pagination.prev_page })}
                                        >
                                            {notes.pagination.prev_page}
                                        </PaginationLink>
                                    </PaginationItem>
                                )}

                                {notes.pagination.current_page && (
                                    <PaginationItem>
                                        <PaginationLink
                                            isActive
                                            className="rounded-sm border-[#cfd7df] bg-[#f3f5f7] bg-gradient-to-b from-[#ffffff] to-[#f3f5f7]"
                                        >
                                            {notes.pagination.current_page}
                                        </PaginationLink>
                                    </PaginationItem>
                                )}

                                {notes.pagination.next_page && (
                                    <PaginationItem>
                                        <PaginationLink
                                            className="cursor-pointer"
                                            onClick={() => setParameters({ ...parameters, page: notes.pagination.next_page })}
                                        >
                                            {notes.pagination.next_page}
                                        </PaginationLink>
                                    </PaginationItem>
                                )}

                                {notes.pagination.has_more_pages && (
                                    <PaginationItem>
                                        <PaginationEllipsis />
                                    </PaginationItem>
                                )}

                                {notes.pagination.next_page && (
                                    <PaginationItem>
                                        <PaginationNext
                                            className="cursor-pointer"
                                            onClick={() => setParameters({ ...parameters, page: notes.pagination.next_page })}
                                        />
                                    </PaginationItem>
                                )}
                            </PaginationContent>
                        </Pagination>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
