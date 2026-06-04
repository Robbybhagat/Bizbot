import React from 'react';

const StatCard = ({ title, value, icon: Icon, description, trend, trendType = 'neutral' }) => {
  const getTrendColor = () => {
    switch (trendType) {
      case 'success':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-500/20';
      case 'warning':
        return 'text-amber-400 bg-amber-950/40 border-amber-500/20';
      case 'danger':
        return 'text-rose-400 bg-rose-950/40 border-rose-500/20';
      default:
        return 'text-gray-400 bg-gray-800/40 border-gray-700/20';
    }
  };

  return (
    <div className="bg-gray-800 border border-gray-700/60 rounded-2xl p-5 shadow-xl hover:border-gray-600 transition duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">{title}</p>
          <h3 className="text-3xl font-extrabold text-white mt-1 tracking-tight">{value}</h3>
        </div>
        <div className="w-12 h-12 rounded-xl bg-gray-900 border border-gray-700 flex items-center justify-center text-whatsapp shadow-inner">
          {Icon && <Icon className="w-6 h-6 stroke-[2]" />}
        </div>
      </div>
      
      {/* Trend indicator and description */}
      <div className="flex items-center space-x-2 mt-4">
        {trend && (
          <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${getTrendColor()}`}>
            {trend}
          </span>
        )}
        <span className="text-xs text-gray-400">{description}</span>
      </div>
    </div>
  );
};

export default StatCard;
