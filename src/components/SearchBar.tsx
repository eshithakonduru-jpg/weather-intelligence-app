import React, { useState, useEffect, useRef } from 'react';
import { Search, X, MapPin, Loader2 } from 'lucide-react';
import { GeocodingResult, GeocodingResponse } from '../types';
import { POPULAR_CITIES } from '../utils/weatherUtils';

interface SearchBarProps {
  onSelectCity: (city: { name: string; latitude: number; longitude: number; country: string }) => void;
  isLoadingWeather: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSelectCity, isLoadingWeather }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch geocoding suggestions
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setError(null);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      setError(null);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
        );
        if (!response.ok) {
          throw new Error('Geocoding network response failed');
        }
        const data: GeocodingResponse = await response.json();
        
        if (data.results && data.results.length > 0) {
          setSuggestions(data.results);
        } else {
          setSuggestions([]);
        }
      } catch (err) {
        console.error('Geocoding error:', err);
        setError('Error searching for locations.');
      } finally {
        setIsSearching(false);
      }
    }, 400); // 400ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelect = (item: GeocodingResult) => {
    const displayName = item.admin1 ? `${item.name}, ${item.admin1}` : item.name;
    onSelectCity({
      name: displayName,
      latitude: item.latitude,
      longitude: item.longitude,
      country: item.country
    });
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
  };

  const handleQuickChipSelect = (city: typeof POPULAR_CITIES[0]) => {
    onSelectCity({
      name: city.name,
      latitude: city.latitude,
      longitude: city.longitude,
      country: city.country
    });
  };

  return (
    <div className="w-full flex flex-col gap-4" id="search-container">
      <div ref={containerRef} className="relative w-full">
        <div className="relative flex items-center">
          <span className="absolute left-4 text-slate-400">
            {isSearching ? (
              <Loader2 className="animate-spin text-indigo-500" size={20} />
            ) : (
              <Search size={20} />
            )}
          </span>
          <input
            id="city-search-input"
            type="text"
            className="w-full pl-12 pr-12 py-3.5 bg-white text-slate-800 border border-slate-200 rounded-2xl shadow-sm text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all placeholder:text-slate-400"
            placeholder="Search for a city, e.g. San Francisco, Tokyo, Berlin..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
          />
          {query && (
            <button
              id="clear-search-button"
              onClick={handleClear}
              className="absolute right-4 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Suggestions Dropdown */}
        {showDropdown && (query.trim().length >= 2 || isSearching || error) && (
          <div className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-xl overflow-hidden divide-y divide-slate-100 max-h-72 overflow-y-auto">
            {isSearching && suggestions.length === 0 && (
              <div className="p-4 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
                <Loader2 className="animate-spin text-indigo-500" size={16} />
                Searching geographical coordinates...
              </div>
            )}
            
            {error && (
              <div className="p-4 text-center text-rose-500 text-sm">
                {error}
              </div>
            )}

            {!isSearching && suggestions.length === 0 && query.trim().length >= 2 && (
              <div className="p-4 text-center text-slate-400 text-sm">
                No matching cities found. Check spelling or try a larger city.
              </div>
            )}

            {suggestions.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item)}
                className="w-full text-left px-4 py-3 hover:bg-indigo-50/50 flex items-center gap-3 transition-colors text-sm group"
              >
                <MapPin className="text-slate-400 group-hover:text-indigo-500 transition-colors shrink-0" size={16} />
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-slate-800">{item.name}</span>
                  {item.admin1 && (
                    <span className="text-slate-400 text-xs ml-1.5">{item.admin1}</span>
                  )}
                  <span className="text-slate-400 text-xs block truncate mt-0.5">{item.country}</span>
                </div>
                {item.country_code && (
                  <span className="text-xs bg-slate-100 text-slate-600 font-mono font-medium px-2 py-0.5 rounded uppercase">
                    {item.country_code}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Select Popular Cities */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase flex items-center gap-1">
          <MapPin size={12} className="text-indigo-500" /> Quick Discovery
        </span>
        <div className="flex flex-wrap gap-2">
          {POPULAR_CITIES.map((city) => (
            <button
              key={city.name}
              id={`quick-chip-${city.name.toLowerCase().replace(/\s+/g, '-')}`}
              disabled={isLoadingWeather}
              onClick={() => handleQuickChipSelect(city)}
              className="px-3.5 py-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-600 rounded-full shadow-xs hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/30 disabled:opacity-50 disabled:pointer-events-none transition-all duration-200 flex items-center gap-1 cursor-pointer"
            >
              <span>{city.name}</span>
              <span className="text-[10px] text-slate-400 uppercase font-mono">{city.code}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
