import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

// Registration is a 2-step flow:
//   1. Fill in details -> "Send OTP" emails a 6-digit code to the address entered.
//   2. Enter the code -> "Verify & Create Account" confirms the email and creates
//      the account in one go (always as a CUSTOMER - see backend UserService).
export default function RegisterPage() {
  const { register, sendRegisterOtp, verifyRegisterOtp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1 = details, 2 = otp verification
  const [error, setError] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState('');
  const [resendIn, setResendIn] = useState(0);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validateDetails = () => {
    if (!form.username.trim() || !form.email.trim() || !form.password) return 'All fields are required.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Enter a valid email address.';
    if (form.password.length < 6) return 'Password must be at least 6 characters.';
    if (form.password !== form.confirm) return 'Passwords do not match.';
    return '';
  };

  const startResendTimer = () => {
    setResendIn(30);
    const interval = setInterval(() => {
      setResendIn((s) => {
        if (s <= 1) { clearInterval(interval); return 0; }
        return s - 1;
      });
    }, 1000);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const v = validateDetails();
    if (v) { setError(v); return; }
    setError('');
    setSendingOtp(true);
    try {
      const data = await sendRegisterOtp(form.email.trim());
      showToast(`Verification code sent to ${form.email.trim()}`);
      if (data?.otp) {
        // Only present when email delivery isn't reachable in this environment.
        setDevOtpHint(data.otp);
      }
      setStep(2);
      startResendTimer();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not send OTP. Try again.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleResend = async () => {
    if (resendIn > 0) return;
    setError('');
    setSendingOtp(true);
    try {
      const data = await sendRegisterOtp(form.email.trim());
      showToast('A new code was sent.');
      setDevOtpHint(data?.otp || '');
      startResendTimer();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not resend OTP.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    if (!otp.trim() || otp.trim().length !== 6) {
      setError('Enter the 6-digit code from your email.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await verifyRegisterOtp(form.email.trim(), otp.trim());
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        role: 'CUSTOMER',
      });
      showToast('Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.Error || 'Registration failed. Try a different username.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
        <div className="text-center mb-6">
          <div className="h-12 w-12 rounded-xl bg-blue-600 text-white font-bold text-2xl flex items-center justify-center mx-auto mb-3">M</div>
          <h1 className="text-2xl font-bold text-slate-800">Create your account</h1>
          <p className="text-sm text-slate-500 mt-1">
            {step === 1 ? 'Join Marketto and start shopping.' : `Enter the code we sent to ${form.email.trim()}`}
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-slate-200'}`} />
          <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-slate-200'}`} />
        </div>

        {error && (
          <div className="mb-4 text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg px-3 py-2">{error}</div>
        )}

        {devOtpHint && step === 2 && (
          <div className="mb-4 text-xs bg-amber-50 text-amber-800 border border-amber-200 rounded-lg px-3 py-2">
            Email delivery isn't reachable from this environment, so here's your code for testing: <span className="font-mono font-bold">{devOtpHint}</span>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
              <input name="username" value={form.username} onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="yourusername" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="At least 6 characters" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
              <input type="password" name="confirm" value={form.confirm} onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Re-enter password" />
            </div>
            <button type="submit" disabled={sendingOtp}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-2.5 rounded-lg transition-colors">
              {sendingOtp ? 'Sending code...' : 'Send verification code'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyAndRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">6-digit code</label>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                inputMode="numeric"
                autoFocus
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-center text-lg tracking-[0.5em] font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="------"
              />
            </div>
            <button type="submit" disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-2.5 rounded-lg transition-colors">
              {submitting ? 'Verifying...' : 'Verify & Create Account'}
            </button>
            <div className="flex items-center justify-between text-sm">
              <button type="button" onClick={() => setStep(1)} className="text-slate-500 hover:text-slate-700">
                &larr; Edit details
              </button>
              <button type="button" onClick={handleResend} disabled={resendIn > 0 || sendingOtp} className="text-blue-600 font-semibold disabled:text-slate-400">
                {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend code'}
              </button>
            </div>
          </form>
        )}

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
