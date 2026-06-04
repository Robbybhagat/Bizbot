import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { HelpCircle, Plus, Search, Edit2, Trash2, Check, X, AlertCircle, ToggleLeft, ToggleRight } from 'lucide-react';

const FAQ = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Toast Alert
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Add/Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null); // If null, we are creating
  const [formData, setFormData] = useState({
    question: '',
    answer: '',
    keywords: '',
    isActive: true
  });
  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const fetchFAQs = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/faq');
      if (response.data.success) {
        setFaqs(response.data.faqs);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch bot FAQ entries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFAQs();
  }, []);

  const handleToggleActive = async (id, currentVal) => {
    const newVal = !currentVal;
    try {
      // Optimistic state update
      setFaqs(prev =>
        prev.map(f => f._id === id ? { ...f, isActive: newVal } : f)
      );

      const response = await api.put(`/faq/${id}`, { isActive: newVal });
      if (response.data.success) {
        showToast(newVal ? 'FAQ rule activated!' : 'FAQ rule deactivated!', 'success');
      }
    } catch (err) {
      console.error(err);
      // Rollback optimistic state
      setFaqs(prev =>
        prev.map(f => f._id === id ? { ...f, isActive: currentVal } : f)
      );
      showToast('Failed to toggle active state.', 'danger');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this FAQ rule? The AI bot will no longer auto-reply to matched keywords.')) return;
    try {
      const response = await api.delete(`/faq/${id}`);
      if (response.data.success) {
        setFaqs(prev => prev.filter(f => f._id !== id));
        showToast('FAQ rule deleted.', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to delete FAQ rule.', 'danger');
    }
  };

  const handleOpenCreate = () => {
    setEditingFaq(null);
    setFormData({
      question: '',
      answer: '',
      keywords: '',
      isActive: true
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (faq) => {
    setEditingFaq(faq);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      keywords: faq.keywords.join(', '),
      isActive: faq.isActive
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.question || !formData.answer) {
      setFormError('Please fill in Question and Answer fields.');
      return;
    }

    setFormSubmitting(true);
    try {
      if (editingFaq) {
        // Edit API call
        const response = await api.put(`/faq/${editingFaq._id}`, formData);
        if (response.data.success) {
          setFaqs(prev =>
            prev.map(f => f._id === editingFaq._id ? response.data.faq : f)
          );
          setModalOpen(false);
          showToast('FAQ rule updated successfully!', 'success');
        }
      } else {
        // Create API call
        const response = await api.post('/faq', formData);
        if (response.data.success) {
          setFaqs(prev => [response.data.faq, ...prev]);
          setModalOpen(false);
          showToast('New FAQ rule created!', 'success');
        }
      }
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || 'Failed to save FAQ rule.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Client-side search filtering
  const filteredFaqs = faqs.filter(faq => {
    const q = searchQuery.toLowerCase();
    return (
      faq.question.toLowerCase().includes(q) ||
      faq.answer.toLowerCase().includes(q) ||
      faq.keywords.some(kw => kw.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200 relative">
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
          <h2 className="text-3xl font-extrabold text-white tracking-tight">FAQ Auto-Responder</h2>
          <p className="text-gray-400 text-sm mt-1">Configure automated instant replies triggered by specific customer text keywords.</p>
        </div>
        
        <button
          onClick={handleOpenCreate}
          className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 font-bold px-4 py-3 rounded-xl flex items-center justify-center space-x-1.5 transition text-sm shadow-lg shadow-whatsapp/10"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add FAQ Rule</span>
        </button>
      </div>

      {/* Search bar */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search FAQs by question, answer text or matched keywords..."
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

      {/* FAQs Listing Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <div className="w-8 h-8 border-3 border-whatsapp border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 text-xs font-semibold animate-pulse">Loading Rules...</p>
        </div>
      ) : filteredFaqs.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gray-850 border border-gray-800 flex items-center justify-center text-gray-600 mx-auto">
            <HelpCircle className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-300">No FAQ Rules Found</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
              Create an FAQ rule with questions and matching keywords (e.g. "hours, timing") to let the bot auto-respond!
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredFaqs.map((faq) => (
            <div
              key={faq._id}
              className={`bg-gray-900 border rounded-2xl p-5 shadow-xl flex flex-col justify-between transition-all duration-200 ${
                faq.isActive ? 'border-gray-800/80 hover:border-gray-700' : 'border-gray-800 opacity-60'
              }`}
            >
              <div className="space-y-3.5">
                {/* Header card details */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-whatsapp uppercase tracking-wider font-extrabold flex items-center space-x-1">
                      <HelpCircle className="w-3.5 h-3.5 text-whatsapp shrink-0" />
                      <span>Auto-Response Question</span>
                    </span>
                    <h4 className="text-sm font-bold text-white text-left leading-snug">{faq.question}</h4>
                  </div>
                  
                  {/* Status Toggle Switch */}
                  <button
                    onClick={() => handleToggleActive(faq._id, faq.isActive)}
                    className="focus:outline-none shrink-0"
                    title={faq.isActive ? 'Deactivate FAQ Rule' : 'Activate FAQ Rule'}
                  >
                    {faq.isActive ? (
                      <ToggleRight className="w-9 h-9 text-whatsapp stroke-[1.5]" />
                    ) : (
                      <ToggleLeft className="w-9 h-9 text-gray-600 stroke-[1.5]" />
                    )}
                  </button>
                </div>

                <hr className="border-gray-850" />

                {/* Answer */}
                <div className="text-xs text-gray-300 text-left leading-relaxed">
                  <p className="font-semibold text-gray-400 uppercase tracking-widest text-[9px] mb-1">Response Content</p>
                  <p>{faq.answer}</p>
                </div>

                {/* Keywords list */}
                {faq.keywords && faq.keywords.length > 0 && (
                  <div className="text-left space-y-1">
                    <p className="font-semibold text-gray-400 uppercase tracking-widest text-[9px]">Matched Triggers</p>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {faq.keywords.map((kw, kIdx) => (
                        <span
                          key={kIdx}
                          className="px-2 py-0.5 bg-whatsapp/10 text-whatsapp border border-whatsapp/20 text-[10px] font-semibold rounded"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Card Footer controls */}
              <div className="flex items-center justify-between border-t border-gray-850 pt-3 mt-4 text-[10px] text-gray-500 font-semibold">
                <span>Hit Count: <strong className="text-white font-mono">{faq.hitCount || 0} times</strong></span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleOpenEdit(faq)}
                    className="flex items-center space-x-1 px-2.5 py-1.5 bg-gray-950 border border-gray-800 hover:border-gray-700 text-gray-300 hover:text-white rounded-lg transition"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(faq._id)}
                    className="flex items-center space-x-1 px-2.5 py-1.5 bg-gray-950 border border-gray-800 hover:bg-rose-950/20 text-gray-500 hover:text-rose-400 rounded-lg transition"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit FAQ Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-whatsapp" />
                <span>{editingFaq ? 'Edit FAQ Response Rule' : 'Create FAQ Response Rule'}</span>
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
              {/* Question */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Question *</label>
                <input
                  type="text"
                  name="question"
                  value={formData.question}
                  onChange={handleInputChange}
                  placeholder="e.g. What are your hours?"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                  required
                />
              </div>

              {/* Answer */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Auto-Response Answer *</label>
                <textarea
                  name="answer"
                  value={formData.answer}
                  onChange={handleInputChange}
                  placeholder="e.g. We are open from 9 AM to 5 PM, Monday to Friday."
                  rows="3.5"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition resize-none"
                  required
                />
              </div>

              {/* Keywords triggers */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Keyword Triggers</label>
                <input
                  type="text"
                  name="keywords"
                  value={formData.keywords}
                  onChange={handleInputChange}
                  placeholder="e.g. hours, timing, open, schedule (comma separated)"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                />
                <span className="text-[9.5px] text-gray-500 font-semibold block pt-0.5">
                  When a customer's WhatsApp message contains any of these words, the bot replies with the answer instantly.
                </span>
              </div>

              {/* Active Toggle Option checkbox */}
              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded border-gray-800 text-whatsapp bg-gray-950 focus:ring-whatsapp focus:ring-opacity-25"
                />
                <label htmlFor="isActive" className="text-xs text-gray-300 font-medium select-none cursor-pointer">
                  Activate this rule immediately
                </label>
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
                    <span>Save FAQ Rule</span>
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

export default FAQ;
