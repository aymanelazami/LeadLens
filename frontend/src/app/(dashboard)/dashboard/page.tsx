'use client';

import { Users, Mail, Phone, TrendingUp, Zap, ArrowRight, Loader2, Activity } from 'lucide-react';
import { useDashboardStats, useDashboardCharts, useDashboardRecent, type DashboardStats, type DashboardCharts } from '@/lib/hooks';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import Link from 'next/link';

const CHART_COLORS = ['#6366f1', '#8b5cf6', '#3b82f6', '#22c55e', '#eab308', '#f97316', '#ef4444', '#ec4899', '#14b8a6', '#06b6d4'];
const STATUS_COLORS: Record<string, string> = {
    new: '#3b82f6',
    contacted: '#eab308',
    responded: '#22c55e',
    converted: '#8b5cf6',
    lost: '#ef4444',
};

function ChartTooltipContent({ active, payload, label }: any) {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px 14px', fontSize: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
            <p style={{ fontWeight: 600, marginBottom: '4px' }}>{label || payload[0]?.name}</p>
            <p style={{ color: payload[0]?.color || 'var(--primary)' }}>{payload[0]?.value?.toLocaleString()}</p>
        </div>
    );
}

export default function DashboardPage() {
    const { data: statsData, isLoading: statsLoading } = useDashboardStats();
    const { data: chartsData, isLoading: chartsLoading } = useDashboardCharts();
    const { data: recentData } = useDashboardRecent();

    const stats = statsData?.data;
    const charts = chartsData?.data;
    const recentActivities = recentData?.data || [];

    const statCards = [
        {
            label: 'Total Leads',
            value: stats?.total_leads?.toLocaleString() || '0',
            change: `+${stats?.today_leads || 0} today`,
            icon: Users,
            gradient: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.05))',
            borderColor: 'rgba(99, 102, 241, 0.2)',
            iconColor: '#6366f1',
        },
        {
            label: 'With Email',
            value: stats?.leads_with_email?.toLocaleString() || '0',
            change: `${stats?.email_percentage || 0}%`,
            icon: Mail,
            gradient: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(16, 185, 129, 0.05))',
            borderColor: 'rgba(34, 197, 94, 0.2)',
            iconColor: '#22c55e',
        },
        {
            label: 'With Phone',
            value: stats?.leads_with_phone?.toLocaleString() || '0',
            change: `${stats?.phone_percentage || 0}%`,
            icon: Phone,
            gradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(96, 165, 250, 0.05))',
            borderColor: 'rgba(59, 130, 246, 0.2)',
            iconColor: '#3b82f6',
        },
        {
            label: 'Avg Score',
            value: String(stats?.avg_lead_score || 0),
            change: stats?.avg_lead_score && stats.avg_lead_score >= 50 ? 'Warm' : 'Collecting data',
            icon: TrendingUp,
            gradient: 'linear-gradient(135deg, rgba(234, 179, 8, 0.1), rgba(250, 204, 21, 0.05))',
            borderColor: 'rgba(234, 179, 8, 0.2)',
            iconColor: '#eab308',
        },
        {
            label: 'API Budget',
            value: '$0',
            change: 'No limit set',
            icon: Zap,
            gradient: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(192, 132, 252, 0.05))',
            borderColor: 'rgba(168, 85, 247, 0.2)',
            iconColor: '#a855f7',
        },
    ];

    const hasChartData = charts && (
        charts.by_country.length > 0 ||
        charts.by_niche.length > 0 ||
        charts.by_status.length > 0 ||
        charts.over_time.length > 0
    );

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '4px' }}>Dashboard</h1>
                <p style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>
                    Overview of your lead generation activity
                </p>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            style={{ background: card.gradient, border: `1px solid ${card.borderColor}`, borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '13px', color: 'var(--muted-foreground)', fontWeight: 500 }}>{card.label}</span>
                                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${card.iconColor}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Icon size={16} style={{ color: card.iconColor }} />
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.025em' }}>
                                    {statsLoading ? '—' : card.value}
                                </div>
                                <div style={{ fontSize: '12px', color: 'var(--muted-foreground)', marginTop: '2px' }}>{card.change}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Charts */}
            {chartsLoading ? (
                <div className="card" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px', marginBottom: '24px' }}>
                    <Loader2 size={28} style={{ animation: 'spin 1s linear infinite', color: 'var(--primary)' }} />
                </div>
            ) : hasChartData ? (
                <>
                    {/* Row 1: By Country + By Niche */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div className="card">
                            <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Leads by Country</h3>
                            {charts!.by_country.length > 0 ? (
                                <ResponsiveContainer width="100%" height={250}>
                                    <BarChart data={charts!.by_country} layout="vertical" margin={{ left: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                        <XAxis type="number" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
                                        <YAxis dataKey="name" type="category" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} width={80} />
                                        <Tooltip content={<ChartTooltipContent />} />
                                        <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', textAlign: 'center', padding: '40px 0' }}>No country data yet</p>
                            )}
                        </div>
                        <div className="card">
                            <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Leads by Niche</h3>
                            {charts!.by_niche.length > 0 ? (
                                <ResponsiveContainer width="100%" height={250}>
                                    <BarChart data={charts!.by_niche} layout="vertical" margin={{ left: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                        <XAxis type="number" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
                                        <YAxis dataKey="name" type="category" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} width={100} />
                                        <Tooltip content={<ChartTooltipContent />} />
                                        <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', textAlign: 'center', padding: '40px 0' }}>No niche data yet</p>
                            )}
                        </div>
                    </div>

                    {/* Row 2: Over Time + By Status */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                        <div className="card">
                            <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Lead Collection Over Time</h3>
                            {charts!.over_time.length > 0 ? (
                                <ResponsiveContainer width="100%" height={250}>
                                    <AreaChart data={charts!.over_time}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                        <XAxis dataKey="date" tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }} />
                                        <YAxis tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
                                        <Tooltip content={<ChartTooltipContent />} />
                                        <defs>
                                            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                                                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <Area type="monotone" dataKey="count" stroke="#6366f1" fill="url(#areaGrad)" strokeWidth={2} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', textAlign: 'center', padding: '40px 0' }}>No time data yet</p>
                            )}
                        </div>
                        <div className="card">
                            <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Leads by Status</h3>
                            {charts!.by_status.length > 0 ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                    <ResponsiveContainer width="50%" height={200}>
                                        <PieChart>
                                            <Pie data={charts!.by_status} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2}>
                                                {charts!.by_status.map((entry, i) => (
                                                    <Cell key={i} fill={STATUS_COLORS[entry.name] || CHART_COLORS[i % CHART_COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<ChartTooltipContent />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {charts!.by_status.map((entry, i) => (
                                            <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                                                <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: STATUS_COLORS[entry.name] || CHART_COLORS[i] }} />
                                                <span style={{ textTransform: 'capitalize', color: 'var(--muted-foreground)' }}>{entry.name}</span>
                                                <span style={{ fontWeight: 600 }}>{entry.count}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', textAlign: 'center', padding: '40px 0' }}>No status data yet</p>
                            )}
                        </div>
                    </div>
                </>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                    {['Leads by Country', 'Leads by Niche'].map((title) => (
                        <div key={title} className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '250px' }}>
                            <TrendingUp size={32} style={{ color: 'var(--muted-foreground)', marginBottom: '12px' }} />
                            <p style={{ fontSize: '15px', fontWeight: 500 }}>{title}</p>
                            <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', marginTop: '4px' }}>Start collecting leads to see data</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Recent Activity + Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="card">
                    <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Recent Activity</h3>
                    {recentActivities.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {recentActivities.slice(0, 8).map((act, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', padding: '8px', borderRadius: '6px', background: 'var(--secondary)' }}>
                                    <Activity size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                                    <span style={{ flex: 1 }}>{act.message}</span>
                                    <span style={{ color: 'var(--muted-foreground)', fontSize: '11px', whiteSpace: 'nowrap' }}>
                                        {act.timestamp ? new Date(act.timestamp).toLocaleDateString() : ''}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ fontSize: '13px', color: 'var(--muted-foreground)' }}>No recent activity</p>
                    )}
                </div>
                <div className="card">
                    <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Quick Actions</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <Link href="/discover" className="btn btn-secondary" style={{ justifyContent: 'space-between', textDecoration: 'none' }}>
                            New Discovery <ArrowRight size={14} />
                        </Link>
                        <Link href="/leads" className="btn btn-secondary" style={{ justifyContent: 'space-between', textDecoration: 'none' }}>
                            View Leads <ArrowRight size={14} />
                        </Link>
                        <Link href="/lists" className="btn btn-secondary" style={{ justifyContent: 'space-between', textDecoration: 'none' }}>
                            Manage Lists <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
