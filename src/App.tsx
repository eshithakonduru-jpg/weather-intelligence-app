/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { ForecastPanel } from './components/ForecastPanel';
import { WeatherCharts } from './components/WeatherCharts';
import { RecommendationsPanel } from './components/RecommendationsPanel';
import { generateRecommendations } from './utils/weatherUtils';
import { WeatherResponse, Recommendation } from './types';
import { CloudSun, Brain, AlertTriangle, RefreshCw, Loader2, Compass } from 'lucide-react';

interface CityState {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

export default function App() {
  // Default selected city: London, United Kingdom
  const [selectedCity, setSelectedCity] = useState<CityState>({
    name: "London",
    latitude: 51.5074,
    longitude: -0.1278,
    country: "United Kingdom"
  });

  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Fetch weather data whenever coordinates change
  const fetchWeather = async (lat: number, lon: number) => {
    setIsLoadingWeather(true);
    setWeatherError(null);
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m&timezone=auto`
      );
      if (!response.ok) {
        throw new Error("Failed to receive response from meteorological server.");
      }
      const data: WeatherResponse = await response.json();
      
      if (!data.current_weather) {
        throw new Error("Invalid response: current weather data is missing.");
      }

      setWeather(data);

      // Generate localized recommendations based on current and daily forecast metrics
      const currentVal = data.current_weather;
      const code = currentVal.weathercode;
      const temp = currentVal.temperature;
      const maxTemp = data.daily?.temperature_2m_max?.[0] ?? temp;
      const uvMax = data.daily?.uv_index_max?.[0] ?? 0;
      const precipSum = data.daily?.precipitation_sum?.[0] ?? 0;

      // Match current hour index for relative humidity
      const currentHourIndex = (() => {
        if (!data.hourly?.time) return -1;
        const nowHourStr = currentVal.time.substring(0, 13);
        return data.hourly.time.findIndex(t => t.startsWith(nowHourStr));
      })();

      const humidity = currentHourIndex !== -1 && data.hourly?.relative_humidity_2m
        ? data.hourly.relative_humidity_2m[currentHourIndex]
        : 50;

      const recs = generateRecommendations(code, temp, maxTemp, uvMax, precipSum, humidity);
      setRecommendations(recs);
    } catch (err: any) {
      console.error("Fetch weather error:", err);
      setWeatherError(
        err?.message || "Weather data loading failed. Please verify your connection or choose another location."
      );
    } finally {
      setIsLoadingWeather(false);
    }
  };

  useEffect(() => {
    fetchWeather(selectedCity.latitude, selectedCity.longitude);
  }, [selectedCity.latitude, selectedCity.longitude]);

  const handleSelectCity = (city: CityState) => {
    setSelectedCity(city);
  };

  const handleResetDefault = () => {
    setSelectedCity({
      name: "London",
      latitude: 51.5074,
      longitude: -0.1278,
      country: "United Kingdom"
    });
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      {/* Visual background atmospheric lights */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-linear-to-b from-indigo-50/60 to-transparent -z-10 pointer-events-none" />

      <header className="border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-2xl text-white shadow-md shadow-indigo-600/10 flex items-center justify-center">
              <CloudSun size={24} className="animate-pulse" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg sm:text-xl font-bold text-slate-800 font-display tracking-tight">
                  Weather Intelligence
                </h1>
                <span className="text-[10px] bg-indigo-100 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">
                  v1.2
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Smart planning analytics dashboard</p>
            </div>
          </div>

          {/* Core metadata credits */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-100 px-3.5 py-1.5 rounded-xl">
            <Brain size={14} className="text-indigo-500 animate-bounce" />
            <span>AI recommendation engine active</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 flex flex-col gap-6 sm:gap-8">
        {/* Row 1: Search & Controls */}
        <section className="w-full">
          <SearchBar onSelectCity={handleSelectCity} isLoadingWeather={isLoadingWeather} />
        </section>

        {/* Dynamic State Layouts */}
        {weatherError ? (
          <motion.div
            id="error-state-panel"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-rose-50/50 border border-rose-200 rounded-3xl p-6 sm:p-8 text-center flex flex-col items-center gap-4 max-w-md mx-auto"
          >
            <div className="p-4 bg-rose-100/70 text-rose-600 rounded-full">
              <AlertTriangle size={32} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-rose-800 font-display">Weather Service Disruption</h3>
              <p className="text-sm text-rose-600 mt-1 font-medium">{weatherError}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 w-full mt-2">
              <button
                onClick={() => fetchWeather(selectedCity.latitude, selectedCity.longitude)}
                className="flex-1 bg-rose-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-xs hover:bg-rose-700 cursor-pointer transition-colors flex items-center justify-center gap-1.5"
              >
                <RefreshCw size={14} /> Retry Query
              </button>
              <button
                onClick={handleResetDefault}
                className="flex-1 bg-white border border-slate-200 text-slate-700 font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-all"
              >
                Reset Default
              </button>
            </div>
          </motion.div>
        ) : isLoadingWeather && !weather ? (
          /* Initial loading placeholder */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-5 h-[340px] bg-slate-200/60 rounded-3xl" />
            <div className="lg:col-span-7 h-[340px] bg-slate-200/60 rounded-3xl" />
            <div className="col-span-full h-40 bg-slate-200/60 rounded-3xl" />
            <div className="col-span-full h-80 bg-slate-200/60 rounded-3xl" />
          </div>
        ) : weather ? (
          /* Loaded App Dashboard content with motion container */
          <motion.div
            id="weather-dashboard-loaded"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1
                }
              }
            }}
            className="flex flex-col gap-6 sm:gap-8"
          >
            {/* Dashboard Row 2: Current & Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <motion.div 
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 1, y: 0 }
                }}
                className="lg:col-span-5 flex flex-col h-full"
              >
                <CurrentWeatherCard 
                  weather={weather} 
                  cityName={selectedCity.name} 
                  country={selectedCity.country} 
                />
              </motion.div>

              <motion.div 
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 1, y: 0 }
                }}
                className="lg:col-span-7 flex flex-col h-full"
              >
                <RecommendationsPanel recommendations={recommendations} />
              </motion.div>
            </div>

            {/* Dashboard Row 3: 7-Day Forecast */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 15 },
                visible: { opacity: 1, y: 0 }
              }}
              className="w-full"
            >
              <ForecastPanel weather={weather} />
            </motion.div>

            {/* Dashboard Row 4: Trends & Visual Analytics Charts */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 15 },
                visible: { opacity: 1, y: 0 }
              }}
              className="w-full"
            >
              <WeatherCharts weather={weather} />
            </motion.div>
          </motion.div>
        ) : (
          /* Empty onboarding placeholder (should not typically show up since London is default) */
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 p-6 shadow-xs flex flex-col items-center gap-4">
            <Compass size={40} className="text-slate-400 animate-spin" />
            <div>
              <h3 className="text-lg font-bold text-slate-700">Awaiting location query...</h3>
              <p className="text-sm text-slate-500 mt-1">Use the search bar above to look up dynamic weather analytics.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

