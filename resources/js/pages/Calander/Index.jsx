import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import EventCalendar from './Component/EventCalander';
const Index = () => {
    const [events, setEvents] = useState([]);

    const fetchEvents = async () => {
        try {
            const { data } = await axios.get(route('calander.fetch'), {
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

    return (
        <AppLayout>
            <Head title="Event Calander" />
            <EventCalendar events={events} fetchEvents={fetchEvents} />
        </AppLayout>
    );
};

export default Index;
