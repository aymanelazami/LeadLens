'use client';

import { Settings as SettingsIcon, User, Instagram, Key, Globe, Target, Database, Bell, Shield, Mail, Clock, Plus, Trash2, Loader2, KeyRound } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { useInstagramAccounts, useCreateInstagramAccount, useDeleteInstagramAccount } from '@/lib/hooks';

const tabs = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'instagram', label: 'Instagram Accounts', icon: Instagram },
    { id: 'apis', label: 'API Keys', icon: Key },
    { id: 'proxies', label: 'Proxies', icon: Globe },
    { id: 'scoring', label: 'Lead Scoring', icon: Target },
    { id: 'data', label: 'Data & Privacy', icon: Database },
    { id: 'notifications', label: 'Notifications', icon: Bell },
];

const TAB_DESCRIPTIONS: Record<string, { title: string; description: string; items: string[] }> = {
    instagram: {
        title: 'Instagram Accounts',
        description: 'Connect Instagram accounts for lead discovery. The system uses instagrapi to safely collect public data.',
        items: ['Add account (username + password)', 'Handle 2FA verification', 'Daily action limits per account', 'Account health monitoring'],
    },
    apis: {
        title: 'API Keys',
        description: 'Configure third-party APIs for lead enrichment and supplementary data collection.',
        items: ['Hunter.io — email finder', 'Snov.io — email enrichment', 'Apollo.io — contact data', 'RapidAPI — Instagram fallback'],
    },
    proxies: {
        title: 'Proxy Configuration',
        description: 'Set up proxy rotation to avoid rate limiting and IP blocks.',
        items: ['Add HTTP/HTTPS/SOCKS5 proxies', 'Bulk import from text', 'Health check monitoring', 'Rotation strategy (round-robin / random)'],
    },
    scoring: {
        title: 'Lead Scoring Rules',
        description: 'Customize how leads are scored. Changes trigger a background recalculation of all lead scores.',
        items: ['Has email: +20 pts', 'Has phone: +15 pts', 'Has website: +10 pts', 'Engagement rate > 3%: +15 pts', 'In target country: +10 pts', 'Business account: +5 pts'],
    },
    data: {
        title: 'Data & Privacy',
        description: 'Manage data retention, export your data, or delete your account.',
        items: ['Auto-delete leads older than N days', 'Export all data (GDPR)', 'Delete all leads', 'Audit log viewer'],
    },
    notifications: {
        title: 'Notifications',
        description: 'Configure when and how you receive alerts.',
        items: ['Job completed (in-app + email)', 'Job failed alerts', 'API budget threshold', 'Daily summary email'],
    },
};

function AccountTab() {
    const { user } = useAuthStore();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Profile Section */}
            <div>
                <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Profile</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                    <div style={{
                        width: '64px', height: '64px', borderRadius: '16px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '24px', fontWeight: 700, color: 'white',
                    }}>
                        {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div>
                        <div style={{ fontSize: '18px', fontWeight: 600 }}>{user?.full_name || 'Unknown'}</div>
                        <div style={{ fontSize: '13px', color: 'var(--muted-foreground)' }}>{user?.email}</div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div style={{ padding: '14px', background: 'var(--secondary)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <Shield size={14} style={{ color: 'var(--primary)' }} />
                            <span style={{ fontSize: '12px', color: 'var(--muted-foreground)', fontWeight: 500 }}>Role</span>
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: 500, textTransform: 'capitalize' }}>{user?.role || 'user'}</span>
                    </div>
                    <div style={{ padding: '14px', background: 'var(--secondary)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <Clock size={14} style={{ color: 'var(--info)' }} />
                            <span style={{ fontSize: '12px', color: 'var(--muted-foreground)', fontWeight: 500 }}>Timezone</span>
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: 500 }}>{user?.timezone || 'UTC'}</span>
                    </div>
                    <div style={{ padding: '14px', background: 'var(--secondary)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <Mail size={14} style={{ color: 'var(--success)' }} />
                            <span style={{ fontSize: '12px', color: 'var(--muted-foreground)', fontWeight: 500 }}>Email Verified</span>
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: 500 }}>{user?.email_verified ? 'Yes ✓' : 'No'}</span>
                    </div>
                    <div style={{ padding: '14px', background: 'var(--secondary)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <User size={14} style={{ color: '#eab308' }} />
                            <span style={{ fontSize: '12px', color: 'var(--muted-foreground)', fontWeight: 500 }}>Member Since</span>
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: 500 }}>
                            {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Danger Zone */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '24px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '8px', color: 'var(--destructive)' }}>Danger Zone</h3>
                <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', marginBottom: '12px' }}>
                    Permanently delete your account and all associated data. This action cannot be undone.
                </p>
                <button className="btn btn-danger" style={{ opacity: 0.8 }}>Delete My Account</button>
            </div>
        </div>
    );
}

