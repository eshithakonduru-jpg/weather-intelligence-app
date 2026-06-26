import { WeatherConditionInfo, Recommendation } from '../types';

// WMO Weather interpretation codes (WW)
export function getWeatherCondition(code: number): WeatherConditionInfo {
  switch (code) {
    case 0:
      return {
        label: "Clear Sky",
        iconName: "Sun",
        bgGradient: "from-amber-400 via-orange-400 to-yellow-500",
        colorClass: "text-amber-500",
        bgCardClass: "bg-amber-50/80 border-amber-200 shadow-amber-50"
      };
    case 1:
      return {
        label: "Mainly Clear",
        iconName: "SunDim",
        bgGradient: "from-yellow-400 via-amber-300 to-sky-300",
        colorClass: "text-amber-500",
        bgCardClass: "bg-yellow-50/70 border-yellow-200 shadow-yellow-50"
      };
    case 2:
      return {
        label: "Partly Cloudy",
        iconName: "CloudSun",
        bgGradient: "from-sky-400 via-indigo-100 to-amber-100",
        colorClass: "text-sky-500",
        bgCardClass: "bg-sky-50/80 border-sky-200 shadow-sky-50"
      };
    case 3:
      return {
        label: "Overcast",
        iconName: "Cloud",
        bgGradient: "from-slate-400 via-slate-300 to-slate-200",
        colorClass: "text-slate-500",
        bgCardClass: "bg-slate-50/90 border-slate-200 shadow-slate-50"
      };
    case 45:
    case 48:
      return {
        label: "Foggy",
        iconName: "CloudFog",
        bgGradient: "from-zinc-400 via-slate-300 to-zinc-200",
        colorClass: "text-zinc-500",
        bgCardClass: "bg-zinc-50/80 border-zinc-200 shadow-zinc-50"
      };
    case 51:
    case 53:
    case 55:
      return {
        label: "Drizzle",
        iconName: "CloudDrizzle",
        bgGradient: "from-cyan-400 via-sky-300 to-slate-200",
        colorClass: "text-cyan-500",
        bgCardClass: "bg-cyan-50/80 border-cyan-200 shadow-cyan-50"
      };
    case 56:
    case 57:
      return {
        label: "Freezing Drizzle",
        iconName: "CloudSnow",
        bgGradient: "from-cyan-500 via-indigo-200 to-slate-100",
        colorClass: "text-indigo-500",
        bgCardClass: "bg-indigo-50/60 border-indigo-200 shadow-indigo-50"
      };
    case 61:
    case 63:
    case 65:
      return {
        label: "Rainy",
        iconName: "CloudRain",
        bgGradient: "from-blue-500 via-blue-300 to-indigo-900",
        colorClass: "text-blue-500",
        bgCardClass: "bg-blue-50/80 border-blue-200 shadow-blue-50"
      };
    case 66:
    case 67:
      return {
        label: "Freezing Rain",
        iconName: "CloudHail",
        bgGradient: "from-blue-600 via-indigo-300 to-teal-100",
        colorClass: "text-indigo-600",
        bgCardClass: "bg-indigo-50/80 border-indigo-200 shadow-indigo-50"
      };
    case 71:
    case 73:
    case 75:
      return {
        label: "Snowfall",
        iconName: "Snowflake",
        bgGradient: "from-indigo-400 via-sky-100 to-white",
        colorClass: "text-indigo-400",
        bgCardClass: "bg-indigo-50/50 border-indigo-100 shadow-indigo-50"
      };
    case 77:
      return {
        label: "Snow Grains",
        iconName: "Snowflake",
        bgGradient: "from-indigo-300 via-sky-100 to-zinc-100",
        colorClass: "text-indigo-400",
        bgCardClass: "bg-indigo-50/50 border-indigo-100 shadow-indigo-50"
      };
    case 80:
    case 81:
    case 82:
      return {
        label: "Rain Showers",
        iconName: "CloudRainWind",
        bgGradient: "from-blue-600 via-sky-400 to-blue-950",
        colorClass: "text-blue-600",
        bgCardClass: "bg-blue-50/90 border-blue-200 shadow-blue-50"
      };
    case 85:
    case 86:
      return {
        label: "Snow Showers",
        iconName: "CloudSnow",
        bgGradient: "from-indigo-500 via-sky-200 to-indigo-950",
        colorClass: "text-sky-500",
        bgCardClass: "bg-indigo-50/70 border-indigo-200 shadow-indigo-50"
      };
    case 95:
    case 96:
    case 99:
      return {
        label: "Thunderstorm",
        iconName: "CloudLightning",
        bgGradient: "from-purple-800 via-indigo-900 to-zinc-900",
        colorClass: "text-purple-600",
        bgCardClass: "bg-purple-50/80 border-purple-200 shadow-purple-50"
      };
    default:
      return {
        label: "Unknown",
        iconName: "HelpCircle",
        bgGradient: "from-slate-400 to-slate-600",
        colorClass: "text-slate-500",
        bgCardClass: "bg-slate-50 border-slate-200"
      };
  }
}

