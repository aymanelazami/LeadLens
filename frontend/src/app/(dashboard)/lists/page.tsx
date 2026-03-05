'use client';

import { useState } from 'react';
import { ListChecks, Plus, Trash2, X, Loader2 } from 'lucide-react';
import { useLists, useCreateList, useDeleteList, type LeadList } from '@/lib/hooks';

const PRESET_COLORS = ['#6366f1', '#8b5cf6', '#3b82f6', '#22c55e', '#eab308', '#f97316', '#ef4444', '#ec4899', '#14b8a6', '#06b6d4'];

function CreateListModal({ open, onClose }: { open: boolean; onClose: () => void }) {
    const createList = useCreateList();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [color, setColor] = useState('#6366f1');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createList.mutateAsync({ name, description: description || undefined, color });
            setName('');
            setDescription('');
            setColor('#6366f1');
            onClose();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to create list');
        }
    };

    if (!open) return null;

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} onClick={onClose} />
            <div className="card fade-in" style={{ position: 'relative', width: '100%', maxWidth: '440px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Create New List</h2>
                    <button className="btn-ghost" onClick={onClose} style={{ padding: '6px', borderRadius: '6px', border: 'none', cursor: 'pointer', background: 'transparent', color: 'var(--muted-foreground)' }}>
                        <X size={18} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Name *</label>
                        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. NYC Fitness Influencers" required />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '4px', color: 'var(--muted-foreground)' }}>Description</label>
                        <textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description..." style={{ resize: 'vertical' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '8px', color: 'var(--muted-foreground)' }}>Color</label>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {PRESET_COLORS.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setColor(c)}
                                    style={{
                                        width: '28px', height: '28px', borderRadius: '6px', background: c,
                                        border: color === c ? '2px solid white' : '2px solid transparent',
                                        cursor: 'pointer', transition: 'transform 0.1s',
                                        transform: color === c ? 'scale(1.15)' : 'scale(1)',
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '4px' }} disabled={createList.isPending}>
                        {createList.isPending ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <><Plus size={16} /> Create List</>}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default function ListsPage() {
    const { data, isLoading } = useLists();
    const deleteList = useDeleteList();
    const [showCreateModal, setShowCreateModal] = useState(false);

    const lists = data?.data || [];

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Delete list "${name}"? Leads in this list will not be deleted.`)) {
            await deleteList.mutateAsync(id);
        }
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '4px' }}>Lists</h1>
                    <p style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>
                        {lists.length > 0 ? `${lists.length} list${lists.length !== 1 ? 's' : ''} in your workspace` : 'Organize leads into custom segments'}
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                    <Plus size={16} /> New List
                </button>
            </div>

            {isLoading ? (
                <div className="card" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
                    <Loader2 size={28} style={{ animation: 'spin 1s linear infinite', color: 'var(--primary)' }} />
                </div>
            ) : lists.length === 0 ? (
                <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '16px' }}>
                    <ListChecks size={48} style={{ color: 'var(--muted-foreground)' }} />
                    <h3 style={{ fontSize: '18px', fontWeight: 500 }}>No lists yet</h3>
                    <p style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>
                        Create your first list to start organizing leads.
                    </p>
                    <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                        <Plus size={16} /> Create List
                    </button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                    {lists.map((list) => (
                        <div
                            key={list.id}
                            className="card"
                            style={{
                                padding: 0,
                                overflow: 'hidden',
                                cursor: 'pointer',
                                transition: 'border-color 0.15s ease, transform 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                                (e.currentTarget as HTMLElement).style.borderColor = list.color;
                                (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                            }}
                            onMouseLeave={(e) => {
                                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                            }}
                        >
                            {/* Color stripe */}
                            <div style={{ height: '4px', background: list.color }} />
                            <div style={{ padding: '20px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                    <div>
                                        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>{list.name}</h3>
                                        {list.description && (
                                            <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', lineHeight: '1.4' }}>
                                                {list.description.length > 80 ? list.description.slice(0, 80) + '...' : list.description}
                                            </p>
                                        )}
                                    </div>
                                    <button
                                        className="btn-ghost"
                                        style={{ padding: '4px', borderRadius: '4px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--muted-foreground)' }}
                                        onClick={(e) => { e.stopPropagation(); handleDelete(list.id, list.name); }}
                                        title="Delete list"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: list.color }} />
                                        <span style={{ fontSize: '13px', fontWeight: 500 }}>
                                            {list.lead_count} lead{list.lead_count !== 1 ? 's' : ''}
                                        </span>
                                    </div>
                                    <span style={{ fontSize: '11px', color: 'var(--muted-foreground)' }}>
                                        {new Date(list.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <CreateListModal open={showCreateModal} onClose={() => setShowCreateModal(false)} />

            <style jsx>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
