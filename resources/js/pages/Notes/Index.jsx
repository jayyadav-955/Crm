import { useState, useEffect, useRef, useContext } from 'react';
import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import Modal from '@/components/Modal';
import NoteForm from './Form';
import axios from 'axios';

export default function Index() {
    const { setOpenModal } = useContext(AppContext);
    const [notes, setNotes] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const loaderRef = useRef(null);

    // Fetch Notes on Page Load & Scroll
    useEffect(() => {
        fetchNotes(page);
    }, [page]);

    const fetchNotes = async (pageNum) => {
        if (!hasMore) return;

        try {
            const { data } = await axios.get(route('note.fetch'), { params: { page: pageNum } });
            setNotes((prev) => [...prev, ...data.data]); // Append new notes
            setHasMore(data.next_page_url !== null); // Check if more pages exist
        } catch (error) {
            console.error('Error loading notes:', error);
        }
    };

    // Infinite Scroll using IntersectionObserver
    useEffect(() => {
        if (!loaderRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore) {
                    setPage((prev) => prev + 1);
                }
            },
            { threshold: 1 }
        );

        observer.observe(loaderRef.current);
        return () => observer.disconnect();
    }, [hasMore]);

    return (
        <AppLayout headData={{ title: 'Notes' }}>
            <Head title="Notes" />

            {/* Modal for Adding/Editing Notes */}
            <Modal title="Add Note">
                <NoteForm />
            </Modal>

            {/* Notes Grid (Google Keep Style) */}
            <div className="p-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {notes.map((note) => (
                    <div
                        key={note.id}
                        className="bg-yellow-100 p-4 rounded-xl shadow-md cursor-pointer hover:shadow-lg transition duration-200"
                        onClick={() => setOpenModal(true)}
                    >
                        <h3 className="text-lg font-semibold">{note.title}</h3>
                        <p className="text-gray-700 mt-1">{note.description}</p>
                    </div>
                ))}
            </div>

            {/* Loader Div (Triggers on Scroll) */}
            <div ref={loaderRef} className="h-10 text-center text-gray-500">
                {hasMore ? 'Loading more notes...' : 'No more notes to load'}
            </div>

            {/* Floating "Add Note" Button */}
            <button
                className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-500 transition duration-200"
                onClick={() => setOpenModal(true)}
            >
                ➕
            </button>
        </AppLayout>
    );
}
