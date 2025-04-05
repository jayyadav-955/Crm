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
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useContext, useEffect, useState } from 'react';
import NoteForm from './Form';
import { Pencil } from 'lucide-react';

export default function Index({ filters = [] }) {

    const [isExpanded, setIsExpanded] = useState(false);
    const [note, setNote] = useState({ title: "", content: "" });

    const handleExpand = () => setIsExpanded(true);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setNote((prev) => ({ ...prev, [name]: value }));
    };

    const handleClose = () => {
        // Here you can add logic to save the note (e.g., send to backend)
        console.log("Note saved:", note);

        // Reset
        setNote({ title: "", content: "" });
        setIsExpanded(false);
    };

    const { setOpenModal } = useContext(AppContext);
    const [notes, setNotes] = useState([]);
    const [editingNote, setEditingNote] = useState('');

    const addNote = () => {
        setEditingNote('');
        setOpenModal(true);
    };

    const editNote = (note) => {
        setEditingNote(note);
        setOpenModal(true);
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

    return (
        <AppLayout headData={{ title: 'Notes' }}>
            <Head title="Notes" />

            {/* Modal for Adding/Editing Notes */}

            <Modal title={editingNote ? 'Edit Note' : 'Add Note'}>
                <NoteForm note={editingNote} fetchNotes={fetchNotes} />
            </Modal>

            <div className="w-full max-w-lg mx-auto">
                <div className="bg-white p-4 rounded-2xl shadow-md transition-all duration-300">
                    {isExpanded && (
                        <input
                            name="title"
                            value={note.title}
                            onChange={handleChange}
                            placeholder="Title"
                            className="w-full mb-2 text-lg font-semibold outline-none"
                        />
                    )}
                    <textarea
                        name="content"
                        value={note.content}
                        onChange={handleChange}
                        onFocus={handleExpand}
                        placeholder="Take a note..."
                        rows={isExpanded ? 3 : 1}
                        className="w-full resize-none outline-none text-gray-800 placeholder:text-gray-500"
                    />
                    {isExpanded && (
                        <div className="flex justify-end mt-2">
                            <button
                                onClick={handleClose}
                                className="text-sm text-blue-600 font-medium hover:underline"
                            >
                                Close
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Notes Grid (Google Keep Style) */}
            <div
                className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4"
                style={{ gridAutoRows: "auto" }}
            >
                {notes?.items?.map((note) => (
                    <div
                        key={note.id}
                        className="group relative cursor-pointer rounded-xl bg-yellow-100 p-4 shadow-sm transition duration-200 hover:shadow-md"
                    >
                        {/* Edit icon shown on hover */}
                        <div className="absolute top-2 right-2 hidden group-hover:block">
                            <button onClick={() => editNote(note)} className="p-1">
                                <Pencil className="text-yellow-900" size={18} />
                            </button>
                        </div>

                        <h3 className="text-lg font-semibold">{note.title}</h3>
                        <p className="mt-1 text-gray-700">{note.description}</p>
                    </div>
                ))}
            </div>

            {/* <div>
                <button
                    className="fixed right-6 bottom-6 rounded-full bg-blue-600 p-4 text-white shadow-lg transition duration-200 hover:bg-blue-500"
                    onClick={() => addNote()}
                >
                    ➕
                </button>
            </div> */}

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
