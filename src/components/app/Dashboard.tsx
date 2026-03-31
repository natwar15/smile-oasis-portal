import { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { supabase } from '../../utils/supabase';

const PRACTICE_COLORS: Record<string, string> = {
  bradford: '#3b82f6',
  ripon: '#8b5cf6',
  leeds: '#f59e0b',
  unknown: '#94a3b8',
};

const PRACTICE_NAMES: Record<string, string> = {
  bradford: 'Bradford',
  ripon: 'Ripon',
  leeds: 'Leeds',
  unknown: 'Walk-in / Unknown',
};

const RISK_LABELS: Record<string, string> = {
  pct_gum_bleeding: 'Gum Bleeding',
  pct_smokers: 'Smokers',
  pct_overdue: 'Overdue Checkup',
  pct_anxious: 'Dental Anxiety',
  pct_no_interdental: 'No Interdental',
  pct_poor_brushing: 'Poor Brushing',
  pct_severe_pain: 'Severe Pain',
  pct_dry_mouth: 'Dry Mouth',
};

const RISK_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#06b6d4', '#6366f1', '#a855f7',
];

interface DashboardData {
  summary: Array<{
    practice_id: string;
    week: string;
    sessions: number;
    avg_score: number;
    [key: string]: any;
  }>;
  totals: Array<{
    practice_id: string;
    total_sessions: number;
    avg_score: number;
    first_session: string;
    last_session: string;
  }>;
  languages: Array<{ lang_code: string; count: number }>;
  age_groups: Array<{ age_group: string; count: number }>;
}

