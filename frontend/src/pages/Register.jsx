import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bot, Mail, Lock, User, Store, Briefcase, AlertCircle, ArrowRight } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('clinic');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !businessName || !businessType) {
      setError('Please fill in all fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password, businessName, businessType);
      navigate('/dashboard');
    } catch (err) {
      setError(err || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col justify-center items-center px-6 py-12 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-whatsapp/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-lg z-10">
        {/* Brand logo */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center space-x-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-whatsapp flex items-center justify-center text-gray-950 shadow-[0_0_15px_rgba(37,211,102,0.4)]">
              <Bot className="w-5.5 h-5.5 stroke-[2.5]" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-white">
              Biz<span className="text-whatsapp">Bot</span>
            </span>
          </Link>
          <p className="text-gray-400 text-sm">Deploy an AI Assistant for your local business in minutes</p>
        </div>

        {/* Card box */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl relative">
          {error && (
            <div className="mb-5 bg-rose-950/40 border border-rose-500/20 text-rose-300 rounded-xl p-3.5 flex items-start space-x-2.5 text-sm animate-in fade-in duration-200">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name field */}
              <div className="space-y-1.5">
                <label htmlFor="name" className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                  Your Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                    placeholder="John Doe"
                    className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 transition outline-none disabled:opacity-50"
                    required
                  />
                </div>
              </div>

              {/* Email field */}
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    placeholder="john@example.com"
                    className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 transition outline-none disabled:opacity-50"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Business Name */}
              <div className="space-y-1.5">
                <label htmlFor="businessName" className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                  Business Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <Store className="w-4 h-4" />
                  </div>
                  <input
                    id="businessName"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    disabled={loading}
                    placeholder="Elite Dental"
                    className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 transition outline-none disabled:opacity-50"
                    required
                  />
                </div>
              </div>

              {/* Business Type */}
              <div className="space-y-1.5">
                <label htmlFor="businessType" className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                  Business Type
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <select
                    id="businessType"
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    disabled={loading}
                    className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white transition outline-none disabled:opacity-50 appearance-none cursor-pointer"
                  >
                    <option value="clinic">Clinic (Dental, Medical)</option>
                    <option value="gym">Gym / Fitness Studio</option>
                    <option value="tutor">Tutoring / Education</option>
                    <option value="restaurant">Restaurant / Cafe</option>
                    <option value="shop">Local Shop / Retail</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                Choose Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="•••••••• (Min 6 chars)"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 transition outline-none disabled:opacity-50"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 font-bold w-full py-4 rounded-xl flex items-center justify-center space-x-2 transition duration-150 disabled:opacity-50 hover:scale-[1.01] mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-gray-950 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Create My Agent</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Foot link */}
        <p className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-whatsapp hover:underline font-semibold transition">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
