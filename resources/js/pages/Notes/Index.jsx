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

export default function Index({ filters = [] }) {
    const { setOpenModal } = useContext(AppContext);
    const [notes, setNotes] = useState([]);
    const [editingNote, setEditingNote] = useState('');

    const addNote = () => {
        setEditingNote('');
        setOpenModal(true);
    };

    const editNote = (note) => {
        console.log(note);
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

    // const initialParameters = JSON.parse(localStorage.getItem(tableid))?.parameters;
    const initialFilters = {};
    const initialPage = '1';
    const initialPerPage = '12';

    const initialParametersFilter = filters
        ? filters.reduce((acc, filter) => {
              const key = filter.name;
              acc[key] = initialFilters[key] || '';
              return acc;
          }, {})
        : {};

    filters &&
        Object.keys(initialFilters).forEach((key) => {
            if (!filters.some((filter) => filter.name === key)) {
                delete initialParametersFilter[key];
            }
        });

    const [data, setdata] = useState(null);
    let index = data?.pagination?.from || 1;
    const [parameters, setParameters] = useState({
        page: initialPage || 1,
        perpage: initialPerPage || 12,
        filter: {
            search: '',
            ...initialParametersFilter,
        },
        sort: [],
    });

    useEffect(() => {
        fetchNotes(); // Fetch with the current page from `parameters`
    }, [parameters]);

    return (
        <AppLayout headData={{ title: 'Notes' }}>
            <Head title="Notes" />

            {/* Modal for Adding/Editing Notes */}
            <Modal title={editingNote ? 'Edit Note' : 'Add Note'}>
                <NoteForm note={editingNote} fetchNotes={fetchNotes} />
            </Modal>

            {/* Notes Grid (Google Keep Style) */}
            <div className="grid gap-4 p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" style={{ gridAutoRows: 'auto' }}>
                {notes?.items?.map((note) => (
                    <div
                        key={note.id}
                        className="cursor-pointer rounded-xl bg-yellow-100 p-4 shadow-sm transition duration-200 hover:shadow-md"
                        onClick={() => editNote(note)}
                    >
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
                    <div className="space-x-2">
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
