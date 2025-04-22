import AppLayout from '@/layouts/app-layout';
import { Head, Link, usePage } from '@inertiajs/react';

import SelectInput from '@/components/SelectInput';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { ChartNoAxesCombined, Clock, Crown, HandCoins, IndianRupee, Percent } from 'lucide-react';
import React, { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Label, Line, LineChart, Pie, PieChart, XAxis } from 'recharts';
import { currencyfy, getStatusMeta } from '@/lib/utils';
import { useInitials } from '@/hooks/use-initials';

const chartConfig = {
    SMS: {
        label: 'SMS',
        color: 'red',
    },
    Whatsapp: {
        label: 'Whatsapp',
        color: 'green',
    },
    Voice: {
        label: 'Voice',
        color: 'Orange',
    },
};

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

export default function Dashboard({ company_count, sales, hotLeads, todaysTasks, topClients, categorySummary, weeklyRevenueSummary, monthlyRevenueSummary, targetAchievement, todaysEvents }) {
    console.log(todaysEvents)

    const { auth } = usePage().props;
    const [duration, setDuration] = useState('monthly');

    const getInitials = useInitials();

    // this is the summary of the product categories

    const totalCount = Object.values(categorySummary).reduce(
        (sum, val) => sum + parseFloat(val),
        0
    );

    const COLORS = ['bg-blue-500', 'bg-orange-500', 'bg-green-500',];

    const productData = Object.entries(categorySummary).map(([name, count], index) => ({
        name,
        count: parseFloat(count),
        color: COLORS[index % COLORS.length],
        percent: ((parseFloat(count) / totalCount) * 100).toFixed(2),
    }));
    // this is the summary of the product categories

    return (
        <AppLayout>
            <Head title="Dashboard" />
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 bg-[#f4f9fb] p-6 -my-6 -mx-2">
                <div className="xl:col-span-3 space-y-2">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            {/* Welcome Card */}
                            <div className="col-span-2 relative flex items-center justify-between overflow-hidden rounded-2xl border border-gray-100 bg-white px-10 py-12 shadow-sm hover:shadow-md transition-shadow duration-300">
                                <div className="max-w-md">
                                    <p className="mb-1 border-l-4 border-cyan-500 pl-2 text-sm text-cyan-600">Hi, Welcome Back</p>
                                    <h2 className="mb-1 text-2xl font-semibold text-gray-900">
                                        <span className="text-cyan-600">{auth.user.name + '!'}</span>
                                    </h2>
                                    <p className="text-gray-500">
                                        {(() => {
                                            const hour = new Date().getHours();
                                            if (hour >= 5 && hour < 12) return 'Good Morning ☀️';
                                            if (hour >= 12 && hour < 17) return 'Good Afternoon 🌤️';
                                            if (hour >= 17 && hour < 21) return 'Good Evening 🌇';
                                            return 'Hope you had a productive day!';
                                        })()}
                                    </p>
                                </div>

                                <img src="/assets/crm_welcom_img.png" alt="Welcome Illustration"
                                    className="absolute right-0 bottom-0 w-48 md:w-56 pointer-events-none select-none" />

                                <img src="/assets/bg_img.png" alt="Background"
                                    className="absolute top-0 right-0 w-32 object-cover pointer-events-none select-none" />
                            </div>

                            {/* Outstanding */}
                            <div className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md transition duration-300">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800">Outstanding</h3>
                                    </div>
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 text-white shadow-md">
                                        <HandCoins className="h-5 w-5" />
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <div className="text-sm text-gray-600">Total Outstanding</div>
                                    <div className="text-2xl font-bold text-blue-600 mt-1">{currencyfy(sales.outstanding_payment)}</div>
                                </div>
                            </div>

                            {/* Received Payment */}
                            <div className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md transition duration-300">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800">Received Payment</h3>
                                    </div>
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-white shadow-md">
                                        <IndianRupee className="h-5 w-5" />
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <div className="text-sm text-gray-600">Total Received</div>
                                    <div className="text-2xl font-bold text-green-600 mt-1">{currencyfy(sales.received_payment)}</div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* customer */}
                            <div className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-semibold text-gray-800">Customers</h3>
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-500 text-white shadow">
                                        <Crown className="h-5 w-5" />
                                    </div>
                                </div>

                                <div className="mt-4 space-y-3 text-sm text-gray-600">
                                    <div className="flex items-center justify-between">
                                        <span>Admins</span>
                                        <span className="font-semibold text-blue-600">{company_count.admin}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Resellers</span>
                                        <span className="font-semibold text-purple-600">{company_count.reseller}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Users</span>
                                        <span className="font-semibold text-green-600">{company_count.users}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Total</span>
                                        <span className="font-semibold text-gray-800">{company_count.total}</span>
                                    </div>
                                </div>
                            </div>

                            {/* sale */}
                            <div className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-semibold text-gray-800">Sales Overview</h3>
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-500 text-white shadow">
                                        <ChartNoAxesCombined className="h-5 w-5" />
                                    </div>
                                </div>

                                <div className="mt-4 space-y-2 text-sm text-gray-600">
                                    <div className="flex items-center justify-between">
                                        <span>Total Orders</span>
                                        <span className="font-semibold text-gray-800">{sales.approved_count}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Total Amount</span>
                                        <span className="font-semibold text-green-600">{currencyfy(sales.approved_amount)}</span>
                                    </div>
                                </div>

                                <p className="mt-5 text-xs text-gray-400 italic border-l-2 border-dashed border-pink-400 pl-2">
                                    * Includes only approved forms amount
                                </p>
                            </div>

                            <div className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800">Pending Approval</h3>
                                    </div>
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-400 text-white shadow-md">
                                        <Clock className="h-5 w-5" />
                                    </div>
                                </div>

                                <div className="mt-6 space-y-3 text-sm text-gray-600">
                                    <div className="flex items-center justify-between">
                                        <span>Total Orders</span>
                                        <span className="text-base font-bold text-gray-800">{sales.pending_count}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Total Amount</span>
                                        <span className="text-base font-bold text-yellow-600">{currencyfy(sales.pending_amount)}</span>
                                    </div>
                                </div>

                                <p className="mt-5 text-xs text-gray-400 italic border-l-2 border-dashed border-yellow-400 pl-2">
                                    * Forms not yet approved by accounts
                                </p>
                            </div>

                            {/* Total Tax */}
                            <div className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-semibold text-gray-800">Total Tax (GST)</h3>
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500 text-white shadow">
                                        <Percent className="h-5 w-5" />
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center justify-between text-sm text-gray-600">
                                    <span className="text-base">GST Amount</span>
                                    <span className="font-semibold text-red-600 text-base">{currencyfy(sales.tax_amount)}</span>
                                </div>

                                <p className="mt-5 text-xs text-gray-400 italic border-l-2 border-dashed border-red-400 pl-2">
                                    * Calculated on order items with applicable tax
                                </p>
                            </div>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Weekly Revenue</CardTitle>
                                <CardDescription>Monday - Sunday</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ChartContainer config={chartConfig}>
                                    <LineChart
                                        accessibilityLayer
                                        data={weeklyRevenueSummary}
                                        margin={{ left: 12, right: 12 }}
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

                                        {/* Dynamically render a <Line /> for each category */}
                                        {weeklyRevenueSummary.length > 0 &&
                                            Object.keys(weeklyRevenueSummary[0])
                                                .filter((key) => key !== "weekday")
                                                .map((categoryKey) => (
                                                    <Line
                                                        key={categoryKey}
                                                        dataKey={categoryKey}
                                                        type="monotone"
                                                        stroke={`var(--color-${categoryKey})`}
                                                        strokeWidth={2}
                                                        dot={false}
                                                    />
                                                ))}
                                    </LineChart>
                                </ChartContainer>
                            </CardContent>
                        </Card>


                        <div className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                            <div className="mb-4">
                                <h3 className="text-lg font-semibold text-gray-800">Target vs Achievement</h3>
                            </div>

                            <div className="flex justify-center items-center">
                                <div className="w-full max-w-xs">
                                    <ChartContainer config={targetConfig}>
                                        <PieChart width={250} height={250}>
                                            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                                            <Pie
                                                data={targetAchievement.data}
                                                dataKey="value"
                                                nameKey="name"
                                                innerRadius={60}
                                                outerRadius={90}
                                                strokeWidth={5}
                                            >
                                                <Label
                                                    content={({ viewBox }) => {
                                                        if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                                                            return (
                                                                <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                                                                    <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-3xl font-bold">
                                                                        {targetAchievement.total}
                                                                    </tspan>
                                                                    <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 24} className="fill-muted-foreground text-sm">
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
                                </div>
                            </div>
                        </div>

                        {/* Top 5 companies */}
                        <div>
                            <Card>
                                <div className="p-4">
                                    <div className="item-center mb-4 flex justify-between border-l-4 border-cyan-500 pl-3">
                                        <h2 className="text-lg font-semibold">TOP 5 Clients (Month)</h2>
                                        {/* <SelectInput
                                            placeholder="Select Duration"
                                            options={durations_client}
                                            keys={{ valuekey: 'id', titlekey: 'title' }}
                                            value={clientDuration.toString()}
                                            onValueChange={(value) => setClientDuration(value)}
                                        /> */}
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-left text-sm">
                                            <thead>
                                                <tr className="border-b text-gray-500">
                                                    <th className="px-4 py-2">Client</th>
                                                    {/* <th className="px-4 py-2">Services</th> */}
                                                    <th className="px-4 py-2">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {topClients.map((client, index) => (
                                                    <tr key={index} className="border-b hover:bg-gray-50">
                                                        <td className="flex items-center gap-3 px-4 py-3 font-medium text-gray-800">
                                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-100 text-sm font-semibold text-cyan-700">
                                                                {getInitials(client.name)}
                                                            </div>
                                                            <div>
                                                                <span>{client.name}</span>
                                                                <p className="text-sm text-gray-400">{client.cp_name}</p>
                                                            </div>
                                                        </td>
                                                        {/* <td className="px-4 py-3 text-gray-600">
                                                            <span>{client.service}</span>
                                                        </td> */}

                                                        <td className="px-4 py-3">
                                                            <span className="inline-flex items-center gap-1 font-medium text-green-600">
                                                                {currencyfy(client.total_amount)}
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

                        {/* Todays Tasks*/}
                        <div className="p-6 bg-white rounded-2xl shadow-md">
                            <div className="mb-6 border-l-4 border-indigo-500 pl-4">
                                <h2 className="text-xl font-bold text-gray-800">Today's Tasks</h2>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm text-left">
                                    <thead>
                                        <tr className="border-b bg-gray-50 text-gray-600 uppercase tracking-wide text-xs">
                                            <th className="px-6 py-3">Title</th>
                                            <th className="px-6 py-3">Time</th>
                                            <th className="px-6 py-3">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {todaysTasks.map((task, index) => (
                                            <tr key={index} className="border-b hover:bg-gray-50 transition">
                                                <td className="px-6 py-4 text-gray-800 font-medium">{task.title}</td>
                                                <td className="px-6 py-4 text-gray-500">
                                                    <span className="block">
                                                        {task.start_time} &rarr; {task.end_time}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {(() => {
                                                        const statusMeta = getStatusMeta(task.status);
                                                        return (
                                                            <div
                                                                className={`flex px-3 py-1 text-xs font-semibold text-white rounded-full whitespace-nowrap ${statusMeta.color}`}
                                                            >
                                                                {statusMeta.label}
                                                            </div>
                                                        );
                                                    })()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="rounded-xl bg-white p-6 shadow-sm">
                            <div className="mb-4 flex items-start justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold">Product summary report</h2>
                                    <p className="text-sm text-gray-500">Product Comparison</p>
                                </div>
                                <img src="/assets/product_comparison.png" alt="illustration" className="h-25 w-25 object-contain" />
                            </div>

                            {/* Total + Growth */}
                            <div className="mb-4 flex items-center gap-4">
                                <span className="text-2xl font-bold">{currencyfy(totalCount)}</span>
                            </div>

                            {/* Progress bar */}
                            <div className="mb-4 flex h-2 w-full overflow-hidden rounded-full bg-gray-200">
                                {productData.map((item, i) => (
                                    <div key={i} className={`${item.color}`} style={{ width: `${item.percent}%` }} />
                                ))}
                            </div>

                            {/* List */}
                            <div className="space-y-3">
                                {productData.map((item, i) => (
                                    <div key={i} className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-2">
                                            <span className={`h-2 w-2 rounded-full ${item.color}`} />
                                            <span className="text-sm text-gray-700">{item.name}</span>
                                        </div>
                                        <span className="text-sm font-medium text-gray-600">{currencyfy(item.count)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>


                        {/* Overall Sale */}
                        <div>
                            <Card>
                                <CardHeader>
                                    <div className="justify flex justify-between">
                                        <div>
                                            <CardTitle>Overall Sale</CardTitle>
                                        </div>
                                        {/* <SelectInput
                                            placeholder="Select Duration"
                                            options={durations}
                                            keys={{ valuekey: 'id', titlekey: 'title' }}
                                            value={duration.toString()}
                                            onValueChange={(value) => setDuration(value)}
                                        /> */}
                                    </div>
                                </CardHeader>
                                <CardContent className="flex h-67">
                                    <ChartContainer config={chartConfig}>
                                        <BarChart
                                            accessibilityLayer
                                            data={monthlyRevenueSummary}
                                            className="item-center flex justify-center space-x-18"
                                        >
                                            <CartesianGrid vertical={false} />
                                            <XAxis
                                                dataKey={duration === 'monthly' ? 'month' : 'weekday'}
                                                tickLine={false}
                                                tickMargin={10}
                                                axisLine={false}
                                                tickFormatter={(value) => value.slice(0, 3)}
                                            />
                                            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dashed" />} />

                                            {monthlyRevenueSummary.length > 0 &&
                                                Object.keys(monthlyRevenueSummary[0])
                                                    .filter((key) => key !== 'month' && key !== 'weekday') // Exclude label keys
                                                    .map((key) => (
                                                        <Bar
                                                            key={key}
                                                            dataKey={key}
                                                            fill={`var(--color-${key})`}
                                                            radius={4}
                                                        />
                                                    ))}
                                        </BarChart>
                                    </ChartContainer>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
                {/* ************************************************************* */}
                <div className="space-y-4">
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
                                        {hotLeads?.map((lead, index) => (
                                            <tr key={index} className="border-b hover:bg-gray-50">
                                                <td className="px-4 py-3 font-medium text-gray-800">
                                                    <a href={route('lead.show', lead.lead_id)} target='_blank'>{lead.company_name}</a>
                                                </td>
                                                <td className="px-4 py-3 text-gray-600">
                                                    <span>{lead.stage}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </Card>
                    {/* <Card>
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
                    </Card> */}

                    <div className="rounded-xl bg-white p-4 shadow-md">
                        <h2 className="text-lg font-semibold mb-2">Today's Events</h2>
                        <div className="relative">
                            {/* Timeline vertical line */}
                            <div className="absolute top-0 left-1 h-full w-0.5 bg-gray-200"></div>

                            <ul className="space-y-2">
                                {todaysEvents.map((event, idx) => (
                                    <li key={idx} className="flex items-start space-x-4">
                                        {/* Timeline Dot */}
                                        <div className="relative z-10 mt-1">
                                            <div className={`h-3 w-3 rounded-full border-2 border-white ${event.type === 'call' ? 'bg-green-300' : 'bg-yellow-300'} shadow`}></div>
                                        </div>

                                        {/* Checkbox and Content */}
                                        <div className="flex flex-col">
                                            <div className="flex items-center space-x-2">
                                                <span className="text-sm font-medium text-gray-800">
                                                    {event.title}
                                                </span>
                                            </div>
                                            <span className="text-xs text-gray-500">{event.start_time}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
