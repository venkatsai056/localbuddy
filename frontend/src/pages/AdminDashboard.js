import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Shield, Users, Store, LogOut, Loader2, RefreshCw, Mail, Phone, Calendar, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('customers');

  const fetchDashboard = useCallback(async () => {
    const token = localStorage.getItem('admin-token');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get(`${API}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(res.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('admin-token');
        toast.error('Session expired. Please login again.');
        navigate('/admin/login');
      } else {
        toast.error('Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleLogout = () => {
    localStorage.removeItem('admin-token');
    navigate('/admin/login');
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f1117]">
        <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1117] text-white">
      {/* Top Bar */}
      <div className="bg-[#181a24] border-b border-zinc-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight" style={{fontFamily: "'Barlow Condensed', sans-serif", textTransform: 'uppercase'}}>
                Admin Dashboard
              </h1>
              <p className="text-zinc-500 text-xs">LocalBuddy Management</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={fetchDashboard}
              className="text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl"
              data-testid="admin-refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-xl gap-2"
              data-testid="admin-logout"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-[#181a24] border border-zinc-800 rounded-2xl p-6 hover:border-orange-500/30 transition-colors" data-testid="customer-count-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Customers</span>
            </div>
            <p className="text-4xl font-bold text-white" style={{fontFamily: "'Barlow Condensed', sans-serif"}} data-testid="customer-count">
              {data?.customer_count || 0}
            </p>
            <p className="text-zinc-500 text-sm mt-1">Registered customers</p>
          </div>

          <div className="bg-[#181a24] border border-zinc-800 rounded-2xl p-6 hover:border-orange-500/30 transition-colors" data-testid="vendor-count-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                <Store className="w-6 h-6 text-green-400" />
              </div>
              <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Vendors</span>
            </div>
            <p className="text-4xl font-bold text-white" style={{fontFamily: "'Barlow Condensed', sans-serif"}} data-testid="vendor-count">
              {data?.vendor_count || 0}
            </p>
            <p className="text-zinc-500 text-sm mt-1">Registered vendors</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'customers'
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                : 'bg-[#181a24] text-zinc-400 border border-zinc-800 hover:text-white hover:border-zinc-700'
            }`}
            data-testid="tab-customers"
          >
            <Users className="w-4 h-4 inline mr-2" />
            Customers ({data?.customer_count || 0})
          </button>
          <button
            onClick={() => setActiveTab('vendors')}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'vendors'
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                : 'bg-[#181a24] text-zinc-400 border border-zinc-800 hover:text-white hover:border-zinc-700'
            }`}
            data-testid="tab-vendors"
          >
            <Store className="w-4 h-4 inline mr-2" />
            Vendors ({data?.vendor_count || 0})
          </button>
        </div>

        {/* Customer Table */}
        {activeTab === 'customers' && (
          <div className="bg-[#181a24] border border-zinc-800 rounded-2xl overflow-hidden" data-testid="customer-table">
            <div className="px-6 py-4 border-b border-zinc-800">
              <h2 className="text-lg font-bold text-white" style={{fontFamily: "'Barlow Condensed', sans-serif", textTransform: 'uppercase'}}>
                Customer Details
              </h2>
            </div>
            {data?.customers?.length === 0 ? (
              <div className="p-12 text-center text-zinc-500">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No customers registered yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-zinc-800">
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">#</th>
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">Name</th>
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">Email</th>
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.customers?.map((c, i) => (
                      <tr key={c.user_id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors" data-testid={`customer-row-${i}`}>
                        <td className="px-6 py-4 text-zinc-500 text-sm">{i + 1}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {c.picture ? (
                              <img src={c.picture} alt="" className="w-8 h-8 rounded-full" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                                <Users className="w-4 h-4 text-blue-400" />
                              </div>
                            )}
                            <span className="text-white font-medium text-sm">{c.name || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="flex items-center gap-2 text-zinc-400 text-sm">
                            <Mail className="w-3.5 h-3.5" />
                            {c.email}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="flex items-center gap-2 text-zinc-400 text-sm">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(c.registered_at)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Vendor Table */}
        {activeTab === 'vendors' && (
          <div className="bg-[#181a24] border border-zinc-800 rounded-2xl overflow-hidden" data-testid="vendor-table">
            <div className="px-6 py-4 border-b border-zinc-800">
              <h2 className="text-lg font-bold text-white" style={{fontFamily: "'Barlow Condensed', sans-serif", textTransform: 'uppercase'}}>
                Vendor Details
              </h2>
            </div>
            {data?.vendors?.length === 0 ? (
              <div className="p-12 text-center text-zinc-500">
                <Store className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No vendors registered yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-zinc-800">
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">#</th>
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">Name</th>
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">Shop</th>
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">Contact</th>
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">Address</th>
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">Registered</th>
                      <th className="text-left px-6 py-3 text-xs text-zinc-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.vendors?.map((v, i) => (
                      <tr key={v.user_id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors" data-testid={`vendor-row-${i}`}>
                        <td className="px-6 py-4 text-zinc-500 text-sm">{i + 1}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                              <Store className="w-4 h-4 text-green-400" />
                            </div>
                            <div>
                              <p className="text-white font-medium text-sm">{v.name || 'N/A'}</p>
                              <p className="text-zinc-500 text-xs">{v.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-zinc-300 text-sm">{v.shop_name || 'N/A'}</td>
                        <td className="px-6 py-4">
                          {v.phone ? (
                            <span className="flex items-center gap-2 text-zinc-400 text-sm">
                              <Phone className="w-3.5 h-3.5" />
                              {v.phone}
                            </span>
                          ) : (
                            <span className="text-zinc-600 text-sm">No phone</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {v.address ? (
                            <span className="flex items-center gap-2 text-zinc-400 text-sm max-w-[200px] truncate">
                              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                              {v.address}
                            </span>
                          ) : (
                            <span className="text-zinc-600 text-sm">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="flex items-center gap-2 text-zinc-400 text-sm">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(v.registered_at)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                            v.is_active 
                              ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                              : 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20'
                          }`}>
                            {v.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
