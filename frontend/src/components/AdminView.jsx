import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Activity, Database, Key, Settings, Edit, Save, 
  X, CheckCircle, RefreshCw, BarChart2, ShieldAlert, Clock, LogIn, XCircle,
  TrendingUp, Globe, Server
} from 'lucide-react';

export default function AdminView({ token, user }) {
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Inline editing state
  const [editingUserId, setEditingUserId] = useState(null);
  const [editSubscription, setEditSubscription] = useState('free');
  const [editWordLimit, setEditWordLimit] = useState(1000);
  const [saving, setSaving] = useState(false);
  const [loginHistory, setLoginHistory] = useState([]);

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadAdminDashboard();
    }
  }, [user]);

  const loadAdminDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      
      const headers = { 'Authorization': `Bearer ${token}` };

      // 1. Fetch Admin Stats
      const statsRes = await fetch('http://localhost:5000/api/admin/stats', { headers });
      const statsData = await statsRes.json();
      if (!statsRes.ok) throw new Error(statsData.error || 'Failed to fetch admin stats.');
      setStats(statsData);

      // 2. Fetch Users List
      const usersRes = await fetch('http://localhost:5000/api/admin/users', { headers });
      const usersData = await usersRes.json();
      if (!usersRes.ok) throw new Error(usersData.error || 'Failed to fetch users list.');
      setUsersList(usersData.users || []);

      // 3. Fetch Login History
      const historyRes = await fetch('http://localhost:5000/api/admin/login-history', { headers });
      const historyData = await historyRes.json();
      if (historyRes.ok) setLoginHistory(historyData.history || []);

    } catch (err) {
      setError(err.message || 'Error compiling administrative metrics.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = (userItem) => {
    setEditingUserId(userItem.id);
    setEditSubscription(userItem.subscription);
    setEditWordLimit(userItem.word_limit);
  };

  const handleSaveUser = async (userId) => {
    setSaving(true);
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subscription: editSubscription,
          wordLimit: editWordLimit
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Update local state
      setUsersList(usersList.map(u => 
        u.id === userId 
          ? { ...u, subscription: editSubscription, word_limit: editWordLimit }
          : u
      ));
      setEditingUserId(null);
      
      // Reload stats
      const headers = { 'Authorization': `Bearer ${token}` };
      const statsRes = await fetch('http://localhost:5000/api/admin/stats', { headers });
      const statsData = await statsRes.json();
      if (statsRes.ok) setStats(statsData);

    } catch (err) {
      alert(err.message || 'Error updating user.');
    } finally {
      setSaving(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto py-20 text-center space-y-8 px-4"
      >
        <div className="relative inline-flex items-center justify-center">
          <div className="absolute inset-0 bg-red-500 rounded-full blur-xl opacity-20"></div>
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full shadow-xl relative z-10">
            <ShieldAlert className="w-12 h-12 text-red-500" />
          </div>
        </div>
        <div className="space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Admin Access Only</h2>
          <p className="text-slate-600 dark:text-slate-400 font-medium">
            This workspace is reserved for platform administrators. Log in with admin credentials to gain access.
          </p>
        </div>
      </motion.div>
    );
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 max-w-6xl mx-auto px-4 pb-20 mt-8 relative"
    >
      {/* BACKGROUND ACCENTS */}
      <div className="absolute top-0 right-20 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-40 left-10 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl shadow-inner border border-purple-200 dark:border-purple-800/50">
            <Settings className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Control Panel
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">
              Monitor system activities, analyze data throughput, and manage user accounts.
            </p>
          </div>
        </div>
        <button 
          onClick={loadAdminDashboard}
          className="px-6 py-3 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm rounded-xl flex items-center gap-2 shadow-sm hover:shadow-md transition-all group"
        >
          <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
          <span>Refresh Console</span>
        </button>
      </motion.div>

      {error && (
        <motion.div variants={itemVariants} className="p-5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-2xl text-red-600 dark:text-red-400 text-sm flex items-center gap-3 font-bold shadow-sm">
          <ShieldAlert className="w-6 h-6 flex-shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      {loading ? (
        <div className="glass-panel rounded-3xl p-20 text-center flex flex-col items-center justify-center gap-4 bg-white dark:bg-slate-900/50 shadow-sm border-slate-200 dark:border-slate-800">
          <div className="w-10 h-10 rounded-full border-4 border-purple-500 border-t-transparent animate-spin"></div>
          <p className="text-slate-500 font-bold text-lg">Compiling system metrics...</p>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* SYSTEM SUMMARY METRICS */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: "Total Users", value: stats?.totalUsers, desc: "Active accounts registered", icon: <Users className="w-6 h-6 opacity-20" />, color: "text-blue-600 dark:text-blue-400" },
              { label: "Total Scans Run", value: stats?.totalScans.toLocaleString(), desc: "Database transactions", icon: <Activity className="w-6 h-6 opacity-20" />, color: "text-cyan-600 dark:text-cyan-400" },
              { label: "Words Scanned", value: stats?.totalWordsAnalyzed.toLocaleString(), desc: "Analyzed word count volume", icon: <Database className="w-6 h-6 opacity-20" />, color: "text-purple-600 dark:text-purple-400" },
              { label: "Enterprise Plans", value: stats?.subscriptions?.enterprise, desc: "Enterprise contracts active", icon: <Key className="w-6 h-6 opacity-20" />, color: "text-emerald-600 dark:text-emerald-400" }
            ].map((stat, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5 }}
                className="glass-panel p-6 rounded-3xl border-slate-200 dark:border-slate-800 space-y-3 relative overflow-hidden group shadow-sm hover:shadow-xl transition-all duration-300 bg-white dark:bg-slate-900/50"
              >
                <div className={`absolute top-0 right-0 p-6 ${stat.color} transform group-hover:scale-125 transition-transform duration-500`}>
                  {stat.icon}
                </div>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">{stat.label}</p>
                <h3 className={`text-4xl font-black ${stat.color}`}>{stat.value}</h3>
                <p className="text-xs text-slate-500 font-medium">{stat.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* SVG TIMELINE GRAPH */}
          <motion.div variants={itemVariants} className="glass-panel rounded-3xl p-6 md:p-8 border-slate-200 dark:border-slate-800 space-y-6 bg-white dark:bg-slate-900/50 shadow-sm relative overflow-hidden">
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <h3 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
              <BarChart2 className="w-6 h-6 text-cyan-500" />
              <span>System Activity Load</span>
            </h3>

            {/* Custom SVG Line Chart with Area fill */}
            <div className="w-full h-56 md:h-72 pt-6 relative z-10">
              <svg className="w-full h-full" viewBox="0 0 700 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="glowArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4"/>
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0"/>
                  </linearGradient>
                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>
                {/* Horizontal Gridlines */}
                <line x1="0" y1="50" x2="700" y2="50" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" strokeDasharray="5" />
                <line x1="0" y1="100" x2="700" y2="100" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" strokeDasharray="5" />
                <line x1="0" y1="150" x2="700" y2="150" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" strokeDasharray="5" />
                
                {/* SVG Area */}
                <path 
                  d="M 50 160 L 130 150 L 210 140 L 290 120 L 370 95 L 450 75 L 530 50 L 610 20 L 610 180 L 50 180 Z" 
                  fill="url(#glowArea)" 
                />

                {/* SVG Line path */}
                <path 
                  d="M 50 160 L 130 150 L 210 140 L 290 120 L 370 95 L 450 75 L 530 50 L 610 20" 
                  fill="none" 
                  stroke="#06b6d4" 
                  strokeWidth="4" 
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#glow)"
                />

                {/* Data Points */}
                <circle cx="50" cy="160" r="6" fill="#06b6d4" stroke="currentColor" className="text-white dark:text-slate-900" strokeWidth="2" />
                <circle cx="130" cy="150" r="6" fill="#06b6d4" stroke="currentColor" className="text-white dark:text-slate-900" strokeWidth="2" />
                <circle cx="210" cy="140" r="6" fill="#06b6d4" stroke="currentColor" className="text-white dark:text-slate-900" strokeWidth="2" />
                <circle cx="290" cy="120" r="6" fill="#06b6d4" stroke="currentColor" className="text-white dark:text-slate-900" strokeWidth="2" />
                <circle cx="370" cy="95" r="6" fill="#06b6d4" stroke="currentColor" className="text-white dark:text-slate-900" strokeWidth="2" />
                <circle cx="450" cy="75" r="6" fill="#06b6d4" stroke="currentColor" className="text-white dark:text-slate-900" strokeWidth="2" />
                <circle cx="530" cy="50" r="6" fill="#06b6d4" stroke="currentColor" className="text-white dark:text-slate-900" strokeWidth="2" />
                <circle cx="610" cy="20" r="6" fill="#06b6d4" stroke="currentColor" className="text-white dark:text-slate-900" strokeWidth="2" />
              </svg>
            </div>
            
            <div className="flex justify-between text-xs font-bold text-slate-500 px-4">
              <span>May 29</span>
              <span>May 31</span>
              <span>Jun 02</span>
              <span className="text-cyan-600 dark:text-cyan-400 bg-cyan-100 dark:bg-cyan-950/30 px-3 py-1 rounded-full">Today (Jun 04)</span>
            </div>
          </motion.div>

          {/* USER REGISTRY TABLE */}
          <motion.div variants={itemVariants} className="space-y-6">
            <h3 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
              <Users className="w-6 h-6 text-purple-500" />
              <span>User Base Management</span>
            </h3>

            <div className="glass-panel rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900/50 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider font-bold text-[10px]">
                      <th className="p-5 pl-6">ID</th>
                      <th className="p-5">Name</th>
                      <th className="p-5">Email</th>
                      <th className="p-5">Role</th>
                      <th className="p-5">Subscription</th>
                      <th className="p-5">Limit quota</th>
                      <th className="p-5 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((usr) => {
                      const isEditing = editingUserId === usr.id;
                      return (
                        <tr key={usr.id} className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="p-5 pl-6 text-slate-500 font-mono text-xs">{usr.id}</td>
                          <td className="p-5 font-bold text-slate-800 dark:text-slate-200">{usr.name}</td>
                          <td className="p-5 text-slate-600 dark:text-slate-400 font-mono text-xs">{usr.email}</td>
                          <td className="p-5">
                            <span className={`px-3 py-1 rounded-md text-[10px] uppercase font-bold font-mono tracking-wider border ${
                              usr.role === 'admin' 
                                ? 'bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-900/50' 
                                : 'bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700/50'
                            }`}>
                              {usr.role}
                            </span>
                          </td>
                          <td className="p-5">
                            {isEditing ? (
                              <select
                                value={editSubscription}
                                onChange={(e) => setEditSubscription(e.target.value)}
                                className="bg-white dark:bg-slate-900 border border-blue-500 rounded-lg p-2 text-xs font-bold text-slate-800 dark:text-slate-200 outline-none shadow-sm"
                              >
                                <option value="free">free</option>
                                <option value="pro">pro</option>
                                <option value="enterprise">enterprise</option>
                              </select>
                            ) : (
                              <span className={`px-3 py-1 rounded-md text-[10px] uppercase font-bold font-mono tracking-wider border ${
                                usr.subscription === 'enterprise' 
                                  ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50' 
                                  : usr.subscription === 'pro' 
                                    ? 'bg-cyan-100 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-900/50' 
                                    : 'bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700/50'
                              }`}>
                                {usr.subscription}
                              </span>
                            )}
                          </td>
                          <td className="p-5 font-mono text-xs font-bold text-slate-600 dark:text-slate-400">
                            {isEditing ? (
                              <input 
                                type="number"
                                value={editWordLimit}
                                onChange={(e) => setEditWordLimit(parseInt(e.target.value))}
                                className="bg-white dark:bg-slate-900 border border-blue-500 rounded-lg p-2 text-xs w-24 text-slate-800 dark:text-slate-200 font-mono outline-none shadow-sm"
                              />
                            ) : (
                              `${usr.words_scanned.toLocaleString()} / ${usr.word_limit.toLocaleString()}`
                            )}
                          </td>
                          <td className="p-5 pr-6 text-right">
                            {isEditing ? (
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleSaveUser(usr.id)}
                                  disabled={saving}
                                  className="p-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-sm hover:shadow-md transition-all disabled:opacity-50"
                                  title="Save"
                                >
                                  <Save className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setEditingUserId(null)}
                                  disabled={saving}
                                  className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg shadow-sm hover:shadow-md transition-all disabled:opacity-50"
                                  title="Cancel"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleStartEdit(usr)}
                                className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg transition-all shadow-sm"
                                title="Edit Subscription/Quota"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>

          {/* LOGIN HISTORY TABLE */}
          <motion.div variants={itemVariants} className="space-y-6">
            <h3 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
              <Clock className="w-6 h-6 text-indigo-500" />
              <span>Login History & Audits</span>
              <span className="ml-3 px-2.5 py-1 bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50 rounded-md text-[10px] font-bold tracking-wider uppercase">
                {loginHistory.length} logs
              </span>
            </h3>

            <div className="glass-panel rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900/50 shadow-sm">
              <div className="overflow-x-auto">
                {loginHistory.length === 0 ? (
                  <div className="p-16 text-center text-slate-500 font-medium flex flex-col items-center gap-4">
                    <Server className="w-12 h-12 text-slate-300 dark:text-slate-700" />
                    <span>No login attempts recorded yet. They will appear here after the first login.</span>
                  </div>
                ) : (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider font-bold text-[10px]">
                        <th className="p-5 pl-6">ID</th>
                        <th className="p-5">Status</th>
                        <th className="p-5">Email / Account</th>
                        <th className="p-5">IP Source</th>
                        <th className="p-5">Client Profile</th>
                        <th className="p-5 pr-6 text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loginHistory.map((entry, idx) => (
                        <tr key={entry.id} className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="p-5 pl-6 text-slate-400 font-mono text-xs font-bold">#{entry.id}</td>
                          <td className="p-5">
                            {entry.status === 'success' ? (
                              <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 rounded-md text-[10px] font-bold tracking-wider uppercase w-fit">
                                <CheckCircle className="w-3.5 h-3.5" /> SUCCESS
                              </span>
                            ) : (
                              <span className="flex items-center gap-1.5 px-3 py-1 bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/50 rounded-md text-[10px] font-bold tracking-wider uppercase w-fit">
                                <XCircle className="w-3.5 h-3.5" /> FAILED
                              </span>
                            )}
                          </td>
                          <td className="p-5">
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-800 dark:text-slate-200">{entry.email}</span>
                              <span className="text-xs text-slate-500 font-medium">{entry.user_name || <span className="italic">Unknown User</span>}</span>
                            </div>
                          </td>
                          <td className="p-5 font-mono text-xs text-slate-600 dark:text-slate-400">
                            <span className="flex items-center gap-1.5">
                              <Globe className="w-3.5 h-3.5 text-slate-400" />
                              {entry.ip_address}
                            </span>
                          </td>
                          <td className="p-5 text-xs text-slate-500 font-medium max-w-[200px] truncate" title={entry.user_agent}>
                            {entry.user_agent
                              ? entry.user_agent.replace(/\(.*?\)/g, '').trim().substring(0, 50) + '...'
                              : 'Unknown Client'}
                          </td>
                          <td className="p-5 pr-6 text-right text-slate-500 font-mono text-xs font-bold whitespace-nowrap">
                            {new Date(entry.created_at).toLocaleString(undefined, { 
                              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </motion.div>

        </div>
      )}

    </motion.div>
  );
}
