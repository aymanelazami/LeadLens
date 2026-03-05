'use client';

import { useState, useMemo, useCallback } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    type ColumnDef,
    type SortingState,
} from '@tanstack/react-table';
import {
    Users, Plus, Search, X, ChevronLeft, ChevronRight,
    ArrowUpDown, ArrowUp, ArrowDown, Eye, Trash2,
    Mail, Phone, Globe, ExternalLink, Loader2,
} from 'lucide-react';
import { useLeads, useLead, useCreateLead, useDeleteLead, useUpdateLead, type LeadTableRow, type LeadDetail } from '@/lib/hooks';

// ---- Score Badge ----
function ScoreBadge({ score }: { score: number }) {
    let cls = 'badge-cold';
    if (score >= 80) cls = 'badge-hot';
    else if (score >= 50) cls = 'badge-warm';
    else if (score >= 20) cls = 'badge-cool';
    return <span className={`badge ${cls}`}>{score}</span>;
}

// ---- Status Badge ----
const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
    new: { bg: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' },
    contacted: { bg: 'rgba(234, 179, 8, 0.1)', color: '#eab308' },
    responded: { bg: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' },
    converted: { bg: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' },
    lost: { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' },
};

function StatusBadge({ status }: { status: string }) {
    const s = STATUS_COLORS[status] || STATUS_COLORS.new;
    return (
        <span
            style={{
                display: 'inline-flex', padding: '2px 10px', borderRadius: '9999px',
                fontSize: '12px', fontWeight: 500, background: s.bg, color: s.color,
                border: `1px solid ${s.color}20`, textTransform: 'capitalize',
            }}
        >
            {status}
        </span>
    );
}

// ---- Add Lead Modal ----
function AddLeadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
    const createLead = useCreateLead();
    const [form, setForm] = useState({
        username: '', full_name: '', instagram_user_id: '',
        follower_count: '', email_from_bio: '', phone_from_bio: '',
        country: '', content_niche: '', bio: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const data: Record<string, unknown> = {
            username: form.username,
            instagram_user_id: parseInt(form.instagram_user_id) || Math.floor(Math.random() * 9999999999),
        };
        if (form.full_name) data.full_name = form.full_name;
        if (form.follower_count) data.follower_count = parseInt(form.follower_count);
        if (form.email_from_bio) data.email_from_bio = form.email_from_bio;
        if (form.phone_from_bio) data.phone_from_bio = form.phone_from_bio;
        if (form.country) data.country = form.country;
        if (form.content_niche) data.content_niche = form.content_niche;
        if (form.bio) data.bio = form.bio;
        try {
            await createLead.mutateAsync(data);
            setForm({ username: '', full_name: '', instagram_user_id: '', follower_count: '', email_from_bio: '', phone_from_bio: '', country: '', content_niche: '', bio: '' });
            onClose();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to create lead');
        }
    };

    if (!open) return null;

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} onClick={onClose} />
            <div className="card fade-in" style={{ position: 'relative', width: '100%', maxWidth: '520px', maxHeight: '85vh', overflow: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Add Lead</h2>
                    <button className="btn-ghost" onClick={onClose} style={{ padding: '6px', borderRadius: '6px', border: 'none', cursor: 'pointer', background: 'transparent', color: 'var(--muted-foreground)' }}>
                        <X size={18} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Username *</label>
                            <input className="input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="johndoe" required />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Full Name</label>
                            <input className="input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="John Doe" />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Instagram User ID</label>
                            <input className="input" value={form.instagram_user_id} onChange={(e) => setForm({ ...form, instagram_user_id: e.target.value })} placeholder="Auto-generated if blank" />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Followers</label>
                            <input className="input" type="number" value={form.follower_count} onChange={(e) => setForm({ ...form, follower_count: e.target.value })} placeholder="1000" />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Email</label>
                            <input className="input" type="email" value={form.email_from_bio} onChange={(e) => setForm({ ...form, email_from_bio: e.target.value })} placeholder="john@example.com" />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Phone</label>
                            <input className="input" value={form.phone_from_bio} onChange={(e) => setForm({ ...form, phone_from_bio: e.target.value })} placeholder="+1234567890" />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Country</label>
                            <input className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="United States" />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Niche</label>
                            <input className="input" value={form.content_niche} onChange={(e) => setForm({ ...form, content_niche: e.target.value })} placeholder="Fitness & Health" />
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Bio</label>
                        <textarea className="input" rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Profile bio text..." style={{ resize: 'vertical' }} />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '4px' }} disabled={createLead.isPending}>
                        {createLead.isPending ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <><Plus size={16} /> Add Lead</>}
                    </button>
                </form>
            </div>
        </div>
    );
}

// ---- Lead Detail Slide-over ----
function LeadSlideOver({ leadId, onClose }: { leadId: string; onClose: () => void }) {
    const { data, isLoading } = useLead(leadId);
    const lead = data?.data;
    const updateLead = useUpdateLead();

    const handleStatusChange = async (newStatus: string) => {
        await updateLead.mutateAsync({ id: leadId, data: { lead_status: newStatus } });
    };

    return (
        <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: '480px', zIndex: 90, display: 'flex' }}>
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)' }} onClick={onClose} />
            <div className="slide-in" style={{ position: 'relative', marginLeft: 'auto', width: '480px', background: 'var(--card)', borderLeft: '1px solid var(--border)', height: '100%', overflowY: 'auto', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Lead Detail</h2>
                    <button className="btn-ghost" onClick={onClose} style={{ padding: '6px', borderRadius: '6px', border: 'none', cursor: 'pointer', background: 'transparent', color: 'var(--muted-foreground)' }}>
                        <X size={18} />
                    </button>
                </div>

                {isLoading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
                        <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--primary)' }} />
                    </div>
                ) : lead ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        {/* Header */}
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                            <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 700, color: 'white' }}>
                                {lead.username?.charAt(0)?.toUpperCase()}
                            </div>
                            <div>
                                <div style={{ fontSize: '18px', fontWeight: 600 }}>{lead.full_name || lead.username}</div>
                                <div style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>@{lead.username}</div>
                                <div style={{ marginTop: '6px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <ScoreBadge score={lead.lead_score} />
                                    <StatusBadge status={lead.lead_status} />
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <a href={`https://instagram.com/${lead.username}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '12px' }}>
                                <ExternalLink size={14} /> Open Instagram
                            </a>
                            <select
                                className="input"
                                value={lead.lead_status}
                                onChange={(e) => handleStatusChange(e.target.value)}
                                style={{ width: 'auto', fontSize: '12px', padding: '6px 10px' }}
                            >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="responded">Responded</option>
                                <option value="converted">Converted</option>
                                <option value="lost">Lost</option>
                            </select>
                        </div>

                        {/* Contact Info */}
                        <div className="card" style={{ padding: '16px' }}>
                            <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Contact Information</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {lead.email_from_bio && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
                                        <Mail size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                                        <span>{lead.email_from_bio}</span>
                                    </div>
                                )}
                                {lead.phone_from_bio && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
                                        <Phone size={14} style={{ color: 'var(--success)', flexShrink: 0 }} />
                                        <span>{lead.phone_from_bio}</span>
                                    </div>
                                )}
                                {lead.external_url && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
                                        <Globe size={14} style={{ color: 'var(--info)', flexShrink: 0 }} />
                                        <a href={lead.external_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--info)' }}>{lead.external_url}</a>
                                    </div>
                                )}
                                {!lead.email_from_bio && !lead.phone_from_bio && !lead.external_url && (
                                    <p style={{ fontSize: '13px', color: 'var(--muted-foreground)' }}>No contact information available</p>
                                )}
                            </div>
                        </div>

                        {/* Metrics */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                            {[
                                { label: 'Followers', value: lead.follower_count?.toLocaleString() || '—' },
                                { label: 'Following', value: lead.following_count?.toLocaleString() || '—' },
                                { label: 'Posts', value: lead.media_count?.toLocaleString() || '—' },
                            ].map((m) => (
                                <div key={m.label} className="card" style={{ padding: '12px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '18px', fontWeight: 700 }}>{m.value}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--muted-foreground)', marginTop: '2px' }}>{m.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Bio */}
                        {lead.bio && (
                            <div className="card" style={{ padding: '16px' }}>
                                <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Bio</h3>
                                <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{lead.bio}</p>
                            </div>
                        )}

                        {/* Details */}
                        <div className="card" style={{ padding: '16px' }}>
                            <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Details</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' }}>
                                <div><span style={{ color: 'var(--muted-foreground)' }}>Country:</span> <span>{lead.country || '—'}</span></div>
                                <div><span style={{ color: 'var(--muted-foreground)' }}>City:</span> <span>{lead.city || '—'}</span></div>
                                <div><span style={{ color: 'var(--muted-foreground)' }}>Niche:</span> <span>{lead.content_niche || '—'}</span></div>
                                <div><span style={{ color: 'var(--muted-foreground)' }}>Category:</span> <span>{lead.account_category || '—'}</span></div>
                                <div><span style={{ color: 'var(--muted-foreground)' }}>Language:</span> <span>{lead.bio_language || '—'}</span></div>
                                <div><span style={{ color: 'var(--muted-foreground)' }}>Data Source:</span> <span>{lead.data_source || '—'}</span></div>
                                <div><span style={{ color: 'var(--muted-foreground)' }}>Engagement:</span> <span>{lead.engagement_rate ? `${lead.engagement_rate}%` : '—'}</span></div>
                                <div><span style={{ color: 'var(--muted-foreground)' }}>Completeness:</span> <span>{lead.data_completeness}%</span></div>
                            </div>
                        </div>

                        {/* Tags */}
                        {lead.tags && lead.tags.length > 0 && (
                            <div>
                                <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Tags</h3>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                    {lead.tags.map((tag) => (
                                        <span key={tag.id} style={{ display: 'inline-flex', padding: '2px 10px', borderRadius: '9999px', fontSize: '12px', fontWeight: 500, background: `${tag.color}15`, color: tag.color, border: `1px solid ${tag.color}30` }}>
                                            {tag.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <p style={{ color: 'var(--muted-foreground)' }}>Lead not found</p>
                )}
            </div>
        </div>
    );
}

// ---- Main Page ----
export default function LeadsPage() {
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(25);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [sortBy, setSortBy] = useState('created_at');
    const [sortOrder, setSortOrder] = useState('desc');
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

    const { data, isLoading, isFetching } = useLeads({
        page,
        per_page: perPage,
        search: search || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
    });

    const deleteLead = useDeleteLead();

    const handleSearch = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        setSearch(searchInput);
        setPage(1);
    }, [searchInput]);

    const handleSort = useCallback((column: string) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(column);
            setSortOrder('desc');
        }
        setPage(1);
    }, [sortBy, sortOrder]);

    const handleDelete = async (id: string, username: string) => {
        if (confirm(`Delete lead @${username}?`)) {
            await deleteLead.mutateAsync(id);
        }
    };

    const leads = data?.data || [];
    const totalLeads = data?.total || 0;
    const totalPages = data?.pages || 1;

    const SortIcon = ({ column }: { column: string }) => {
        if (sortBy !== column) return <ArrowUpDown size={12} style={{ opacity: 0.3 }} />;
        return sortOrder === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
    };

    const columns = [
        { key: 'username', label: 'Username', sortable: true },
        { key: 'full_name', label: 'Full Name', sortable: true },
        { key: 'follower_count', label: 'Followers', sortable: true },
        { key: 'email_from_bio', label: 'Email', sortable: false },
        { key: 'country', label: 'Country', sortable: true },
        { key: 'content_niche', label: 'Niche', sortable: true },
        { key: 'lead_score', label: 'Score', sortable: true },
        { key: 'lead_status', label: 'Status', sortable: true },
        { key: 'created_at', label: 'Added', sortable: true },
    ];

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '4px' }}>Leads</h1>
                    <p style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>
                        {totalLeads > 0 ? `${totalLeads.toLocaleString()} leads in your database` : 'Manage and organize your Instagram leads'}
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                    <Plus size={16} /> Add Lead
                </button>
            </div>

            {/* Search Bar */}
            <div style={{ marginBottom: '16px' }}>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
                        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)' }} />
                        <input
                            className="input"
                            style={{ paddingLeft: '36px' }}
                            placeholder="Search leads by username, name, bio..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn btn-secondary">Search</button>
                    {search && (
                        <button type="button" className="btn btn-ghost" onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}>
                            <X size={14} /> Clear
                        </button>
                    )}
                </form>
            </div>

            {/* Table or Empty State */}
            {isLoading ? (
                <div className="card" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
                    <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: 'var(--primary)' }} />
                </div>
            ) : leads.length === 0 ? (
                <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '16px' }}>
                    <Users size={48} style={{ color: 'var(--muted-foreground)' }} />
                    <h3 style={{ fontSize: '18px', fontWeight: 500 }}>
                        {search ? 'No leads match your search' : 'No leads yet'}
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--muted-foreground)', textAlign: 'center', maxWidth: '400px' }}>
                        {search ? 'Try a different search term or clear filters.' : 'Click "Add Lead" to create your first lead manually.'}
                    </p>
                    {!search && (
                        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                            <Plus size={16} /> Add Lead
                        </button>
                    )}
                </div>
            ) : (
                <>
                    {/* Data Table */}
                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                        {columns.map((col) => (
                                            <th
                                                key={col.key}
                                                onClick={col.sortable ? () => handleSort(col.key) : undefined}
                                                style={{
                                                    padding: '12px 16px', textAlign: 'left', fontWeight: 500,
                                                    color: 'var(--muted-foreground)', fontSize: '12px',
                                                    textTransform: 'uppercase', letterSpacing: '0.05em',
                                                    cursor: col.sortable ? 'pointer' : 'default',
                                                    userSelect: 'none', whiteSpace: 'nowrap',
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    {col.label}
                                                    {col.sortable && <SortIcon column={col.key} />}
                                                </div>
                                            </th>
                                        ))}
                                        <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500, color: 'var(--muted-foreground)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {leads.map((lead) => (
                                        <tr
                                            key={lead.id}
                                            onClick={() => setSelectedLeadId(lead.id)}
                                            style={{
                                                borderBottom: '1px solid var(--border)',
                                                cursor: 'pointer',
                                                transition: 'background 0.1s',
                                            }}
                                            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--secondary)'; }}
                                            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                                        >
                                            <td style={{ padding: '12px 16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600, color: 'white', flexShrink: 0 }}>
                                                        {lead.username?.charAt(0)?.toUpperCase()}
                                                    </div>
                                                    <span style={{ fontWeight: 500 }}>@{lead.username}</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: '12px 16px', color: lead.full_name ? 'var(--foreground)' : 'var(--muted-foreground)' }}>
                                                {lead.full_name || '—'}
                                            </td>
                                            <td style={{ padding: '12px 16px' }}>
                                                {lead.follower_count?.toLocaleString() || '—'}
                                            </td>
                                            <td style={{ padding: '12px 16px' }}>
                                                {lead.email_from_bio ? (
                                                    <Mail size={14} style={{ color: 'var(--success)' }} />
                                                ) : (
                                                    <Mail size={14} style={{ color: 'var(--muted-foreground)', opacity: 0.3 }} />
                                                )}
                                            </td>
                                            <td style={{ padding: '12px 16px', color: lead.country ? 'var(--foreground)' : 'var(--muted-foreground)' }}>
                                                {lead.country || '—'}
                                            </td>
                                            <td style={{ padding: '12px 16px', color: lead.content_niche ? 'var(--foreground)' : 'var(--muted-foreground)' }}>
                                                {lead.content_niche || '—'}
                                            </td>
                                            <td style={{ padding: '12px 16px' }}>
                                                <ScoreBadge score={lead.lead_score} />
                                            </td>
                                            <td style={{ padding: '12px 16px' }}>
                                                <StatusBadge status={lead.lead_status} />
                                            </td>
                                            <td style={{ padding: '12px 16px', color: 'var(--muted-foreground)', whiteSpace: 'nowrap' }}>
                                                {new Date(lead.created_at).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '12px 16px', textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                                                <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                                                    <button
                                                        className="btn-ghost"
                                                        style={{ padding: '4px', borderRadius: '4px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--muted-foreground)' }}
                                                        onClick={() => setSelectedLeadId(lead.id)}
                                                        title="View details"
                                                    >
                                                        <Eye size={14} />
                                                    </button>
                                                    <button
                                                        className="btn-ghost"
                                                        style={{ padding: '4px', borderRadius: '4px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--destructive)' }}
                                                        onClick={() => handleDelete(lead.id, lead.username)}
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px', fontSize: '13px' }}>
                        <div style={{ color: 'var(--muted-foreground)' }}>
                            Showing {((page - 1) * perPage) + 1}–{Math.min(page * perPage, totalLeads)} of {totalLeads.toLocaleString()} leads
                            {isFetching && <Loader2 size={12} style={{ display: 'inline', marginLeft: '8px', animation: 'spin 1s linear infinite' }} />}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <select
                                className="input"
                                value={perPage}
                                onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
                                style={{ width: 'auto', padding: '4px 8px', fontSize: '12px' }}
                            >
                                <option value={25}>25 / page</option>
                                <option value={50}>50 / page</option>
                                <option value={100}>100 / page</option>
                            </select>
                            <button className="btn btn-secondary" style={{ padding: '6px 10px' }} disabled={page <= 1} onClick={() => setPage(page - 1)}>
                                <ChevronLeft size={14} />
                            </button>
                            <span>Page {page} of {totalPages}</span>
                            <button className="btn btn-secondary" style={{ padding: '6px 10px' }} disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                                <ChevronRight size={14} />
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* Modals */}
            <AddLeadModal open={showAddModal} onClose={() => setShowAddModal(false)} />
            {selectedLeadId && <LeadSlideOver leadId={selectedLeadId} onClose={() => setSelectedLeadId(null)} />}

            <style jsx>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
