import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Building2, ChevronDown, Plus, Users, MapPin, Phone, Mail, Globe, Calendar, Clock, Edit3, Save, X, AlertCircle, CheckCircle, XCircle, Trash2, ChevronUp, Linkedin } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { router, usePage } from '@inertiajs/react';

const Index = () => {
  const { props } = usePage();
  const { details, initialJourney, initialNotes = [], initialMeetings = [], onUpdate, users } = props;


  const [notes, setNotes] = useState(initialNotes);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [tempNotes, setTempNotes] = useState(notes);

  const [isEditing, setIsEditing] = useState(false);
  const [currentJourney, setCurrentJourney] = useState(initialJourney.journey);
  const [tempJourney, setTempJourney] = useState(initialJourney.journey);
  const [isLoading, setSaving] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date(initialJourney.updated_at || initialJourney.created_at));
  const [isUpdating, setIsUpdating] = useState(false);
  const [newDescription, setNewDescription] = useState("");
  const [showAllNotes, setShowAllNotes] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);


  const [newNote, setNewNote] = useState({
    title: '',
    description: ''
  });

  // Edit note state
  const [editNote, setEditNote] = useState({
    title: '',
    description: ''
  });



  // Meetings state
  const [meetings, setMeetings] = useState(initialMeetings);
  console.log('meetings', initialMeetings);
  const [isAddingMeeting, setIsAddingMeeting] = useState(false);
  const [newMeeting, setNewMeeting] = useState({
    title: '',
    date: '',
    time: '',
    attendee_name: '',
    attendee_title: '',
    meeting_type: 'demo'
  });
  const meetingTypes = [
    { value: 'demo', label: 'Demo Call', color: 'orange' },
    { value: 'follow_up', label: 'Follow-up Meeting', color: 'blue' },
    { value: 'presentation', label: 'Presentation', color: 'green' },
    { value: 'negotiation', label: 'Negotiation', color: 'purple' },
    { value: 'discovery', label: 'Discovery Call', color: 'indigo' },
    { value: 'closing', label: 'Closing Meeting', color: 'red' }
  ];
  const [isSavingmeet, setSavingmeet] = useState(false);


  const formatMeetingDate = (dateString, timeString) => {
    const meetingDateTime = new Date(`${dateString}T${timeString}`);

    return {
      date: meetingDateTime.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: meetingDateTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      relative: getRelativeTime(meetingDateTime)


    };
  };


  const getRelativeTime = (date) => {
    console.log('date', date);

    const now = new Date();
    const diffTime = date - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return { text: 'Today', color: 'red' };
    if (diffDays === 1) return { text: 'Tomorrow', color: 'orange' };
    if (diffDays > 1 && diffDays <= 7) return { text: `In ${diffDays} days`, color: 'blue' };
    if (diffDays > 7) return { text: `In ${Math.ceil(diffDays / 7)} weeks`, color: 'green' };
    if (diffDays === -1) return { text: 'Yesterday', color: 'gray' };
    if (diffDays < -1) return { text: `${Math.abs(diffDays)} days ago`, color: 'gray' };
  };
  const displayedNotes = showAllNotes ? notes : notes.slice(0, 2);
  const hasMoreNotes = notes.length > 2;

  const companyData = {
    name: details.name,
    industry: details.company,
    Product: details.product,
    location: details.address,
    phone: details.phone,
    email: details.email,
    website: details.website,
    linkedin: details.linkedin,
    revenue: details.revenue,
    companyType: details.company_type, // Assuming this is the correct field for company type
    // founded: "2018",
    description: details.description
  };
  const getCurrentOption = (value) => {
    return journeyOptions.find(option => option.value === value) || journeyOptions[0];
  };

  const updateJourneyStatus = () => {
    setIsUpdating(true);
    // setUpdateError(null);
    const companyId = initialJourney.id;
    router.visit(route('Newcompanyoverview.update', companyId), {
      method: 'post',
      data: {
        journey: tempJourney,
      },
      preserveState: true,
      preserveScroll: true,
      onSuccess: (page) => {
        if (page.props.flash?.success) {
          setCurrentJourney(tempJourney);
          setLastUpdated(new Date());
          setIsEditing(false);

        }
      },
      onError: (errors) => {
        console.error('Error updating journey:', errors);
        // setUpdateError('Failed to update journey status');
      },
      onFinish: () => {
        setIsUpdating(false);
      }
    });
  };

  const handleSave = () => {
    if (tempJourney !== currentJourney) {
      updateJourneyStatus(tempJourney);
    } else {
      setIsEditing(false);
    }
  };
  const handleCancel = () => {
    setTempJourney(currentJourney);
    setIsEditing(false);
  };

  const journeyOptions = [
    {
      value: "Interested",
      label: "Interested",
      color: 'blue',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-400',
      textColor: 'text-blue-800',
      dotColor: 'bg-blue-400',
      icon: AlertCircle,
      description: 'Initial interest shown'
    },
    {
      value: 'in_progress',
      label: 'In Progress',
      color: 'orange',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-400',
      textColor: 'text-orange-800',
      dotColor: 'bg-orange-400',
      icon: Clock,
      description: 'Actively working on deal',
      animate: true
    },
    {
      value: 'completed',
      label: 'Completed',
      color: 'green',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-400',
      textColor: 'text-green-800',
      dotColor: 'bg-green-400',
      icon: CheckCircle,
      description: 'Deal successfully closed'
    },
    {
      value: 'dropped',
      label: 'Dropped',
      color: 'red',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-400',
      textColor: 'text-red-800',
      dotColor: 'bg-red-400',
      icon: XCircle,
      description: 'Deal discontinued'
    }
  ];
  // Cancel editing
  const cancelEditing = () => {
    setEditingNoteId(null);
    setEditNote({ title: '', description: '' });
  };

  // Cancel adding new note


  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  const handleCancelEdit = () => {
    setTempNotes(notes);
    setIsEditingNotes(false);
  };
  const cancelAddingNote = () => {
    setIsAddingNote(false);
    setNewNote({ title: '', description: '' });
  };


  const handleUpdateNote = (noteId) => {
    if (!editNote.title.trim() || !editNote.description.trim()) {
      alert('Please fill in both title and description');
      return;
    }

    setIsSubmitting(true);

    router.put(route('Newcompanyoverview.companynotes.update', [noteId]), {
      title: editNote.title,
      description: editNote.description,
    }, {
      preserveState: true,
      preserveScroll: true,
      onSuccess: (page) => {
        if (page.props.flash?.success) {
          // Update note in local state
          setNotes(prev => prev.map(note =>
            note.id === noteId
              ? { ...note, title: editNote.title, description: editNote.description, updated_at: new Date().toISOString() }
              : note
          ));

          setEditingNoteId(null);
          setEditNote({ title: '', description: '' });

          console.log('Note updated successfully');
        }
      },
      onError: (errors) => {
        console.error('Error updating note:', errors);
        alert('Failed to update note. Please try again.');
      },
      onFinish: () => {
        setIsSubmitting(false);
      }
    });
  };

  // Delete note
  const handleDeleteNote = (noteId) => {
    if (!confirm('Are you sure you want to delete this note?')) {
      return;
    }

    router.delete(route('Newcompanyoverview.companynotes.destroy', [noteId]), {
      preserveState: true,
      preserveScroll: true,
      onSuccess: (page) => {
        if (page.props.flash?.success) {
          setNotes(prev => prev.filter(note => note.id !== noteId));

        }
      },
      onError: (errors) => {
        console.error('Error deleting note:', errors);
        alert('Failed to delete note. Please try again.');
      }
    });
  };

  // Start editing note
  const startEditingNote = (note) => {
    setEditingNoteId(note.id);
    setEditNote({
      title: note.title,
      description: note.description
    });
  };

  const handleAddNote = () => {

    const companyId = details.id;
    if (!newNote.title.trim() || !newNote.description.trim()) {
      alert('Please fill in both title and description');
      return;
    }

    setIsSubmitting(true);


    router.post(route('Newcompanyoverview.companynotes.store', companyId), {
      title: newNote.title,
      description: newNote.description,
    }, {
      preserveState: true,
      preserveScroll: true,
      onSuccess: (page) => {
        if (page.props.flash?.success) {
          // Add the new note to local state
          const newNoteData = {
            id: Date.now(), // Temporary ID, replace with actual from backend
            title: newNote.title,
            description: newNote.description,
            created_at: new Date().toISOString(),
          };

          setNotes(prev => [newNoteData, ...prev]);
          setNewNote({ title: '', description: '' });
          setIsAddingNote(false);

          if (onUpdate) {
            onUpdate([newNoteData, ...notes]);
          }

          console.log('Note added successfully');
        }
      },
      onError: (errors) => {
        console.error('Error adding note:', errors);
        alert('Failed to add note. Please try again.');
      },
      onFinish: () => {
        setIsSubmitting(false);
      }
    });
  };



  const handleSaveMeeting = () => {
    if (!newMeeting.title.trim() || !newMeeting.date || !newMeeting.time || !newMeeting.attendee_name.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    setSaving(true);
    const companyId = details.id;
    router.visit(route('Newcompanyoverview.meetings.store', companyId), {
      method: 'post',
      data: newMeeting,
      preserveState: true,
      preserveScroll: true,
      onSuccess: (page) => {
        if (page.props.flash?.success) {
          const newMeetingData = {
            id: Date.now(),
            ...newMeeting,
            created_at: new Date().toISOString(),
          };

          // Sort meetings by date/time
          setMeetings(prev => [...prev, newMeetingData].sort((a, b) =>
            new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`)
          ));

          // Reset form
          setNewMeeting({
            title: '',
            date: '',
            time: '',
            attendee_name: '',
            attendee_title: '',
            meeting_type: 'demo'
          });
          setIsAddingMeeting(false);

          console.log('Meeting scheduled successfully');
        }
      },
      onError: (errors) => {
        console.error('Error saving meeting:', errors);
        alert('Failed to schedule meeting. Please try again.');
      },
      onFinish: () => {
        setSaving(false);
      }
    });
  };

  const handleDeleteMeeting = (meetingId) => {
    if (!confirm('Are you sure you want to delete this meeting?')) return;

    router.visit(route('Newcompanyoverview.meetings.deletemeeting', meetingId), {
      method: 'DELETE',
      preserveState: true,
      preserveScroll: true,
      onSuccess: (page) => {
        if (page.props.flash?.success) {
          setMeetings(prev => prev.filter(meeting => meeting.id !== meetingId));
          console.log('Meeting deleted successfully');
        }
      },
      onError: (errors) => {
        console.error('Error deleting meeting:', errors);
        alert('Failed to delete meeting. Please try again.');
      }
    });
  };

  const handleCancelmeet = () => {
    setIsAddingMeeting(false);
    setNewMeeting({
      title: '',
      date: '',
      time: '',
      attendee_name: '',
      attendee_title: '',
      meeting_type: 'demo'
    });
  };

  return (
    <AppLayout>
      <div className="p-6 space-y-8 max-w-7xl mx-auto">
        {/* Enhanced Company Details */}
        <Card className="w-full shadow-lg rounded-3xl bg-gradient-to-br from-white to-blue-50 border border-blue-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
            <div className="flex items-center space-x-4">
              <div className="bg-white p-3 rounded-2xl">
                <Building2 className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">{companyData.name}</h1>
                <p className="text-blue-100 text-lg">{companyData.industry}</p>
              </div>
              <div className="bg-blue-100 px-3 py-1 rounded-full ml-[5rem]">
                <span className="text-blue-800 font-medium">Product: {companyData.Product}</span>
              </div>
              <div className="mt-2 flex items-center space-x-4 ml-[5rem]">
                <div className="bg-green-100 px-3 py-1 rounded-full">
                  <span className="text-green-800 font-medium">Revenue: {companyData.revenue}</span>
                </div>
                <div className="bg-blue-100 px-3 py-1 rounded-full ml-15">
                  <span className="text-blue-800 font-medium">{companyData.companyType}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
        <Card className="w-full shadow-lg rounded-3xl bg-gradient-to-br from-white to-blue-50 border border-blue-100 p-6">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-blue-900">Description:</h2>
            <p className="text-gray-700 leading-relaxed">
              {companyData.description || "No description provided."}
            </p>
          </div>
        </Card>


        {/* Enhanced Journey + Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-lg rounded-3xl bg-white border border-gray-200 hover:shadow-xl transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <Edit3 className="w-5 h-5 mr-2 text-purple-500" />
                  Notes ({notes.length})
                </h2>

                <button
                  onClick={() => setIsAddingNote(true)}
                  disabled={isAddingNote || isSubmitting}
                  className="flex items-center space-x-2 bg-purple-100 hover:bg-purple-200 text-purple-700 px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Note</span>
                </button>
              </div>

              {/* Add New Note Form */}
              {isAddingNote && (
                <div className="mb-6 p-4 bg-purple-50 rounded-xl border border-purple-200">
                  <h3 className="font-semibold text-purple-800 mb-3">Add New Note</h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Enter note title..."
                      value={newNote.title}
                      onChange={(e) => setNewNote(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full p-3 border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      disabled={isSubmitting}
                    />
                    <textarea
                      placeholder="Enter note description..."
                      value={newNote.description}
                      onChange={(e) => setNewNote(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full p-3 border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent resize-none"
                      disabled={isSubmitting}
                    />
                    <div className="flex space-x-2">
                      <button
                        onClick={handleAddNote}
                        disabled={isSubmitting}
                        className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        <span>{isSubmitting ? 'Saving...' : 'Save Note'}</span>
                      </button>
                      <button
                        onClick={cancelAddingNote}
                        disabled={isSubmitting}
                        className="flex items-center space-x-2 bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Notes List */}
              <div className="space-y-4">
                {displayedNotes.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Edit3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No notes added yet.</p>
                    <p className="text-sm">Click "Add Note" to create your first note.</p>
                  </div>
                ) : (
                  displayedNotes.map((note, index) => (
                    <div
                      key={note.id}
                      className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:border-gray-300 transition-colors"
                    >
                      {editingNoteId === note.id ? (
                        // Edit Mode
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editNote.title}
                            onChange={(e) => setEditNote(prev => ({ ...prev, title: e.target.value }))}
                            className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
                            disabled={isSubmitting}
                          />
                          <textarea
                            value={editNote.description}
                            onChange={(e) => setEditNote(prev => ({ ...prev, description: e.target.value }))}
                            rows={3}
                            className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
                            disabled={isSubmitting}
                          />
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleUpdateNote(note.id)}
                              disabled={isSubmitting}
                              className="text-green-600 hover:bg-green-50 p-2 rounded-lg transition-colors disabled:opacity-50"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={cancelEditing}
                              disabled={isSubmitting}
                              className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors disabled:opacity-50"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        // View Mode
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center space-x-3">
                              <span className="bg-purple-100 text-purple-700 text-sm font-bold px-2 py-1 rounded-full">
                                {index + 1}
                              </span>
                              <h4 className="font-semibold text-gray-900">{note.title}</h4>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => startEditingNote(note)}
                                className="text-gray-500 hover:text-blue-600 hover:bg-blue-50 p-1 rounded transition-colors"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteNote(note.id)}
                                className="text-gray-500 hover:text-red-600 hover:bg-red-50 p-1 rounded transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <p className="text-gray-700 mb-3 leading-relaxed">{note.description}</p>

                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="w-4 h-4 mr-1" />
                            <span>{formatDate(note.created_at)}</span>
                            {note.updated_at && note.updated_at !== note.created_at && (
                              <span className="ml-2 text-blue-600">(Updated: {formatDate(note.updated_at)})</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Show More/Less Button */}
              {hasMoreNotes && (
                <div className="mt-4 text-center">
                  <button
                    onClick={() => setShowAllNotes(!showAllNotes)}
                    className="flex items-center space-x-2 mx-auto text-purple-600 hover:text-purple-800 hover:bg-purple-50 px-4 py-2 rounded-lg transition-colors"
                  >
                    {showAllNotes ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        <span>Show Less</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        <span>Show More ({notes.length - 2} more notes)</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="shadow-lg rounded-3xl bg-white border border-gray-200 hover:shadow-xl transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <div className="w-2 h-8 bg-gradient-to-b from-green-400 to-blue-500 rounded-full mr-3"></div>
                  Company Journey
                </h2>

                <div className="flex items-center space-x-2">
                  {lastUpdated && (
                    <span className="text-xs text-gray-500">
                      Updated: {lastUpdated.toLocaleDateString()}
                    </span>
                  )}

                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit journey status"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleSave}
                        disabled={isUpdating}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Save changes"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <button
                        onClick={handleCancel}
                        disabled={isUpdating}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Cancel changes"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {isEditing ? (
                // Edit Mode - Dropdown Selection
                <div className="space-y-4">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Journey Status:
                    </label>
                    <div className="relative">
                      <select
                        value={tempJourney}
                        onChange={(e) => setTempJourney(e.target.value)}
                        className="w-full p-3 pr-10 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-white appearance-none cursor-pointer"
                        disabled={isLoading}
                      >
                        {journeyOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label} - {option.description}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Preview of selected option */}
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                    {(() => {
                      const previewOption = getCurrentOption(tempJourney);
                      const PreviewIcon = previewOption.icon;
                      return (
                        <div className={`flex items-center p-3 ${previewOption.bgColor} rounded-xl border-l-4 ${previewOption.borderColor} transition-all duration-200`}>
                          <div className={`w-3 h-3 ${previewOption.dotColor} rounded-full mr-3 ${previewOption.animate ? 'animate-pulse' : ''}`}></div>
                          <PreviewIcon className={`w-4 h-4 mr-2 ${previewOption.textColor}`} />
                          <span className={`font-medium ${previewOption.textColor}`}>{previewOption.label}</span>
                          <span className={`ml-auto text-sm ${previewOption.textColor.replace('800', '600')}`}>
                            {previewOption.description}
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  {isLoading && (
                    <div className="flex items-center justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <span className="ml-2 text-sm text-gray-600">Saving...</span>
                    </div>
                  )}
                </div>
              ) : (

                <div className="space-y-3">
                  {journeyOptions.map((option) => {
                    const isActive = option.value == currentJourney;
                    const OptionIcon = option.icon;


                    return (
                      <div
                        key={option.value}
                        className={`flex items-center p-3 rounded-xl border-l-4 transition-all duration-200 ${isActive
                          ? `${option.bgColor} ${option.borderColor}`
                          : 'bg-gray-50 border-gray-300'
                          }`}
                      >
                        <div className={`w-3 h-3 rounded-full mr-3 ${isActive
                          ? `${option.dotColor} ${option.animate ? 'animate-pulse' : ''}`
                          : 'bg-gray-300'
                          }`}></div>

                        <OptionIcon className={`w-4 h-4 mr-2 ${isActive ? option.textColor : 'text-gray-500'
                          }`} />

                        <span className={`font-medium ${isActive ? option.textColor : 'text-gray-600'
                          }`}>
                          {option.label}
                        </span>

                        <span className={`ml-auto text-sm ${isActive
                          ? option.textColor.replace('800', '600')
                          : 'text-gray-500'
                          }`}>
                          {isActive ? 'Current Status' : option.description}
                        </span>

                        {isActive && (
                          <CheckCircle className={`w-4 h-4 ml-2 ${option.textColor}`} />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Enhanced Reminders + Upcoming Meetings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


          <Card className="shadow-lg rounded-3xl bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 hover:shadow-xl transition-shadow duration-300">
            <CardContent className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                    <Calendar className="w-4 h-4 text-purple-600" />
                  </div>
                  Upcoming Meetings
                </h2>

                {!isAddingMeeting && (
                  <button
                    onClick={() => setIsAddingMeeting(true)}
                    className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors flex items-center space-x-1"
                    title="Schedule new meeting"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Add New Meeting Form */}
              {isAddingMeeting && (
                <div className="mb-6 p-4 bg-white rounded-xl border-2 border-purple-200 shadow-sm">
                  <div className="space-y-4">
                    {/* Meeting Title & Type */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Title *</label>
                        <input
                          type="text"
                          placeholder="e.g., Demo Call, Follow-up Meeting"
                          value={newMeeting.title}
                          onChange={(e) => setNewMeeting(prev => ({ ...prev, title: e.target.value }))}
                          className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Type</label>
                        <select
                          value={newMeeting.meeting_type}
                          onChange={(e) => setNewMeeting(prev => ({ ...prev, meeting_type: e.target.value }))}
                          className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        >
                          {meetingTypes.map(type => (
                            <option key={type.value} value={type.value}>{type.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Date & Time */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                        <input
                          type="date"
                          value={newMeeting.date}
                          onChange={(e) => setNewMeeting(prev => ({ ...prev, date: e.target.value }))}
                          className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Time *</label>
                        <input
                          type="time"
                          value={newMeeting.time}
                          onChange={(e) => setNewMeeting(prev => ({ ...prev, time: e.target.value }))}
                          className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        />
                      </div>
                    </div>

                    {/* Attendee Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Attendee Name *</label>
                        <input
                          type="text"
                          placeholder="e.g., John Smith"
                          value={newMeeting.attendee_name}
                          onChange={(e) => setNewMeeting(prev => ({ ...prev, attendee_name: e.target.value }))}
                          className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Title/Position</label>
                        <input
                          type="text"
                          placeholder="e.g., CTO, CEO, Manager"
                          value={newMeeting.attendee_title}
                          onChange={(e) => setNewMeeting(prev => ({ ...prev, attendee_title: e.target.value }))}
                          className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        />
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-3 pt-2">
                      <button
                        onClick={handleCancelmeet}
                        disabled={isSavingmeet}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex items-center space-x-2"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                      <button
                        onClick={handleSaveMeeting}
                        disabled={isSavingmeet}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
                      >
                        {isSavingmeet ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Scheduling...</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            <span>Schedule Meeting</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Meetings List */}
              <div className="space-y-3">
                {meetings.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">No meetings scheduled yet.</p>
                    <p className="text-sm mt-1">Click the + button to schedule your first meeting.</p>
                  </div>
                ) : (
                  meetings.map((meeting) => {
                    const { date, time, relative } = formatMeetingDate(meeting.date, meeting.time);
                    const meetingType = meetingTypes.find(type => type.value === meeting.meeting_type);

                    return (
                      <div
                        key={meeting.id}
                        className="flex items-center p-4 bg-white rounded-xl shadow-sm border border-purple-100 hover:shadow-md transition-shadow group"
                      >
                        <div className="text-2xl mr-4">🕑</div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{meeting.title}</p>
                          <p className="text-sm text-gray-600">{date} • {time}</p>
                          <p className="text-xs text-purple-600 mt-1">
                            with {meeting.attendee_name}
                            {meeting.attendee_title && `, ${meeting.attendee_title}`}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className={`bg-${relative.color}-100 text-${relative.color}-700 px-2 py-1 rounded-full text-xs font-medium`}>
                            {relative.text}
                          </div>
                          <button
                            onClick={() => handleDeleteMeeting(meeting.id)}
                            className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all duration-200"
                            title="Delete meeting"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>


          <Card className="shadow-lg rounded-3xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 hover:shadow-xl transition-shadow duration-300">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-900 flex items-center">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                  <Clock className="w-4 h-4 text-green-600" />
                </div>
                Reminders
              </h2>
              <div className="space-y-3">
                <div className="flex items-center p-4 bg-white rounded-xl shadow-sm border border-green-100 hover:shadow-md transition-shadow">
                  <div className="text-2xl mr-4">✅</div>
                  <div>
                    <p className="font-medium text-gray-900">WhatsApp Reminder</p>
                    <p className="text-sm text-gray-600">Send follow-up message</p>
                  </div>
                  <button className="ml-auto bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1 rounded-lg text-sm transition-colors">
                    Set
                  </button>
                </div>
                <div className="flex items-center p-4 bg-white rounded-xl shadow-sm border border-green-100 hover:shadow-md transition-shadow">
                  <div className="text-2xl mr-4">📧</div>
                  <div>
                    <p className="font-medium text-gray-900">Email Reminder</p>
                    <p className="text-sm text-gray-600">Send proposal follow-up</p>
                  </div>
                  <button className="ml-auto bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1 rounded-lg text-sm transition-colors">
                    Set
                  </button>
                </div>
               
              </div>
            </CardContent>
          </Card>
        </div>
        <Card className="w-full shadow-xl rounded-3xl bg-gradient-to-br from-white to-blue-50 border border-blue-100 p-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-semibold text-gray-900">Company Product</p>
                    <p className="text-gray-600">{companyData.Product}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-semibold text-gray-900">Location</p>
                    <p className="text-gray-600">{companyData.location}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-semibold text-gray-900">Phone</p>
                    <p className="text-gray-600">{companyData.phone}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-semibold text-gray-900">Email</p>
                    <p className="text-gray-600">{companyData.email}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Globe className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Website</p>
                    <a
                      href={companyData.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-800 underline"
                    >
                      {companyData.website || '—'}
                    </a>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Linkedin className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Linkedin</p>
                    <a
                      href={companyData.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-800 underline"
                    >
                      {companyData.linkedin || '—'}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="font-semibold text-gray-900 mb-2">Company Overview</p>
              <p className="text-gray-600 leading-relaxed">{companyData.description}</p>
            </div>

            <div className="mt-4 flex items-center space-x-4">
              <div className="bg-green-100 px-3 py-1 rounded-full">
                <span className="text-green-800 font-medium">Revenue: {companyData.revenue}</span>
              </div>
              <div className="bg-blue-100 px-3 py-1 rounded-full">
                <span className="text-blue-800 font-medium">{companyData.companyType}</span>
              </div>
            </div>
          </CardContent>

        </Card>


      </div >

    </AppLayout >
  );
};

export default Index;