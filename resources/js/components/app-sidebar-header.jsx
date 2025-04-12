import { usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SidebarTrigger } from './ui/sidebar';

export function AppSidebarHeader({ title, button }) {
    const { notification } = usePage().props.auth

    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="h-16 flex items-center justify-between relative px-4 overflow-hidden bg-[url('/assets/header-bg.svg')] bg-repeat-x bg-top animate-bg-scroll">
            {/* <div>
                    <input
                        type="text"
                        placeholder="Search..."
                        className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring focus:ring-primary"
                    />
                </div> */}
            <div className="flex gap-4 items-center">
                <SidebarTrigger/>
                <h1 className="text-xl font-bold text-gray-800">{title}</h1>
                {button}
            </div>
            <div className="relative" ref={dropdownRef}>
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
                    className={`absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl transition-all duration-300 z-50
                        ${showDropdown ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none translate-y-[100px]'}
                    `}
                >
                    <div className="p-3 border-b font-semibold text-gray-700">
                        Notifications
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                        {notification.length === 0 ? (
                            <div className="p-4 text-sm text-gray-500">No notifications</div>
                        ) : (
                            notification.map((n, i) => (
                                <div
                                    key={i}
                                    className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition"
                                >
                                    {n.data.message}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
