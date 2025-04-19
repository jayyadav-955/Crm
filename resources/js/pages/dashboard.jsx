import AppLayout from '@/layouts/app-layout';
import { Head, usePage } from '@inertiajs/react';
('use client');

import SelectInput from '@/components/SelectInput';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    // ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { ChartNoAxesCombined, Crown, HandCoins, IndianRupee, ListOrdered, Percent } from 'lucide-react';
import React, { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Label, Line, LineChart, Pie, PieChart, XAxis } from 'recharts';

const revenueData = [
    { weekday: 'Sun', SMS: 0, WhatsApp: 0, Voice: 90 },
    { weekday: 'Mon', SMS: 305, WhatsApp: 200, Voice: 85 },
    { weekday: 'Tue', SMS: 237, WhatsApp: 120, Voice: 60 },
    { weekday: 'Wed', SMS: 73, WhatsApp: 190, Voice: 45 },
    { weekday: 'Thrs', SMS: 209, WhatsApp: 130, Voice: 90 },
    { weekday: 'Fri', SMS: 900, WhatsApp: 1000, Voice: 200 },
    { weekday: 'Sat', SMS: 900, WhatsApp: 1000, Voice: 800 },
];

const chartConfig = {
    SMS: {
        label: 'SMS',
        color: 'red',
    },
    WhatsApp: {
        label: 'WhatsApp',
        color: 'green',
    },
    Voice: {
        label: 'Voice',
        color: 'Orange',
    },
};

const breadcrumbs = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

const salesData = [
    { month: 'January', SMS: 186, Voice: 80, WhatsApp: 50 },
    { month: 'February', SMS: 305, Voice: 200, WhatsApp: 90 },
    { month: 'March', SMS: 237, Voice: 120, WhatsApp: 10 },
    { month: 'April', SMS: 73, Voice: 190, WhatsApp: 90 },
    { month: 'May', SMS: 209, Voice: 130, WhatsApp: 40 },
    { month: 'June', SMS: 214, Voice: 140, WhatsApp: 30 },
    { month: 'July', SMS: 186, Voice: 80, WhatsApp: 90 },
    { month: 'August', SMS: 305, Voice: 200, WhatsApp: 90 },
    { month: 'September', SMS: 0, Voice: 0, WhatsApp: 0 },
    { month: 'October', SMS: 0, Voice: 0, WhatsApp: 0 },
    { month: 'November', SMS: 0, Voice: 0, WhatsApp: 0 },
    { month: 'December', SMS: 0, Voice: 0, WhatsApp: 0 },
];

const salesDataWk = [
    { weekday: 'Sun', SMS: 0, Voice: 80, WhatsApp: 0 },
    { weekday: 'Mon', SMS: 305, Voice: 80, WhatsApp: 200 },
    { weekday: 'Tue', SMS: 237, Voice: 80, WhatsApp: 120 },
    { weekday: 'Wed', SMS: 73, Voice: 80, WhatsApp: 190 },
    { weekday: 'Thrs', SMS: 209, Voice: 80, WhatsApp: 130 },
    { weekday: 'Fri', SMS: 900, Voice: 80, WhatsApp: 1000 },
    { weekday: 'Sat', SMS: 900, Voice: 80, WhatsApp: 1000 },
];

const durations = [
    {
        id: 'weekly',
        title: 'Weekly',
    },
    {
        id: 'monthly',
        title: 'Monthly',
    },
];

const durations_client = [
    {
        id: 'yearly',
        title: 'Yearly',
    },
    {
        id: 'monthly',
        title: 'Monthly',
    },
];

const targetData = [
    { name: 'Achieved', value: 750, fill: 'var(--color-Achieved)' },
    { name: 'Remaining', value: 908, fill: 'var(--color-Remaining)' },
];

const targetConfig = {
    Achieved: {
        label: 'Achieved',
        color: '#10B981', // Tailwind green-500
    },
    Remaining: {
        label: 'Remaining',
        color: '#EF4444', // Tailwind red-500
    },
};

