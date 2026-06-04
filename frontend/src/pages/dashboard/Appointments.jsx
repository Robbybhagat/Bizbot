import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Calendar, Plus, Filter, Search, Check, X, Clock, Trash2, CalendarDays, AlertCircle } from 'lucide-react';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Toast notification state
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Filters state
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Add Appointment Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    service: '',
    dateTime: '',
    notes: '',
    status: 'pending'
  });
  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Auto-dismiss toast
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Build query string
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (dateFilter) params.date = dateFilter;

      const response = await api.get('/appointments', { params });
      if (response.data.success) {
        setAppointments(response.data.appointments);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter, dateFilter]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await api.put(`/appointments/${id}`, { status: newStatus });
      if (response.data.success) {
        setAppointments(prev => 
          prev.map(appt => appt._id === id ? { ...appt, status: newStatus } : appt)
        );
        showToast(`Appointment status updated to ${newStatus}!`, 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update status.', 'danger');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) return;

    try {
      const response = await api.delete(`/appointments/${id}`);
      if (response.data.success) {
        setAppointments(prev => prev.filter(appt => appt._id !== id));
        showToast('Appointment deleted successfully.', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to delete appointment.', 'danger');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const { customerName, customerPhone, service, dateTime } = formData;
    if (!customerName || !customerPhone || !service || !dateTime) {
      setFormError('Please fill in all required fields.');
      return;
    }

    // Basic phone validation
    const phoneRegex = /^[+]?[0-9\s\-()]{7,15}$/;
    if (!phoneRegex.test(customerPhone)) {
      setFormError('Please enter a valid phone number.');
      return;
    }

    setFormSubmitting(true);
    try {
      const response = await api.post('/appointments', formData);
      if (response.data.success) {
        setAppointments(prev => [response.data.appointment, ...prev]);
        setModalOpen(false);
        setFormData({
          customerName: '',
          customerPhone: '',
          service: '',
          dateTime: '',
          notes: '',
          status: 'pending'
        });
        showToast('Appointment created successfully!', 'success');
      }
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || 'Failed to create appointment.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Client-side search filtering
  const filteredAppointments = appointments.filter(appt => {
    const query = searchQuery.toLowerCase();
    return (
      appt.customerName.toLowerCase().includes(query) ||
      appt.customerPhone.includes(query) ||
      appt.service.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200 relative">
      {/* Toast Alert floating */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center space-x-3.5 border transition-all duration-300 ${
          toast.type === 'success' 
            ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-300' 
            : 'bg-rose-950/90 border-rose-500/30 text-rose-300'
        }`}>
          {toast.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Appointments Booking</h2>
          <p className="text-gray-400 text-sm mt-1">Manage, filter, and schedule client booking appointments.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 font-bold px-4 py-3 rounded-xl flex items-center justify-center space-x-1.5 transition text-sm shadow-lg shadow-whatsapp/10"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Appointment</span>
        </button>
      </div>

      {/* Filter Control Bar */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search by customer name, phone or service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full pl-9 pr-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-600 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status filter */}
          <div className="flex items-center space-x-2 bg-gray-950 border border-gray-800 rounded-xl px-3 py-1.5">
            <Filter className="w-3.5 h-3.5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs text-gray-300 outline-none cursor-pointer"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Date filter */}
          <div className="flex items-center space-x-2 bg-gray-950 border border-gray-800 rounded-xl px-3 py-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-gray-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent text-xs text-gray-300 outline-none cursor-pointer calendar-picker-dark"
            />
          </div>

          {(statusFilter || dateFilter || searchQuery) && (
            <button
              onClick={() => {
                setStatusFilter('');
                setDateFilter('');
                setSearchQuery('');
              }}
              className="text-xs text-gray-400 hover:text-white transition font-medium underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Grid display / Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <div className="w-8 h-8 border-3 border-whatsapp border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 text-xs font-semibold animate-pulse">Loading Bookings...</p>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gray-850 border border-gray-800 flex items-center justify-center text-gray-600 mx-auto">
            <Calendar className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-300">No Appointments Found</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
              We couldn't find any appointment entries matching the active filters. Create a new one or clear filters.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-950/40 border-b border-gray-850 text-xs font-bold text-gray-400 uppercase tracking-wider">
                  <th className="p-4 pl-6">Customer Details</th>
                  <th className="p-4">Service</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center pr-6">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-850 text-xs text-gray-300">
                {filteredAppointments.map((appt) => (
                  <tr key={appt._id} className="hover:bg-gray-800/20 transition duration-150">
                    <td className="p-4 pl-6">
                      <div className="font-bold text-white text-sm">{appt.customerName}</div>
                      <div className="text-xs text-gray-500 font-semibold mt-0.5">{appt.customerPhone}</div>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-gray-200">{appt.service}</span>
                      {appt.notes && <p className="text-[10px] text-gray-500 italic mt-0.5 truncate max-w-xs">{appt.notes}</p>}
                    </td>
                    <td className="p-4 font-medium">
                      <div>{new Date(appt.dateTime).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div>
                      <div className="text-gray-500 mt-0.5">{new Date(appt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        appt.status === 'confirmed'
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20'
                          : appt.status === 'cancelled'
                          ? 'bg-rose-950/40 text-rose-400 border-rose-500/20'
                          : 'bg-amber-950/40 text-amber-400 border-amber-500/20'
                      }`}>
                        {appt.status}
                      </span>
                    </td>
                    <td className="p-4 pr-6">
                      <div className="flex items-center justify-center space-x-2">
                        {appt.status !== 'confirmed' && (
                          <button
                            onClick={() => handleStatusChange(appt._id, 'confirmed')}
                            className="w-7 h-7 bg-emerald-950/60 hover:bg-emerald-950 text-emerald-400 rounded-lg flex items-center justify-center border border-emerald-500/20 transition"
                            title="Confirm Appointment"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        {appt.status !== 'cancelled' && (
                          <button
                            onClick={() => handleStatusChange(appt._id, 'cancelled')}
                            className="w-7 h-7 bg-rose-950/60 hover:bg-rose-950 text-rose-400 rounded-lg flex items-center justify-center border border-rose-500/20 transition"
                            title="Cancel Appointment"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        {appt.status !== 'pending' && (
                          <button
                            onClick={() => handleStatusChange(appt._id, 'pending')}
                            className="w-7 h-7 bg-amber-950/60 hover:bg-amber-950 text-amber-400 rounded-lg flex items-center justify-center border border-amber-500/20 transition"
                            title="Set Pending"
                          >
                            <Clock className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(appt._id)}
                          className="w-7 h-7 bg-gray-950 hover:bg-gray-800 text-gray-500 hover:text-white rounded-lg flex items-center justify-center border border-gray-850 transition"
                          title="Delete Booking"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Appointment Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-whatsapp" />
                <span>Create Booking Appointment</span>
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
              {/* Customer Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Customer Name *</label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  placeholder="e.g. Alice Johnson"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                  required
                />
              </div>

              {/* Customer Phone */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Customer Phone *</label>
                <input
                  type="text"
                  name="customerPhone"
                  value={formData.customerPhone}
                  onChange={handleInputChange}
                  placeholder="e.g. +15551112222"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                  required
                />
              </div>

              {/* Service Requested */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Service Requested *</label>
                <input
                  type="text"
                  name="service"
                  value={formData.service}
                  onChange={handleInputChange}
                  placeholder="e.g. Dental Checkup"
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                  required
                />
              </div>

              {/* Date & Time */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Date & Time *</label>
                <input
                  type="datetime-local"
                  name="dateTime"
                  value={formData.dateTime}
                  onChange={handleInputChange}
                  className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none transition calendar-picker-dark"
                  required
                />
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Special Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Any preferences or comments..."
                  rows="3"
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
                    <span>Save Appointment</span>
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

export default Appointments;
