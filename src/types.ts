export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation: number;
  feature_code: string;
  country_code: string;
  admin1_id?: number;
  admin1?: string; // State or province
  country_id?: number;
  country: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
  generationtime_ms: number;
}

export interface CurrentWeather {
  temperature: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
  is_day?: number;
  time: string;
}

export interface DailyForecastData {
  time: string[];
  weathercode: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum?: number[];
  uv_index_max?: number[];
}

export interface HourlyForecastData {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m?: number[];
  precipitation_probability?: number[];
  wind_speed_10m?: number[];
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_weather?: CurrentWeather;
  daily?: DailyForecastData;
  hourly?: HourlyForecastData;
}

export interface Recommendation {
  id: string;
  category: "clothing" | "activity" | "commute" | "health";
  title: string;
  description: string;
  type: "positive" | "warning" | "neutral";
}

export interface WeatherConditionInfo {
  label: string;
  iconName: string;
  bgGradient: string;
  colorClass: string;
  bgCardClass: string;
}
