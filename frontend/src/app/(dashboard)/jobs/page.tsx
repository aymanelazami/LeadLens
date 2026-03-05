'use client';

import { Briefcase, Search, Database, Download, RefreshCw } from 'lucide-react';

const jobTypes = [
    { icon: Search, label: 'Discovery', description: 'Collect leads by hashtag, location, or seed account', color: '#6366f1' },
    { icon: Database, label: 'Enrichment', description: 'Find emails, phones, and additional data for leads', color: '#22c55e' },
    { icon: Download, label: 'Export', description: 'Export leads to CSV, Excel, or JSON files', color: '#3b82f6' },
    { icon: RefreshCw, label: 'Scheduled', description: 'Automated recurring discovery and enrichment tasks', color: '#eab308' },
];

export default function JobsPage() {
    return (
        <div className="fade-in">
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '4px' }}>Jobs</h1>
                <p style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>
                    Monitor background tasks — discovery, enrichment, and export operations
                </p>
            </div>

            {/* Job Types */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
                {jobTypes.map((jt) => {
                    const Icon = jt.icon;
                    return (
                        <div key={jt.label} className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${jt.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                                <Icon size={20} style={{ color: jt.color }} />
                            </div>
                            <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>{jt.label}</h3>
                            <p style={{ fontSize: '11px', color: 'var(--muted-foreground)', lineHeight: '1.4' }}>{jt.description}</p>
                        </div>
                    );
                })}
            </div>

            {/* Active Jobs */}
            <div className="card">
                <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Active Jobs</h3>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '250px', gap: '12px' }}>
                    <Briefcase size={36} style={{ color: 'var(--muted-foreground)' }} />
                    <p style={{ fontSize: '14px', fontWeight: 500 }}>No active jobs</p>
                    <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', textAlign: 'center', maxWidth: '400px' }}>
                        Background jobs are created when you run discovery searches, enrichment tasks, or export operations.
                        Start a discovery in the Discover page to create your first job.
                    </p>
                </div>
            </div>
        </div>
    );
}
