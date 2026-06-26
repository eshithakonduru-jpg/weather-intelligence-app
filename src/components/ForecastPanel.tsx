import React from 'react';
import { WeatherResponse, WeatherConditionInfo } from '../types';
import { getWeatherCondition } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';
import { Calendar, Droplets } from 'lucide-react';

interface ForecastPanelProps {
  weather: WeatherResponse;
}

export const ForecastPanel: React.FC<ForecastPanelProps> = ({ weather }) => {
  const daily = weather.daily;
  if (!daily || !daily.time) return null;

  // Helper to format weekday names
  const getWeekday = (dateStr: string, index: number) => {
    if (index === 0) return "Today";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } catch {
      return dateStr;
    }
  };

  // Helper to format monthly dates
  const formatShortDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="forecast-panel" className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs flex flex-col gap-5">
      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
        <h3 className="text-lg font-bold font-display text-slate-800 flex items-center gap-2">
          <Calendar size={18} className="text-indigo-500 animate-pulse" /> 7-Day Outlook
        </h3>
        <span className="text-xs text-slate-400 font-medium">Daily forecasts</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3.5">
        {daily.time.map((timeStr, index) => {
          const maxTemp = Math.round(daily.temperature_2m_max[index]);
          const minTemp = Math.round(daily.temperature_2m_min[index]);
          const code = daily.weathercode[index];
          const precip = daily.precipitation_sum ? daily.precipitation_sum[index] : 0;
          const condition: WeatherConditionInfo = getWeatherCondition(code);

          return (
            <div
              key={timeStr}
              className="flex flex-col items-center p-3.5 bg-slate-50/70 border border-slate-100/80 rounded-2xl transition-all duration-300 hover:scale-[1.03] hover:shadow-md hover:bg-white group cursor-pointer"
            >
              {/* Day details */}
              <span className="text-sm font-bold text-slate-700 font-display">
                {getWeekday(timeStr, index)}
              </span>
              <span className="text-[10px] font-semibold text-slate-400 mt-0.5">
                {formatShortDate(timeStr)}
              </span>

              {/* Weather icon visual */}
              <div className={`my-4 p-2.5 rounded-full bg-white border border-slate-100 shadow-xs text-slate-500 group-hover:scale-110 transition-transform duration-300 ${condition.colorClass}`}>
                <WeatherIcon name={condition.iconName} size={22} />
              </div>

              {/* Description */}
              <span className="text-xs font-semibold text-slate-600 text-center line-clamp-1 max-w-full mb-3 px-1">
                {condition.label}
              </span>

              {/* Temperatures */}
              <div className="flex items-baseline gap-1.5 mt-auto">
                <span className="text-sm font-bold text-slate-800">
                  {maxTemp}°
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {minTemp}°
                </span>
              </div>

              {/* Precipitation */}
              {precip > 0 && (
                <div className="flex items-center gap-0.5 text-[10px] text-sky-600 font-bold mt-2 bg-sky-50 px-1.5 py-0.5 rounded-sm">
                  <Droplets size={10} />
                  <span>{precip.toFixed(1)}mm</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
