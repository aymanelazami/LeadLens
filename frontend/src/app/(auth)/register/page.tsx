'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth-store';
import { Aperture, Eye, EyeOff, ArrowRight, Loader2, Check } from 'lucide-react';

export default function RegisterPage() {
    const router = useRouter();
    const { register } = useAuthStore();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const passwordChecks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /\d/.test(password),
    };

    const allChecksPassed = Object.values(passwordChecks).every(Boolean);
    const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!allChecksPassed) {
            setError('Please meet all password requirements');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setIsLoading(true);

        try {
            await register(email, password, fullName);
            router.push('/dashboard');
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                err.response?.data?.error ||
                'Registration failed. Please try again.'
            );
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
                    top: '-15%',
                    right: '-5%',
                    width: '500px',
                    height: '500px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, transparent 70%)',
                    pointerEvents: 'none',
                }}
            />
            <div
                style={{
                    position: 'absolute',
                    bottom: '-15%',
                    left: '-5%',
                    width: '400px',
                    height: '400px',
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
                        marginBottom: '36px',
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
                    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <h1 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '8px' }}>
                            Create your account
                        </h1>
                        <p style={{ fontSize: '14px', color: 'var(--muted-foreground)' }}>
                            Start generating leads in minutes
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
                                marginBottom: '16px',
                            }}
                        >
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: 'var(--muted-foreground)' }}>
                                Full name
                            </label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="John Doe"
                                required
                                className="input"
                                id="register-name"
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: 'var(--muted-foreground)' }}>
                                Email address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                                className="input"
                                id="register-email"
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: 'var(--muted-foreground)' }}>
                                Password
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Create a strong password"
                                    required
                                    className="input"
                                    style={{ paddingRight: '40px' }}
                                    id="register-password"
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

                            {/* Password strength indicators */}
                            {password.length > 0 && (
                                <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    {[
                                        { check: passwordChecks.length, label: '8+ characters' },
                                        { check: passwordChecks.uppercase, label: 'Uppercase letter' },
                                        { check: passwordChecks.lowercase, label: 'Lowercase letter' },
                                        { check: passwordChecks.number, label: 'Number' },
                                    ].map(({ check, label }) => (
                                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Check
                                                size={12}
                                                style={{
                                                    color: check ? '#22c55e' : 'var(--muted-foreground)',
                                                    transition: 'color 0.15s ease',
                                                }}
                                            />
                                            <span
                                                style={{
                                                    fontSize: '12px',
                                                    color: check ? '#22c55e' : 'var(--muted-foreground)',
                                                    transition: 'color 0.15s ease',
                                                }}
                                            >
                                                {label}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: 'var(--muted-foreground)' }}>
                                Confirm password
                            </label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm your password"
                                required
                                className="input"
                                id="register-confirm-password"
                            />
                            {confirmPassword.length > 0 && !passwordsMatch && (
                                <p style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px' }}>
                                    Passwords do not match
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading || !allChecksPassed || !passwordsMatch}
                            className="btn btn-primary"
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '14px',
                                fontWeight: 600,
                                marginTop: '4px',
                                opacity: isLoading || !allChecksPassed || !passwordsMatch ? 0.5 : 1,
                                cursor: isLoading || !allChecksPassed || !passwordsMatch ? 'not-allowed' : 'pointer',
                            }}
                            id="register-submit"
                        >
                            {isLoading ? (
                                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                            ) : (
                                <>
                                    Create account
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
                    Already have an account?{' '}
                    <Link
                        href="/login"
                        style={{
                            color: 'var(--primary)',
                            textDecoration: 'none',
                            fontWeight: 500,
                        }}
                    >
                        Sign in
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
