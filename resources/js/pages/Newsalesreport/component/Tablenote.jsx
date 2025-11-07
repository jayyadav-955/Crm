import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, router } from '@inertiajs/react';


const Tablenote = ({ companydata }) => {
  const [noteRows, setNoteRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const companyId = companydata?.id; // Assuming companydata contains the ID of the company


  const fetchNotes = async () => {
    setLoading(true);
    try {
      const response = await axios.get(route('Newreport.notesdata', { companyId }));
      const rows = response.data.map((item, index) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        date: formatDate(item.created_at), // Optional if needed
      }));

      setNoteRows(rows);
      console.log(rows);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (companyId) {
      fetchNotes();
    }
  }, [companyId]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };


  function showcompanydetails(companyId) {
    router.visit(route('Newcompanyoverview.index', companyId));
  }

  return (
    <div className="shadow-lg rounded-3xl bg-white border border-gray-200 hover:shadow-xl transition-shadow p-6 max-w-2xl">

      <h2 className="text-2xl font-bold mb-6 text-indigo-700 tracking-tight">Company Notes</h2>
      {loading ? (
        <div className="flex justify-center items-center h-32">
          <p className="text-gray-500 text-lg animate-pulse">Loading notes...</p>
        </div>
      ) : noteRows.length === 0 ? (
        <div className="flex justify-center items-center h-32">
          <p className="text-gray-400 italic text-lg">No notes available yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2" onClick={() => showcompanydetails(companyId)}>
          {noteRows.map((note, index) => (
            <div
              key={note.id}
              className={`p-4 rounded-lg shadow-md transform transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${index % 3 === 0
                  ? 'bg-yellow-100 rotate-1'
                  : index % 3 === 1
                    ? 'bg-pink-100 -rotate-1'
                    : 'bg-green-100 rotate-2'
                }`}
              style={{ minHeight: '150px' }}
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{note.title}</h3>
              <p className="text-sm text-gray-600 mb-3">{note.description}</p>
              <p className="text-xs text-gray-500 text-right">{note.date}</p>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default Tablenote;
