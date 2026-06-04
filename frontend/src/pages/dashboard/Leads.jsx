import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Users, Plus, Download, Search, Check, X, Phone, Mail, AlertCircle, RefreshCw } from 'lucide-react';

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Toast notifications
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Add Lead Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    source: 'manual',
    interest: '',
    status: 'new',
    notes: ''
  });
  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/leads');
      if (response.data.success) {
        setLeads(response.data.leads);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch captured leads.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await api.put(`/leads/${id}`, { status: newStatus });
      if (response.data.success) {
        setLeads(prev =>
          prev.map(l => l._id === id ? { ...l, status: newStatus } : l)
        );
        showToast(`Lead status marked as ${newStatus}!`, 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update lead status.', 'danger');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead?')) return;
    try {
      const response = await api.delete(`/leads/${id}`);
      if (response.data.success) {
        setLeads(prev => prev.filter(l => l._id !== id));
        showToast('Lead deleted successfully.', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to delete lead.', 'danger');
    }
  };

  // Secure CSV Blob Downloader using Auth Headers
  const handleExportCSV = async () => {
    try {
      showToast('Preparing CSV file...', 'success');
      const response = await api.get('/leads/export/csv', { responseType: 'blob' });
      
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `leads_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast('Leads CSV exported successfully!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to export CSV. Please try again.', 'danger');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name || !formData.phone) {
      setFormError('Please fill in Name and Phone Number.');
      return;
    }

    const phoneRegex = /^[+]?[0-9\s\-()]{7,15}$/;
    if (!phoneRegex.test(formData.phone)) {
      setFormError('Please enter a valid phone number.');
      return;
    }

    setFormSubmitting(true);
    try {
      const response = await api.post('/leads', formData);
      if (response.data.success) {
        setLeads(prev => [response.data.lead, ...prev]);
        setModalOpen(false);
        setFormData({
          name: '',
          phone: '',
          email: '',
          source: 'manual',
          interest: '',
          status: 'new',
          notes: ''
        });
        showToast('Lead added manually successfully!', 'success');
      }
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || 'Failed to add lead.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Search filtering logic
  const filteredLeads = leads.filter(l => {
    const q = searchQuery.toLowerCase();
    return (
      l.name.toLowerCase().includes(q) ||
      l.phone.includes(q) ||
      l.email.toLowerCase().includes(q) ||
      (l.interest && l.interest.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200 relative">
      {/* Toast Alert */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl border flex items-center space-x-3.5 transition-all duration-305 ${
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
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Captured Leads</h2>
          <p className="text-gray-400 text-sm mt-1">Review customer prospects automatically generated from WhatsApp messages.</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportCSV}
            className="border border-gray-800 hover:border-gray-700 bg-gray-900/50 hover:bg-gray-900 text-gray-300 hover:text-white font-bold px-4 py-3 rounded-xl flex items-center justify-center space-x-1.5 transition text-sm"
            title="Download CSV"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          
          <button
            onClick={() => setModalOpen(true)}
            className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 font-bold px-4 py-3 rounded-xl flex items-center justify-center space-x-1.5 transition text-sm shadow-lg shadow-whatsapp/10"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Search and filter bar */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search leads by name, phone, email or interest..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-9 pr-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-600 transition"
          />
        </div>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="text-xs text-gray-400 hover:text-white transition ml-3 underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Main Table view */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <div className="w-8 h-8 border-3 border-whatsapp border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 text-xs font-semibold animate-pulse">Loading Leads...</p>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gray-850 border border-gray-800 flex items-center justify-center text-gray-600 mx-auto">
            <Users className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-300">No Leads Captured</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
              We couldn't find any leads matching the search term. Send messages to the Bot in the simulator to capture leads automatically!
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-950/40 border-b border-gray-850 text-xs font-bold text-gray-400 uppercase tracking-wider">
                  <th className="p-4 pl-6">Contact Info</th>
                  <th className="p-4">Source</th>
                  <th className="p-4">Customer Interest</th>
                  <th className="p-4">Created Date</th>
                  <th className="p-4">Fulfillment Status</th>
                  <th className="p-4 text-center pr-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-850 text-xs text-gray-300">
                {filteredLeads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-gray-800/20 transition duration-150">
                    <td className="p-4 pl-6">
                      <div className="font-bold text-white text-sm">{lead.name}</div>
                      <div className="flex flex-col space-y-0.5 mt-1 font-semibold text-gray-500">
                        <span className="flex items-center"><Phone className="w-3 h-3 mr-1 text-gray-600" /> {lead.phone}</span>
                        {lead.email && <span className="flex items-center"><Mail className="w-3 h-3 mr-1 text-gray-600" /> {lead.email}</span>}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-block px-2 py-0.5 text-[9px] uppercase font-bold tracking-wider rounded border ${
                        lead.source === 'whatsapp'
                          ? 'bg-emerald-950/20 text-whatsapp border-emerald-500/20'
                          : lead.source === 'landing'
                          ? 'bg-blue-950/20 text-blue-400 border-blue-500/20'
                          : 'bg-gray-950 border-gray-850 text-gray-400'
                      }`}>
                        {lead.source}
                      </span>
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-gray-200 max-w-xs truncate" title={lead.interest}>
                        {lead.interest || <span className="text-gray-600 italic">None specified</span>}
                      </p>
                      {lead.notes && (
                        <p className="text-[10px] text-gray-500 italic mt-0.5 truncate max-w-xs" title={lead.notes}>
                          Notes: {lead.notes}
                        </p>
                      )}
                    </td>
                    <td className="p-4 text-gray-400 font-semibold">
                      {new Date(lead.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="p-4">
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                        className={`bg-gray-950 border border-gray-850 text-xs rounded-lg px-2.5 py-1 font-bold outline-none cursor-pointer ${
                          lead.status === 'converted'
                            ? 'text-emerald-400'
                            : lead.status === 'contacted'
                            ? 'text-blue-400'
                            : 'text-amber-400'
                        }`}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="converted">Converted</option>
                      </select>
                    </td>
                    <td className="p-4 pr-6 text-center">
                      <button
                        onClick={() => handleDelete(lead._id)}
                        className="text-gray-500 hover:text-rose-450 p-1.5 rounded hover:bg-rose-955/20 transition"
                      >
                        <TrashIcon className="w-4.5 h-4.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Lead Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <Users className="w-5 h-5 text-whatsapp" />
                <span>Add Customer Lead</span>
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-950/40 border border-rose-500/20 text-rose-300 rounded-xl p-3 flex items-start space-x-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4 text-left">
              {/* Lead Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Lead Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Alice Johnson"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                  required
                />
              </div>

              {/* Phone and Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Phone Number *</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. +15551112222"
                    className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Email (Optional)</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="e.g. alice@example.com"
                    className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                  />
                </div>
              </div>

              {/* Source & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Lead Source</label>
                  <select
                    name="source"
                    value={formData.source}
                    onChange={handleInputChange}
                    className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none transition cursor-pointer appearance-none"
                  >
                    <option value="manual">Manual Entry</option>
                    <option value="whatsapp">WhatsApp Bot</option>
                    <option value="landing">Landing Page</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Lead Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none transition cursor-pointer appearance-none"
                  >
                    <option value="new">New Lead</option>
                    <option value="contacted">Contacted</option>
                    <option value="converted">Converted</option>
                  </select>
                </div>
              </div>

              {/* Interest */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Lead Interest</label>
                <input
                  type="text"
                  name="interest"
                  value={formData.interest}
                  onChange={handleInputChange}
                  placeholder="e.g. Teeth Whitening Pricing"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Additional customer notes..."
                  rows="2"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition resize-none"
                />
              </div>

              {/* Form buttons */}
              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 font-bold px-4 py-2.5 rounded-xl text-xs transition flex items-center justify-center space-x-1"
                >
                  {formSubmitting ? (
                    <div className="w-4 h-4 border-2 border-gray-950 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>Add Lead</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Trash Icon
const TrashIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </svg>
);

export default Leads;
