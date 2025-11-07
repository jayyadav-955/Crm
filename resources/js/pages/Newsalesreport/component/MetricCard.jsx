import React from 'react';
import { TrendingUp } from 'lucide-react'; // You can replace with your preferred icon set

const MetricCard = ({ title, value, percentage, icon: Icon, color, bgColor, trend }) => {
  return (
    <div className={`${bgColor} rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-opacity-30`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
        {trend && (
          <div className="flex items-center text-green-500 text-sm font-medium">
            <TrendingUp className="w-4 h-4 mr-1" />
            +12%
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="text-gray-600 font-medium text-sm uppercase tracking-wide">{title}</h3>
        <div className="flex items-end justify-between">
          <span className="text-3xl font-bold text-gray-800">{value.toLocaleString()}</span>
          <span className={`text-lg font-semibold ${color}`}>{percentage}%</span>
        </div>
      </div>

      <div className="mt-4 bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${color} bg-opacity-80 transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export default MetricCard;