// Stat card
function StatCard({ title, value, subtitle, icon, color, delay }: {
  title: string; value: string | number; subtitle: string; icon: string; color: string; delay: number;
}) {
  return (
    <div
      className="bg-white/70 backdrop-blur-sm rounded-2xl p-5 border border-white/50 shadow-sm hover:shadow-md transition-all"
      style={{ animation: `fadeIn 0.4s ease-out ${delay * 0.05}s both` }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${color}`}>{subtitle}</span>
      </div>
      <div className="text-3xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500 mt-1">{title}</div>
    </div>
  );
}

// Weekly trend
function WeeklyTrend({ data, practice }: { data: DashboardData; practice: string }) {
  const chartData = useMemo(() => {
    if (!data?.summary) return [];
    const filtered = data.summary.filter((s) => practice === 'all' || s.practice_id === practice);
    const byWeek: Record<string, { week: string; sessions: number; totalScore: number; count: number }> = {};
    for (const row of filtered) {
      const wk = row.week;
      if (!byWeek[wk]) byWeek[wk] = { week: wk, sessions: 0, totalScore: 0, count: 0 };
      byWeek[wk].sessions += row.sessions;
      byWeek[wk].totalScore += row.avg_score * row.sessions;
      byWeek[wk].count += row.sessions;
    }
    return Object.values(byWeek)
      .map((w) => ({
        week: new Date(w.week).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        sessions: w.sessions,
        avg_score: w.count > 0 ? Math.round(w.totalScore / w.count) : 0,
      }))
      .reverse();
  }, [data, practice]);

  if (chartData.length === 0) return <div className="text-gray-400 text-center py-12">No data yet</div>;
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="colorSessions" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#9ca3af' }} />
        <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#9ca3af' }} />
        <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 11, fill: '#9ca3af' }} />
        <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
        <Legend />
        <Area yAxisId="left" type="monotone" dataKey="sessions" name="Completions" stroke="#22c55e" fill="url(#colorSessions)" strokeWidth={2} />
        <Area yAxisId="right" type="monotone" dataKey="avg_score" name="Avg Score" stroke="#3b82f6" fill="url(#colorScore)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// Risk flags bar chart
function RiskBars({ data, practice }: { data: DashboardData; practice: string }) {
  const chartData = useMemo(() => {
    if (!data?.summary) return [];
    const filtered = data.summary.filter((s) => practice === 'all' || s.practice_id === practice);
    if (filtered.length === 0) return [];
    return Object.keys(RISK_LABELS)
      .map((key, i) => {
        const avg = filtered.reduce((sum, s) => sum + (s[key] || 0), 0) / filtered.length;
        return { name: RISK_LABELS[key], value: Math.round(avg), fill: RISK_COLORS[i] };
      })
      .sort((a, b) => b.value - a.value);
  }, [data, practice]);

  if (chartData.length === 0) return <div className="text-gray-400 text-center py-12">No data yet</div>;
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
        <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11, fill: '#6b7280' }} />
        <Tooltip formatter={(v) => `${v}%`} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
          {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// Risk radar
function RiskRadar({ data, practice }: { data: DashboardData; practice: string }) {
  const riskData = useMemo(() => {
    if (!data?.summary) return [];
    const practiceData = data.summary.filter((s) => practice === 'all' || s.practice_id === practice);
    if (practiceData.length === 0) return [];
    return Object.keys(RISK_LABELS).map((key) => {
      const avg = practiceData.reduce((sum, s) => sum + (s[key] || 0), 0) / practiceData.length;
      return { risk: RISK_LABELS[key], value: Math.round(avg), fullMark: 100 };
    });
  }, [data, practice]);

  if (riskData.length === 0) return null;
  return (
    <ResponsiveContainer width="100%" height={320}>
      <RadarChart data={riskData}>
        <PolarGrid stroke="#e5e7eb" />
        <PolarAngleAxis dataKey="risk" tick={{ fontSize: 11, fill: '#6b7280' }} />
        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
        <Radar name="Risk %" dataKey="value" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} strokeWidth={2} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

// Practice comparison
function PracticeComparison({ data }: { data: DashboardData }) {
  const chartData = useMemo(() => {
    if (!data?.totals) return [];
    return data.totals.map((t) => ({
      name: PRACTICE_NAMES[t.practice_id] || t.practice_id,
      sessions: t.total_sessions,
      avg_score: t.avg_score,
      fill: PRACTICE_COLORS[t.practice_id] || '#94a3b8',
    }));
  }, [data]);

  if (chartData.length === 0) return null;
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} />
        <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
        <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 11 }} />
        <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
        <Legend />
        <Bar yAxisId="left" dataKey="sessions" name="Total Sessions" radius={[6, 6, 0, 0]} barSize={40}>
          {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} fillOpacity={0.8} />)}
        </Bar>
        <Bar yAxisId="right" dataKey="avg_score" name="Avg Score" radius={[6, 6, 0, 0]} barSize={40}>
          {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// Demographics donuts
function BreakdownDonuts({ data }: { data: DashboardData }) {
  const langNames: Record<string, string> = {
    en: 'English', fi: 'Finnish', hi: 'Hindi', bn: 'Bengali',
    gu: 'Gujarati', pa: 'Punjabi', ta: 'Tamil', ar: 'Arabic',
    so: 'Somali', ru: 'Russian', es: 'Spanish', fr: 'French',
  };
  const ageNames: Record<string, string> = {
    under6: 'Under 6', '6-12': '6–12', '13-17': '13–17',
    '18-30': '18–30', '31-50': '31–50', '51-65': '51–65', over65: 'Over 65',
  };
  const langColors = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1', '#14b8a6', '#a855f7'];
  const ageColors = ['#fde68a', '#fbbf24', '#f59e0b', '#d97706', '#b45309', '#92400e', '#78350f'];

  const langData = useMemo(() => {
    if (!data?.languages) return [];
    return data.languages.map((l, i) => ({
      name: langNames[l.lang_code] || l.lang_code,
      value: l.count,
      fill: langColors[i % langColors.length],
    }));
  }, [data]);

  const ageData = useMemo(() => {
    if (!data?.age_groups) return [];
    return data.age_groups.map((a, i) => ({
      name: ageNames[a.age_group] || a.age_group,
      value: a.count,
      fill: ageColors[i % ageColors.length],
    }));
  }, [data]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-600 mb-3 text-center">Languages Used</h3>
        {langData.length === 0 ? (
          <div className="text-gray-400 text-center py-8">No data</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={langData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {langData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 12, color: '#6b7280' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-600 mb-3 text-center">Age Groups</h3>
        {ageData.length === 0 ? (
          <div className="text-gray-400 text-center py-8">No data</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={ageData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {ageData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 12, color: '#6b7280' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default function Dashboard({ onBack }: { onBack: () => void }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [practice, setPractice] = useState('all');
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: result, error: err } = await supabase.rpc('get_dashboard_data');
      if (err) throw new Error(err.message);
      setData(result as DashboardData);
      setLastRefresh(new Date());
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(() => {
    if (!data?.totals) return { total: 0, avgScore: 0, practices: 0, topRisk: '—' };
    const filtered = practice === 'all' ? data.totals : data.totals.filter((t) => t.practice_id === practice);
    const total = filtered.reduce((s, t) => s + t.total_sessions, 0);
    const avgScore =
      filtered.length > 0
        ? Math.round(filtered.reduce((s, t) => s + t.avg_score * t.total_sessions, 0) / Math.max(total, 1))
        : 0;
    let topRisk = '—';
    if (data.summary) {
      const filt = data.summary.filter((s) => practice === 'all' || s.practice_id === practice);
      if (filt.length > 0) {
        let maxVal = 0;
        for (const key of Object.keys(RISK_LABELS)) {
          const avg = filt.reduce((s, r) => s + (r[key] || 0), 0) / filt.length;
          if (avg > maxVal) {
            maxVal = avg;
            topRisk = RISK_LABELS[key];
          }
        }
        topRisk = `${topRisk} (${Math.round(maxVal)}%)`;
      }
    }
    return { total, avgScore, practices: data.totals.length, topRisk };
  }, [data, practice]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/20">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-bounce">🦷</div>
          <div className="text-gray-500 font-medium">Loading dashboard data...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/20">
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 max-w-md text-center border border-red-200">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Connection Error</h2>
          <p className="text-gray-500 text-sm mb-4">{error}</p>
          <div className="flex gap-3 justify-center">
            <button onClick={onBack} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 text-sm font-medium transition-colors">
              Back
            </button>
            <button onClick={loadData} className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 text-sm font-medium transition-colors">
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const noData = !data?.totals || data.totals.length === 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-blue-50/20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <button onClick={onBack} className="text-gray-400 hover:text-gray-600 transition-colors" title="Back to home">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></svg>
              </button>
              <span className="text-3xl">🦷</span>
              <h1 className="text-2xl font-bold text-gray-900">Smile Oasis Dashboard</h1>
            </div>
            <p className="text-gray-500 text-sm ml-14">Practice analytics &amp; oral health insights</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <select
              value={practice}
              onChange={(e) => setPractice(e.target.value)}
              className="bg-white/70 backdrop-blur-sm border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Practices</option>
              <option value="bradford">Bradford</option>
              <option value="ripon">Ripon</option>
              <option value="leeds">Leeds</option>
              <option value="unknown">Walk-in / Unknown</option>
            </select>
            <button
              onClick={loadData}
              className="bg-white/70 backdrop-blur-sm border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white/80 transition-colors flex items-center gap-2"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 2v6h-6" /><path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
                <path d="M3 22v-6h6" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
              </svg>
              Refresh
            </button>
            {lastRefresh && <span className="text-xs text-gray-400">Updated {lastRefresh.toLocaleTimeString()}</span>}
          </div>
        </div>

        {noData ? (
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl border border-white/50 p-16 text-center">
            <div className="text-5xl mb-4">📊</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No data yet</h2>
            <p className="text-gray-500 max-w-md mx-auto mb-6">
              Complete some self-care checks to see analytics here. Share your practice links to start collecting anonymous data.
            </p>
            <div className="flex flex-col gap-2 items-center">
              <code className="text-xs bg-gray-100 px-3 py-1.5 rounded-lg text-gray-600">smileoasisselfcare.netlify.app?practice=bradford</code>
              <code className="text-xs bg-gray-100 px-3 py-1.5 rounded-lg text-gray-600">smileoasisselfcare.netlify.app?practice=ripon</code>
              <code className="text-xs bg-gray-100 px-3 py-1.5 rounded-lg text-gray-600">smileoasisselfcare.netlify.app?practice=leeds</code>
            </div>
          </div>
        ) : (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard title="Total Completions" value={stats.total} subtitle="All time" icon="📋" color="bg-green-100 text-green-700" delay={1} />
              <StatCard
                title="Average Score"
                value={`${stats.avgScore}/100`}
                subtitle={stats.avgScore >= 70 ? 'Good' : stats.avgScore >= 50 ? 'Fair' : 'Needs attention'}
                icon="⭐"
                color={stats.avgScore >= 70 ? 'bg-green-100 text-green-700' : stats.avgScore >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}
                delay={2}
              />
              <StatCard title="Active Practices" value={stats.practices} subtitle="Locations" icon="🏥" color="bg-blue-100 text-blue-700" delay={3} />
              <StatCard title="Top Risk Factor" value={stats.topRisk} subtitle="Highest %" icon="⚠️" color="bg-red-100 text-red-700" delay={4} />
            </div>

            {/* Charts row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/50 shadow-sm">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Weekly Trends</h2>
                <WeeklyTrend data={data!} practice={practice} />
              </div>
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/50 shadow-sm">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Risk Flag Prevalence</h2>
                <RiskBars data={data!} practice={practice} />
              </div>
            </div>

            {/* Charts row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/50 shadow-sm">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Risk Profile</h2>
                <RiskRadar data={data!} practice={practice} />
              </div>
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/50 shadow-sm">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Practice Comparison</h2>
                <PracticeComparison data={data!} />
              </div>
            </div>

            {/* Demographics */}
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/50 shadow-sm mb-8">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Demographics Breakdown</h2>
              <BreakdownDonuts data={data!} />
            </div>
          </>
        )}

        {/* Footer */}
        <div className="text-center py-6 text-xs text-gray-400">
          Smile Oasis Practice Dashboard — Anonymous aggregate data only — No patient-identifiable information stored
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
