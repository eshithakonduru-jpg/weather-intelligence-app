import React, { useState } from 'react';
import { WeatherResponse } from '../types';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { Activity, Thermometer, Wind, Droplets, LineChart as ChartIcon } from 'lucide-react';

interface WeatherChartsProps {
  weather: WeatherResponse;
}

type ChartTab = "hourly_temp" | "daily_range" | "wind_humidity";

export const WeatherCharts: React.FC<WeatherChartsProps> = ({ weather }) => {
  const [activeTab, setActiveTab] = useState<ChartTab>("hourly_temp");

  const current = weather.current_weather;
  if (!current) return null;

  // Find current hour index to start hourly forecasts
  const currentHourIndex = (() => {
    if (!weather.hourly?.time) return 0;
    const nowHourStr = current.time.substring(0, 13);
    const idx = weather.hourly.time.findIndex(t => t.startsWith(nowHourStr));
    return idx !== -1 ? idx : 0;
  })();

  // 1. Prepare 24-Hour data starting from the current hour
  const hourlyData = [];
  if (weather.hourly?.time) {
    const startIdx = currentHourIndex;
    const endIdx = Math.min(startIdx + 24, weather.hourly.time.length);
    
    for (let i = startIdx; i < endIdx; i++) {
      try {
        const timeVal = new Date(weather.hourly.time[i]);
        const hourLabel = timeVal.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
        hourlyData.push({
          timeLabel: hourLabel,
          temperature: Math.round(weather.hourly.temperature_2m[i] * 10) / 10,
          precipitation: weather.hourly.precipitation_probability?.[i] ?? 0,
          humidity: weather.hourly.relative_humidity_2m?.[i] ?? 0,
          windSpeed: Math.round((weather.hourly.wind_speed_10m?.[i] ?? 0) * 10) / 10,
        });
      } catch (e) {
        console.error(e);
      }
    }
  }

  // 2. Prepare 7-Day daily trend data
  const dailyData = [];
  if (weather.daily?.time) {
    for (let i = 0; i < weather.daily.time.length; i++) {
      try {
        const dateVal = new Date(weather.daily.time[i]);
        const dayLabel = i === 0 ? "Today" : dateVal.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        dailyData.push({
          dayLabel,
          tempMax: Math.round(weather.daily.temperature_2m_max[i]),
          tempMin: Math.round(weather.daily.temperature_2m_min[i]),
          precipitation: weather.daily.precipitation_sum?.[i] ?? 0,
        });
      } catch (e) {
        console.error(e);
      }
    }
  }

  return (
    <div id="weather-charts-card" className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs flex flex-col gap-6">
      {/* Header and Tab Toggles */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold font-display text-slate-800 flex items-center gap-2">
            <ChartIcon size={18} className="text-indigo-500" /> Weather Trends & Analytics
          </h3>
          <p className="text-xs text-slate-400 font-medium">Interactive forecast graphs for precise planning</p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl self-start lg:self-center gap-1">
          <button
            id="tab-hourly-temp"
            onClick={() => setActiveTab("hourly_temp")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "hourly_temp"
                ? "bg-white text-indigo-600 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Thermometer size={14} />
            <span>24h Temperature & Rain</span>
          </button>
          <button
            id="tab-daily-range"
            onClick={() => setActiveTab("daily_range")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "daily_range"
                ? "bg-white text-indigo-600 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Activity size={14} />
            <span>7-Day Range</span>
          </button>
          <button
            id="tab-wind-humidity"
            onClick={() => setActiveTab("wind_humidity")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "wind_humidity"
                ? "bg-white text-indigo-600 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Wind size={14} />
            <span>Wind & Humidity</span>
          </button>
        </div>
      </div>

      {/* Chart Canvas Area */}
      <div className="w-full h-80 min-h-80" id="chart-viewport">
        {activeTab === "hourly_temp" && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorPrecip" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="timeLabel" 
                tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} 
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                yAxisId="left"
                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} 
                axisLine={false}
                tickLine={false}
                unit="°C"
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                tick={{ fill: '#0ea5e9', fontSize: 11, fontWeight: 500 }} 
                axisLine={false}
                tickLine={false}
                unit="%"
                domain={[0, 100]}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                labelStyle={{ fontWeight: 'bold', color: '#1e293b', fontSize: '12px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Area 
                yAxisId="left"
                type="monotone" 
                dataKey="temperature" 
                name="Temperature (°C)" 
                stroke="#6366f1" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#colorTemp)" 
              />
              <Area 
                yAxisId="right"
                type="monotone" 
                dataKey="precipitation" 
                name="Rain Chance (%)" 
                stroke="#0ea5e9" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorPrecip)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {activeTab === "daily_range" && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="dayLabel" 
                tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} 
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} 
                axisLine={false}
                tickLine={false}
                unit="°C"
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                labelStyle={{ fontWeight: 'bold', color: '#1e293b', fontSize: '12px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Line 
                type="monotone" 
                dataKey="tempMax" 
                name="Max Temp (°C)" 
                stroke="#f59e0b" 
                strokeWidth={3}
                activeDot={{ r: 8 }}
                dot={{ stroke: '#f59e0b', strokeWidth: 2, r: 4, fill: '#ffffff' }}
              />
              <Line 
                type="monotone" 
                dataKey="tempMin" 
                name="Min Temp (°C)" 
                stroke="#3b82f6" 
                strokeWidth={3}
                activeDot={{ r: 8 }}
                dot={{ stroke: '#3b82f6', strokeWidth: 2, r: 4, fill: '#ffffff' }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        {activeTab === "wind_humidity" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="timeLabel" 
                tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} 
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                yAxisId="left"
                tick={{ fill: '#14b8a6', fontSize: 11, fontWeight: 500 }} 
                axisLine={false}
                tickLine={false}
                unit=" km/h"
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                tick={{ fill: '#6366f1', fontSize: 11, fontWeight: 500 }} 
                axisLine={false}
                tickLine={false}
                unit="%"
                domain={[0, 100]}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                labelStyle={{ fontWeight: 'bold', color: '#1e293b', fontSize: '12px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar 
                yAxisId="left"
                dataKey="windSpeed" 
                name="Wind Speed (km/h)" 
                fill="#14b8a6" 
                radius={[4, 4, 0, 0]}
                maxBarSize={25}
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="humidity" 
                name="Humidity (%)" 
                stroke="#6366f1" 
                strokeWidth={2.5}
                dot={false}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