export function generateRecommendations(
  weatherCode: number,
  temp: number,
  maxTemp: number,
  uvIndexMax: number = 0,
  precipitationSum: number = 0,
  relativeHumidity: number = 50
): Recommendation[] {
  const list: Recommendation[] = [];

  const isRainy = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(weatherCode);
  const isSnowy = [71, 73, 75, 77, 85, 86].includes(weatherCode);
  const isFoggy = [45, 48].includes(weatherCode);
  const isClearOrFair = [0, 1, 2].includes(weatherCode);

  // 1. Clothing Recommendation
  if (temp < 8) {
    list.push({
      id: "clothing_cold",
      category: "clothing",
      title: "Winter Protective Layers",
      description: "It is freezing or very cold. We recommend wearing a thick heavy coat, insulated gloves, a beanie, and a warm scarf to prevent heat loss.",
      type: "warning"
    });
  } else if (temp >= 8 && temp < 16) {
    list.push({
      id: "clothing_cool",
      category: "clothing",
      title: "Cozy Mid-Layers",
      description: "A crisp, cool breeze. Perfect for wearing layered clothing, like a light jacket, sweater, cardigan, or a stylish trench coat.",
      type: "neutral"
    });
  } else if (temp >= 16 && temp < 26) {
    list.push({
      id: "clothing_pleasant",
      category: "clothing",
      title: "Breathable & Casual",
      description: "Highly pleasant temperatures. Choose lightweight cotton fabrics, t-shirts, activewear, or long sleeves without heavy layering.",
      type: "positive"
    });
  } else {
    list.push({
      id: "clothing_hot",
      category: "clothing",
      title: "Beat the Heat",
      description: "It feels hot! Wear loose-fitting, light-colored, breathable apparel (linen or dry-fit fabrics) to maximize natural cooling.",
      type: "warning"
    });
  }

  // 2. Activity Recommendation
  if (weatherCode >= 95) {
    list.push({
      id: "activity_storm",
      category: "activity",
      title: "Strictly Indoor Activities",
      description: "Active thunderstorms and lightning hazards detected. Postpone all outdoor efforts. Enjoy indoor cooking, read a book, or watch movies.",
      type: "warning"
    });
  } else if (isRainy || precipitationSum > 2) {
    list.push({
      id: "activity_rain",
      category: "activity",
      title: "Indoor Recreation Recommended",
      description: "Rain is active or highly likely. Great time for visiting indoor museums, gym workouts, climbing centers, bowling, or relaxing at home.",
      type: "warning"
    });
  } else if (isSnowy) {
    list.push({
      id: "activity_snow",
      category: "activity",
      title: "Winter Sports or Indoor Cozying",
      description: "Snow is present. Great for winter hikes, snowball fights, or building snowmen if wrapped up well. Otherwise, opt for cozy indoor spots.",
      type: "positive"
    });
  } else if (isClearOrFair && temp >= 15 && temp <= 27) {
    list.push({
      id: "activity_perfect",
      category: "activity",
      title: "Ultimate Outdoor Weather!",
      description: "Superb atmosphere. Ideal for long hikes, distance running, bicycle trips, lawn picnics, gardening, or a lively day at the beach.",
      type: "positive"
    });
  } else if (temp >= 30) {
    list.push({
      id: "activity_extreme_heat",
      category: "activity",
      title: "Shaded and Hydrated Routine",
      description: "Extreme sun and heat. Limit vigorous exercise to early mornings (before 8 AM) or evenings. Stay under shade and near pools or AC.",
      type: "warning"
    });
  } else {
    list.push({
      id: "activity_generic",
      category: "activity",
      title: "Balanced Plans",
      description: "Good weather overall. Outdoor parks or walking tours are safe, but keep a windbreaker handy in case of temperature drops.",
      type: "positive"
    });
  }

  // 3. Commute Recommendation
  if (isFoggy) {
    list.push({
      id: "commute_fog",
      category: "commute",
      title: "Hazardous Visibility: Drive Safely",
      description: "Thick fog is restricting sight. Turn on low-beam fog lights immediately, expand the following gap with the car ahead, and expect transit delays.",
      type: "warning"
    });
  } else if (isRainy) {
    list.push({
      id: "commute_rain",
      category: "commute",
      title: "Wet Roads & Spray",
      description: "Aquaplaning risk is elevated. Braking distances increase on wet roads. Walkers should carry a sturdy umbrella and watch out for roadside splashes.",
      type: "warning"
    });
  } else if (isSnowy || temp <= 0) {
    list.push({
      id: "commute_snow",
      category: "commute",
      title: "Slippery/Icy Road Alert",
      description: "Frozen or snow-laden roads. Check for public transit cancellations, verify tire winter-grips, or work remotely if possible.",
      type: "warning"
    });
  } else {
    list.push({
      id: "commute_clear",
      category: "commute",
      title: "Excellent Commute Conditions",
      description: "Dry asphalt, bright light, and normal transit schedules. Consider active transport like walking, skating, or riding a scooter to commute!",
      type: "positive"
    });
  }

  // 4. Health & UV Recommendation
  if (uvIndexMax >= 6) {
    list.push({
      id: "health_uv",
      category: "health",
      title: "High UV Index: Sun Protection",
      description: `The UV index is high (${uvIndexMax}). Apply SPF 30+ broad-spectrum sunscreen, wear UV-rated sunglasses, and shield under a wide hat.`,
      type: "warning"
    });
  } else if (temp >= 30 && relativeHumidity > 75) {
    list.push({
      id: "health_humid_heat",
      category: "health",
      title: "Oppressive Muggy Conditions",
      description: "High humidity limits sweat evaporation. Hydrate continuously with mineral-rich fluids, and avoid high-intensity physical trials.",
      type: "warning"
    });
  } else if (temp < 4) {
    list.push({
      id: "health_frost",
      category: "health",
      title: "Skin Protection & Warm Drinks",
      description: "Bitterly cold. Use a rich face cream to prevent windburn or dry skin patches, and drink warm fluids like green tea or lemon-honey water.",
      type: "neutral"
    });
  } else {
    list.push({
      id: "health_good",
      category: "health",
      title: "Healthy Air Quality & Moderate UV",
      description: "Comfortable relative humidity and mild UV. Safe, healthy conditions to spend quality hours outside drawing refreshing fresh breaths.",
      type: "positive"
    });
  }

  return list;
}

export const POPULAR_CITIES = [
  { name: "New York", country: "United States", latitude: 40.7128, longitude: -74.0060, code: "US" },
  { name: "London", country: "United Kingdom", latitude: 51.5074, longitude: -0.1278, code: "GB" },
  { name: "Tokyo", country: "Japan", latitude: 35.6762, longitude: 139.6503, code: "JP" },
  { name: "Paris", country: "France", latitude: 48.8566, longitude: 2.3522, code: "FR" },
  { name: "Sydney", country: "Australia", latitude: -33.8688, longitude: 151.2093, code: "AU" },
  { name: "Mumbai", country: "India", latitude: 19.0760, longitude: 72.8777, code: "IN" },
  { name: "Cairo", country: "Egypt", latitude: 30.0444, longitude: 31.2357, code: "EG" },
  { name: "Rio de Janeiro", country: "Brazil", latitude: -22.9068, longitude: -43.1729, code: "BR" }
];
