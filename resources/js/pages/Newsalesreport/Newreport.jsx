import React, { useEffect, useState } from 'react';
import { TrendingUp, Users, Clock, CheckCircle, XCircle, Heart, Calendar, Filter } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { usePage } from '@inertiajs/react';
import MetricCard from './component/MetricCard';
import { Card } from '@material-tailwind/react';
import DataTable from '@/components/DataTable';
import axios from 'axios';
import Tabledatagrid from './component/Tabledatagrid';

const Newreport = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const { props } = usePage();
  const { dashboardData } = props;

  const currentData = dashboardData[selectedPeriod];

  // Function to format date (assuming you have this defined)
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString(); // Customize as needed
  };


  const getPercentage = (value) => {
    return ((value / currentData.totalLeads) * 100).toFixed(1);
  };
  const getTrendPercentage = (value) => {
    const total = parseFloat(currentData.revanue);
    const success = parseFloat(value);

    if (!total || isNaN(success)) return '0.0';

    const percent = (success / total) * 100;

    return percent < 0.1 ? '< 0.1' : percent.toFixed(1);
  };







  
  const PeriodButton = ({ period, label, isActive, onClick }) => (
    <button
      onClick={onClick}
      className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center space-x-2 ${isActive
        ? 'bg-blue-600 text-white shadow-lg transform scale-105'
        : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
        }`}
    >
      <Calendar className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
  return (
    <AppLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-4xl font-bold text-gray-800 mb-2">Sales Dashboard Report</h1>
                <p className="text-gray-600 text-lg">Track your CRM performance and lead metrics</p>
              </div>

              {/* Period Selector */}
              <div className="flex items-center space-x-4 bg-white p-2 rounded-2xl shadow-lg">
                <Filter className="w-5 h-5 text-gray-400 ml-2" />
                <PeriodButton
                  period="week"
                  label="This Week"
                  isActive={selectedPeriod === 'week'}
                  onClick={() => setSelectedPeriod('week')}
                />
                <PeriodButton
                  period="month"
                  label="This Month"
                  isActive={selectedPeriod === 'month'}
                  onClick={() => setSelectedPeriod('month')}
                />
              </div>
            </div>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <MetricCard
              title="Total Leads"
              value={currentData.totalLeads}
              percentage="100.0"
              icon={Users}
              color="text-blue-600"
              bgColor="bg-gradient-to-br from-blue-50 to-blue-100"
              trend={true}
            />

            <MetricCard
              title="Interested"
              value={currentData.interested}
              percentage={getPercentage(currentData.interested)}
              icon={Heart}
              color="text-purple-600"
              bgColor="bg-gradient-to-br from-purple-50 to-purple-100"
              trend={true}
            />

            <MetricCard
              title="In Progress"
              value={currentData.inProgress}
              percentage={getPercentage(currentData.inProgress)}
              icon={Clock}
              color="text-orange-600"
              bgColor="bg-gradient-to-br from-orange-50 to-orange-100"
            />

            <MetricCard
              title="Completed"
              value={currentData.completed}
              percentage={getPercentage(currentData.completed)}
              icon={CheckCircle}
              color="text-green-600"
              bgColor="bg-gradient-to-br from-green-50 to-green-100"
              trend={true}
            />

            <MetricCard
              title="Dropped"
              value={currentData.dropped}
              percentage={getPercentage(currentData.dropped)}
              icon={XCircle}
              color="text-red-600"
              bgColor="bg-gradient-to-br from-red-50 to-red-100"
            />


          </div>

          {/* Summary Stats */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Revenue Data</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  ₹{parseInt(currentData.revanue).toLocaleString()}
                  &nbsp;
                  <span className="text-sm align-middle text-blue-700">
                    ({getTrendPercentage(currentData.revanue)}%)
                  </span>
                </div>
                <div className="text-blue-600">Total Revenue</div>
              </div>



              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  ₹{parseInt(currentData.successRevenue).toLocaleString()}
                  &nbsp;
                  <span className="text-sm align-middle text-green-700">
                    ({getTrendPercentage(currentData.successRevenue)}%)
                  </span>
                </div>
                <div className="text-green-600">Success Rate</div>
              </div>

              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600 mb-2">
                  ₹{parseInt(currentData.inprogressRevenue).toLocaleString()}
                  &nbsp;
                  <span className="text-sm align-middle text-orange-700">
                    ({getTrendPercentage(currentData.inprogressRevenue)}%)
                  </span>

                </div>
                <div className="text-orange-600">Active Pipeline</div>
              </div>



              <div className="text-center">
                <div className="text-3xl font-bold text-red-600 mb-2">
                  ₹{parseInt(currentData.dropRevenue).toLocaleString()}
                  &nbsp;
                  <span className="text-sm align-middle text-red-700">
                    ({getTrendPercentage(currentData.dropRevenue)}%)
                  </span>

                </div>
                <div className="text-red-600">Drop Rate</div>
              </div>
            </div>
          </div>

          {/* Visual Progress Bar Summary */}
           <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Lead Status Distribution</h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm font-medium text-gray-600 mb-2">
                <span>Progress Breakdown</span>
                <span>Total: {currentData.totalLeads} leads</span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                <div className="h-full flex">
                  <div
                    className="bg-green-500 h-full transition-all duration-1000"
                    style={{ width: `${getPercentage(currentData.completed)}%` }}
                    title={`Completed: ${currentData.completed} (${getPercentage(currentData.completed)}%)`}
                  ></div>
                  <div
                    className="bg-orange-500 h-full transition-all duration-1000"
                    style={{ width: `${getPercentage(currentData.inProgress)}%` }}
                    title={`In Progress: ${currentData.inProgress} (${getPercentage(currentData.inProgress)}%)`}
                  ></div>
                  <div
                    className="bg-purple-500 h-full transition-all duration-1000"
                    style={{ width: `${getPercentage(currentData.interested)}%` }}
                    title={`Interested: ${currentData.interested} (${getPercentage(currentData.interested)}%)`}
                  ></div>
                  <div
                    className="bg-red-500 h-full transition-all duration-1000"
                    style={{ width: `${getPercentage(currentData.dropped)}%` }}
                    title={`Dropped: ${currentData.dropped} (${getPercentage(currentData.dropped)}%)`}
                  ></div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
                  <span className="text-sm text-gray-600">Completed ({getPercentage(currentData.completed)}%)</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-orange-500 rounded mr-2"></div>
                  <span className="text-sm text-gray-600">In Progress ({getPercentage(currentData.inProgress)}%)</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-purple-500 rounded mr-2"></div>
                  <span className="text-sm text-gray-600">Interested ({getPercentage(currentData.interested)}%)</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                  <span className="text-sm text-gray-600">Dropped ({getPercentage(currentData.dropped)}%)</span>
                </div>
              </div>
            </div>
          </div>
         <Tabledatagrid/>
        </div>
       
      </div>

    </AppLayout>
  );
};

export default Newreport;