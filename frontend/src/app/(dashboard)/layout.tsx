'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import Sidebar from '@/components/layout/sidebar';
import Header from '@/components/layout/header';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
    const [sidebarWidth, setSidebarWidth] = useState(240);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.replace('/login');
        }
    }, [isLoading, isAuthenticated, router]);

    // Listen for sidebar width changes
    useEffect(() => {
        const observer = new MutationObserver(() => {
            const sidebar = document.querySelector('aside');
            if (sidebar) {
                const width = parseInt(sidebar.style.width || '240');
                setSidebarWidth(width);
            }
        });

        const sidebar = document.querySelector('aside');
        if (sidebar) {
            observer.observe(sidebar, { attributes: true, attributeFilter: ['style'] });
        }

        return () => observer.disconnect();
    }, [isAuthenticated]);

    if (isLoading) {
        return (
            <div
                style={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--background)',
                }}
            >
                <div
                    style={{
                        width: '36px',
                        height: '36px',
                        border: '3px solid var(--border)',
                        borderTopColor: 'var(--primary)',
                        borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite',
                    }}
                />
                <style jsx>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar />
            <div
                style={{
                    flex: 1,
                    marginLeft: '240px',
                    transition: 'margin-left 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <Header />
                <main
                    style={{
                        flex: 1,
                        padding: '24px',
                        overflowY: 'auto',
                    }}
                >
                    {children}
                </main>
            </div>
        </div>
    );
}
