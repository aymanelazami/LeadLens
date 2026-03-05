'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth-store';
import { Aperture, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
    const router = useRouter();
    const { login } = useAuthStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await login(email, password);
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.detail || err.response?.data?.error || 'Invalid email or password');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--background)',
                padding: '20px',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Background gradient orbs */}
            <div
                style={{
                    position: 'absolute',
                    top: '-20%',
                    left: '-10%',
                    width: '600px',
                    height: '600px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, transparent 70%)',
                    pointerEvents: 'none',
                }}
            />
            <div
                style={{
                    position: 'absolute',
                    bottom: '-20%',
                    right: '-10%',
                    width: '500px',
                    height: '500px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(139, 92, 246, 0.06) 0%, transparent 70%)',
                    pointerEvents: 'none',
                }}
            />

            <div
                className="fade-in"
                style={{
                    width: '100%',
                    maxWidth: '420px',
                    position: 'relative',
                    zIndex: 1,
                }}
            >
                {/* Logo */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                        marginBottom: '40px',
                    }}
                >
                    <div
                        style={{
                            width: '42px',
                            height: '42px',
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 0 30px rgba(99, 102, 241, 0.3)',
                        }}
                    >
                        <Aperture size={22} color="white" />
                    </div>
                    <span
                        style={{
                            fontSize: '24px',
                            fontWeight: 700,
                            letterSpacing: '-0.025em',
                            background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        LeadLens
                    </span>
                </div>

                {/* Card */}
                <div
                    style={{
                        background: 'var(--card)',
                        border: '1px solid var(--border)',
                        borderRadius: '16px',
                        padding: '32px',
                        boxShadow: '0 8px 40px rgba(0, 0, 0, 0.2)',
                    }}
                >
                    <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                        <h1
                            style={{
                                fontSize: '22px',
                                fontWeight: 600,
                                marginBottom: '8px',
                            }}
                        >
                            Welcome back
                        </h1>
                        <p style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>
                            Sign in to your LeadLens account
                        </p>
                    </div>

                    {error && (
                        <div
                            style={{
                                padding: '10px 14px',
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                borderRadius: '8px',
                                color: '#ef4444',
                                fontSize: '13px',
                                marginBottom: '20px',
                            }}
                        >
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label
                                style={{
                                    display: 'block',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    marginBottom: '6px',
                                    color: 'var(--muted-foreground)',
                                }}
                            >
                                Email address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                                className="input"
                                id="login-email"
                            />
                        </div>

                        <div>
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginBottom: '6px',
                                }}
                            >
                                <label
                                    style={{
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        color: 'var(--muted-foreground)',
                                    }}
                                >
                                    Password
                                </label>
                                <Link
                                    href="/forgot-password"
                                    style={{
                                        fontSize: '12px',
                                        color: 'var(--primary)',
                                        textDecoration: 'none',
                                    }}
                                >
                                    Forgot password?
                                </Link>
                            </div>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required
                                    className="input"
                                    style={{ paddingRight: '40px' }}
                                    id="login-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute',
                                        right: '10px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: 'var(--muted-foreground)',
                                        padding: '4px',
                                    }}
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn btn-primary"
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '14px',
                                fontWeight: 600,
                                marginTop: '4px',
                                opacity: isLoading ? 0.7 : 1,
                            }}
                            id="login-submit"
                        >
                            {isLoading ? (
                                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                            ) : (
                                <>
                                    Sign in
                                    <ArrowRight size={16} />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <p
                    style={{
                        textAlign: 'center',
                        fontSize: '13px',
                        color: 'var(--muted-foreground)',
                        marginTop: '20px',
                    }}
                >
                    Don&apos;t have an account?{' '}
                    <Link
                        href="/register"
                        style={{
                            color: 'var(--primary)',
                            textDecoration: 'none',
                            fontWeight: 500,
                        }}
                    >
                        Create account
                    </Link>
                </p>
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
