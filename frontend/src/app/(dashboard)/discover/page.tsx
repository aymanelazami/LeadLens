'use client';

import { useState } from 'react';
import {
    Search, Compass, Hash, MapPin, Users, Type, ArrowRight,
    CheckCircle, Loader2, AlertCircle, ExternalLink, Mail, Phone,
    BadgeCheck, Briefcase, X,
} from 'lucide-react';
import Link from 'next/link';
import { useInstagramAccounts, useRunDiscovery, DiscoveryLeadResult } from '@/lib/hooks';

const discoveryMethods = [
    {
        id: 'hashtag',
        icon: Hash,
        title: 'By Hashtag',
        description: 'Find users who posted with specific hashtags',
        placeholder: 'e.g. styliste, coiffure',
        color: '#6366f1',
    },
    {
        id: 'location',
        icon: MapPin,
        title: 'By Location',
        description: 'Find users who posted in a specific city or region',
        placeholder: 'e.g. Fes, Casablanca',
        color: '#22c55e',
    },
    {
        id: 'username',
        icon: Users,
        title: 'By Username / Keyword',
        description: 'Search profiles matching a keyword in their name',
        placeholder: 'e.g. styliste fes',
        color: '#3b82f6',
    },
];

function DiscoveryResults({ results, onClose }: { results: DiscoveryLeadResult[]; onClose: () => void }) {
    return (
        <div style={{ marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600 }}>
                    Discovered Profiles ({results.length})
                </h3>
                <button onClick={onClose} className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>
                    <X size={14} /> Close Results
                </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}>
                {results.map((lead) => (
                    <div key={lead.id} className="card" style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                            {lead.profile_pic_url ? (
                                <img
                                    src={lead.profile_pic_url}
                                    alt={lead.username}
                                    style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }}
                                />
                            ) : (
                                <div style={{
                                    width: '44px', height: '44px', borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #833AB4, #FD1D1D, #F77737)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#fff', fontWeight: 600, fontSize: '16px',
                                }}>
                                    {lead.username[0]?.toUpperCase()}
                                </div>
                            )}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <span style={{ fontWeight: 600, fontSize: '14px' }}>@{lead.username}</span>
                                    {lead.is_verified && <BadgeCheck size={14} style={{ color: '#3b82f6' }} />}
                                    {lead.is_business && <Briefcase size={12} style={{ color: '#eab308' }} />}
                                </div>
                                {lead.full_name && (
                                    <p style={{ fontSize: '12px', color: 'var(--muted-foreground)', marginTop: '2px' }}>
                                        {lead.full_name}
                                    </p>
                                )}
                            </div>
                        </div>

                        {lead.bio && (
                            <p style={{
                                fontSize: '12px', color: 'var(--muted-foreground)',
                                lineHeight: '1.5', marginBottom: '10px',
                                display: '-webkit-box', WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical', overflow: 'hidden',
                            }}>
                                {lead.bio}
                            </p>
                        )}

                        <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--muted-foreground)' }}>
                            <span><strong>{lead.follower_count?.toLocaleString()}</strong> followers</span>
                            <span><strong>{lead.following_count?.toLocaleString()}</strong> following</span>
                        </div>

                        {(lead.email_from_bio || lead.phone_from_bio) && (
                            <div style={{
                                marginTop: '10px', padding: '8px', borderRadius: '6px',
                                background: 'var(--secondary)', display: 'flex', gap: '12px', fontSize: '12px',
                            }}>
                                {lead.email_from_bio && (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Mail size={12} style={{ color: '#22c55e' }} /> {lead.email_from_bio}
                                    </span>
                                )}
                                {lead.phone_from_bio && (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Phone size={12} style={{ color: '#3b82f6' }} /> {lead.phone_from_bio}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function DiscoverPage() {
    const [activeTab, setActiveTab] = useState<'search' | 'discover'>('discover');
    const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [maxResults, setMaxResults] = useState(30);
    const [results, setResults] = useState<DiscoveryLeadResult[] | null>(null);
    const [summary, setSummary] = useState<{ found: number; new_count: number; updated: number } | null>(null);

    const { data: igAccounts } = useInstagramAccounts();
    const discovery = useRunDiscovery();
    const hasConnectedAccounts = igAccounts && igAccounts.length > 0;

    const handleRunDiscovery = async () => {
        if (!selectedMethod || !searchQuery.trim()) return;
        setResults(null);
        setSummary(null);

        try {
            const res = await discovery.mutateAsync({
                method: selectedMethod,
                query: searchQuery.trim(),
                max_results: maxResults,
            });
            setResults(res.leads);
            setSummary({ found: res.leads_found, new_count: res.leads_new, updated: res.leads_updated });
        } catch (err: any) {
            // Error is handled by React Query
        }
    };

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '4px' }}>Discover</h1>
                <p style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>
                    Search your leads or find new ones on Instagram
                </p>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '2px', marginBottom: '24px', background: 'var(--secondary)', padding: '4px', borderRadius: '10px', width: 'fit-content' }}>
                {[
                    { id: 'search' as const, label: 'Search My Leads', icon: Search },
                    { id: 'discover' as const, label: 'Find New Leads', icon: Compass },
                ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                padding: '8px 16px', borderRadius: '8px', border: 'none',
                                background: isActive ? 'var(--card)' : 'transparent',
                                color: isActive ? 'var(--foreground)' : 'var(--muted-foreground)',
                                fontSize: '13px', fontWeight: isActive ? 500 : 400,
                                cursor: 'pointer', transition: 'all 0.15s ease',
                                boxShadow: isActive ? '0 1px 4px rgba(0,0,0,0.2)' : 'none',
                            }}
                        >
                            <Icon size={14} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {activeTab === 'search' ? (
                /* Search My Leads tab */
                <div>
                    <div style={{ marginBottom: '16px' }}>
                        <div style={{ position: 'relative', maxWidth: '500px' }}>
                            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)' }} />
                            <input className="input" style={{ paddingLeft: '36px' }} placeholder="Search leads by username, name, bio, country..." />
                        </div>
                    </div>
                    <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '12px' }}>
                        <Search size={36} style={{ color: 'var(--muted-foreground)' }} />
                        <p style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>
                            Type a search query to filter your existing leads
                        </p>
                        <Link href="/leads" className="btn btn-secondary" style={{ textDecoration: 'none', marginTop: '8px' }}>
                            Or go to Leads Table <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            ) : (
                /* Find New Leads tab */
                <div>
                    <p style={{ fontSize: '14px', color: 'var(--muted-foreground)', marginBottom: '20px' }}>
                        Choose a discovery method to find new Instagram leads.
                        {!hasConnectedAccounts && ' Connect your Instagram account in Settings first.'}
                    </p>

                    {/* Method Selection Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
                        {discoveryMethods.map((method) => {
                            const Icon = method.icon;
                            const isSelected = selectedMethod === method.id;
                            return (
                                <div
                                    key={method.id}
                                    className="card"
                                    onClick={() => {
                                        setSelectedMethod(isSelected ? null : method.id);
                                        setResults(null);
                                        setSummary(null);
                                    }}
                                    style={{
                                        cursor: hasConnectedAccounts ? 'pointer' : 'not-allowed',
                                        opacity: hasConnectedAccounts ? 1 : 0.5,
                                        transition: 'border-color 0.15s, transform 0.15s',
                                        borderColor: isSelected ? method.color : 'var(--border)',
                                        transform: isSelected ? 'translateY(-2px)' : 'translateY(0)',
                                        boxShadow: isSelected ? `0 4px 12px ${method.color}30` : 'none',
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!isSelected) {
                                            (e.currentTarget as HTMLElement).style.borderColor = method.color;
                                            (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!isSelected) {
                                            (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                                            (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                                        }
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                        <div style={{
                                            width: '40px', height: '40px', borderRadius: '10px',
                                            background: `${method.color}15`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        }}>
                                            <Icon size={20} style={{ color: method.color }} />
                                        </div>
                                        <h3 style={{ fontSize: '15px', fontWeight: 600 }}>{method.title}</h3>
                                    </div>
                                    <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', lineHeight: '1.5', marginBottom: '12px' }}>
                                        {method.description}
                                    </p>
                                    <div style={{ fontSize: '12px', color: 'var(--muted-foreground)', padding: '8px 10px', background: 'var(--secondary)', borderRadius: '6px' }}>
                                        {method.placeholder}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Search Input (appears when a method is selected) */}
                    {selectedMethod && hasConnectedAccounts && (
                        <div className="card" style={{ marginTop: '20px', padding: '20px' }}>
                            <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>
                                {discoveryMethods.find(m => m.id === selectedMethod)?.title} Search
                            </h3>
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                                <div style={{ flex: 1, minWidth: '200px' }}>
                                    <label style={{ fontSize: '12px', color: 'var(--muted-foreground)', marginBottom: '6px', display: 'block' }}>
                                        Search Query
                                    </label>
                                    <input
                                        className="input"
                                        placeholder={discoveryMethods.find(m => m.id === selectedMethod)?.placeholder}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleRunDiscovery()}
                                        disabled={discovery.isPending}
                                    />
                                </div>
                                <div style={{ width: '120px' }}>
                                    <label style={{ fontSize: '12px', color: 'var(--muted-foreground)', marginBottom: '6px', display: 'block' }}>
                                        Max Results
                                    </label>
                                    <input
                                        className="input"
                                        type="number"
                                        min={1}
                                        max={100}
                                        value={maxResults}
                                        onChange={(e) => setMaxResults(Number(e.target.value))}
                                        disabled={discovery.isPending}
                                    />
                                </div>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleRunDiscovery}
                                    disabled={discovery.isPending || !searchQuery.trim()}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        padding: '10px 20px', whiteSpace: 'nowrap',
                                    }}
                                >
                                    {discovery.isPending ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                                            Searching...
                                        </>
                                    ) : (
                                        <>
                                            <Search size={16} />
                                            Start Discovery
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Progress / loading state */}
                            {discovery.isPending && (
                                <div style={{
                                    marginTop: '16px', padding: '16px', borderRadius: '8px',
                                    background: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '12px',
                                }}>
                                    <Loader2 size={20} style={{ color: 'var(--primary)', animation: 'spin 1s linear infinite' }} />
                                    <div>
                                        <p style={{ fontSize: '14px', fontWeight: 500 }}>Searching Instagram...</p>
                                        <p style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>
                                            This may take 30–90 seconds depending on the number of results. Logging in and scanning posts...
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Error */}
                            {discovery.isError && (
                                <div style={{
                                    marginTop: '16px', padding: '16px', borderRadius: '8px',
                                    background: '#ef444415', border: '1px solid #ef444440',
                                    display: 'flex', alignItems: 'center', gap: '12px',
                                }}>
                                    <AlertCircle size={20} style={{ color: '#ef4444' }} />
                                    <div>
                                        <p style={{ fontSize: '14px', fontWeight: 500, color: '#ef4444' }}>Discovery Failed</p>
                                        <p style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>
                                            {(discovery.error as any)?.response?.data?.detail || 'An unexpected error occurred. Check your Instagram account credentials and try again.'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Summary banner */}
                    {summary && (
                        <div className="card" style={{
                            marginTop: '16px', padding: '16px',
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            background: '#22c55e10', borderColor: '#22c55e40',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <CheckCircle size={20} style={{ color: '#22c55e' }} />
                                <div>
                                    <p style={{ fontSize: '14px', fontWeight: 600 }}>
                                        Discovery Complete!
                                    </p>
                                    <p style={{ fontSize: '13px', color: 'var(--muted-foreground)' }}>
                                        Found <strong>{summary.found}</strong> profiles —
                                        <strong> {summary.new_count}</strong> new leads,
                                        <strong> {summary.updated}</strong> updated
                                    </p>
                                </div>
                            </div>
                            <Link href="/leads" className="btn btn-primary" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                View in Leads <ExternalLink size={14} />
                            </Link>
                        </div>
                    )}

                    {/* Results grid */}
                    {results && results.length > 0 && (
                        <DiscoveryResults results={results} onClose={() => { setResults(null); setSummary(null); }} />
                    )}

                    {/* Footer status */}
                    {!selectedMethod && (
                        hasConnectedAccounts ? (
                            <div className="card" style={{ marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <CheckCircle size={20} style={{ color: '#22c55e' }} />
                                    <div>
                                        <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>Instagram Connected</h3>
                                        <p style={{ fontSize: '13px', color: 'var(--muted-foreground)' }}>
                                            You have {igAccounts!.length} account{igAccounts!.length > 1 ? 's' : ''} connected. Select a method above to get started.
                                        </p>
                                    </div>
                                </div>
                                <Link href="/settings" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
                                    Manage Accounts
                                </Link>
                            </div>
                        ) : (
                            <div className="card" style={{ marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>Connect Instagram to start</h3>
                                    <p style={{ fontSize: '13px', color: 'var(--muted-foreground)' }}>
                                        Discovery features require an Instagram account connection.
                                    </p>
                                </div>
                                <Link href="/settings" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                                    Go to Settings
                                </Link>
                            </div>
                        )
                    )}
                </div>
            )}

            <style jsx>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
