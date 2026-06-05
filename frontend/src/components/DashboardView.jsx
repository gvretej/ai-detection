import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  History, Calendar, FileText, Download, Trash2, Search, 
  Layers, BarChart2, ShieldAlert, CheckCircle2, ChevronRight,
  TrendingUp, Activity
} from 'lucide-react';

export default function DashboardView({ token, user, setTab }) {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Comparative tool state
  const [firstReportId, setFirstReportId] = useState('');
  const [secondReportId, setSecondReportId] = useState('');
  const [comparisonResults, setComparisonResults] = useState(null);
  const [comparing, setComparing] = useState(false);

  // Selected report detail modal
  const [selectedReport, setSelectedReport] = useState(null);
  const [viewingReportDetails, setViewingReportDetails] = useState(false);

  useEffect(() => {
    if (token) {
      fetchReports();
    }
  }, [token]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/reports', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch reports.');
      setReports(data.reports || []);
    } catch (err) {
      setError(err.message || 'Error loading dashboard logs.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this scan report?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/reports/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      // Update local state
      setReports(reports.filter(r => r.id !== id));
      if (firstReportId === id) setFirstReportId('');
      if (secondReportId === id) setSecondReportId('');
      if (comparisonResults && (comparisonResults.reportA.id === id || comparisonResults.reportB.id === id)) {
        setComparisonResults(null);
      }
    } catch (err) {
      alert(err.message || 'Error deleting report.');
    }
  };

  const handleDownloadPdf = (id, e) => {
    e.stopPropagation();
    window.open(`http://localhost:5000/api/reports/${id}/pdf`, '_blank');
  };

  const handleCompare = async () => {
    if (!firstReportId || !secondReportId) {
      alert("Please select two different reports to run comparison.");
      return;
    }
    if (firstReportId === secondReportId) {
      alert("Please select two DIFFERENT reports.");
      return;
    }

    setComparing(true);
    setComparisonResults(null);
    try {
      const res = await fetch('http://localhost:5000/api/reports/compare', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ firstId: firstReportId, secondId: secondReportId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setComparisonResults(data.comparison);
    } catch (err) {
      alert(err.message || 'Comparison scan failed.');
    } finally {
      setComparing(false);
    }
  };

  const handleViewDetails = async (id) => {
    try {
      setViewingReportDetails(true);
      const res = await fetch(`http://localhost:5000/api/reports/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSelectedReport(data);
    } catch (err) {
      alert(err.message || 'Error fetching details.');
      setViewingReportDetails(false);
    }
  };

  const filteredReports = reports.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase()) || 
    r.id.toLowerCase().includes(search.toLowerCase())
  );

  const wordPercent = user ? Math.min((user.words_scanned / user.word_limit) * 100, 100) : 0;

  if (!token) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto py-20 text-center space-y-8 px-4"
      >
        <div className="relative inline-flex items-center justify-center">
          <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-20"></div>
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full shadow-xl relative z-10">
            <History className="w-12 h-12 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
        
        <div className="space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">User Workspace</h2>
          <p className="text-slate-600 dark:text-slate-400 font-medium">
            Please Sign Up or Log In to view your usage dashboard, track quotas, store report logs, and compare document outputs.
          </p>
        </div>
        
        <button 
          onClick={() => setTab('auth')}
          className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
        >
          Access Portal
        </button>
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
      <div className="absolute top-0 left-20 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-40 right-10 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      
      {/* HEADER SECTION */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 font-medium">
            Welcome back, <strong className="text-slate-900 dark:text-slate-200">{user?.name}</strong>. Track your subscriptions and reports list.
          </p>
        </div>

        {/* Quota display */}
        <div className="w-full md:w-72 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400 font-semibold">Words Scanned</span>
            <span className="font-mono font-bold text-slate-900 dark:text-slate-200">{user?.words_scanned.toLocaleString()} / {user?.word_limit.toLocaleString()}</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden shadow-inner">
            <div 
              className={`h-full rounded-full bg-gradient-to-r ${wordPercent > 85 ? 'from-red-500 to-orange-500' : 'from-blue-500 to-cyan-500'} transition-all duration-1000 ease-out`}
              style={{ width: `${wordPercent}%` }}
            ></div>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-blue-500"/> {user?.subscription} Tier</span>
            <span>{Math.round(wordPercent)}% used</span>
          </div>
        </div>
      </motion.div>

      {/* STATS TILES */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Plan Level", value: user?.subscription, desc: "Quotas reset at monthly cycle.", color: "text-cyan-600 dark:text-cyan-400", icon: <TrendingUp className="w-6 h-6 opacity-20" /> },
          { label: "Total Reports Saved", value: reports.length, desc: "Manage, export or delete below.", color: "text-purple-600 dark:text-purple-400", icon: <FileText className="w-6 h-6 opacity-20" /> },
          { label: "Words Scanned", value: user?.words_scanned.toLocaleString(), desc: "Total volume since creation.", color: "text-blue-600 dark:text-blue-400", icon: <BarChart2 className="w-6 h-6 opacity-20" /> }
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
            <h3 className={`text-4xl font-black uppercase ${stat.color}`}>{stat.value}</h3>
            <p className="text-xs text-slate-500 font-medium">{stat.desc}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* DASHBOARD GRID: HISTORY LOGS & COMPARATIVE SCANNER */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* SCAN LOGS TABLE (COLUMNS 1 & 2) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h3 className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <History className="w-6 h-6 text-blue-500" />
              <span>Scan Report Log</span>
            </h3>
            
            {/* Search filter */}
            <div className="relative w-full sm:w-64 group">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text"
                placeholder="Search scans..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-400 text-slate-800 dark:text-slate-200 transition-all shadow-sm"
              />
            </div>
          </div>

          {loading ? (
            <div className="glass-panel rounded-3xl p-16 text-center flex flex-col items-center justify-center gap-4 bg-white dark:bg-slate-900/50 shadow-sm border-slate-200 dark:border-slate-800">
              <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
              <p className="text-slate-500 font-bold">Loading scans registry...</p>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="glass-panel rounded-3xl p-16 text-center flex flex-col items-center justify-center gap-4 bg-white dark:bg-slate-900/50 shadow-sm border-slate-200 dark:border-slate-800">
              <FileText className="w-12 h-12 text-slate-300 dark:text-slate-700" />
              <div className="space-y-1">
                <p className="text-lg font-bold text-slate-700 dark:text-slate-300">No reports found.</p>
                <p className="text-sm text-slate-500">Run a new scan to start building your history.</p>
              </div>
              <button 
                onClick={() => setTab('detector')}
                className="mt-4 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                Scan A Document
              </button>
            </div>
          ) : (
            <div className="glass-panel rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900/50 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider font-bold text-[10px]">
                      <th className="p-5 pl-6">Title</th>
                      <th className="p-5">AI Score</th>
                      <th className="p-5">Words</th>
                      <th className="p-5">Scan Date</th>
                      <th className="p-5 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {filteredReports.map((report) => (
                        <motion.tr 
                          key={report.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          onClick={() => handleViewDetails(report.id)}
                          className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors group"
                        >
                          <td className="p-5 pl-6 font-bold text-slate-800 dark:text-slate-200 truncate max-w-[180px]">
                            {report.title}
                          </td>
                          <td className="p-5">
                            <span className={`px-2.5 py-1 rounded-md font-mono font-bold text-xs ${
                              report.ai_score > 70 
                                ? 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/50' 
                                : report.ai_score > 35 
                                  ? 'bg-yellow-100 dark:bg-yellow-950/40 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-900/50' 
                                  : 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/50'
                            }`}>
                              {report.ai_score}%
                            </span>
                          </td>
                          <td className="p-5 text-slate-600 dark:text-slate-400 font-mono font-medium">
                            {report.total_words}
                          </td>
                          <td className="p-5 text-slate-500 font-mono text-xs font-medium">
                            {new Date(report.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td className="p-5 pr-6 text-right flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => handleDownloadPdf(report.id, e)}
                              className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg transition-all shadow-sm opacity-0 group-hover:opacity-100 focus:opacity-100"
                              title="Download PDF"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => handleDelete(report.id, e)}
                              className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-300 dark:hover:border-red-700 text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-all shadow-sm opacity-0 group-hover:opacity-100 focus:opacity-100"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* DOCUMENT COMPARISON PORTAL (COLUMN 3) */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
            <Layers className="w-6 h-6 text-cyan-500" />
            <span>Document Comparer</span>
          </h3>

          <div className="glass-panel rounded-3xl p-6 md:p-8 border-slate-200 dark:border-slate-800 space-y-6 bg-white dark:bg-slate-900/50 shadow-sm relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl"></div>
            
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
              Compare probability indexes and structural changes across two of your past scans.
            </p>

            <div className="space-y-4 relative z-10">
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block ml-1">Document A</label>
                <select
                  value={firstReportId}
                  onChange={(e) => setFirstReportId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-blue-500/50 transition-shadow font-medium"
                >
                  <option value="">Select first document...</option>
                  {reports.map(r => (
                    <option key={r.id} value={r.id}>{r.title} ({r.ai_score}% AI)</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block ml-1">Document B</label>
                <select
                  value={secondReportId}
                  onChange={(e) => setSecondReportId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-blue-500/50 transition-shadow font-medium"
                >
                  <option value="">Select second document...</option>
                  {reports.map(r => (
                    <option key={r.id} value={r.id}>{r.title} ({r.ai_score}% AI)</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleCompare}
                disabled={comparing || !firstReportId || !secondReportId}
                className="w-full py-3.5 mt-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none"
              >
                {comparing ? 'Compiling delta values...' : 'Compare Documents'}
              </button>
            </div>

            {/* COMPARISON RESULTS SCREEN */}
            <AnimatePresence>
              {comparisonResults && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="pt-6 border-t border-slate-100 dark:border-slate-800/80 space-y-5"
                >
                  <h4 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-purple-500" />
                    <span>Comparison Delta</span>
                  </h4>

                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-inner">
                      <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase mb-1">DOC A AI SCORE</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{comparisonResults.reportA.ai_score}%</p>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-inner">
                      <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase mb-1">DOC B AI SCORE</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{comparisonResults.reportB.ai_score}%</p>
                    </div>
                  </div>

                  <div className="space-y-3 font-medium text-sm text-slate-600 dark:text-slate-300 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span>AI Score Delta:</span>
                      <strong className="text-blue-600 dark:text-blue-400 text-base">{comparisonResults.aiDifference}%</strong>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span>Word Count Delta:</span>
                      <strong className="text-cyan-600 dark:text-cyan-400 text-base">{comparisonResults.wordDifference} words</strong>
                    </div>
                    <div className="flex justify-between items-center pt-1">
                      <span>More AI-like:</span>
                      <strong className="text-purple-600 dark:text-purple-400">
                        {comparisonResults.moreAiGenerated === 'first' ? 'Document A' : comparisonResults.moreAiGenerated === 'second' ? 'Document B' : 'Identical score'}
                      </strong>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </motion.div>

      {/* SELECTED REPORT SPECIFIC MODAL */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="glass-panel rounded-3xl border-slate-200 dark:border-slate-800 max-w-3xl w-full p-8 space-y-6 bg-white dark:bg-slate-900 shadow-2xl relative max-h-[85vh] flex flex-col"
            >
              <button 
                onClick={() => setSelectedReport(null)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              >
                ✕
              </button>
              
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white pr-8 truncate">{selectedReport.title}</h3>
              
              <div className="flex flex-wrap gap-4 text-sm font-bold text-slate-500 border-b border-slate-100 dark:border-slate-800 pb-4">
                <span className={`px-2.5 py-1 rounded border ${selectedReport.ai_score > 70 ? 'bg-red-50 dark:bg-red-950/30 text-red-600 border-red-200 dark:border-red-900/50' : 'bg-green-50 dark:bg-green-950/30 text-green-600 border-green-200 dark:border-green-900/50'}`}>
                  AI score: {selectedReport.ai_score}%
                </span>
                <span className="flex items-center gap-1.5"><FileText className="w-4 h-4"/> {selectedReport.total_words} words</span>
                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4"/> {new Date(selectedReport.created_at).toLocaleDateString()}</span>
              </div>

              {/* Scrollable highlighted sentence preview */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-slate-50 dark:bg-slate-950 text-base leading-loose overflow-y-auto flex-grow font-medium shadow-inner">
                {selectedReport.sentences.map((s, i) => {
                  let colorClass = 'text-green-800 dark:text-green-300 bg-green-100/50 dark:bg-green-900/20';
                  if (s.label === 'ai') colorClass = 'text-red-800 dark:text-red-300 bg-red-100/50 dark:bg-red-900/20';
                  else if (s.label === 'mixed') colorClass = 'text-yellow-800 dark:text-yellow-300 bg-yellow-100/50 dark:bg-yellow-900/20';
                  return (
                    <span key={i} className={`mr-1.5 px-1 rounded transition-colors ${colorClass}`}>
                      {s.text}
                    </span>
                  );
                })}
              </div>

              <div className="flex justify-end gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button 
                  onClick={() => setSelectedReport(null)}
                  className="px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors shadow-sm"
                >
                  Close View
                </button>
                <button 
                  onClick={(e) => { setSelectedReport(null); handleDownloadPdf(selectedReport.id, e); }}
                  className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 flex items-center gap-2 group"
                >
                  <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                  <span>Download PDF</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
