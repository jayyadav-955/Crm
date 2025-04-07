import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
('use client');

import { TrendingUp } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Pie, PieChart } from "recharts"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
    // ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';

const breadcrumbs = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

const chartData = [
    { month: 'January', desktop: 186, mobile: 80, Laptop: 50 },
    { month: 'February', desktop: 305, mobile: 200, Laptop: 90 },
    { month: 'March', desktop: 237, mobile: 120, Laptop: 10 },
    { month: 'April', desktop: 73, mobile: 190, Laptop: 90 },
    { month: 'May', desktop: 209, mobile: 130, Laptop: 40 },
    { month: 'June', desktop: 214, mobile: 140, Laptop: 30 },
    { month: 'July', desktop: 186, mobile: 80, Laptop: 90 },
    { month: 'August', desktop: 305, mobile: 200, Laptop: 90 },
    { month: 'September', desktop: 237, mobile: 120, Laptop: 90 },
    { month: 'October', desktop: 73, mobile: 190, Laptop: 60 },
    { month: 'November', desktop: 209, mobile: 130, Laptop: 90 },
    { month: 'December', desktop: 214, mobile: 140, Laptop: 85 },
];

const chartData2 = [
    { browser: "chrome", visitors: 275, fill: "var(--color-chrome)" },
    { browser: "safari", visitors: 200, fill: "var(--color-safari)" },
    { browser: "firefox", visitors: 187, fill: "var(--color-firefox)" },
    { browser: "edge", visitors: 173, fill: "var(--color-edge)" },
    { browser: "other", visitors: 90, fill: "var(--color-other)" },
  ]

export default function Dashboard() {
    return (
        <AppLayout>
            <Head title="Dashboard" />
            <div className="space-y-2 rounded-xl bg-white p-6 shadow-md">
                <div className="">
                    <h2 className="mb-6 text-xl font-semibold text-gray-800">Sales Overview</h2>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        {/* loop should be applied here */}
                        <div className="rounded-2xl bg-gray-100 p-5">
                            <h3 className="text-lg font-semibold text-gray-800">24k USD</h3>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span>Total Sales</span>
                                <span className="font-medium text-orange-500">+34%</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-gray-100 p-5">
                            <h3 className="text-lg font-semibold text-gray-800">9.453k</h3>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span>Customer</span>
                                <span className="font-medium text-green-500">+27%</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-gray-100 p-5">
                            <h3 className="text-lg font-semibold text-gray-800">1.786k</h3>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span>Orders</span>
                                <span className="font-medium text-blue-500">+45%</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-gray-100 p-5">
                            <h3 className="text-lg font-semibold text-gray-800">24k USD</h3>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span>Total Tasks</span>
                                <span className="font-medium text-orange-500">+34%</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-gray-100 p-5">
                            <h3 className="text-lg font-semibold text-gray-800">9.453k</h3>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span>Customer</span>
                                <span className="font-medium text-green-500">+27%</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-gray-100 p-5">
                            <h3 className="text-lg font-semibold text-gray-800">1.786k</h3>
                            <div className="mt-1 flex items-center justify-between text-sm text-gray-500">
                                <span>Orders</span>
                                <span className="font-medium text-blue-500">+45%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Bar Chart - Multiple</CardTitle>
                        <CardDescription>January - June 2024</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={[]}>
                            <BarChart accessibilityLayer data={chartData}>
                                <CartesianGrid vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    tickLine={false}
                                    tickMargin={10}
                                    axisLine={false}
                                    tickFormatter={(value) => value.slice(0, 3)}
                                />
                                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dashed" />} />
                                <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
                                <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
                                <Bar dataKey="Laptop" fill="var(--color-desktop)" radius={4} />
                                
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                    <CardFooter className="flex-col items-start gap-2 text-sm">
                        <div className="flex gap-2 leading-none font-medium">
                            Trending up by 5.2% this month <TrendingUp className="h-4 w-4" />
                        </div>
                        <div className="text-muted-foreground leading-none">Showing total visitors for the last 6 months</div>
                    </CardFooter>
                </Card>

                

                
            </div>
        </AppLayout>
    );
}
