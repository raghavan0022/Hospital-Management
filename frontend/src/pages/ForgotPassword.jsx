import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { MdEmail, MdArrowBack } from 'react-icons/md';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/forgotpassword', { email });
      if (res.data.success) {
        setMessage(res.data.message || 'Check your inbox for a reset link!');
      } else {
        setError(res.data.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-gradient-to-tr from-slate-900 via-slate-800 to-teal-950 p-4">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 p-8 rounded-2xl shadow-2xl dark:bg-slate-900/60 dark:border-slate-800/60">
        <div className="mb-6">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-teal-400 hover:underline">
            <MdArrowBack /> Back to Login
          </Link>
        </div>

        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white">Reset Password</h2>
          <p className="text-slate-300 text-sm mt-1">Enter your registered email to receive a recovery link.</p>
        </div>

        {message && (
          <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 p-3 rounded-lg text-sm mb-6">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-rose-500/20 border border-rose-500/40 text-rose-200 p-3 rounded-lg text-sm mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <MdEmail size={20} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none text-white placeholder-slate-400 focus:border-teal-400 focus:ring-1 focus:ring-teal-400 transition-all text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-semibold py-3 px-4 rounded-xl shadow-lg active:scale-[0.98] transition-all text-sm disabled:opacity-50"
          >
            {loading ? 'Sending link...' : 'Email Reset Link'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
