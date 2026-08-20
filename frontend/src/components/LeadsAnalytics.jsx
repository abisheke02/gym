import { useEffect, useMemo, useState } from 'react';
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';
import {
  Layers, Wallet, Award, Target,
  PieChart as PieIcon, BarChart3, TrendingUp, Users2
} from 'lucide-react';
import { plansAPI } from '../services/api';

const STAGE_ORDER = ['new', 'contacted', 'visited', 'trial', 'joined', 'lost'];
const STAGE_LABELS = { new: 'New', contacted: 'Contacted', visited: 'Visited', trial: 'Trial', joined: 'Joined', lost: 'Lost' };
const STAGE_COLORS = { new: '#2a78d6', contacted: '#4a3aa7', visited: '#eda100', trial: '#eb6834', joined: '#0ca30c', lost: '#d03b3b' };
const STAGE_WEIGHT = { new: 0.1, contacted: 0.25, visited: 0.4, trial: 0.6, joined: 1, lost: 0 };
const SOURCE_COLORS = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#4a3aa7', '#e34948'];

const tooltipStyle = { borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold' };

const CardShell = ({ title, icon: Icon, accent, iconBg, children }) => (
  <div
    className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col"
    style={{ borderTop: `3px solid ${accent}` }}
  >
    <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100 dark:border-gray-700">
      <div className="p-1.5 rounded-lg" style={{ background: iconBg }}>
        <Icon className="w-3.5 h-3.5" style={{ color: accent }} />
      </div>
      <h3 className="text-xs font-black text-gray-700 dark:text-gray-300 uppercase tracking-widest">{title}</h3>
    </div>
    <div className="p-5 flex-1">{children}</div>
  </div>
);

const EmptyState = ({ label }) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    <p className="text-xs font-black text-gray-300 dark:text-gray-500 uppercase tracking-widest">{label}</p>
  </div>
);

