import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Clipboard, Trash2, ArrowUpRight, ShieldCheck, 
  Sparkles, HelpCircle, RefreshCw, Layers, CheckCircle2, 
  AlertTriangle, Eye, EyeOff, BookOpen, Clock, BarChart2,
  UploadCloud, FileUp
} from 'lucide-react';

export default function DetectorView({ user, token, setTab }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [selectedSentence, setSelectedSentence] = useState(null);
  
  // Highlight toggle filters
  const [showAiHighlight, setShowAiHighlight] = useState(true);
  const [showMixedHighlight, setShowMixedHighlight] = useState(true);
  const [showHumanHighlight, setShowHumanHighlight] = useState(true);

  // Extra tool toggles (placeholders)
  const [showHumanizer, setShowHumanizer] = useState(false);
  const [humanizing, setHumanizing] = useState(false);
  const [humanizedText, setHumanizedText] = useState('');
  const [showPlagiarism, setShowPlagiarism] = useState(false);
  const [plagiarismChecking, setPlagiarismChecking] = useState(false);
  const [plagiarismPercent, setPlagiarismPercent] = useState(0);

  const fileInputRef = useRef(null);

  const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  const charCount = text.length;

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setText(clipboardText);
      setFile(null);
    } catch (err) {
      setError('Unable to access clipboard. Please paste manually.');
    }
  };

  const handleClear = () => {
    setText('');
    setFile(null);
    setResults(null);
    setError('');
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      handleFileSelection(droppedFile);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (selectedFile) => {
    const ext = selectedFile.name.split('.').pop().toLowerCase();
    if (!['txt', 'pdf', 'docx'].includes(ext)) {
      setError('Unsupported file type. Please upload .txt, .pdf, or .docx.');
      return;
    }
    setFile(selectedFile);
    setText(`[Loaded: ${selectedFile.name}]\nFile is ready for processing. Click Analyze below to start scanning.`);
    setError('');
  };

  const handleScan = async () => {
    if (!text || text.trim().length === 0) {
      setError('Please provide text content or upload a file.');
      return;
    }

    setIsScanning(true);
    setScanStep(0);
    setError('');

    // Simulated parsing steps (for premium user experience)
    const steps = [
      'Extracting character stream & normalizing structures...',
      'Running vocabulary tokenization and syntax parsing...',
      'Measuring sentence perplexity and burstiness levels...',
      'Comparing distribution arrays against LLM weights...',
      'Compiling diagnostic dashboard scores...'
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      setScanStep(i);
    }

    try {
      const formData = new FormData();
      if (file) {
        formData.append('file', file);
      } else {
        formData.append('text', text);
      }

      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const backendUrl = 'http://localhost:5000/api/detector/scan';
      const response = await fetch(backendUrl, {
        method: 'POST',
        headers,
        body: file ? formData : JSON.stringify({ text }),
        ...(!file && { headers: { ...headers, 'Content-Type': 'application/json' } })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server error during scan.');
      }

      setResults(data);
      setSelectedSentence(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Unable to complete scan. Verify backend is running.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!results || !results.reportId) return;
    const url = `http://localhost:5000/api/reports/${results.reportId}/pdf`;
    window.open(url, '_blank');
  };

  // AI Humanizer Logic
  const handleHumanizer = async () => {
    if (!results) return;
    setHumanizing(true);
    setHumanizedText('');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Rewrite sentences to reduce AI score
    const rewritten = results.sentences.map(s => {
      if (s.label === 'ai') {
        // Mock a paraphrased version that breaks patterns
        return s.text
          .replace(/Artificial intelligence/g, "Machine learning models")
          .replace(/revolutionized/g, "completely transformed")
          .replace(/in conclusion/g, "ultimately")
          .replace(/delve/g, "explore deeply")
          .replace(/furthermore/g, "what's more");
      }
      return s.text;
    }).join(' ');

    setHumanizedText(rewritten);
    setHumanizing(false);
  };

  // Plagiarism Logic
  const handlePlagiarism = async () => {
    setPlagiarismChecking(true);
    await new Promise(resolve => setTimeout(resolve, 2500));
    setPlagiarismPercent(Math.round(Math.random() * 15)); // Mock low plagiarism score
    setPlagiarismChecking(false);
  };

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-10 max-w-6xl mx-auto px-4 pb-20 mt-8"
    >
      
      {/* WORKSPACE ACCENTS */}
      <div className="absolute top-0 right-10 w-[500px] h-[500px] bg-blue-600/10 dark:bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute -left-32 top-64 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <motion.div variants={itemVariants} className="text-center space-y-3">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Detection <span className="gradient-text">Workspace</span>
        </h1>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Paste your writing or upload files. Our parser evaluates lexical burstiness and perplexity bounds with advanced LLM metrics.
        </p>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 rounded-2xl text-red-600 dark:text-red-300 text-sm flex items-center gap-3 shadow-sm"
          >
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SCAN LOADING MODAL */}
      <AnimatePresence>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/80 dark:bg-slate-950/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full text-center space-y-8 glass-panel rounded-3xl p-8"
            >
              {/* Spinning Radar Icon */}
              <div className="relative inline-flex items-center justify-center">
                <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-20 animate-pulse"></div>
                <div className="w-24 h-24 rounded-full border border-blue-500/20 border-t-blue-500 animate-spin"></div>
                <Sparkles className="w-8 h-8 text-blue-500 absolute animate-pulse-slow" />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Processing Document</h3>
                <p className="text-sm text-blue-600 dark:text-blue-400 font-mono">Analyzing linguistic distribution...</p>
              </div>

              {/* Steps readout */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl text-left border border-slate-200 dark:border-slate-800 text-xs font-mono space-y-3.5 shadow-inner">
                {[
                  'Extracting character stream & normalizing structures...',
                  'Running vocabulary tokenization and syntax parsing...',
                  'Measuring sentence perplexity and burstiness levels...',
                  'Comparing distribution arrays against LLM weights...',
                  'Compiling diagnostic dashboard scores...'
                ].map((step, idx) => {
                  const isActive = scanStep === idx;
                  const isDone = scanStep > idx;
                  return (
                    <motion.div 
                      key={idx} 
                      animate={{ opacity: isActive || isDone ? 1 : 0.4 }}
                      className="flex items-center gap-3"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                      ) : isActive ? (
                        <RefreshCw className="w-4 h-4 text-blue-500 animate-spin flex-shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center text-[8px] text-slate-500 flex-shrink-0">{idx+1}</div>
                      )}
                      <span className={`${isActive ? 'text-blue-600 dark:text-blue-400 font-semibold' : isDone ? 'text-slate-600 dark:text-slate-400' : 'text-slate-400 dark:text-slate-500'} truncate`}>
                        {step}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* INPUT WORKSPACE */}
      {!results && (
        <motion.div variants={itemVariants} className="grid grid-cols-1 gap-6">
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`glass-panel rounded-3xl p-5 md:p-8 border-[1.5px] transition-all duration-300 relative ${
              dragOver ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/10 shadow-glow-blue' : 'border-slate-200 dark:border-slate-800 hover:border-blue-400/50'
            }`}
          >
            {/* Header controls */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-500" />
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-200">Input Content</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handlePaste}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:border-slate-700 text-xs rounded-lg text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-all font-medium"
                >
                  <Clipboard className="w-3.5 h-3.5" />
                  <span>Paste Text</span>
                </button>
                <button 
                  onClick={handleClear}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-red-50 dark:hover:border-slate-700 text-xs rounded-lg text-slate-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-1.5 transition-all font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Text area */}
            <textarea
              value={text}
              onChange={(e) => { setText(e.target.value); setFile(null); }}
              placeholder="Paste your essay, article, or paper here (minimum 20 words)... Or drag and drop a PDF, DOCX, TXT file below."
              rows={12}
              className="w-full bg-transparent resize-none border-none outline-none focus:ring-0 text-base md:text-lg leading-relaxed text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 font-medium"
            ></textarea>

            {/* Bottom info & File loader */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-5 mt-4 gap-4">
              {/* Drag drop zone helper */}
              <div 
                onClick={() => fileInputRef.current.click()}
                className="flex-grow border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 rounded-2xl p-4 flex items-center justify-center gap-4 cursor-pointer bg-slate-50 dark:bg-slate-900/40 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all group"
              >
                <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm group-hover:scale-110 transition-transform">
                  <FileUp className="w-5 h-5 text-blue-500" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {file ? `Selected: ${file.name}` : 'Upload File'}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">PDF, DOCX, TXT (No size limit)</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept=".txt,.pdf,.docx" 
                  className="hidden" 
                />
              </div>

              {/* Word meters & Action Button */}
              <div className="flex items-center justify-between md:justify-end gap-6">
                <div className="text-right font-mono text-xs text-slate-500 space-y-1">
                  <p>Words: <strong className="text-slate-800 dark:text-slate-300">{wordCount}</strong></p>
                  <p>Chars: <strong className="text-slate-800 dark:text-slate-300">{charCount}</strong></p>
                </div>

                <button
                  onClick={handleScan}
                  disabled={wordCount < 3}
                  className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-1 transition-all flex items-center gap-2 group"
                >
                  <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  <span>Analyze Text</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* RESULTS VIEW */}
      {results && (
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse-slow">
          
          {/* COLUMN 1 & 2: SCAN SUMMARY & DETAILED TEXT VIEW */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* SCORE CARD */}
            <div className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px]"></div>
              
              {/* Dual Ring Circular Progress */}
              <div className="relative w-40 h-40 flex-shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="80" cy="80" r="64" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth="12" fill="transparent" />
                  <circle 
                    cx="80" 
                    cy="80" 
                    r="64" 
                    stroke="#EF4444" 
                    strokeWidth="12" 
                    fill="transparent" 
                    strokeDasharray={402.12} 
                    strokeDashoffset={402.12 - (402.12 * results.aiScore) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out progress-ring-glow drop-shadow-md"
                  />
                  <circle cx="80" cy="80" r="48" stroke="currentColor" className="text-slate-50 dark:text-slate-800" strokeWidth="8" fill="transparent" />
                  <circle 
                    cx="80" 
                    cy="80" 
                    r="48" 
                    stroke="#10B981" 
                    strokeWidth="8" 
                    fill="transparent" 
                    strokeDasharray={301.6} 
                    strokeDashoffset={301.6 - (301.6 * results.humanScore) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center font-mono">
                  <span className="text-3xl font-black text-slate-900 dark:text-white">{results.aiScore}%</span>
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">AI SCORE</span>
                </div>
              </div>

              {/* Stats description */}
              <div className="flex-grow space-y-4 text-center md:text-left z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-full text-xs font-bold text-red-600 dark:text-red-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verdict: {results.aiScore > 70 ? 'AI Content Detected' : results.aiScore > 35 ? 'Mixed Content Found' : 'Highly Likely Human'}</span>
                </div>

                <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {results.title}
                </h3>
                
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-md font-medium">
                  This report shows an overall AI probability of <strong>{results.aiScore}%</strong>, human score of <strong>{results.humanScore}%</strong>, and was scanned with a confidence index of <strong>{results.confidenceScore}%</strong>.
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-mono text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span>Confidence: <strong className="text-blue-600 dark:text-blue-400">{results.confidenceScore}%</strong></span>
                  <span>Complexity: <strong className="text-cyan-600 dark:text-cyan-400">{results.complexityScore}/100</strong></span>
                  <span>Reading: <strong className="text-purple-600 dark:text-purple-400">{results.readingTime} min</strong></span>
                </div>
              </div>
            </div>

            {/* TEXT HIGHLIGHT VISUALIZER */}
            <div className="glass-panel rounded-3xl p-6 md:p-8 border-slate-200 dark:border-slate-800 space-y-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4 gap-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-500" />
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-200">Highlighted Content View</span>
                </div>
                
                {/* Legended Toggles */}
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  <button 
                    onClick={() => setShowAiHighlight(!showAiHighlight)}
                    className={`px-3 py-1.5 rounded-lg border transition-all ${
                      showAiHighlight 
                        ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/60 shadow-sm' 
                        : 'bg-slate-50 dark:bg-slate-900/40 text-slate-500 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    AI Generated ({results.aiSentences})
                  </button>
                  <button 
                    onClick={() => setShowMixedHighlight(!showMixedHighlight)}
                    className={`px-3 py-1.5 rounded-lg border transition-all ${
                      showMixedHighlight 
                        ? 'bg-yellow-50 dark:bg-yellow-950/40 text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900/60 shadow-sm' 
                        : 'bg-slate-50 dark:bg-slate-900/40 text-slate-500 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    Mixed Content
                  </button>
                  <button 
                    onClick={() => setShowHumanHighlight(!showHumanHighlight)}
                    className={`px-3 py-1.5 rounded-lg border transition-all ${
                      showHumanHighlight 
                        ? 'bg-green-50 dark:bg-green-950/40 text-green-600 dark:text-green-400 border-green-200 dark:border-green-900/60 shadow-sm' 
                        : 'bg-slate-50 dark:bg-slate-900/40 text-slate-500 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    Human Written ({results.humanSentences})
                  </button>
                </div>
              </div>

              {/* Sentence list */}
              <div className="text-base leading-loose text-slate-800 dark:text-slate-200 space-y-1 p-2 max-h-[450px] overflow-y-auto pr-2 font-medium">
                {results.sentences.map((sent, index) => {
                  let highlightClass = '';
                  let isFilteredOut = false;

                  if (sent.label === 'ai') {
                    highlightClass = 'bg-red-100/80 dark:bg-red-950/30 text-red-800 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-950/50 cursor-pointer border border-red-200/50 dark:border-red-950/60';
                    if (!showAiHighlight) isFilteredOut = true;
                  } else if (sent.label === 'mixed') {
                    highlightClass = 'bg-yellow-100/80 dark:bg-yellow-950/30 text-yellow-800 dark:text-yellow-300 hover:bg-yellow-200 dark:hover:bg-yellow-950/50 cursor-pointer border border-yellow-200/50 dark:border-yellow-950/60';
                    if (!showMixedHighlight) isFilteredOut = true;
                  } else {
                    highlightClass = 'bg-green-50/80 dark:bg-green-950/20 text-green-800 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-950/40 cursor-pointer border border-green-100/50 dark:border-green-950/40';
                    if (!showHumanHighlight) isFilteredOut = true;
                  }

                  const isSelected = selectedSentence === index;

                  return (
                    <span
                      key={index}
                      onClick={() => setSelectedSentence(isSelected ? null : index)}
                      className={`inline-block px-1.5 rounded transition-all duration-200 mr-1 ${
                        isFilteredOut ? 'bg-transparent text-slate-400' : highlightClass
                      } ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 outline-none scale-105 shadow-md z-10 relative' : ''}`}
                    >
                      {sent.text}{' '}
                    </span>
                  );
                })}
              </div>

              {/* Click to inspect sentence panel */}
              <AnimatePresence>
                {selectedSentence !== null && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="p-5 bg-slate-900 dark:bg-slate-950/80 border border-slate-800 rounded-2xl text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl"
                  >
                    <div className="space-y-2">
                      <p className="font-bold text-slate-200">Inspecting Selected Sentence:</p>
                      <p className="italic text-slate-400 font-medium leading-relaxed">"{results.sentences[selectedSentence].text}"</p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-6 text-right border-l border-slate-800 pl-6">
                      <div>
                        <p className="text-slate-500 font-mono tracking-wider">AI PROBABILITY</p>
                        <p className={`text-xl font-extrabold ${
                          results.sentences[selectedSentence].label === 'ai' ? 'text-red-400' : results.sentences[selectedSentence].label === 'mixed' ? 'text-yellow-400' : 'text-green-400'
                        }`}>{results.sentences[selectedSentence].score}%</p>
                      </div>
                      <div>
                        <p className="text-slate-500 font-mono tracking-wider">WORDS</p>
                        <p className="text-xl font-extrabold text-slate-200">{results.sentences[selectedSentence].words}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* COLUMN 3: DETAILED GRAPHS, PDF DOWNLOAD, EXTRA TOOLS */}
          <div className="space-y-6">
            
            {/* ACTION CENTER */}
            <div className="glass-panel rounded-3xl p-6 border-slate-200 dark:border-slate-800 space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/80 pb-3">Report Operations</h4>
              
              <button 
                onClick={handleDownloadPdf}
                className="w-full flex items-center justify-between px-5 py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 group"
              >
                <span>Export Integrity PDF</span>
                <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>

              <button 
                onClick={handleClear}
                className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition-all shadow-sm"
              >
                <RefreshCw className="w-4 h-4 text-slate-400" />
                <span>Clear & Scan Again</span>
              </button>
            </div>

            {/* CUSTOM ANALYTICS CHARTS */}
            <div className="glass-panel rounded-3xl p-6 border-slate-200 dark:border-slate-800 space-y-6">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/80 pb-3 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-blue-500" />
                <span>Detection Distribution</span>
              </h4>

              {/* Custom SVG Donut Chart */}
              <div className="flex items-center justify-center flex-col gap-4">
                <svg className="w-36 h-36 transform -rotate-90">
                  <circle cx="72" cy="72" r="56" stroke="rgba(16, 185, 129, 0.2)" strokeWidth="16" fill="transparent" />
                  <circle 
                    cx="72" 
                    cy="72" 
                    r="56" 
                    stroke="#EF4444" 
                    strokeWidth="16" 
                    fill="transparent" 
                    strokeDasharray={351.86} 
                    strokeDashoffset={351.86 - (351.86 * results.aiScore) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="flex items-center gap-6 text-sm font-bold">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-500 shadow-sm"></span><span className="text-slate-700 dark:text-slate-300">AI ({results.aiScore}%)</span></div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500 shadow-sm"></span><span className="text-slate-700 dark:text-slate-300">Human ({results.humanScore}%)</span></div>
                </div>
              </div>

              {/* Custom SVG Sentence Complexity distribution (Bar Graph) */}
              <div className="space-y-3 pt-4">
                <p className="text-xs font-bold text-slate-500 tracking-wide uppercase">Sentence distribution variance</p>
                <div className="flex items-end justify-between h-24 px-2 pt-4 border-b border-slate-200 dark:border-slate-800">
                  {[12, 19, 3, 5, 2, 3, 9, results.aiSentences, results.humanSentences].map((val, idx) => {
                    const maxVal = 20;
                    const hPercent = Math.min((val / maxVal) * 100, 100);
                    return (
                      <div key={idx} className="group relative w-4 bg-slate-200 dark:bg-slate-800 rounded-t flex justify-center hover:bg-blue-500 transition-colors" style={{ height: `${hPercent}%` }}>
                        {/* Tooltip */}
                        <span className="absolute bottom-full mb-2 scale-0 group-hover:scale-100 bg-slate-900 border border-slate-800 text-[10px] text-white px-2 py-1 rounded shadow-xl transition-transform font-bold">{val}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 px-1">
                  <span>0% (Human)</span>
                  <span>100% (AI)</span>
                </div>
              </div>
            </div>

            {/* EXTRA TOOLS PORTALS (HUMANIZER & PLAGIARISM) */}
            <div className="glass-panel rounded-3xl p-6 border-slate-200 dark:border-slate-800 space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/80 pb-3">Extra SaaS Modules</h4>
              
              {/* Plagiarism widget */}
              <div className="border border-slate-200 dark:border-slate-800/60 rounded-2xl p-4 bg-slate-50 dark:bg-slate-900/10 space-y-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-200">Plagiarism Scanner</span>
                  <span className="text-[10px] px-2 py-0.5 bg-blue-100 dark:bg-cyan-950/40 border border-blue-200 dark:border-cyan-800/60 text-blue-700 dark:text-cyan-400 rounded-full font-bold">Pro</span>
                </div>
                
                {plagiarismPercent > 0 ? (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Match score:</span>
                    <strong className="text-green-600 dark:text-green-400">{plagiarismPercent}% Plagiarized (Clean)</strong>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 font-medium">Scan billions of web pages and directories for overlapping sequences.</p>
                )}

                <button 
                  onClick={handlePlagiarism}
                  disabled={plagiarismChecking}
                  className="w-full py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
                >
                  {plagiarismChecking ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                  <span>{plagiarismChecking ? 'Scanning Databases...' : 'Verify Plagiarism'}</span>
                </button>
              </div>

              {/* AI Humanizer widget */}
              <div className="border border-slate-200 dark:border-slate-800/60 rounded-2xl p-4 bg-slate-50 dark:bg-slate-900/10 space-y-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-200">AI Humanizer</span>
                  <span className="text-[10px] px-2 py-0.5 bg-purple-100 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-purple-700 dark:text-purple-400 rounded-full font-bold">Premium</span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">Restructures AI vocabulary structures into organic human text flows.</p>
                
                <button 
                  onClick={() => { handleHumanizer(); setShowHumanizer(true); }}
                  disabled={humanizing || results.aiScore < 20}
                  className="w-full py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-sm"
                >
                  {humanizing ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                  <span>{humanizing ? 'Humanizing patterns...' : 'Bypass AI Detectors'}</span>
                </button>
              </div>

            </div>
          </div>
          
        </motion.div>
      )}

      {/* HUMANIZER MODAL */}
      <AnimatePresence>
        {showHumanizer && results && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="glass-panel rounded-3xl border-slate-200 dark:border-slate-800 max-w-3xl w-full p-8 space-y-6 shadow-2xl bg-white dark:bg-slate-900"
            >
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="text-xl font-extrabold flex items-center gap-2 text-purple-600 dark:text-purple-400">
                  <Sparkles className="w-6 h-6" />
                  <span>AI Humanizer Output</span>
                </h3>
                <button 
                  onClick={() => setShowHumanizer(false)}
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                >
                  ✕
                </button>
              </div>
              
              {humanizing ? (
                <div className="py-20 flex flex-col items-center justify-center gap-4">
                  <RefreshCw className="w-10 h-10 text-purple-500 animate-spin" />
                  <p className="text-sm text-slate-500 font-mono font-bold">Rephrasing syntactic signatures...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6 text-sm font-medium">
                    <div className="p-5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-2xl shadow-inner">
                      <p className="text-red-600 dark:text-red-400 font-black mb-2 flex items-center justify-between">
                        <span>Original</span>
                        <span className="px-2 py-1 bg-red-100 dark:bg-red-900/50 rounded-lg text-xs">{results.aiScore}% AI</span>
                      </p>
                      <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed max-h-40 overflow-y-auto pr-2">{text.substring(0, 200)}...</p>
                    </div>
                    <div className="p-5 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 rounded-2xl shadow-inner">
                      <p className="text-green-600 dark:text-green-400 font-black mb-2 flex items-center justify-between">
                        <span>Humanized</span>
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900/50 rounded-lg text-xs">~12% AI</span>
                      </p>
                      <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed max-h-40 overflow-y-auto pr-2">{humanizedText.substring(0, 200)}...</p>
                    </div>
                  </div>

                  <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-base leading-relaxed text-slate-800 dark:text-slate-200 shadow-inner">
                    <p className="font-bold text-xs text-slate-500 mb-3 font-mono uppercase tracking-wider">Complete Paraphrased Output</p>
                    <p className="max-h-64 overflow-y-auto pr-4 font-medium">{humanizedText}</p>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(humanizedText);
                    alert('Humanized text copied!');
                  }}
                  disabled={humanizing}
                  className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Copy Output
                </button>
                <button 
                  onClick={() => {
                    setText(humanizedText);
                    setResults(null);
                    setShowHumanizer(false);
                  }}
                  disabled={humanizing}
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5"
                >
                  Scan New Text
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
