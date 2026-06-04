import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import StatCard from '../../components/StatCard';
import {
  Users,
  Calendar,
  ShoppingBag,
  HelpCircle,
  TrendingUp,
  MessageSquare,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  ZapOff
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const Dashboard = () => {
  const { business } = useAuth();
  const [stats, setStats] = useState({
    totalLeads: 0,
    appointmentsToday: 0,
    ordersPending: 0,
    faqHits: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Recharts message traffic mock data (past 7 days)
  const chartData = [
    { name: 'Mon', Messages: 32 },
    { name: 'Tue', Messages: 48 },
    { name: 'Wed', Messages: 41 },
    { name: 'Thu', Messages: 64 },
    { name: 'Fri', Messages: 72 },
    { name: 'Sat', Messages: 89 },
    { name: 'Sun', Messages: 104 },
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch all resources in parallel
        const [leadsRes, apptsRes, ordersRes, faqsRes] = await Promise.all([
          api.get('/leads'),
          api.get('/appointments'),
          api.get('/orders'),
          api.get('/faq'),
        ]);

        const leads = leadsRes.data.leads || [];
        const appts = apptsRes.data.appointments || [];
        const orders = ordersRes.data.orders || [];
        const faqs = faqsRes.data.faqs || [];

        // 1. Calculate Stats
        const totalLeads = leads.length;
        
        const todayStr = new Date().toDateString();
        const appointmentsToday = appts.filter(appt => {
          return new Date(appt.dateTime).toDateString() === todayStr;
        }).length;

        const ordersPending = orders.filter(o => 
          o.status === 'received' || o.status === 'preparing'
        ).length;

        const faqHits = faqs.reduce((sum, f) => sum + (f.hitCount || 0), 0);

        setStats({ totalLeads, appointmentsToday, ordersPending, faqHits });

        // 2. Compile Recent Activities
        const activities = [];
        
        // Add appointments to feed
        appts.slice(0, 3).forEach(a => {
          activities.push({
            id: a._id,
            type: 'appointment',
            title: `New appointment booked: ${a.customerName}`,
            detail: `${a.service} - ${new Date(a.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            time: new Date(a.createdAt || new Date()),
          });
        });

        // Add orders to feed
        orders.slice(0, 3).forEach(o => {
          activities.push({
            id: o._id,
            type: 'order',
            title: `Order #${o._id.slice(-6)} received`,
            detail: `${o.customerName} - $${o.total.toFixed(2)} (${o.status})`,
            time: new Date(o.createdAt || new Date()),
          });
        });

        // Add leads to feed
        leads.slice(0, 3).forEach(l => {
          activities.push({
            id: l._id,
            type: 'lead',
            title: `New WhatsApp lead captured: ${l.name}`,
            detail: `Interest: ${l.interest || 'General'}`,
            time: new Date(l.createdAt || new Date()),
          });
        });

        // Sort activities by time descending
        activities.sort((a, b) => b.time - a.time);
        setRecentActivities(activities.slice(0, 6));

      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setError('Failed to refresh dashboard details.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const isWhatsAppActive = business?.twilioSid && business?.twilioToken && business?.whatsappNumber;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-4">
        <div className="w-10 h-10 border-4 border-whatsapp border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-400 font-semibold animate-pulse">Computing Console Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Overview Dashboard</h2>
          <p className="text-gray-400 text-sm mt-1">Real-time metrics and customer interactions for Elite Dental Clinic.</p>
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-xs text-gray-500 font-bold bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5 flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Updated just now</span>
          </span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Leads"
          value={stats.totalLeads}
          icon={Users}
          description="Total users captured from chat"
          trend="+18% growth"
          trendType="success"
        />
        <StatCard
          title="Appointments Today"
          value={stats.appointmentsToday}
          icon={Calendar}
          description="Scheduled for today"
          trend={`${stats.appointmentsToday} active`}
          trendType={stats.appointmentsToday > 0 ? 'success' : 'neutral'}
        />
        <StatCard
          title="Orders Pending"
          value={stats.ordersPending}
          icon={ShoppingBag}
          description="Awaiting preparation/delivery"
          trend="Needs attention"
          trendType={stats.ordersPending > 0 ? 'warning' : 'neutral'}
        />
        <StatCard
          title="FAQ Bot Hits"
          value={stats.faqHits}
          icon={HelpCircle}
          description="Automated customer queries answered"
          trend="Saved 12.5 hrs"
          trendType="success"
        />
      </div>

      {/* Middle row: Chart & Status widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Messages Chart */}
        <div className="lg:col-span-8 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Bot Messages Sent</h3>
              <p className="text-xs text-gray-400">Total automated replies over the last 7 days</p>
            </div>
            <span className="text-xs font-semibold text-whatsapp bg-whatsapp/10 border border-whatsapp/20 px-2.5 py-1 rounded-full flex items-center space-x-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+34% Activity</span>
            </span>
          </div>

          <div className="h-64 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ left: -10, right: 10, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }}
                  labelStyle={{ color: '#9ca3af', fontWeight: 'bold' }}
                />
                <Line
                  type="monotone"
                  dataKey="Messages"
                  stroke="#25D366"
                  strokeWidth={3}
                  activeDot={{ r: 6 }}
                  dot={{ strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* WhatsApp Channel status widget */}
        <div className="lg:col-span-4 bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white">Channel Integration</h3>
            <p className="text-xs text-gray-400">Connect Twilio Gateway to link BizBot to your physical WhatsApp number.</p>
            
            <div className={`p-4 rounded-2xl border flex items-start space-x-3.5 ${
              isWhatsAppActive 
                ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400' 
                : 'bg-amber-950/20 border-amber-500/20 text-amber-400'
            }`}>
              {isWhatsAppActive ? (
                <>
                  <ShieldCheck className="w-6 h-6 shrink-0 text-whatsapp animate-bounce" />
                  <div>
                    <h4 className="text-sm font-bold text-white">Twilio API Online</h4>
                    <p className="text-xs text-gray-400 mt-0.5">Linked Number: <span className="font-semibold text-whatsapp">{business?.whatsappNumber}</span></p>
                  </div>
                </>
              ) : (
                <>
                  <ZapOff className="w-6 h-6 shrink-0 text-amber-400" />
                  <div>
                    <h4 className="text-sm font-bold text-white">Gateway Inactive</h4>
                    <p className="text-xs text-gray-400 mt-0.5">Please add your Twilio Account SID & Token in Settings to receive live customer texts.</p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-gray-850 mt-6 flex flex-col space-y-3">
            <Link
              to="/dashboard/chatbot"
              className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-1.5 transition"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Launch Simulator Sandbox</span>
            </Link>
            <Link
              to="/dashboard/settings"
              className="border border-gray-800 hover:border-gray-700 bg-gray-900/50 text-gray-300 text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-1.5 transition"
            >
              <span>Manage Credentials</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom row: Recent Activity Feed */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
          <span>Recent Activity Feed</span>
        </h3>
        
        {recentActivities.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-8 h-8 mx-auto mb-2 text-gray-600" />
            <p className="text-sm">No recent activities found. Try seeding database data.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {recentActivities.map((act) => (
              <div key={act.id + act.type} className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0">
                <div className="flex items-center space-x-3.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                    act.type === 'appointment' 
                      ? 'bg-blue-950/40 border-blue-500/20 text-blue-400'
                      : act.type === 'order'
                      ? 'bg-purple-950/40 border-purple-500/20 text-purple-400'
                      : 'bg-emerald-950/40 border-emerald-500/20 text-whatsapp'
                  }`}>
                    {act.type === 'appointment' && <Calendar className="w-4.5 h-4.5" />}
                    {act.type === 'order' && <ShoppingBag className="w-4.5 h-4.5" />}
                    {act.type === 'lead' && <Users className="w-4.5 h-4.5" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-200">{act.title}</p>
                    <p className="text-xs text-gray-500">{act.detail}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-600 font-medium">
                  {new Date(act.time).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