const clients = [
    {
        company: 'TechNova Inc.',
        service: 'SMS',
        amount: '10200',
        color: 'bg-cyan-500',
    },
    {
        company: 'BrightLeaf',
        service: 'Whatsapp',
        amount: '957800',
        color: 'bg-green-500',
    },
    {
        company: 'PixelWorks',
        service: 'Voice',
        amount: '2890400',
        color: 'bg-pink-500',
    },
    {
        company: 'NextVision',
        service: 'Whatsapp',
        amount: '100900',
        color: 'bg-orange-400',
    },
    {
        company: 'CodeCrafters',
        service: 'SMS',
        amount: '178900300',
        color: 'bg-indigo-500',
    },
];

const todayEvents = [
    {
        title: 'TechNova Inc.',
        type: 'Call',
        start: '2025-04-19',
        end: '2025-04-19',
    },
    {
        title: 'TechNova Inc.',
        type: 'Meeting',
        start: '2025-04-19',
        end: '2025-04-19',
    },
    {
        title: 'TechNova Inc.',
        type: 'Call',
        start: '2025-04-19',
        end: '2025-04-19',
    },
    {
        title: 'TechNova Inc.',
        type: 'Meeting',
        start: '2025-04-19',
        end: '2025-04-19',
    },
    {
        title: 'TechNova Inc.',
        type: 'Meeting',
        start: '2025-04-19',
        end: '2025-04-19',
    },
];

const productData = [
    { name: 'SMS', color: 'bg-red-500', count: 50 },
    { name: 'Voice', color: 'bg-orange-400', count: 10 },
    { name: 'WhatsApp', color: 'bg-green-500', count: 40 },
];

const tasks = [
    {
        title: 'Products',
        due: 'Today 2:00pm',
        color: 'bg-cyan-500',
    },
    {
        title: 'Web developing..',
        due: 'Due in 4 Days',
        color: 'bg-orange-400',
    },
    {
        title: 'UI/UX Design',
        due: 'Due in 3 Days',
        color: 'bg-green-400',
    },
    {
        title: 'Client Meeting ..',
        due: 'Today 1:00pm',
        color: 'bg-cyan-500',
        highlight: true,
    },
    {
        title: 'Wed layout',
        due: 'Due in 10 Days',
        color: 'bg-green-400',
    },
    {
        title: 'Web developing..',
        due: 'Due in 4 Days',
        color: 'bg-orange-400',
    },
    {
        title: 'UI/UX Design',
        due: 'Due in 3 Days',
        color: 'bg-green-400',
    },
];

const totalCount = 129900;
const getInitial = (name) => name?.charAt(0)?.toUpperCase();

