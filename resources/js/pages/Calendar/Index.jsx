import Modal from '@/components/Modal';
import { AppContext } from '@/context/ContextProvider';
import { Calendar } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import timeGridPlugin from '@fullcalendar/timegrid';
import { Head, usePage } from '@inertiajs/react';
import { Handshake, Pen, PhoneCall, PlusCircleIcon, Trash } from 'lucide-react';
import { useContext, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Form from './Form';
import AppLayout from '@/layouts/app-layout';
import axios from 'axios';
import { Show } from './Show';

export default function Index() {
    const { flash } = usePage().props;
    const { setOpenModal, setOpenAlertWarn, setAwData } = useContext(AppContext);
    const [formType, setFormType] = useState('');
    let testEvents = null;
    const [editingEvent, setEditingEvent] = useState('');
    const [openSheet, setOpenSheet] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [selectedDate, setSelectedDate] = useState('');

    const [events, setEvents] = useState([]);

    const fetchEvents = async () => {
        try {
            const { data } = await axios.get(route('calendar.fetch'), {
                params: parameters,
            });
            const eventsArray = data.items.map((item) => ({
                ...item, // keeps all original keys including start_time and end_time
                // start: item.start_time, 
                // end: item.end_time,
                date: item.start_time.split(' ')[0],
                color: item.type === 'meeting' ? '#FFD93D' : item.type === 'call' ? '#4ECDC4' : '#ccc',
            }));
            setEvents(eventsArray);
        } catch (error) {
            console.error('Error loading events:', error);
        }
    };

    const [parameters, setParameters] = useState({
        page: 1,
        perpage: 30,
        filter: {
            search: '',
        },
        sort: [],
    });

    useEffect(() => {
        fetchEvents();
    }, [parameters]);

    const editEvent = (event) => {
        setEditingEvent(event);
        setFormType(event.type);
        setOpenModal(true);
    };

    const deleteEvent = (id) => {
        setAwData({
            path: route('calendar.destroy', id),
            action: 'explode',
        });
        setOpenAlertWarn(true);
    };

    useEffect(() => {
        const successMessage = flash?.success ?? null;
        if (successMessage) {
            fetchEvents();
        }
    }, [flash]);

    useEffect(() => {
        const calendarEl = document.getElementById('calendar');

        if (calendarEl) {
            const calendar = new Calendar(calendarEl, {
                plugins: [dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin],
                height: 600,
                initialView: 'dayGridMonth',
                headerToolbar: {
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay', //listWeek
                },
                events: events,
                timezone: 'Asia/Kolkata',

                eventClick: function (info) {
                    const matchedEvent = events.find((event) => event.id == info.event.id);
                    setSelectedEvent(matchedEvent);
                    setOpenSheet(true);
                },
                eventDidMount: function (info) {
                    const EventActionsCard = ({ event, onEdit, onDelete }) => {
                        return (
                            <div className="absolute right-0 z-50 flex gap-2 rounded bg-white p-1">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onEdit(event);
                                    }}
                                >
                                    <Pen className="h-4 w-4 text-yellow-500" />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(event);
                                    }}
                                >
                                    <Trash className="h-4 w-4 text-red-500" />
                                </button>
                            </div>
                        );
                    };
                    info.el.style.position = 'relative';

                    const showIcons = () => {
                        if (!info.el.querySelector('.hover-card')) {
                            const container = document.createElement('div');
                            const reactRoot = createRoot(container);
                            container.className = 'hover-card-container';
                            container.style.position = 'absolute';
                            container.style.top = '0';
                            container.style.right = '0';
                            container.style.zIndex = '1000';

                            const handleEdit = (currevent) => {
                                const matchedEvent = events.find((event) => event.id == currevent.id);
                                editEvent(matchedEvent);
                            };

                            const handleDelete = (currevent) => {
                                deleteEvent(currevent.id);
                            };

                            reactRoot.render(<EventActionsCard event={info.event} onEdit={handleEdit} onDelete={handleDelete} />);

                            container.__reactRoot = reactRoot;
                            info.el.appendChild(container);
                        }
                    };

                    const hideIcons = () => {
                        const container = info.el.querySelector('.hover-card-container');
                        if (container && container.__reactRoot) {
                            container.__reactRoot.unmount();
                            container.remove();
                        }
                    };

                    info.el.addEventListener('mouseenter', showIcons);
                    info.el.addEventListener('mouseleave', hideIcons);
                },

                dayCellDidMount: function (info) {
                    info.el.style.position = 'relative';

                    info.el.addEventListener('mouseenter', function () {
                        const istDate = new Date(info.date.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
                        const pad = (n) => String(n).padStart(2, '0');
                        const formattedDate =
                            `${istDate.getFullYear()}-${pad(istDate.getMonth() + 1)}-${pad(istDate.getDate())} ` +
                            `${pad(istDate.getHours())}:${pad(istDate.getMinutes())}:${pad(istDate.getSeconds())}`;

                        setSelectedDate(formattedDate);
                        if (!this.querySelector('.plus-icon-container')) {
                            const container = document.createElement('div');
                            container.className = 'plus-icon-container absolute left-1  top-1  z-[50]';

                            const reactRoot = createRoot(container);

                            const Dropdown = () => {
                                const [open, setOpen] = useState(false);

                                return (
                                    <div className="relative">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setOpen((prev) => !prev);
                                            }}
                                        >
                                            <PlusCircleIcon className="h-6 w-6 text-blue-400" />
                                        </button>

                                        {open && (
                                            <div className="absolute top-8 left-0 w-40 rounded-md border bg-white shadow-lg">
                                                <button
                                                    className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-gray-100"
                                                    onClick={() => {
                                                        // set type as call
                                                        setEditingEvent('');
                                                        setFormType('call');
                                                        setOpenModal(true);
                                                    }}
                                                >
                                                    <PhoneCall className="h-4 w-4 shrink-0 text-blue-500" />
                                                    <span className="whitespace-nowrap">Add Call</span>
                                                </button>

                                                <button
                                                    className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-gray-100"
                                                    onClick={() => {
                                                        setEditingEvent('');
                                                        setFormType('meeting');
                                                        setOpenModal(true);
                                                    }}
                                                >
                                                    <Handshake className="h-4 w-4 shrink-0 text-blue-500" />
                                                    <span className="whitespace-nowrap">Add Meeting</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            };

                            reactRoot.render(<Dropdown />);
                            container.__reactRoot = reactRoot;
                            this.appendChild(container);
                        }
                    });

                    info.el.addEventListener('mouseleave', function () {
                        const container = this.querySelector('.plus-icon-container');
                        if (container) {
                            if (container.__reactRoot) {
                                container.__reactRoot.unmount();
                            }
                            container.remove();
                        }
                    });
                },
            });

            calendar.render();

            return () => {
                calendar.destroy();
            };
        }
    }, [events]);

    return (
        <AppLayout>
            <Head title="Event Calendar" />
            <div className="grid grid-cols-4 gap-4">
                <div id="calendar" className="col-span-4 rounded border bg-white p-4 shadow-md" />
                <Modal title={editingEvent ? 'Edit Event' : 'Add Event'}>
                    <Form formType={formType} event={editingEvent} fetchEvents={fetchEvents} selecteddate={selectedDate} />
                </Modal>
                <Show open={openSheet} onOpenChange={setOpenSheet} eventData={selectedEvent} />
            </div>
        </AppLayout>
    );
};