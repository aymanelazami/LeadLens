'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
    LayoutDashboard,
    Search,
    Users,
    ListChecks,
    Download,
    Briefcase,
    Settings,
    ChevronLeft,
    ChevronRight,
    Aperture,
} from 'lucide-react';

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/discover', label: 'Discover', icon: Search },
    { href: '/leads', label: 'Leads', icon: Users },
    { href: '/lists', label: 'Lists', icon: ListChecks },
    { href: '/exports', label: 'Exports', icon: Download },
    { href: '/jobs', label: 'Jobs', icon: Briefcase },
    { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside
            style={{
                width: collapsed ? '68px' : '240px',
                minHeight: '100vh',
                background: 'var(--sidebar-bg)',
                borderRight: '1px solid var(--sidebar-border)',
                display: 'flex',
                flexDirection: 'column',
                transition: 'width 0.2s ease',
                position: 'fixed',
                left: 0,
                top: 0,
                bottom: 0,
                zIndex: 40,
            }}
        >
            {/* Logo */}
            <div
                style={{
                    padding: collapsed ? '20px 16px' : '20px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    borderBottom: '1px solid var(--sidebar-border)',
                }}
            >
                <div
                    style={{
                        width: '32px',
                        height: '32px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                    }}
                >
                    <Aperture size={18} color="white" />
                </div>
                {!collapsed && (
                    <span
                        style={{
                            fontSize: '18px',
                            fontWeight: 700,
                            letterSpacing: '-0.025em',
                            background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        LeadLens
                    </span>
                )}
            </div>

            {/* Navigation */}
            <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: collapsed ? '10px 14px' : '10px 12px',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: isActive ? 500 : 400,
                                color: isActive ? 'var(--foreground)' : 'var(--muted-foreground)',
                                background: isActive ? 'var(--sidebar-active)' : 'transparent',
                                textDecoration: 'none',
                                transition: 'all 0.15s ease',
                                position: 'relative',
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive) {
                                    (e.currentTarget as HTMLElement).style.background = 'var(--sidebar-hover)';
                                    (e.currentTarget as HTMLElement).style.color = 'var(--foreground)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive) {
                                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                                    (e.currentTarget as HTMLElement).style.color = 'var(--muted-foreground)';
                                }
                            }}
                        >
                            {isActive && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        left: '-8px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        width: '3px',
                                        height: '20px',
                                        background: 'var(--primary)',
                                        borderRadius: '0 3px 3px 0',
                                    }}
                                />
                            )}
                            <Icon size={20} style={{ flexShrink: 0 }} />
                            {!collapsed && <span>{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>

            {/* Collapse Button */}
            <div style={{ padding: '12px 8px', borderTop: '1px solid var(--sidebar-border)' }}>
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        gap: '12px',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        color: 'var(--muted-foreground)',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        width: '100%',
                        transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.background = 'var(--sidebar-hover)';
                    }}
                    onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.background = 'transparent';
                    }}
                >
                    {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    {!collapsed && <span>Collapse</span>}
                </button>
            </div>
        </aside>
    );
}
