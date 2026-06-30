import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Compass, AlertCircle, RefreshCw, Eye, EyeOff,
  Mail, KeyRound, ShieldCheck, ArrowLeft, CheckCircle2
} from 'lucide-react';
import { authAPI } from '../services/api';
import { setCredentials, setAuthLoading, setAuthError } from '../redux/authSlice';
import { RootState } from '../redux/store';

declare global {
  interface Window {
    google: any;
  }
}

type AuthStep = 'login' | 'forgot' | 'reset' | 'success';

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passFocused, setPassFocused] = useState(false);

  // Forgot / Reset password state
  const [authStep, setAuthStep] = useState<AuthStep>('login');
  const [fpEmail, setFpEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');

  // ─── Login ────────────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    dispatch(setAuthLoading(true));
    dispatch(setAuthError(null));
    try {
      const data = await authAPI.login({ email, password });
      if (data.success) {
        dispatch(setCredentials({ user: data.user, token: data.token }));
        navigate('/dashboard');
      } else {
        dispatch(setAuthError(data.message || 'Login failed'));
      }
    } catch (err: any) {
      dispatch(setAuthError(err.message || 'Failed to authenticate.'));
    } finally {
      dispatch(setAuthLoading(false));
    }
  };

  // ─── Google OAuth ──────────────────────────────────────────────────────────
  const handleGoogleCredentialResponse = async (response: any) => {
    const idToken = response.credential;
    dispatch(setAuthLoading(true));
    dispatch(setAuthError(null));
    try {
      const data = await authAPI.googleLogin({ token: idToken });
      if (data.success) {
        dispatch(setCredentials({ user: data.user, token: data.token }));
        navigate('/dashboard');
      } else {
        dispatch(setAuthError(data.message || 'Google login failed'));
      }
    } catch (err: any) {
      dispatch(setAuthError(err.message || 'Google authentication failed.'));
    } finally {
      dispatch(setAuthLoading(false));
    }
  };

  useEffect(() => {
    if (authStep !== 'login') return;
    const init = () => {
      try {
        if (window.google?.accounts?.id) {
          window.google.accounts.id.initialize({
            client_id: '832028381235-0q70a0i4gs799uu3ki1c3r48nal9htb6.apps.googleusercontent.com',
            callback: handleGoogleCredentialResponse,
          });
          window.google.accounts.id.renderButton(
            document.getElementById('google-signin-btn'),
            { theme: 'outline', size: 'large', width: 384, shape: 'rectangular' }
          );
        }
      } catch (err) {
        console.error('Google script initialization failed:', err);
      }
    };
    const timer = setTimeout(init, 300);
    return () => clearTimeout(timer);
  }, [authStep]);

  // ─── Forgot Password — Step 1: Send OTP ───────────────────────────────────
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fpEmail) return;
    dispatch(setAuthLoading(true));
    dispatch(setAuthError(null));
    setInfoMessage('');
    try {
      const data = await authAPI.forgotPassword(fpEmail);
      if (data.success) {
        setInfoMessage(`OTP sent to ${fpEmail}. Check your inbox.`);
        setAuthStep('reset');
      } else {
        dispatch(setAuthError(data.message || 'Failed to send OTP.'));
      }
    } catch (err: any) {
      dispatch(setAuthError(err.message || 'Failed to send OTP. Please try again.'));
    } finally {
      dispatch(setAuthLoading(false));
    }
  };

  // ─── Forgot Password — Step 2: Reset Password ─────────────────────────────
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || !newPassword || !confirmPassword) return;
    if (newPassword !== confirmPassword) {
      dispatch(setAuthError('Passwords do not match.'));
      return;
    }
    if (newPassword.length < 6) {
      dispatch(setAuthError('Password must be at least 6 characters.'));
      return;
    }
    dispatch(setAuthLoading(true));
    dispatch(setAuthError(null));
    try {
      const data = await authAPI.resetPassword({ email: fpEmail, otp, password: newPassword });
      if (data.success) {
        setAuthStep('success');
      } else {
        dispatch(setAuthError(data.message || 'Reset failed. Check OTP and try again.'));
      }
    } catch (err: any) {
      dispatch(setAuthError(err.message || 'Reset failed. Check your OTP and try again.'));
    } finally {
      dispatch(setAuthLoading(false));
    }
  };

  const goBackToLogin = () => {
    setAuthStep('login');
    setFpEmail('');
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setInfoMessage('');
    dispatch(setAuthError(null));
  };

  // ─── Shared UI helpers ────────────────────────────────────────────────────
  const ErrorBanner = () =>
    error ? (
      <div className="bg-red-500 bg-opacity-10 border border-red-500 border-opacity-20 text-red-200 text-xs px-4 py-3 rounded-xl flex items-start space-x-2">
        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
        <span>{error}</span>
      </div>
    ) : null;

  const InfoBanner = ({ msg }: { msg: string }) =>
    msg ? (
      <div className="bg-emerald-500 bg-opacity-10 border border-emerald-500 border-opacity-20 text-emerald-300 text-xs px-4 py-3 rounded-xl flex items-start space-x-2">
        <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
        <span>{msg}</span>
      </div>
    ) : null;

  const BackButton = ({ label = 'Back to Login' }: { label?: string }) => (
    <button
      type="button"
      onClick={goBackToLogin}
      className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-brand-400 transition mb-4"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center bg-slatebg px-6 py-12 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[20%] left-[20%] w-[350px] h-[350px] rounded-full bg-brand-500 opacity-5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[20%] w-[350px] h-[350px] rounded-full bg-accent-500 opacity-5 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 mb-4">
            <Compass className="h-10 w-10 text-brand-500 animate-spin-slow" />
            <span className="text-3xl font-extrabold font-heading text-white tracking-wide">
              AI <span className="text-brand-500">Traveler</span>
            </span>
          </Link>

          {authStep === 'login' && (
            <>
              <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
              <p className="text-slate-400 text-sm mt-1">Log in to manage your vacation itineraries.</p>
            </>
          )}
          {authStep === 'forgot' && (
            <>
              <h2 className="text-2xl font-bold text-white">Forgot Password</h2>
              <p className="text-slate-400 text-sm mt-1">We'll send a one-time OTP to your registered email.</p>
            </>
          )}
          {authStep === 'reset' && (
            <>
              <h2 className="text-2xl font-bold text-white">Reset Password</h2>
              <p className="text-slate-400 text-sm mt-1">Enter the OTP you received and set a new password.</p>
            </>
          )}
          {authStep === 'success' && (
            <>
              <h2 className="text-2xl font-bold text-white">Password Updated!</h2>
              <p className="text-slate-400 text-sm mt-1">Your password has been changed successfully.</p>
            </>
          )}
        </div>

        <div className="glass-panel p-8">

          {/* ── Step: Login ───────────────────────────────── */}
          {authStep === 'login' && (
            <form onSubmit={handleLogin} className="space-y-5">
              <ErrorBanner />

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Email Id"
                  className="w-full pl-4 pr-4 py-3 glass-input"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Password</label>
                  <button
                    type="button"
                    onClick={() => { setFpEmail(email); setAuthStep('forgot'); dispatch(setAuthError(null)); }}
                    className="text-xs text-brand-400 hover:underline hover:text-brand-500 transition"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setPassFocused(true)}
                    onBlur={() => setPassFocused(false)}
                    placeholder="Enter Password"
                    className="w-full pl-4 pr-12 py-3 glass-input"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-slate-500 hover:text-white transition"
                    title={showPassword ? 'Hide Password' : 'Show Password'}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 rounded-xl shadow-neon hover:shadow-lg transition flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <><RefreshCw className="h-4 w-4 animate-spin" /><span>Signing In...</span></>
                ) : (
                  <span>Sign In</span>
                )}
              </button>

              {/* Divider */}
              <div className="relative my-2 text-center">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slatebg-border" /></div>
                <span className="relative bg-slatebg-card px-3 text-xs text-slate-500 uppercase tracking-wider">Or continue with</span>
              </div>

              <div className="w-full flex justify-center">
                <div id="google-signin-btn" className="w-full flex justify-center" />
              </div>
            </form>
          )}

          {/* ── Step: Forgot — Enter Email ────────────────── */}
          {authStep === 'forgot' && (
            <form onSubmit={handleSendOtp} className="space-y-5">
              <BackButton />
              <ErrorBanner />

              <div className="flex items-center justify-center mb-2">
                <div className="p-4 rounded-full bg-brand-500 bg-opacity-10 border border-brand-500 border-opacity-20">
                  <Mail className="h-8 w-8 text-brand-400" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Registered Email</label>
                <input
                  type="email"
                  value={fpEmail}
                  onChange={(e) => setFpEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className="w-full px-4 py-3 glass-input"
                  required
                  autoFocus
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 rounded-xl shadow-neon hover:shadow-lg transition flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <><RefreshCw className="h-4 w-4 animate-spin" /><span>Sending OTP...</span></>
                ) : (
                  <><Mail className="h-4 w-4" /><span>Send OTP</span></>
                )}
              </button>
            </form>
          )}

          {/* ── Step: Reset — Enter OTP + New Password ───── */}
          {authStep === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <BackButton label="Back to Login" />
              <ErrorBanner />
              <InfoBanner msg={infoMessage} />

              <div className="flex items-center justify-center mb-2">
                <div className="p-4 rounded-full bg-accent-500 bg-opacity-10 border border-accent-500 border-opacity-20">
                  <KeyRound className="h-8 w-8 text-accent-400" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">OTP Code</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full px-4 py-3 glass-input tracking-[0.4em] text-center font-mono text-lg"
                  required
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full px-4 pr-12 py-3 glass-input"
                    required
                  />
                  <button type="button" onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-4 top-3.5 text-slate-500 hover:text-white transition">
                    {showNewPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-4 pr-12 py-3 glass-input"
                    required
                  />
                  <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-4 top-3.5 text-slate-500 hover:text-white transition">
                    {showConfirmPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {newPassword && confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-red-400 text-xs mt-1">Passwords do not match.</p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setAuthStep('forgot'); dispatch(setAuthError(null)); setInfoMessage(''); }}
                  className="flex-1 border border-slatebg-border text-slate-300 hover:text-white font-semibold py-3 rounded-xl transition text-sm"
                >
                  Resend OTP
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 rounded-xl shadow-neon transition flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <><RefreshCw className="h-4 w-4 animate-spin" /><span>Updating...</span></>
                  ) : (
                    <span>Reset Password</span>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* ── Step: Success ─────────────────────────────── */}
          {authStep === 'success' && (
            <div className="flex flex-col items-center space-y-6 py-4">
              <div className="p-5 rounded-full bg-emerald-500 bg-opacity-10 border border-emerald-500 border-opacity-20 animate-fade-in">
                <ShieldCheck className="h-14 w-14 text-emerald-400" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-white font-semibold text-lg">All done!</p>
                <p className="text-slate-400 text-sm">Your password has been reset. You can now sign in with your new password.</p>
              </div>
              <button
                onClick={goBackToLogin}
                className="w-full bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 rounded-xl shadow-neon hover:shadow-lg transition"
              >
                Back to Sign In
              </button>
            </div>
          )}
        </div>

        {authStep === 'login' && (
          <p className="text-center text-slate-500 text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-400 hover:underline hover:text-brand-500 font-semibold">
              Create account
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
