import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Compass, User, Mail, Lock, AlertCircle, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { authAPI } from '../services/api';
import { setCredentials, setAuthLoading, setAuthError } from '../redux/authSlice';
import { RootState } from '../redux/store';

export default function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Focus & Password Toggler States
  const [nameFocused, setNameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passFocused, setPassFocused] = useState(false);
  const [confirmFocused, setConfirmFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    if (password !== confirmPassword) {
      dispatch(setAuthError("Passwords do not match"));
      return;
    }

    dispatch(setAuthLoading(true));
    dispatch(setAuthError(null));

    try {
      const data = await authAPI.register({ name, email, password });
      if (data.success) {
        dispatch(setCredentials({ user: data.user, token: data.token }));
        navigate('/dashboard');
      } else {
        dispatch(setAuthError(data.message || 'Registration failed'));
      }
    } catch (err: any) {
      dispatch(setAuthError(err.message || 'Server registration failed'));
    } finally {
      dispatch(setAuthLoading(false));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slatebg px-6 py-12 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[20%] left-[20%] w-[350px] h-[350px] rounded-full bg-brand-500 opacity-5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[20%] w-[350px] h-[350px] rounded-full bg-accent-500 opacity-5 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 mb-4">
            <Compass className="h-10 w-10 text-brand-500 animate-spin-slow" />
            <span className="text-3xl font-extrabold font-heading text-white tracking-wide">
              AI <span className="text-brand-500">Traveler</span>
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-white">Create Account</h2>
          <p className="text-slate-400 text-sm mt-1">Start planning vacations with friends today.</p>
        </div>

        <div className="glass-panel p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-500 bg-opacity-10 border border-red-500 border-opacity-20 text-red-200 text-xs px-4 py-3 rounded-xl flex items-start space-x-2">
                <AlertCircle className="h-4.5 w-4.5 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Full Name</label>
              <div className="relative">
                {/* <User className={`absolute left-4 top-3.5 h-5 w-5 transition-colors duration-200 ${nameFocused ? 'text-brand-500' : 'text-slate-500'}`} /> */}
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={() => setNameFocused(true)}
                  onBlur={() => setNameFocused(false)}
                  placeholder="Enter Full Name"
                  className="w-full pl-12 pr-4 py-3 glass-input"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Email Address</label>
              <div className="relative">
                {/* <Mail className={`absolute left-4 top-3.5 h-5 w-5 transition-colors duration-200 ${emailFocused ? 'text-brand-500' : 'text-slate-500'}`} /> */}
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  placeholder="Enter Email Id"
                  className="w-full pl-12 pr-4 py-3 glass-input"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Password</label>
              <div className="relative">
                {/* <Lock className={`absolute left-4 top-3.5 h-5 w-5 transition-colors duration-200 ${passFocused ? 'text-brand-500' : 'text-slate-500'}`} /> */}
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPassFocused(true)}
                  onBlur={() => setPassFocused(false)}
                  placeholder="Enter Password"
                  className="w-full pl-12 pr-12 py-3 glass-input"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-slate-500 hover:text-white transition"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                {/* <Lock className={`absolute left-4 top-3.5 h-5 w-5 transition-colors duration-200 ${confirmFocused ? 'text-brand-500' : 'text-slate-500'}`} /> */}
                <input 
                  type={showConfirm ? 'text' : 'password'} 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onFocus={() => setConfirmFocused(true)}
                  onBlur={() => setConfirmFocused(false)}
                  placeholder="Confirm password"
                  className="w-full pl-12 pr-12 py-3 glass-input"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-3.5 text-slate-500 hover:text-white transition"
                >
                  {showConfirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 rounded-xl shadow-neon hover:shadow-lg transition flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Registering...</span>
                </>
              ) : (
                <span>Register</span>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-500 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:underline hover:text-brand-500 font-semibold">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
