import { useState, useEffect } from 'react';
import PageTransition from '../components/PageTransition';
import api from '../lib/api';
import { Sparkles } from 'lucide-react';

// Analytics Components
import HeroMetrics from '../components/analytics/HeroMetrics';
import ConsistencyChart from '../components/analytics/ConsistencyChart';
import CustomHeatmap from '../components/analytics/CustomHeatmap';
import SubjectIntelligence from '../components/analytics/SubjectIntelligence';
import AiInsightsPanel from '../components/analytics/AiInsightsPanel';
import DistractionDonut from '../components/analytics/DistractionDonut';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics').then(res => {
      setData(res.data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="w-8 h-8 border-4 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Motivational message logic
  let motivationalMessage = "Keep up the great work! Consistency is the key to mastery.";
  if (data?.productivity_score > 85) {
    motivationalMessage = "Your productivity score is outstanding. You are performing at a top-tier level.";
  } else if (data?.total_hours < 2) {
    motivationalMessage = "It's the start of something great. Schedule a deep work session today.";
  }

  return (
    <PageTransition>
      <div className="space-y-8 pb-12 max-w-7xl mx-auto animate-fade-in relative z-10">
        
        {/* Header */}
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-4xl font-bold text-[var(--color-text-main)] mb-2">Command Center</h1>
            <p className="text-[var(--color-text-muted)] font-medium">Your productivity intelligence dashboard.</p>
          </div>
        </div>

        {/* SECTION 1: Hero Metrics Row */}
        <HeroMetrics data={data} />

        {/* SECTION 2 & 5: Consistency Chart + AI Insights (Masonry Row 1) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          <div className="lg:col-span-8">
            <ConsistencyChart data={data?.heatmap} />
          </div>
          <div className="lg:col-span-4 h-full">
            <AiInsightsPanel insights={data?.insights} />
          </div>
        </div>

        {/* SECTION 3 & 6: Custom Heatmap + Distraction Donut (Masonry Row 2) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          <div className="lg:col-span-8">
            <CustomHeatmap heatmapData={data?.heatmap} />
          </div>
          <div className="lg:col-span-4">
            <DistractionDonut data={data?.distraction_breakdown} />
          </div>
        </div>

        {/* SECTION 4: Subject Analytics */}
        <div className="mb-8">
          <SubjectIntelligence rankings={data?.subject_rankings} />
        </div>

        {/* SECTION 8: Motivational Footer */}
        <div className="w-full glass-panel p-6 rounded-3xl mt-8 flex items-center justify-center gap-4 text-[var(--color-text-muted)] group hover:border-[var(--color-accent)]/30 transition-colors">
          <div className="p-2 bg-[var(--color-surface)] rounded-xl text-[var(--color-accent)] group-hover:bg-[var(--color-accent)] group-hover:text-white transition-colors">
            <Sparkles className="w-5 h-5" />
          </div>
          <p className="text-sm font-bold tracking-wide">
            {motivationalMessage}
          </p>
        </div>

      </div>
    </PageTransition>
  );
}
