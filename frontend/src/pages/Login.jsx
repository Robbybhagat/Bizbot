import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bot, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Simple form validator
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err || 'Failed to sign in. Verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col justify-center items-center px-6 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-whatsapp/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        {/* Brand logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-whatsapp flex items-center justify-center text-gray-950 shadow-[0_0_15px_rgba(37,211,102,0.4)]">
              <Bot className="w-5.5 h-5.5 stroke-[2.5]" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-white">
              Biz<span className="text-whatsapp">Bot</span>
            </span>
          </Link>
          <p className="text-gray-400 text-sm">Sign in to manage your AI WhatsApp agent</p>
        </div>

        {/* Card box */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl relative">
          {error && (
            <div className="mb-5 bg-rose-950/40 border border-rose-500/20 text-rose-300 rounded-xl p-3.5 flex items-start space-x-2.5 text-sm animate-in fade-in duration-200">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email field */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  placeholder="name@company.com"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-11 pr-4 py-3.5 rounded-xl text-sm text-white placeholder-gray-600 transition outline-none disabled:opacity-50"
                  required
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="••••••••"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-11 pr-4 py-3.5 rounded-xl text-sm text-white placeholder-gray-600 transition outline-none disabled:opacity-50"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 font-bold w-full py-4 rounded-xl flex items-center justify-center space-x-2 transition duration-150 disabled:opacity-50 hover:scale-[1.01]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-gray-950 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>

          {/* Seed accounts developer notice */}
          <div className="mt-6 text-center text-xs bg-gray-950/60 border border-gray-800 rounded-xl p-3 text-gray-400">
            <span>💡 Developer Demo accounts:</span>
            <span className="block mt-1 font-bold text-whatsapp">demo@bizbot.com / password123</span>
          </div>
        </div>

        {/* Foot link */}
        <p className="text-center text-sm text-gray-400 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-whatsapp hover:underline font-semibold transition">
            Sign up now
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
