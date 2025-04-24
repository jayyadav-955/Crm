import { Link, usePage } from '@inertiajs/react';
import { Bell, CreditCardIcon, ExternalLink, XCircleIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SidebarTrigger } from './ui/sidebar';
import axios from 'axios';

export function AppSidebarHeader({ title, button }) {
    const { notification, pending_approval } = usePage().props.auth

    const [showDropdown, setShowDropdown] = useState(false);

    const [showPendingDropdown, setPendingDropdown] = useState(false);

    const dropdownNotificationRef = useRef(null);
    const dropdownPaymentRef = useRef(null);

    const [openselect, setOpenselect] = useState(false);
    const [query, setQuery] = useState('');
    const [results, setResult] = useState([]);

    const handleInputChange = async (e) => {
        const { value } = e.target;
        setQuery(value);

        if (value.length > 2) {
            try {
                const response = await axios.get(path, { params: { query: value } });
                setResult(response.data);
            } catch (error) {
                console.error('Error fetching search results:', error);
            }
        } else {
            setResult([]);
        }
    };

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownPaymentRef.current && !dropdownPaymentRef.current.contains(e.target)) {
                setPendingDropdown(false);
            }
            if (dropdownNotificationRef.current && !dropdownNotificationRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="h-16 flex items-center justify-between relative px-4 bg-[url('/assets/header-bg.svg')] bg-white bg-repeat-x bg-top animate-bg-scroll">
            <div className="flex gap-4 items-center">
                <SidebarTrigger />
                <div className="bg-white">
                    <input
                        type="text"
                        placeholder="Search..."
                        className="border rounded px-4 py-2 text-sm focus:outline-none focus:ring focus:ring-primary border border-gray-300"
                        onChange={handleInputChange}
                    />
                </div>
            </div>
            <div className="flex gap-4 items-center">
                {pending_approval &&
                    <div className="relative" ref={dropdownPaymentRef}>
                        <div
                            className="cursor-pointer"
                            onClick={() => setPendingDropdown((prev) => !prev)}
                        >
                            <CreditCardIcon className="h-5 w-5 text-gray-500" />
                            <span className="absolute -top-1.5 -right-1 bg-red-500 text-white text-[10px] font-bold px-1 py-0.3 rounded-full">
                                {pending_approval.length}
                            </span>
                        </div>

                        {/* Dropdown */}
                        <div
                            className={`absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl transition-all duration-300 z-50
                        ${showPendingDropdown ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none translate-y-[100px]'}`}
                        >
                            <div>
                                {pending_approval.length === 0 ? (
                                    <div className="p-4 text-sm text-gray-500">No orders pending approval.</div>
                                ) : pending_approval.map((order, i) => (
                                    <div
                                        key={i}
                                        className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition rounded-md flex items-center justify-between h-14"
                                    >
                                        <div className="overflow-hidden w-full pr-2">
                                            <div className="font-medium truncate">{order.company_name}</div>
                                            {/* <div className="text-gray-500 text-xs truncate">{n.data.description}</div> */}
                                        </div>
                                        <div className="flex gap-2">
                                            <Link href={route('payment.show', order.id)} className="p-2 text-gray-500 hover:text-blue-800">
                                                <ExternalLink className="h-4 w-4 transition" />
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>}

                <div className="relative" ref={dropdownNotificationRef}>
                    <div
                        className="cursor-pointer"
                        onClick={() => setShowDropdown((prev) => !prev)}
                    >
                        <Bell
                            className={`h-5 w-5 text-gray-500 ${notification.length ? 'animate-[ring_0.7s_ease-in-out_infinite]' : ''}`}
                        />
                        <span className="absolute -top-1.5 -right-1 bg-red-500 text-white text-[10px] font-bold px-1 py-0.3 rounded-full">
                            {notification.length}
                        </span>
                    </div>

                    {/* Dropdown */}
                    <div
                        className={`absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl transition-all duration-300 z-50
                        ${showDropdown ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none translate-y-[100px]'}`}
                    >
                        <div>
                            {notification.length === 0 ? (
                                <div className="p-4 text-sm text-gray-500">No notifications</div>
                            ) : notification.map((n, i) => (
                                <div
                                    key={i}
                                    className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition rounded-md flex items-center justify-between h-14"
                                >
                                    <div className="overflow-hidden w-full pr-2">
                                        <div className="font-medium truncate">{n.data.title}</div>
                                        <div className="text-gray-500 text-xs truncate">{n.data.description}</div>
                                    </div>
                                    <div className="flex gap-2">
                                        {n.data.link && <Link href={n.data.link} className="p-2 text-gray-500 hover:text-blue-800">
                                            <ExternalLink className="h-4 w-4 transition" />
                                        </Link>}
                                        <Link href={route('notification.destroy', n.id)} only={['auth']} method="delete" as="button">
                                            <XCircleIcon className="h-4 w-4 transition hover:text-red-800" />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