const LeadsAnalytics = ({ leads }) => {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    plansAPI.getAll().then(res => setPlans(res.data.plans || [])).catch(() => {});
  }, []);

  const avgPrice = useMemo(() => {
    if (!plans.length) return 0;
    return plans.reduce((sum, p) => sum + Number(p.price || 0), 0) / plans.length;
  }, [plans]);

  const stageData = useMemo(() => {
    const counts = Object.fromEntries(STAGE_ORDER.map(s => [s, 0]));
    leads.forEach(l => { if (counts[l.status] !== undefined) counts[l.status]++; });
    return STAGE_ORDER.map(s => ({ stage: STAGE_LABELS[s], key: s, count: counts[s] }));
  }, [leads]);

  const sourceData = useMemo(() => {
    const map = {};
    leads.forEach(l => {
      const name = l.source_name || 'Unknown';
      map[name] = (map[name] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [leads]);

  const openLeads = useMemo(() => leads.filter(l => l.status !== 'joined' && l.status !== 'lost'), [leads]);
  const joinedLeads = useMemo(() => leads.filter(l => l.status === 'joined'), [leads]);
  const lostLeads = useMemo(() => leads.filter(l => l.status === 'lost'), [leads]);

  const winRate = (joinedLeads.length + lostLeads.length) > 0
    ? Math.round((joinedLeads.length / (joinedLeads.length + lostLeads.length)) * 100)
    : 0;
  const openPipelineValue = Math.round(openLeads.length * avgPrice);
  const weightedOpenValue = Math.round(openLeads.reduce((sum, l) => sum + (STAGE_WEIGHT[l.status] ?? 0.1) * avgPrice, 0));
  const closedWonValue = Math.round(joinedLeads.length * avgPrice);

  const kpis = [
    { label: 'Open Pipeline', value: openLeads.length, sub: `≈ ₹${openPipelineValue.toLocaleString('en-IN')}`, accent: '#2a78d6', bg: '#eff6ff', icon: Layers },
    { label: 'Weighted Open', value: `₹${weightedOpenValue.toLocaleString('en-IN')}`, sub: `${openLeads.length} in progress`, accent: '#4a3aa7', bg: '#f5f3ff', icon: Wallet },
    { label: 'Closed Won', value: joinedLeads.length, sub: `≈ ₹${closedWonValue.toLocaleString('en-IN')}`, accent: '#0ca30c', bg: '#ecfdf5', icon: Award },
    { label: 'Win Rate', value: `${winRate}%`, sub: `${joinedLeads.length} won / ${lostLeads.length} lost`, accent: '#eb6834', bg: '#fff7ed', icon: Target },
  ];

  const trendData = useMemo(() => {
    const now = new Date();
    const weeks = [];
    for (let i = 7; i >= 0; i--) {
      const end = new Date(now);
      end.setDate(now.getDate() - i * 7);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      weeks.push({ start, end, label: `${start.getDate()}/${start.getMonth() + 1}`, 'New Leads': 0, 'Joined': 0 });
    }
    leads.forEach(l => {
      const created = new Date(l.created_at);
      const bucket = weeks.find(w => created >= w.start && created <= w.end);
      if (bucket) bucket['New Leads']++;
      if (l.status === 'joined') {
        const updated = new Date(l.updated_at || l.created_at);
        const bucket2 = weeks.find(w => updated >= w.start && updated <= w.end);
        if (bucket2) bucket2['Joined']++;
      }
    });
    return weeks;
  }, [leads]);

  const staffData = useMemo(() => {
    const map = {};
    leads.forEach(l => {
      if (l.status === 'joined' || l.status === 'lost') return;
      const name = l.assigned_to_name || 'Unassigned';
      map[name] = (map[name] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [leads]);

  return (
    <div className="flex flex-col gap-4">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
              style={{ borderTop: `3px solid ${k.accent}` }}
            >
              <div className="p-4">
                <div className="p-2 rounded-xl inline-flex mb-3" style={{ background: k.bg }}>
                  <Icon className="w-4 h-4" style={{ color: k.accent }} />
                </div>
                <p className="text-xl font-black" style={{ color: k.accent }}>{k.value}</p>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{k.label}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{k.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Donut + Pipeline by Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CardShell title="By Lead Source" icon={PieIcon} accent="#2a78d6" iconBg="#eff6ff">
          {sourceData.length === 0 ? (
            <EmptyState label="No leads yet" />
          ) : (
            <div className="flex items-center gap-4">
              <div style={{ width: 200, height: 220 }} className="shrink-0">
                <ResponsiveContainer width={200} height={220}>
                  <PieChart>
                    <Pie data={sourceData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} strokeWidth={2} stroke="#fff">
                      {sourceData.map((entry, i) => (
                        <Cell key={entry.name} fill={SOURCE_COLORS[i % SOURCE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2 min-w-0">
                {sourceData.map((s, i) => (
                  <div key={s.name} className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: SOURCE_COLORS[i % SOURCE_COLORS.length] }} />
                      <span className="text-gray-600 dark:text-gray-300 font-bold truncate">{s.name}</span>
                    </div>
                    <span className="font-black text-gray-800 dark:text-white shrink-0">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardShell>

        <CardShell title="Pipeline by Stage" icon={BarChart3} accent="#4a3aa7" iconBg="#f5f3ff">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stageData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="stage" tick={{ fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
              <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={48}>
                {stageData.map(d => <Cell key={d.key} fill={STAGE_COLORS[d.key]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardShell>
      </div>

      {/* Trend + Staff */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CardShell title="Leads Trend (8 Weeks)" icon={TrendingUp} accent="#0ca30c" iconBg="#ecfdf5">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={trendData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11, fontWeight: 700 }} />
              <Line type="monotone" dataKey="New Leads" stroke="#2a78d6" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Joined" stroke="#0ca30c" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardShell>

        <CardShell title="Open Leads by Staff" icon={Users2} accent="#eb6834" iconBg="#fff7ed">
          {staffData.length === 0 ? (
            <EmptyState label="No open leads assigned" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={staffData} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                <Bar dataKey="count" fill="#2a78d6" radius={[0, 8, 8, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardShell>
      </div>
    </div>
  );
};

export default LeadsAnalytics;
