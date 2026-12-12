import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, Store } from 'lucide-react';

const API = import.meta.env.VITE_API_BASE_URL;
const input =
  'w-full pl-10 pr-4 py-3 bg-stone-50/80 border border-stone-200 rounded-xl text-stone-900 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white focus:border-transparent transition-all shadow-xs disabled:opacity-60';
const errMsg = (err, fallback) => err?.response?.data?.message || fallback;

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = email, 2 = OTP + new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const sendOtp = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return toast.error('Enter a valid email address');
    setLoading(true);
    try {
      const res = await axios.post(`${API}user/forgot-password`, { email: email.trim() });
      toast.success(res.data.message || 'OTP sent to your email');
      setStep(2);
      setResendIn(60);
    } catch (err) {
      toast.error(errMsg(err, 'Could not send OTP'));
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!/^\d{6}$/.test(otp)) return toast.error('Enter the 6-digit OTP from your email');
    if (password.length < 6) return toast.error('Password must be at least 6 characters');
    if (password !== confirm) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      const res = await axios.post(`${API}user/reset-password`, { email: email.trim(), otp, newPassword: password });
      toast.success(res.data.message || 'Password updated');
      navigate('/login');
    } catch (err) {
      toast.error(errMsg(err, 'Could not reset password'));
    } finally {
      setLoading(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    step === 1 ? sendOtp() : resetPassword();
  };

  return (
    <div className="min-h-screen w-full bg-[#f8f5f0] flex items-center justify-center p-4 sm:p-6 font-sans text-stone-800 antialiased">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-stone-900/10 border border-stone-200/80 p-8 sm:p-10 space-y-7">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-900 flex items-center justify-center shadow-md shadow-stone-900/20">
              <Store className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <span className="font-bold text-lg text-stone-900 tracking-tight block leading-tight">Merchant Hub</span>
              <span className="text-[11px] font-medium text-stone-400 tracking-wide uppercase">Admin Portal</span>
            </div>
          </div>
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
        </div>

        <div className="space-y-2">
          <div className="w-11 h-11 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
            {step === 1 ? 'Forgot password?' : 'Check your email'}
          </h1>
          <p className="text-stone-500 text-sm leading-relaxed">
            {step === 1
              ? "Enter your admin email and we'll send you a 6-digit code to reset your password."
              : `We sent a 6-digit code to ${email}. It is valid for 10 minutes.`}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                disabled={step === 2}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@merchant.com"
                className={input}
              />
            </div>
            {step === 2 && (
              <div className="flex justify-between text-xs">
                <button type="button" onClick={() => setStep(1)} className="text-stone-500 hover:underline cursor-pointer">
                  Change email
                </button>
                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={resendIn > 0 || loading}
                  className="font-semibold text-stone-900 hover:underline cursor-pointer disabled:text-stone-400 disabled:no-underline"
                >
                  {resendIn > 0 ? `Resend OTP in ${resendIn}s` : 'Resend OTP'}
                </button>
              </div>
            )}
          </div>

          {step === 2 && (
            <>
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">OTP</label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••••"
                  className="w-full px-4 py-3 bg-stone-50/80 border border-stone-200 rounded-xl text-center text-xl tracking-[0.5em] font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={show ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    autoComplete="new-password"
                    className={`${input} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">Confirm New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={show ? 'text' : 'password'}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    className={input}
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-xl text-sm shadow-lg shadow-stone-900/15 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {loading ? 'Please wait...' : step === 1 ? 'Send OTP' : 'Reset Password'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <Link to="/login" className="flex items-center justify-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
        </Link>
      </div>
    </div>
  );
}
