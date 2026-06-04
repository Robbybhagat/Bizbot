import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Save, Store, Key, Bell, Check, AlertCircle, Eye, EyeOff, Info } from 'lucide-react';

const Settings = () => {
  const { business, updateBusinessState } = useAuth();

  // Profile States
  const [name, setName] = useState('');
  const [type, setType] = useState('clinic');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState('');

  // API Config States
  const [twilioSid, setTwilioSid] = useState('');
  const [twilioToken, setTwilioToken] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');

  // UI States
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Visibility toggles for keys
  const [showTwilioToken, setShowTwilioToken] = useState(false);
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);

  // Notification Preferences mockup
  const [notifyNewLeads, setNotifyNewLeads] = useState(true);
  const [notifyNewAppts, setNotifyNewAppts] = useState(true);
  const [notifyNewOrders, setNotifyNewOrders] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  // Populate data from context
  useEffect(() => {
    if (business) {
      setName(business.name || '');
      setType(business.type || 'clinic');
      setPhone(business.phone || '');
      setAddress(business.address || '');
      setHours(business.hours || '');
      setTwilioSid(business.twilioSid || '');
      setTwilioToken(business.twilioToken || '');
      setWhatsappNumber(business.whatsappNumber || '');
      setOpenaiKey(business.openaiKey || '');
    }
  }, [business]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name,
        type,
        phone,
        address,
        hours,
        twilioSid,
        twilioToken,
        whatsappNumber,
        openaiKey
      };

      const response = await api.put('/auth/business', payload);

      if (response.data.success) {
        // Update local context state
        updateBusinessState(response.data.business);
        showToast('Settings saved successfully!', 'success');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update business configuration.');
      showToast('Failed to save settings.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-in fade-in duration-200 relative">
      {/* Toast Alert */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl border flex items-center space-x-3.5 transition-all duration-300 ${
          toast.type === 'success' 
            ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-300' 
            : 'bg-rose-950/90 border-rose-500/30 text-rose-300'
        }`}>
          <Check className="w-5 h-5" />
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Console Settings</h2>
          <p className="text-gray-400 text-sm mt-1">Configure business particulars, Twilio credentials, and OpenAI agent prompts.</p>
        </div>
      </div>

      {error && (
        <div className="bg-rose-950/40 border border-rose-500/20 text-rose-300 rounded-2xl p-4 flex items-start space-x-3.5 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8 text-left">
        {/* Section 1: Business profile details */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Store className="w-5 h-5 text-whatsapp" />
            <span>Business Profile Details</span>
          </h3>
          <p className="text-xs text-gray-400 -mt-2">This is referenced by ChatGPT as context when auto-answering questions.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Company Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Business Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-3 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                required
              />
            </div>

            {/* Business Type */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Business Type *</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-3 rounded-xl text-xs text-white outline-none transition cursor-pointer"
              >
                <option value="clinic">Clinic (Dental, Medical)</option>
                <option value="gym">Gym / Fitness Studio</option>
                <option value="tutor">Tutoring / Education</option>
                <option value="restaurant">Restaurant / Cafe</option>
                <option value="shop">Local Shop / Retail</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Phone */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Public Telephone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +1 (555) 123-4567"
                className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-3 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
              />
            </div>

            {/* Operating Hours */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Operational Hours</label>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="e.g. 9:00 AM - 5:00 PM"
                className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-3 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
              />
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Physical Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 123 Main St, NY"
                className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-3 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Integrations (Twilio & OpenAI) */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Key className="w-5 h-5 text-whatsapp" />
            <span>API Integrations & Keys</span>
          </h3>
          <p className="text-xs text-gray-400 -mt-2">Provide access details to configure the live WhatsApp line and advanced ChatGPT responses.</p>

          <div className="bg-gray-950 border border-gray-850 p-4 rounded-2xl flex items-start space-x-3 text-xs text-gray-400 leading-normal">
            <Info className="w-5 h-5 text-whatsapp shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white mb-0.5">Twilio Webhook Config URL:</p>
              <p className="font-mono text-whatsapp bg-whatsapp/5 px-2 py-1.5 rounded border border-whatsapp/10 mt-1 select-all select-text break-all">
                {`${window.location.origin}/api/whatsapp/webhook/${business?._id || 'BUSINESS_ID'}`}
              </p>
              <p className="mt-1.5">Copy this URL and paste it into your Twilio Console under WhatsApp Sandbox / Phone Settings incoming webhook.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Twilio SID */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Twilio Account SID</label>
              <input
                type="text"
                value={twilioSid}
                onChange={(e) => setTwilioSid(e.target.value)}
                placeholder="ACXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
                className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-3 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
              />
            </div>

            {/* Twilio WhatsApp Number */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Twilio WhatsApp Number</label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="e.g. +14155238886 (Include '+')"
                className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-3 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Twilio Auth Token */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Twilio Auth Token</label>
              <div className="relative">
                <input
                  type={showTwilioToken ? 'text' : 'password'}
                  value={twilioToken}
                  onChange={(e) => setTwilioToken(e.target.value)}
                  placeholder="Insert Token here"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-4 pr-10 py-3 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowTwilioToken(!showTwilioToken)}
                  className="absolute inset-y-0 right-3 text-gray-500 hover:text-white flex items-center"
                >
                  {showTwilioToken ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            {/* OpenAI API Key */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">OpenAI API Key (GPT-3.5)</label>
              <div className="relative">
                <input
                  type={showOpenaiKey ? 'text' : 'password'}
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  placeholder="sk-..."
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-4 pr-10 py-3 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                  className="absolute inset-y-0 right-3 text-gray-500 hover:text-white flex items-center"
                >
                  {showOpenaiKey ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Notification Mock Toggles */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Bell className="w-5 h-5 text-whatsapp" />
            <span>Alert Preferences</span>
          </h3>

          <div className="divide-y divide-gray-850">
            {/* Notify Leads */}
            <div className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-bold text-gray-200">Email New Lead Alerts</p>
                <p className="text-xs text-gray-500 mt-0.5">Receive immediate dashboard warnings and email summaries for incoming leads.</p>
              </div>
              <input
                type="checkbox"
                checked={notifyNewLeads}
                onChange={(e) => setNotifyNewLeads(e.target.checked)}
                className="w-4 h-4 rounded text-whatsapp focus:ring-whatsapp border-gray-800 bg-gray-950 cursor-pointer"
              />
            </div>

            {/* Notify Appointments */}
            <div className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-bold text-gray-200">Calendar Booking Notifications</p>
                <p className="text-xs text-gray-500 mt-0.5">Toggle browser desktop alerts when a client schedules a dental appointment slot.</p>
              </div>
              <input
                type="checkbox"
                checked={notifyNewAppts}
                onChange={(e) => setNotifyNewAppts(e.target.checked)}
                className="w-4 h-4 rounded text-whatsapp focus:ring-whatsapp border-gray-800 bg-gray-950 cursor-pointer"
              />
            </div>

            {/* Notify Orders */}
            <div className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-bold text-gray-200">Orders Dispatch Alerts</p>
                <p className="text-xs text-gray-500 mt-0.5">Receive warnings when orders remain pending for more than 48 hours.</p>
              </div>
              <input
                type="checkbox"
                checked={notifyNewOrders}
                onChange={(e) => setNotifyNewOrders(e.target.checked)}
                className="w-4 h-4 rounded text-whatsapp focus:ring-whatsapp border-gray-800 bg-gray-950 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 font-bold px-6 py-4 rounded-xl flex items-center justify-center space-x-2 transition duration-150 disabled:opacity-50 hover:scale-[1.01] shadow-lg shadow-whatsapp/10 text-sm"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-gray-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Save className="w-4 h-4 stroke-[2.5]" />
                <span>Save Configuration</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
