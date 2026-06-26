import React from 'react';
import { CurrentWeather, WeatherResponse, WeatherConditionInfo } from '../types';
import { getWeatherCondition } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';
import { Wind, Droplets, Compass, Sun, Calendar, AlertTriangle } from 'lucide-react';

interface CurrentWeatherCardProps {
  weather: WeatherResponse;
  cityName: string;
  country: string;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({ weather, cityName, country }) => {
  const current = weather.current_weather;
  if (!current) return null;

  const condition: WeatherConditionInfo = getWeatherCondition(current.weathercode);

  // Convert wind degrees to cardinal direction
  const getWindDirectionStr = (deg: number): string => {
    const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    const val = Math.floor((deg / 22.5) + 0.5);
    return directions[val % 16];
  };

  // Get current hourly/daily values matching current time if possible
  const currentHourIndex = (() => {
    if (!weather.hourly?.time) return -1;
    const nowStr = current.time.substring(0, 13) + ":00"; // format matching Open-Meteo hour, e.g. "2026-06-26T11:00"
    return weather.hourly.time.findIndex(t => t.startsWith(nowStr.substring(0, 13)));
  })();

  const humidity = currentHourIndex !== -1 && weather.hourly?.relative_humidity_2m
    ? weather.hourly.relative_humidity_2m[currentHourIndex]
    : undefined;

  const rainChance = currentHourIndex !== -1 && weather.hourly?.precipitation_probability
    ? weather.hourly.precipitation_probability[currentHourIndex]
    : undefined;

  const uvIndex = weather.daily?.uv_index_max && weather.daily.uv_index_max.length > 0
    ? weather.daily.uv_index_max[0]
    : undefined;

  // Format date nicely
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div 
      id="current-weather-card"
      className={`relative overflow-hidden rounded-3xl border text-slate-800 transition-all duration-500 bg-linear-to-br ${condition.bgGradient} p-6 sm:p-8 shadow-lg`}
    >
      {/* Decorative backdrop elements */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-black/5 rounded-full blur-xl pointer-events-none" />

      <div className="relative z-10 flex flex-col justify-between h-full gap-8">
        {/* Card Header: Location & Date */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold px-2.5 py-1 bg-white/20 text-slate-900 rounded-full backdrop-blur-md">
                CURRENT WEATHER
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 tracking-tight mt-1.5">
              {cityName}
            </h2>
            <p className="text-sm font-medium text-slate-700">
              {country}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-white/15 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/10">
            <Calendar size={14} className="text-slate-800" />
            <span>{formatDate(current.time)}</span>
          </div>
        </div>

        {/* Temperature and Main Icon */}
        <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-6 py-2">
          <div className="flex items-start">
            <span className="text-6xl sm:text-7xl font-extrabold font-display tracking-tighter text-slate-900 leading-none">
              {Math.round(current.temperature)}
            </span>
            <span className="text-3xl sm:text-4xl font-semibold text-slate-800 mt-1">°C</span>
          </div>

          <div className="flex flex-col items-center sm:items-end text-center sm:text-right">
            <div className="p-4 bg-white/25 rounded-2xl backdrop-blur-md shadow-inner border border-white/20 transition-transform duration-300 hover:scale-105">
              <WeatherIcon name={condition.iconName} size={48} className="text-slate-900 drop-shadow-md" />
            </div>
            <span className="text-lg font-bold text-slate-950 mt-3 font-display">
              {condition.label}
            </span>
            <span className="text-xs text-slate-700 font-medium">
              Weather Code: WMO-{current.weathercode}
            </span>
          </div>
        </div>

        {/* Weather Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
          {/* Humidity */}
          <div className="bg-white/15 backdrop-blur-xs border border-white/10 rounded-2xl p-4 flex items-center gap-3 transition-colors hover:bg-white/20">
            <div className="p-2.5 bg-sky-500/10 rounded-xl text-sky-800">
              <Droplets size={20} />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-semibold text-slate-700 tracking-wider block">HUMIDITY</span>
              <span className="text-sm font-bold text-slate-900 block mt-0.5">
                {humidity !== undefined ? `${humidity}%` : "N/A"}
              </span>
            </div>
          </div>

          {/* Wind Info */}
          <div className="bg-white/15 backdrop-blur-xs border border-white/10 rounded-2xl p-4 flex items-center gap-3 transition-colors hover:bg-white/20">
            <div className="p-2.5 bg-teal-500/10 rounded-xl text-teal-800">
              <Wind size={20} />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-semibold text-slate-700 tracking-wider block">WIND SPEED</span>
              <span className="text-sm font-bold text-slate-900 block mt-0.5">
                {current.windspeed} km/h
              </span>
            </div>
          </div>

          {/* Wind Direction */}
          <div className="bg-white/15 backdrop-blur-xs border border-white/10 rounded-2xl p-4 flex items-center gap-3 transition-colors hover:bg-white/20">
            <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-800">
              <Compass size={20} />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-semibold text-slate-700 tracking-wider block">DIRECTION</span>
              <span className="text-sm font-bold text-slate-900 block mt-0.5">
                {getWindDirectionStr(current.winddirection)} ({current.winddirection}°)
              </span>
            </div>
          </div>

          {/* UV Index / Rain Probability */}
          <div className="bg-white/15 backdrop-blur-xs border border-white/10 rounded-2xl p-4 flex items-center gap-3 transition-colors hover:bg-white/20">
            <div className="p-2.5 bg-orange-500/10 rounded-xl text-orange-800">
              <Sun size={20} />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-semibold text-slate-700 tracking-wider block">UV INDEX</span>
              <span className="text-sm font-bold text-slate-900 block mt-0.5">
                {uvIndex !== undefined ? `${uvIndex} / 11` : "N/A"}
              </span>
            </div>
          </div>
        </div>

        {/* Rain Chance Bar if available */}
        {rainChance !== undefined && (
          <div className="bg-white/15 border border-white/10 backdrop-blur-xs rounded-2xl p-4">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1.5">
              <span className="flex items-center gap-1"><Droplets size={12} className="text-sky-800" /> Precipitation Chance</span>
              <span>{rainChance}%</span>
            </div>
            <div className="w-full bg-slate-200/45 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                style={{ width: `${rainChance}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
