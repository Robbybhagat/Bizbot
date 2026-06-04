import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ShoppingBag, Plus, Table, Check, X, ArrowRight, ArrowLeft, PlusCircle, MinusCircle, AlertCircle, ShoppingCart } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // View mode toggle: 'kanban' or 'table'
  const [viewMode, setViewMode] = useState('kanban');

  // Toast alert
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Add Order Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [items, setItems] = useState([{ name: '', qty: 1, price: '' }]);
  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/orders');
      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await api.put(`/orders/${id}/status`, { status: newStatus });
      if (response.data.success) {
        setOrders(prev =>
          prev.map(ord => ord._id === id ? { ...ord, status: newStatus } : ord)
        );
        showToast(`Order status updated to ${newStatus}!`, 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update order status.', 'danger');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order?')) return;
    try {
      const response = await api.delete(`/orders/${id}`);
      if (response.data.success) {
        setOrders(prev => prev.filter(ord => ord._id !== id));
        showToast('Order deleted successfully.', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to delete order.', 'danger');
    }
  };

  // Dynamic Item Inputs management
  const handleAddItemInput = () => {
    setItems(prev => [...prev, { name: '', qty: 1, price: '' }]);
  };

  const handleRemoveItemInput = (index) => {
    if (items.length === 1) return;
    setItems(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index, field, value) => {
    setItems(prev =>
      prev.map((item, idx) => {
        if (idx === index) {
          return {
            ...item,
            [field]: field === 'qty' ? parseInt(value) || 0 : value
          };
        }
        return item;
      })
    );
  };

  // Compute total in modal
  const calculateModalTotal = () => {
    return items.reduce((sum, item) => {
      const price = parseFloat(item.price) || 0;
      return sum + (item.qty * price);
    }, 0);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!customerName || !customerPhone) {
      setFormError('Please fill in customer details.');
      return;
    }

    // Validate items
    const invalidItem = items.some(item => !item.name || !item.price || parseFloat(item.price) <= 0);
    if (invalidItem) {
      setFormError('Please provide a name and positive price for all items.');
      return;
    }

    setFormSubmitting(true);
    try {
      const payload = {
        customerName,
        customerPhone,
        items: items.map(i => ({ name: i.name, qty: i.qty, price: parseFloat(i.price) })),
      };

      const response = await api.post('/orders', payload);
      if (response.data.success) {
        setOrders(prev => [response.data.order, ...prev]);
        setModalOpen(false);
        setCustomerName('');
        setCustomerPhone('');
        setItems([{ name: '', qty: 1, price: '' }]);
        showToast('Order created successfully!', 'success');
      }
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || 'Failed to create order.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Pipeline columns
  const columns = [
    { key: 'received', title: 'Received', color: 'border-blue-500/30 text-blue-400 bg-blue-950/20' },
    { key: 'preparing', title: 'Preparing', color: 'border-purple-500/30 text-purple-400 bg-purple-950/20' },
    { key: 'ready', title: 'Ready / Waiting', color: 'border-amber-500/30 text-amber-400 bg-amber-950/20' },
    { key: 'delivered', title: 'Delivered', color: 'border-emerald-500/30 text-emerald-400 bg-emerald-950/20' },
  ];

  const getNextStatus = (curr) => {
    if (curr === 'received') return 'preparing';
    if (curr === 'preparing') return 'ready';
    if (curr === 'ready') return 'delivered';
    return null;
  };

  const getPrevStatus = (curr) => {
    if (curr === 'delivered') return 'ready';
    if (curr === 'ready') return 'preparing';
    if (curr === 'preparing') return 'received';
    return null;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200 relative">
      {/* Toast alert */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center space-x-3.5 border transition-all duration-300 ${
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
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Orders Board</h2>
          <p className="text-gray-400 text-sm mt-1">Track orders in your business pipeline and handle fulfillment status.</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Layout toggler */}
          <div className="bg-gray-900 border border-gray-800 p-1.5 rounded-xl flex items-center space-x-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center space-x-1 transition ${
                viewMode === 'kanban' ? 'bg-gray-850 text-white shadow' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>Pipeline</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center space-x-1 transition ${
                viewMode === 'table' ? 'bg-gray-850 text-white shadow' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>List View</span>
            </button>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 font-bold px-4 py-3 rounded-xl flex items-center justify-center space-x-1.5 transition text-sm shadow-lg shadow-whatsapp/10"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Order</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <div className="w-8 h-8 border-3 border-whatsapp border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 text-xs font-semibold animate-pulse">Loading Orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gray-850 border border-gray-800 flex items-center justify-center text-gray-600 mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-300">No Orders Placed</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
              We couldn't find any orders in your dashboard. Create one manually or wait for incoming WhatsApp inquiries.
            </p>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE LIST VIEW */
        <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-950/40 border-b border-gray-850 text-xs font-bold text-gray-400 uppercase tracking-wider">
                  <th className="p-4 pl-6">Order ID</th>
                  <th className="p-4">Customer Details</th>
                  <th className="p-4">Items Summary</th>
                  <th className="p-4">Total Price</th>
                  <th className="p-4">Pipeline Status</th>
                  <th className="p-4 text-center pr-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-850 text-xs text-gray-300">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-gray-800/20 transition duration-150">
                    <td className="p-4 pl-6 font-mono text-gray-500 font-semibold">
                      #{ord._id.slice(-6).toUpperCase()}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-white text-sm">{ord.customerName}</div>
                      <div className="text-xs text-gray-500 font-semibold mt-0.5">{ord.customerPhone}</div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-0.5">
                        {ord.items.map((i, idx) => (
                          <div key={idx} className="text-gray-300">
                            {i.name} <span className="text-gray-500">x{i.qty}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 font-bold text-white text-sm">
                      ${ord.total.toFixed(2)}
                    </td>
                    <td className="p-4">
                      <select
                        value={ord.status}
                        onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                        className="bg-gray-950 border border-gray-850 text-xs rounded-lg px-2.5 py-1 text-gray-300 font-bold outline-none cursor-pointer"
                      >
                        <option value="received">Received</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </td>
                    <td className="p-4 pr-6 text-center">
                      <button
                        onClick={() => handleDelete(ord._id)}
                        className="text-gray-500 hover:text-rose-400 p-1.5 rounded hover:bg-rose-950/20 transition"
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
      ) : (
        /* KANBAN PIPELINE VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
          {columns.map((col) => {
            const columnOrders = orders.filter(o => o.status === col.key);

            return (
              <div key={col.key} className="bg-gray-900 border border-gray-850 rounded-2xl flex flex-col max-h-[75vh]">
                {/* Column header */}
                <div className={`p-4 border-b border-gray-850 rounded-t-2xl flex items-center justify-between font-bold text-xs uppercase tracking-wider ${col.color}`}>
                  <span>{col.title}</span>
                  <span className="bg-gray-950/80 px-2 py-0.5 rounded-full text-[10px]">
                    {columnOrders.length}
                  </span>
                </div>

                {/* Column body */}
                <div className="p-4 overflow-y-auto space-y-4 flex-1">
                  {columnOrders.length === 0 ? (
                    <div className="py-8 text-center text-gray-650 text-xs font-semibold italic">
                      Empty column
                    </div>
                  ) : (
                    columnOrders.map((ord) => (
                      <div
                        key={ord._id}
                        className="bg-gray-950 border border-gray-800 rounded-xl p-4 space-y-3 shadow-md hover:border-gray-700 transition"
                      >
                        {/* Order header */}
                        <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 font-bold">
                          <span>#{ord._id.slice(-6).toUpperCase()}</span>
                          <span className="text-white font-sans font-bold">${ord.total.toFixed(2)}</span>
                        </div>

                        {/* Customer */}
                        <div>
                          <p className="text-xs font-extrabold text-gray-200">{ord.customerName}</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">{ord.customerPhone}</p>
                        </div>

                        {/* Items */}
                        <div className="border-t border-gray-900 pt-2 text-[10.5px] text-gray-400 space-y-0.5">
                          {ord.items.map((it, iidx) => (
                            <div key={iidx} className="flex justify-between">
                              <span className="truncate pr-2">{it.name}</span>
                              <span className="shrink-0 text-gray-500">x{it.qty}</span>
                            </div>
                          ))}
                        </div>

                        {/* Move action buttons */}
                        <div className="border-t border-gray-900 pt-2 flex items-center justify-between gap-2">
                          <button
                            onClick={() => handleDelete(ord._id)}
                            className="text-[10px] text-gray-600 hover:text-rose-400 font-bold"
                          >
                            Remove
                          </button>
                          
                          <div className="flex items-center space-x-1.5">
                            {getPrevStatus(ord.status) && (
                              <button
                                onClick={() => handleStatusChange(ord._id, getPrevStatus(ord.status))}
                                className="w-6 h-6 bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white border border-gray-800 rounded flex items-center justify-center transition"
                                title="Move Back"
                              >
                                <ArrowLeft className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {getNextStatus(ord.status) && (
                              <button
                                onClick={() => handleStatusChange(ord._id, getNextStatus(ord.status))}
                                className="w-6 h-6 bg-whatsapp/10 hover:bg-whatsapp text-whatsapp hover:text-gray-950 border border-whatsapp/20 hover:border-transparent rounded flex items-center justify-center transition"
                                title="Move Forward"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Order Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <ShoppingCart className="w-5 h-5 text-whatsapp" />
                <span>Create Customer Order</span>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Customer Name *</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Alice Johnson"
                    className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Customer Phone *</label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. +15551112222"
                    className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-full px-4 py-2.5 rounded-xl text-xs text-white outline-none placeholder-gray-700 transition"
                    required
                  />
                </div>
              </div>

              {/* Items Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Order Items *</label>
                  <button
                    type="button"
                    onClick={handleAddItemInput}
                    className="text-xs text-whatsapp hover:text-whatsapp-dark flex items-center space-x-1 transition font-bold"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                        placeholder="Item name"
                        className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp px-3 py-2 rounded-lg text-xs text-white outline-none placeholder-gray-700 transition flex-1"
                        required
                      />
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => handleItemChange(idx, 'qty', e.target.value)}
                        placeholder="Qty"
                        className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-14 px-2 py-2 rounded-lg text-xs text-white outline-none transition"
                        required
                      />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.price}
                        onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                        placeholder="Price"
                        className="bg-gray-950 border border-gray-800 focus:border-whatsapp focus:ring-1 focus:ring-whatsapp w-20 px-2 py-2 rounded-lg text-xs text-white outline-none placeholder-gray-700 transition"
                        required
                      />
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItemInput(idx)}
                          className="text-gray-500 hover:text-rose-400 p-1.5 transition"
                        >
                          <MinusCircle className="w-4.5 h-4.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Calculation Display */}
              <div className="flex items-center justify-between bg-gray-950 border border-gray-850 rounded-xl px-4 py-3 text-xs">
                <span className="text-gray-400 font-semibold uppercase tracking-wider">Total Amount:</span>
                <span className="text-white font-extrabold text-sm">${calculateModalTotal().toFixed(2)}</span>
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
                    <span>Save Order</span>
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

// Trash Icon Component since we deleted standard TrashIcon
const TrashIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </svg>
);

export default Orders;
