import React from 'react';
import { Recommendation } from '../types';
import { WeatherIcon } from './WeatherIcon';
import { CheckCircle2, AlertTriangle, Info, Sparkles } from 'lucide-react';

interface RecommendationsPanelProps {
  recommendations: Recommendation[];
}

export const RecommendationsPanel: React.FC<RecommendationsPanelProps> = ({ recommendations }) => {
  const getCategoryTitle = (category: string) => {
    switch (category) {
      case 'clothing': return 'Clothing & Comfort';
      case 'activity': return 'Outdoor Activities';
      case 'commute': return 'Commute & Travel';
      case 'health': return 'Health & UV Protection';
      default: return 'General Advisory';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'clothing': return 'Shirt';
      case 'activity': return 'Activity';
      case 'commute': return 'Car';
      case 'health': return 'HeartPulse';
      default: return 'Info';
    }
  };

  return (
    <div id="recommendations-panel" className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs flex flex-col gap-5">
      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
        <h3 className="text-lg font-bold font-display text-slate-800 flex items-center gap-2">
          <Sparkles size={18} className="text-amber-500 fill-amber-500/20 animate-pulse" /> Intelligence & Planning Advisory
        </h3>
        <span className="text-xs bg-indigo-50 text-indigo-600 font-bold px-2.5 py-1 rounded-full">
          Real-time analysis
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recommendations.map((rec) => {
          // Determine status-specific styling
          let cardBg = "bg-slate-50/50 border-slate-100";
          let badgeBg = "bg-slate-100 text-slate-600";
          let badgeText = "Advisory";
          let BadgeIcon = Info;
          let badgeIconClass = "text-slate-500";

          if (rec.type === 'positive') {
            cardBg = "bg-emerald-50/20 border-emerald-100/60";
            badgeBg = "bg-emerald-50 text-emerald-700 border border-emerald-100";
            badgeText = "Recommended";
            BadgeIcon = CheckCircle2;
            badgeIconClass = "text-emerald-500";
          } else if (rec.type === 'warning') {
            cardBg = "bg-amber-50/20 border-amber-100";
            badgeBg = "bg-amber-50 text-amber-700 border border-amber-100";
            badgeText = "Alert / Caution";
            BadgeIcon = AlertTriangle;
            badgeIconClass = "text-amber-500";
          }

          return (
            <div
              key={rec.id}
              className={`flex flex-col p-5 rounded-2xl border transition-all duration-300 hover:shadow-sm ${cardBg} group`}
            >
              {/* Category Header */}
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-white rounded-xl shadow-xs border border-slate-100 text-slate-500 group-hover:text-indigo-600 transition-colors">
                    <WeatherIcon name={getCategoryIcon(rec.category)} size={16} />
                  </div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {getCategoryTitle(rec.category)}
                  </span>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${badgeBg}`}>
                  <BadgeIcon size={10} className={badgeIconClass} />
                  {badgeText}
                </span>
              </div>

              {/* Title & Description */}
              <h4 className="text-sm font-bold text-slate-800 mb-1.5 font-display group-hover:text-indigo-950">
                {rec.title}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {rec.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
