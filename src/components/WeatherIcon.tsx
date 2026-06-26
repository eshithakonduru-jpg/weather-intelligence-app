import React from 'react';
import { 
  Sun, 
  SunDim, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  CloudHail, 
  Snowflake, 
  CloudRainWind, 
  CloudLightning, 
  HelpCircle,
  Shirt,
  Activity,
  Car,
  HeartPulse,
  Thermometer,
  Wind,
  Droplets,
  Calendar,
  AlertTriangle,
  Compass,
  Info
} from 'lucide-react';

interface WeatherIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ name, className = "", size = 24 }) => {
  switch (name) {
    case 'Sun':
      return <Sun className={className} size={size} />;
    case 'SunDim':
      return <SunDim className={className} size={size} />;
    case 'CloudSun':
      return <CloudSun className={className} size={size} />;
    case 'Cloud':
      return <Cloud className={className} size={size} />;
    case 'CloudFog':
      return <CloudFog className={className} size={size} />;
    case 'CloudDrizzle':
      return <CloudDrizzle className={className} size={size} />;
    case 'CloudRain':
      return <CloudRain className={className} size={size} />;
    case 'CloudHail':
      return <CloudHail className={className} size={size} />;
    case 'Snowflake':
      return <Snowflake className={className} size={size} />;
    case 'CloudRainWind':
      return <CloudRainWind className={className} size={size} />;
    case 'CloudLightning':
      return <CloudLightning className={className} size={size} />;
    case 'clothing':
    case 'Shirt':
      return <Shirt className={className} size={size} />;
    case 'activity':
    case 'Activity':
      return <Activity className={className} size={size} />;
    case 'commute':
    case 'Car':
      return <Car className={className} size={size} />;
    case 'health':
    case 'HeartPulse':
      return <HeartPulse className={className} size={size} />;
    case 'Thermometer':
      return <Thermometer className={className} size={size} />;
    case 'Wind':
      return <Wind className={className} size={size} />;
    case 'Droplets':
      return <Droplets className={className} size={size} />;
    case 'Calendar':
      return <Calendar className={className} size={size} />;
    case 'AlertTriangle':
      return <AlertTriangle className={className} size={size} />;
    case 'Compass':
      return <Compass className={className} size={size} />;
    case 'Info':
      return <Info className={className} size={size} />;
    default:
      return <HelpCircle className={className} size={size} />;
  }
};
