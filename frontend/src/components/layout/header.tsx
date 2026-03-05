'use client';

import { useAuthStore } from '@/stores/auth-store';
import { Bell, Search, Sun, Moon, LogOut, User } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
    const { user, logout } = useAuthStore();
    const [isDark, setIsDark] = useState(true);
    const [showUserMenu, setShowUserMenu] = useState(false);

    const toggleTheme = () => {
        const newMode = !isDark;
        setIsDark(newMode);
        document.documentElement.setAttribute('data-theme', newMode ? 'dark' : 'light');
    };

    const handleLogout = async () => {
        await logout();
        window.location.href = '/login';
    };

    return (
        <header
            style={{
                height: '56px',
                borderBottom: '1px solid var(--border)',
                background: 'var(--card)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 24px',
                position: 'sticky',
                top: 0,
                zIndex: 30,
                backdropFilter: 'blur(12px)',
            }}
        >
            {/* Search Bar */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 12px',
                    background: 'var(--secondary)',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    maxWidth: '400px',
                    width: '100%',
                    cursor: 'pointer',
                }}
            >
                <Search size={16} style={{ color: 'var(--muted-foreground)' }} />
                <span style={{ color: 'var(--muted-foreground)', fontSize: '13px' }}>
                    Search leads...
                </span>
                <kbd
                    style={{
                        marginLeft: 'auto',
                        padding: '2px 6px',
                        background: 'var(--muted)',
                        borderRadius: '4px',
                        fontSize: '11px',
                        color: 'var(--muted-foreground)',
                        border: '1px solid var(--border)',
                    }}
                >
                    ⌘K
                </kbd>
            </div>

            {/* Right Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="btn-ghost"
                    style={{
                        padding: '8px',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                {/* Notifications */}
                <button
                    className="btn-ghost"
                    style={{
                        padding: '8px',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        position: 'relative',
                    }}
                >
                    <Bell size={18} />
                    <div
                        style={{
                            position: 'absolute',
                            top: '6px',
                            right: '6px',
                            width: '7px',
                            height: '7px',
                            background: '#ef4444',
                            borderRadius: '50%',
                            border: '2px solid var(--card)',
                        }}
                    />
                </button>

                {/* User Menu */}
                <div style={{ position: 'relative', marginLeft: '8px' }}>
                    <button
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '4px 8px',
                            borderRadius: '8px',
                            border: 'none',
                            background: 'transparent',
                            cursor: 'pointer',
                            color: 'var(--foreground)',
                        }}
                    >
                        <div
                            style={{
                                width: '30px',
                                height: '30px',
                                borderRadius: '8px',
                                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '13px',
                                fontWeight: 600,
                                color: 'white',
                            }}
                        >
                            {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <span style={{ fontSize: '13px', fontWeight: 500 }}>
                            {user?.full_name || 'User'}
                        </span>
                    </button>

                    {showUserMenu && (
                        <div
                            className="fade-in"
                            style={{
                                position: 'absolute',
                                right: 0,
                                top: '42px',
                                width: '200px',
                                background: 'var(--card)',
                                border: '1px solid var(--border)',
                                borderRadius: '10px',
                                padding: '4px',
                                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)',
                                zIndex: 50,
                            }}
                        >
                            <div
                                style={{
                                    padding: '8px 12px',
                                    borderBottom: '1px solid var(--border)',
                                    marginBottom: '4px',
                                }}
                            >
                                <div style={{ fontSize: '13px', fontWeight: 500 }}>{user?.full_name}</div>
                                <div style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>
                                    {user?.email}
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    width: '100%',
                                    padding: '8px 12px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'var(--destructive)',
                                    fontSize: '13px',
                                    cursor: 'pointer',
                                }}
                                onMouseEnter={(e) => {
                                    (e.currentTarget as HTMLElement).style.background = 'var(--secondary)';
                                }}
                                onMouseLeave={(e) => {
                                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                                }}
                            >
                                <LogOut size={16} />
                                Sign out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
