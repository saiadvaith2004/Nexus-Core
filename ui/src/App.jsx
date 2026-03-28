import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, FileText, CheckCircle2, AlertCircle, Database, Server, ExternalLink, HardDrive } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = 'http://localhost:80/api';

function App() {
  const [metadata, setMetadata] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', file: null });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchHealth();
    fetchMetadata();
  }, []);

  const fetchHealth = async () => {
    try {
      const res = await axios.get(`${API_BASE}/health`);
      setHealth(res.data.status);
    } catch (err) {
      setHealth('offline');
    }
  };

  const fetchMetadata = async () => {
    try {
      const res = await axios.get(`${API_BASE}/metadata`);
      setMetadata(res.data);
    } catch (err) {
      console.error('Error fetching metadata');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.file || !form.title) return;

    setUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('file', form.file);

    try {
      // 1. Upload File
      const uploadRes = await axios.post(`${API_BASE}/upload-file`, formData);
      const filePath = uploadRes.data.filePath;

      // 2. Save Metadata
      await axios.post(`${API_BASE}/metadata`, {
        title: form.title,
        description: form.description,
        filePath: filePath
      });

      setMessage({ type: 'success', text: 'Infrastructure integration successful! File and metadata synced.' });
      setForm({ title: '', description: '', file: null });
      fetchMetadata();
    } catch (err) {
      setMessage({ type: 'error', text: 'System Error: Integration point failure' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-8">
      {/* Header */}
      <header className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center bg-slate-900 glass-morphism p-6 rounded-2xl border border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-brand-600/20 rounded-xl">
             <Server className="w-8 h-8 text-brand-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold gradient-text">Nexus Core</h1>
            <p className="text-slate-400 text-sm">Unified Service Infrastructure Dashboard</p>
          </div>
        </div>
        
        <div className="mt-4 md:mt-0 flex items-center gap-4 bg-slate-800/50 p-2 pl-4 rounded-full border border-white/5">
          <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold">System Health</span>
          <div className="flex items-center gap-2 bg-slate-900 p-1.5 px-4 rounded-full">
            <div className={`w-2 h-2 rounded-full ${health === 'ok' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'}`} />
            <span className="text-sm font-medium capitalize">{health || 'checking...'}</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Submission Form */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 space-y-6"
        >
          <div className="glass-morphism p-8 rounded-2xl border border-white/10">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Upload className="w-5 h-5 text-brand-400" />
              Integrated File Upload
            </h2>
            
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm text-slate-400 pl-1">Title</label>
                <input 
                  type="text" 
                  value={form.title}
                  onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                  placeholder="Service interaction name"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-slate-400 pl-1">Description</label>
                <textarea 
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-xl p-3 h-24 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all resize-none"
                  placeholder="Details about this resource..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-slate-400 pl-1">File</label>
                <div className="group relative border-2 border-dashed border-white/10 hover:border-brand-500/50 rounded-xl p-6 transition-all cursor-pointer bg-slate-800/20">
                  <input 
                    type="file" 
                    onChange={e => setForm({...form, file: e.target.files[0]})}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    required
                  />
                  <div className="text-center">
                    <Database className="w-10 h-10 text-slate-600 group-hover:text-brand-400 mx-auto mb-2 transition-colors" />
                    <p className="text-sm text-slate-400 group-hover:text-slate-200 truncate">
                      {form.file ? form.file.name : "Select or drag file"}
                    </p>
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                disabled={uploading}
                className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-brand-800/50 text-white font-semibold py-4 rounded-xl shadow-lg shadow-brand-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Infrastructure Sync</>
                )}
              </button>
            </form>

            <AnimatePresence>
              {message && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`mt-4 p-4 rounded-xl flex items-start gap-3 ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}
                >
                  {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                  <p className="text-sm font-medium">{message.text}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Right Column - System Integration Feed */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-brand-400" />
              Unified Metadata Store
            </h2>
            <button 
                onClick={fetchMetadata}
                className="text-xs text-brand-500 hover:text-brand-400 font-bold uppercase tracking-widest bg-brand-500/10 p-2 px-4 rounded-lg"
            >
                Refresh Log
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {metadata.length === 0 ? (
              <div className="col-span-2 p-12 text-center bg-slate-900/50 rounded-2xl border border-white/5 border-dashed">
                <p className="text-slate-500">No communication logs recorded yet.</p>
              </div>
            ) : (
              metadata.map((item, idx) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={item.id || idx}
                  className="bg-slate-900 p-6 rounded-2xl border border-white/10 hover:border-brand-500/30 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                        <h3 className="text-lg font-bold text-slate-100">{item.title}</h3>
                        <span className="text-[10px] p-1 px-2 bg-slate-800 rounded-md text-slate-500 font-mono">ID: {item.id}</span>
                    </div>
                    <p className="text-sm text-slate-500 line-clamp-3">{item.description}</p>
                  </div>
                  
                  <div className="mt-6 flex items-center justify-between gap-2 border-t border-white/5 pt-4">
                    <div className="flex items-center gap-2 text-slate-400 overflow-hidden">
                        <FileText className="w-4 h-4 text-brand-500 shrink-0" />
                        <span className="text-xs font-mono truncate">{item.filepath || item.filePath}</span>
                    </div>
                    <a 
                      href={`http://localhost:80/api/get-file?fileName=${item.filepath || item.filePath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-slate-800 hover:bg-brand-600 rounded-lg text-slate-300 hover:text-white transition-all shrink-0"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </main>
      
      <footer className="max-w-6xl mx-auto text-center py-12 text-slate-600 text-xs tracking-widest uppercase">
          Build v1.0 • Infrastructure Integration • Docker Ready
      </footer>
    </div>
  );
}

export default App;