function InstagramTab() {
    const { data: accounts = [], isLoading } = useInstagramAccounts();
    const createAccount = useCreateInstagramAccount();
    const deleteAccount = useDeleteInstagramAccount();

    const [isAdding, setIsAdding] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await createAccount.mutateAsync({ ig_username: username, ig_password: password });
            setUsername('');
            setPassword('');
            setIsAdding(false);
        } catch (err: any) {
            setError(err.response?.data?.detail || err.response?.data?.error || 'Failed to connect Instagram account.');
        }
    };

    const handleDelete = async (id: string, igUsername: string) => {
        if (confirm(`Are you sure you want to disconnect @${igUsername}?`)) {
            try {
                await deleteAccount.mutateAsync(id);
            } catch (err: any) {
                alert(err.response?.data?.detail || 'Failed to delete account.');
            }
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '4px' }}>Connected Accounts</h3>
                    <p style={{ fontSize: '13px', color: 'var(--muted-foreground)' }}>
                        These accounts are used to cleanly scrape leads from Instagram.
                    </p>
                </div>
                {!isAdding && (
                    <button className="btn btn-primary" onClick={() => setIsAdding(true)}>
                        <Plus size={16} /> Add Account
                    </button>
                )}
            </div>

            {isAdding && (
                <div style={{ background: 'var(--secondary)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                    <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Add New Instagram Account</h4>
                            {error && (
                                <div style={{ padding: '10px 12px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--destructive)', borderRadius: '6px', fontSize: '13px', marginBottom: '16px' }}>
                                    {error}
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '6px', color: 'var(--muted-foreground)' }}>Username</label>
                                    <div style={{ display: 'flex', alignItems: 'center', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: '6px', padding: '0 12px' }}>
                                        <span style={{ color: 'var(--muted-foreground)', fontSize: '14px', marginRight: '4px' }}>@</span>
                                        <input
                                            style={{ flex: 1, padding: '10px 0', background: 'transparent', border: 'none', outline: 'none', fontSize: '14px', color: 'var(--foreground)' }}
                                            placeholder="zuck"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '6px', color: 'var(--muted-foreground)' }}>Password</label>
                                    <div style={{ display: 'flex', alignItems: 'center', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: '6px', padding: '0 12px' }}>
                                        <KeyRound size={14} style={{ color: 'var(--muted-foreground)', marginRight: '8px' }} />
                                        <input
                                            type="password"
                                            style={{ flex: 1, padding: '10px 0', background: 'transparent', border: 'none', outline: 'none', fontSize: '14px', color: 'var(--foreground)' }}
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                            <p style={{ fontSize: '12px', color: 'var(--muted-foreground)', lineHeight: '1.5', marginTop: '-4px' }}>
                                <strong>Safety First:</strong> Passwords are encrypted horizontally prior to storage. It's recommended to use burner or aged accounts with Proxy Rotation enabled rather than your primary personal profile.
                            </p>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button type="button" className="btn-ghost" onClick={() => { setIsAdding(false); setError(''); }} style={{ padding: '8px 16px', fontSize: '13px' }}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={createAccount.isPending} style={{ padding: '8px 16px', fontSize: '13px' }}>
                                {createAccount.isPending ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : 'Connect Account'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {isLoading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
                    <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--primary)' }} />
                </div>
            ) : accounts.length === 0 && !isAdding ? (
                <div style={{ background: 'var(--secondary)', border: '1px dashed var(--border)', borderRadius: '12px', padding: '40px 20px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', padding: '12px', background: 'var(--background)', borderRadius: '50%', marginBottom: '16px' }}>
                        <Instagram size={24} style={{ color: 'var(--muted-foreground)' }} />
                    </div>
                    <h4 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '8px' }}>No accounts connected</h4>
                    <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', maxWidth: '300px', margin: '0 auto' }}>
                        Connect at least one Instagram account to enable lead discovery and extraction.
                    </p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
                    {accounts.map((acc: any) => (
                        <div key={acc.id} style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '10px', background: 'var(--secondary)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                        <Instagram size={20} />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '14px' }}>@{acc.ig_username}</div>
                                        <div style={{ fontSize: '12px', color: acc.status === 'ACTIVE' ? 'var(--success)' : 'var(--destructive)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: acc.status === 'ACTIVE' ? 'var(--success)' : 'var(--destructive)' }} />
                                            {acc.status}
                                        </div>
                                    </div>
                                </div>
                                <button className="btn-ghost" style={{ padding: '4px', color: 'var(--muted-foreground)' }} onClick={() => handleDelete(acc.id, acc.ig_username)}>
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            <div style={{ display: 'flex', gap: '24px', borderTop: '1px solid var(--border)', paddingTop: '12px', marginTop: '4px' }}>
                                <div>
                                    <div style={{ fontSize: '11px', color: 'var(--muted-foreground)', marginBottom: '4px' }}>Actions Today</div>
                                    <div style={{ fontSize: '14px', fontWeight: 600 }}>{acc.actions_today} <span style={{ fontSize: '12px', color: 'var(--muted-foreground)', fontWeight: 400 }}>/ {acc.daily_action_limit}</span></div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: 'var(--muted-foreground)', marginBottom: '4px' }}>Last Login</div>
                                    <div style={{ fontSize: '13px', fontWeight: 500 }}>
                                        {acc.last_login_at ? new Date(acc.last_login_at).toLocaleDateString() : 'Never'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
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

function PlaceholderTab({ tabId }: { tabId: string }) {
    const info = TAB_DESCRIPTIONS[tabId];
    if (!info) return <p style={{ color: 'var(--muted-foreground)' }}>Coming soon.</p>;

    return (
        <div>
            <p style={{ fontSize: '14px', color: 'var(--muted-foreground)', marginBottom: '20px', lineHeight: '1.6' }}>
                {info.description}
            </p>
            <div style={{ background: 'var(--secondary)', borderRadius: '10px', padding: '16px', border: '1px solid var(--border)' }}>
                <h4 style={{ fontSize: '13px', fontWeight: 600, marginBottom: '12px', color: 'var(--muted-foreground)' }}>Features coming in this section:</h4>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {info.items.map((item, i) => (
                        <li key={i} style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '2px', background: 'var(--primary)', flexShrink: 0 }} />
                            {item}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('account');

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '4px' }}>Settings</h1>
                <p style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>
                    Configure your account, integrations, and preferences
                </p>
            </div>

            <div style={{ display: 'flex', gap: '24px' }}>
                {/* Tabs sidebar */}
                <div style={{ width: '220px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px',
                                    borderRadius: '8px', border: 'none',
                                    background: isActive ? 'var(--secondary)' : 'transparent',
                                    color: isActive ? 'var(--foreground)' : 'var(--muted-foreground)',
                                    fontSize: '13px', fontWeight: isActive ? 500 : 400,
                                    cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s ease',
                                }}
                            >
                                <Icon size={16} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Tab content */}
                <div className="card" style={{ flex: 1, minHeight: '400px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
                        {tabs.find((t) => t.id === activeTab)?.label}
                    </h2>
                    {activeTab === 'account' ? <AccountTab /> : activeTab === 'instagram' ? <InstagramTab /> : <PlaceholderTab tabId={activeTab} />}
                </div>
            </div>
        </div>
    );
}