export default function Dashboard() {
    const { auth } = usePage().props;
    const [duration, setDuration] = useState('monthly');
    const [clientDuration, setClientDuration] = useState('monthly');

    const total = React.useMemo(() => {
        return targetData.reduce((acc, curr) => acc + curr.value, 0);
    }, []);

    return (
        <AppLayout>
            <Head title="Dashboard" />
            <div className="grid grid-cols-4 gap-4 space-y-2 rounded-xl bg-[#f4f9fb] p-6 shadow-md">
                <div className="col-span-3 gap-4 space-y-2">
                    <div className="grid grid-cols-4 gap-4 md:grid-cols-4">
                        {/* greeting card */}

                        <div className="border-gray relative col-span-2 flex items-center justify-between overflow-hidden rounded rounded-xl border bg-white px-8 py-12 shadow-sm">
                            <div className="max-w-md">
                                <p className="mb-1 border-l-4 border-cyan-500 pl-2 text-sm text-cyan-600">Hi, Welcome Back</p>
                                <h2 className="mb-1 text-2xl font-semibold text-gray-900">
                                    <span className="text-cyan-600">{auth.user.name + '!'}</span>
                                </h2>
                                <p className="mb-4 text-gray-500">
                                    {(() => {
                                        const hour = new Date().getHours();
                                        if (hour >= 5 && hour < 12) return 'Good Morning... ';
                                        if (hour >= 12 && hour < 17) return 'Good Afternoon...';
                                        if (hour >= 17 && hour < 21) return 'Good Evening...';
                                        return 'Good Night...';
                                    })()}
                                </p>
                            </div>

                            <div className="absolute right-0 bottom-0">
                                <img src="/assets/crm_welcom_img.png" alt="Illustration" className="h-auto w-48" />
                            </div>

                            <div className="absolute top-0 right-0">
                                <img src="/assets/bg_img.png" className="object-cover" />
                            </div>
                        </div>

                        {/* count cards */}
                        <div className="rounded-2xl bg-white p-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-800">Customers</h3>
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-yellow-500 p-4 text-white shadow-md">
                                    <div className="text-color-red h-6 w-6 fill-current">
                                        <Crown />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span> Admins</span>
                                <span className="font-medium text-orange-500">34</span>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span> Resellers</span>
                                <span className="font-medium text-orange-500">60</span>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span> Users</span>
                                <span className="font-medium text-orange-500">90</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white p-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-800">Sale</h3>
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pink-500 p-4 text-white shadow-md">
                                    <div className="text-color-red h-6 w-6 fill-current">
                                        <ChartNoAxesCombined />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span> Total sale </span>
                                <span className="font-medium text-orange-500">90</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white p-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-800">Orders</h3>
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-400 p-4 text-white shadow-md">
                                    <div className="text-color-red h-6 w-6 fill-current">
                                        <ListOrdered />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span> Total orders </span>
                                <span className="font-medium text-orange-500">90</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white p-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-800">Outstanding</h3>
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-400 p-4 text-white shadow-md">
                                    <div className="text-color-red h-6 w-6 fill-current">
                                        <HandCoins />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span> Total Outstandings </span>
                                <span className="font-medium text-orange-500">90</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white p-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-800">Received Payment</h3>
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-700 p-4 text-white shadow-md">
                                    <div className="text-color-red h-6 w-6 fill-current">
                                        <IndianRupee />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span> Received Payment </span>
                                <span className="font-medium text-orange-500">1000000</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white p-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-800">Total Tax</h3>
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-500 p-4 text-white shadow-md">
                                    <div className="text-color-red h-6 w-6 fill-current">
                                        <Percent />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span> GST % </span>
                                <span className="font-medium text-orange-500">90</span>
                            </div>
                        </div>

                        {/* <div className="rounded-2xl bg-gray-100 p-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-800">Leads</h3>
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-400 p-4 text-white shadow-md">
                                    <div className="text-color-red h-6 w-6 fill-current">
                                        <HandHeart />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span> Won</span>
                                <span className="font-medium text-orange-500">34</span>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span> Lost </span>
                                <span className="font-medium text-orange-500">60</span>
                            </div>
                        </div> */}

                        {/* Weekly Revenue make its span 2 later*/}

                        <Card className="col-span-2">
                            <CardHeader>
                                <CardTitle>Weekly Revenue</CardTitle>
                                <CardDescription>Monday - Sunday </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ChartContainer config={chartConfig}>
                                    <LineChart
                                        accessibilityLayer
                                        data={revenueData}
                                        margin={{
                                            left: 12,
                                            right: 12,
                                        }}
                                    >
                                        <CartesianGrid vertical={false} />
                                        <XAxis
                                            dataKey="weekday"
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            tickFormatter={(value) => value.slice(0, 3)}
                                        />
                                        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                                        <Line dataKey="SMS" type="monotone" stroke="var(--color-SMS)" strokeWidth={2} dot={false} />
                                        <Line dataKey="WhatsApp" type="monotone" stroke="var(--color-WhatsApp)" strokeWidth={2} dot={false} />
                                        <Line dataKey="Voice" type="monotone" stroke="var(--color-Voice)" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ChartContainer>
                            </CardContent>
                            {/* <CardFooter>
                                <div className="flex w-full items-start gap-2 text-sm">
                                    <div className="grid gap-2">
                                        <div className="flex items-center gap-2 leading-none font-medium">
                                                Trending up by 5.2% this month <TrendingUp className="h-4 w-4" />
                                            </div>
                                        <div className="text-muted-foreground flex items-center gap-2 leading-none">
                                            Showing total revenue for this week
                                        </div>
                                    </div>
                                </div>
                            </CardFooter> */}
                        </Card>

                        {/* Target donout new */}
                        <Card className="col-span-2">
                            <CardHeader className="items-center pb-0">
                                <CardTitle>Target vs Achievement</CardTitle>
                                <CardDescription>April 2025</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1 pb-0">
                                <ChartContainer config={targetConfig} className="mx-auto aspect-square max-h-[250px]">
                                    <PieChart>
                                        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                                        <Pie data={targetData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5}>
                                            <Label
                                                content={({ viewBox }) => {
                                                    if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                                                        return (
                                                            <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                                                                <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-3xl font-bold">
                                                                    {total}
                                                                </tspan>
                                                                <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 24} className="fill-muted-foreground">
                                                                    Total Target
                                                                </tspan>
                                                            </text>
                                                        );
                                                    }
                                                }}
                                            />
                                        </Pie>
                                    </PieChart>
                                </ChartContainer>
                            </CardContent>
                        </Card>

                        {/* Top 5 companies */}
                        <div className="col-span-2">
                            <Card>
                                <div className="p-4">
                                    <div className="item-center mb-4 flex justify-between border-l-4 border-cyan-500 pl-3">
                                        <h2 className="text-lg font-semibold">TOP 5 Clients</h2>
                                        <SelectInput
                                            placeholder="Select Duration"
                                            options={durations_client}
                                            keys={{ valuekey: 'id', titlekey: 'title' }}
                                            value={clientDuration.toString()}
                                            onValueChange={(value) => setClientDuration(value)}
                                        />
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-left text-sm">
                                            <thead>
                                                <tr className="border-b text-gray-500">
                                                    <th className="px-4 py-2">Client</th>
                                                    <th className="px-4 py-2">Services</th>
                                                    <th className="px-4 py-2">Transcation</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {clients.map((client, idx) => (
                                                    <tr key={idx} className="border-b hover:bg-gray-50">
                                                        <td className="flex items-center gap-3 px-4 py-3 font-medium text-gray-800">
                                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-100 text-sm font-semibold text-cyan-700">
                                                                {getInitial(client.company)}
                                                            </div>
                                                            <div>
                                                                <span>{client.company}</span>
                                                                <p className="text-sm text-gray-400">Omkar Nipane</p>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-gray-600">
                                                            <span>{client.service}</span>
                                                        </td>

                                                        <td className="px-4 py-3">
                                                            <span className="inline-flex items-center gap-1 font-medium text-green-600">
                                                                <IndianRupee size={12} />
                                                                {Number(client.amount).toLocaleString()}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* Todays Events*/}
                        <div className="col-span-2">
                            <Card>
                                <div className="p-4">
                                    <div className="mb-4 border-l-4 border-indigo-500 pl-3">
                                        <h2 className="text-lg font-semibold">Today's Events</h2>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-left text-sm">
                                            <thead>
                                                <tr className="border-b text-gray-500">
                                                    <th className="px-4 py-2">Title</th>
                                                    <th className="px-4 py-2">Type</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {todayEvents.map((client, idx) => (
                                                    <tr key={idx} className="border-b hover:bg-gray-50">
                                                        <td className="px-4 py-3 font-medium text-gray-800">
                                                            <span>{client.title}</span>
                                                            <p className="justify-between gap-2 text-sm text-gray-400">
                                                                <span>{client.start + ' To ' + client.end}</span>
                                                            </p>
                                                        </td>
                                                        <td className="px-4 py-3 text-gray-600">
                                                            <span>{client.type}</span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* <div className="col-span-2">
                            <Card>
                                <CardHeader>
                                    <div className="justify flex justify-between">
                                        <div>
                                            <CardTitle>Product summary report</CardTitle>
                                            <CardDescription>January - Dec 2025</CardDescription>
                                        </div>
                                        <SelectInput
                                            placeholder="Select Duration"
                                            options={durations}
                                            keys={{ valuekey: 'id', titlekey: 'title' }}
                                            value={duration.toString()}
                                            onValueChange={(value) => setDuration(value)}
                                        />
                                    </div>
                                </CardHeader>
                                <CardContent className="flex h-67">
                                    <ChartContainer config={chartConfig}>
                                        <BarChart
                                            accessibilityLayer
                                            data={duration == 'monthly' ? salesData : salesDataWk}
                                            className="item-center flex justify-center space-x-18"
                                        >
                                            <CartesianGrid vertical={false} />
                                            <XAxis
                                                dataKey={duration == 'monthly' ? 'month' : 'weekday'}
                                                tickLine={false}
                                                tickMargin={10}
                                                axisLine={false}
                                                tickFormatter={(value) => value.slice(0, 3)}
                                            />
                                            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dashed" />} />
                                            <Bar dataKey="SMS" fill="var(--color-SMS)" radius={4} />
                                            <Bar dataKey="Voice" fill="var(--color-Voice)" radius={4} />
                                            <Bar dataKey="WhatsApp" fill="var(--color-WhatsApp)" radius={4} />
                                        </BarChart>
                                    </ChartContainer>
                                </CardContent>
                            </Card>
                        </div> */}

                        {/* Product summary report */}
                        <div className="col-span-2 rounded-xl bg-white p-6 shadow-sm">
                            {/* Header */}
                            <div className="mb-4 flex items-start justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold">Product summary report</h2>
                                    <p className="text-sm text-gray-500">Product Comparison</p>
                                </div>
                                <img src="/assets/product_comparison.png" alt="illustration" className="h-25 w-25 object-contain" />
                            </div>

                            {/* Total + Growth */}
                            <div className="mb-4 flex items-center gap-4">
                                <span className="text-2xl font-bold">{totalCount.toLocaleString()}</span>
                            </div>

                            {/* Progress bar */}
                            <div className="mb-4 flex h-2 w-full overflow-hidden rounded-full bg-gray-200">
                                {productData.map((item, i) => (
                                    <div key={i} className={`${item.color}`} style={{ width: `${item.count}%` }} />
                                ))}
                            </div>

                            {/* List */}
                            <div className="space-y-3">
                                {productData.map((item, i) => (
                                    <div key={i} className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-2">
                                            <span className={`h-2 w-2 rounded-full ${item.color}`} />
                                            <span className="text-sm text-gray-700">{item.name.toLowerCase()}</span>
                                        </div>
                                        <span className="text-sm font-medium text-gray-600">{item.count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Overall Sale */}
                        <div className="col-span-2">
                            <Card>
                                <CardHeader>
                                    <div className="justify flex justify-between">
                                        <div>
                                            <CardTitle>Overall Sale</CardTitle>
                                            <CardDescription>January - Dec 2025</CardDescription>
                                        </div>
                                        <SelectInput
                                            placeholder="Select Duration"
                                            options={durations}
                                            keys={{ valuekey: 'id', titlekey: 'title' }}
                                            value={duration.toString()}
                                            onValueChange={(value) => setDuration(value)}
                                        />
                                    </div>
                                </CardHeader>
                                <CardContent className="flex h-67">
                                    <ChartContainer config={chartConfig}>
                                        <BarChart
                                            accessibilityLayer
                                            data={duration == 'monthly' ? salesData : salesDataWk}
                                            className="item-center flex justify-center space-x-18"
                                        >
                                            <CartesianGrid vertical={false} />
                                            <XAxis
                                                dataKey={duration == 'monthly' ? 'month' : 'weekday'}
                                                tickLine={false}
                                                tickMargin={10}
                                                axisLine={false}
                                                tickFormatter={(value) => value.slice(0, 3)}
                                            />
                                            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dashed" />} />
                                            <Bar dataKey="SMS" fill="var(--color-SMS)" radius={4} />
                                            <Bar dataKey="Voice" fill="var(--color-Voice)" radius={4} />
                                            <Bar dataKey="WhatsApp" fill="var(--color-WhatsApp)" radius={4} />
                                        </BarChart>
                                    </ChartContainer>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="">
                        <Card>
                            <div className="p-4">
                                <div className="mb-4 border-l-4 border-orange-500 pl-3">
                                    <h2 className="text-lg font-semibold">Hot Leads</h2>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b text-gray-500">
                                                <th className="px-4 py-2">Title</th>
                                                <th className="px-4 py-2">Stage</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {todayEvents.map((client, idx) => (
                                                <tr key={idx} className="border-b hover:bg-gray-50">
                                                    <td className="px-4 py-3 font-medium text-gray-800">
                                                        <span>{client.title}</span>
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600">
                                                        <span>{client.type}</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </Card>
                    </div>
                    <div className="">
                        <Card>
                            <div className="p-4">
                                <div className="mb-4 border-l-4 border-green-500 pl-3">
                                    <h2 className="text-lg font-semibold">Upcoming Transcations</h2>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b text-gray-500">
                                                <th className="px-4 py-2">Company</th>
                                                <th className="px-4 py-2">Due Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {todayEvents.map((client, idx) => (
                                                <tr key={idx} className="border-b hover:bg-gray-50">
                                                    <td className="px-4 py-3 font-medium text-gray-800">
                                                        <span>{client.title}</span>
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600">
                                                        <span>{client.type}</span>
                                                        <p className="text-sm text-green-800">
                                                            <span>20,000</span>
                                                        </p>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </Card>
                    </div>
                    <div className="">
                        {/* <Card>
                            <div className="p-4">
                                <div className="mb-4 border-l-4 border-yellow-500 pl-3">
                                    <h2 className="text-lg font-semibold">Today's Tasks</h2>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b text-gray-500">
                                                <th className="px-4 py-2">Task</th>
                                                <th className="px-4 py-2">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {todayEvents.map((client, idx) => (
                                                <tr key={idx} className="border-b hover:bg-gray-50">
                                                    <td className="px-4 py-3 font-medium text-gray-800">
                                                        <span>{client.title}</span>
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600">
                                                        <span>{client.type}</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </Card> */}
                        <div className="w-full max-w-sm rounded-xl bg-white p-4 shadow-md">
                            <h2 className="text-lg font-semibold">Today's Tasks</h2>
                            <p className="mb-4 text-sm text-gray-400">80 Orders In A December</p>
                            <div className="relative">
                                {/* Timeline vertical line */}
                                <div className="absolute top-0 left-1 h-full w-0.5 bg-gray-200"></div>

                                <ul className="space-y-8">
                                    {tasks.map((task, idx) => (
                                        <li key={idx} className="flex items-start space-x-4">
                                            {/* Timeline Dot */}
                                            <div className="relative z-10 mt-1">
                                                <div className={`h-3 w-3 rounded-full border-2 border-white ${task.color} shadow`}></div>
                                            </div>

                                            {/* Checkbox and Content */}
                                            <div className="flex flex-col">
                                                <div className="flex items-center space-x-2">
                                                    <input type="checkbox" className="accent-cyan-500" />
                                                    <span className={`text-sm font-medium ${task.highlight ? 'text-cyan-600' : 'text-gray-800'}`}>
                                                        {task.title}
                                                    </span>
                                                </div>
                                                <span className="ml-6 text-xs text-gray-500">{task.due}</span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
