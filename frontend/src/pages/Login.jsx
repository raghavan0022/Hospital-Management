import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MdEmail, MdLock, MdErrorOutline } from 'react-icons/md';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(email, password);
      if (data.success) {
        navigate('/dashboard');
      } else {
        setError(data.message || 'Login failed. Please check credentials.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-gradient-to-tr from-slate-900 via-slate-800 to-teal-950 p-4">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 p-8 rounded-2xl shadow-2xl dark:bg-slate-900/60 dark:border-slate-800/60">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">HMS CARE</h2>
          <p className="text-teal-300 font-medium text-sm mt-1">Medical Portal Login</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-rose-500/20 border border-rose-500/40 text-rose-200 p-3 rounded-lg text-sm mb-6 animate-pulse">
            <MdErrorOutline size={20} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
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
                placeholder="doctor1@hms.com / admin@hms.com"
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none text-white placeholder-slate-400 focus:border-teal-400 focus:ring-1 focus:ring-teal-400 transition-all text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Password</label>
              <Link to="/forgot-password" className="text-xs text-teal-400 hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <MdLock size={20} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none text-white placeholder-slate-400 focus:border-teal-400 focus:ring-1 focus:ring-teal-400 transition-all text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-semibold py-3 px-4 rounded-xl shadow-lg active:scale-[0.98] transition-all text-sm mt-2 disabled:opacity-50 disabled:active:scale-100"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-slate-400 text-xs">
            Don't have an account?{' '}
            <Link to="/register" className="text-teal-400 font-medium hover:underline">Register here</Link>
          </p>
        </div>

        {/* Demo Accounts Panel */}
        <div className="mt-8 pt-6 border-t border-white/10 text-xs text-slate-400">
          <p className="font-semibold text-slate-300 mb-2">Quick Access Demo Accounts (Password: password123)</p>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div>Admin: <span className="text-teal-400">admin@hms.com</span></div>
            <div>Doctor: <span className="text-teal-400">sarah.connor@hms.com</span></div>
            <div>Receptionist: <span className="text-teal-400">receptionist@hms.com</span></div>
            <div>Patient: <span className="text-teal-400">james.smith@gmail.com</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
