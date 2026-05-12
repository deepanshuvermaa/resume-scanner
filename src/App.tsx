import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, AlertCircle, CheckCircle, XCircle, Loader2, Target, ArrowRight, Zap, Shield, BarChart3 } from 'lucide-react';

interface ScanResults {
  atsScore: number;
  missingKeywords: string[];
  weakActionVerbs: string[];
  formattingIssues: string[];
  sectionBreakdown: { Summary: string; Experience: string; Skills: string; Education: string };
  prioritizedFixes: string[];
}

function Landing({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-white font-[Poppins]">
      <nav className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-semibold text-slate-900">ResumeInsight</span>
        </div>
        <button onClick={onStart} className="px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition">
          Try Now
        </button>
      </nav>

      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full text-xs font-medium text-slate-600 mb-6">
          <Zap className="w-3 h-3" /> AI-Powered Resume Analysis
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight mb-5">
          Know exactly why your<br />resume gets rejected
        </h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          Upload your resume, specify the role you're targeting. Get an ATS compatibility score, missing keywords, weak verbs, and a prioritized fix list — in seconds.
        </p>
        <button onClick={onStart} className="inline-flex items-center gap-2 px-7 py-3.5 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition text-sm">
          Analyze My Resume <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 border border-slate-200 rounded-xl">
            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
              <BarChart3 className="w-5 h-5 text-slate-700" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">ATS Score</h3>
            <p className="text-sm text-slate-500 leading-relaxed">Get a 0-100 compatibility score against real ATS systems used by recruiters.</p>
          </div>
          <div className="p-6 border border-slate-200 rounded-xl">
            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
              <Target className="w-5 h-5 text-slate-700" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Keyword Gap Analysis</h3>
            <p className="text-sm text-slate-500 leading-relaxed">See exactly which keywords you're missing for your target role.</p>
          </div>
          <div className="p-6 border border-slate-200 rounded-xl">
            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
              <Shield className="w-5 h-5 text-slate-700" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Privacy First</h3>
            <p className="text-sm text-slate-500 leading-relaxed">Nothing stored. Your resume is processed in memory and discarded immediately.</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        Built as part of the 21-Day Build Challenge · Day 1
      </footer>
    </div>
  );
}

function Scanner() {
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ScanResults | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null);
    if (acceptedFiles.length > 0) setFile(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'] },
    maxFiles: 1,
  } as any);

  const handleScan = async () => {
    if (!file) return setError('Upload a resume.');
    if (!role.trim()) return setError('Enter a target role.');
    setLoading(true); setError(null); setResults(null);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('role', role);
    try {
      const res = await fetch('/api/scan', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Scan failed');
      setResults(data);
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-[Poppins]">
      <nav className="h-14 px-6 flex items-center border-b border-slate-200 bg-white">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-slate-900 rounded-md flex items-center justify-center">
            <FileText className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold text-slate-900">ResumeInsight</span>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-4 space-y-4">
          <div className="bg-white rounded-xl p-5 border border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Configuration</h2>
            <label className="text-xs font-medium text-slate-500 mb-1 block">Target Role</label>
            <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g., Backend Engineer" className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-slate-900/10" />
            
            <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${isDragActive ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:border-slate-400'}`}>
              <input {...getInputProps()} />
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                {file ? <FileText className="w-5 h-5 text-slate-600" /> : <UploadCloud className="w-5 h-5 text-slate-400" />}
              </div>
              {file ? <p className="text-sm font-medium text-slate-700">{file.name}</p> : <p className="text-sm text-slate-500">Drop PDF or TXT</p>}
            </div>

            <button onClick={handleScan} disabled={loading || !file || !role.trim()} className="w-full mt-4 bg-slate-900 text-white py-3 rounded-lg text-sm font-medium hover:bg-slate-800 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</> : <>Analyze Resume <ArrowRight className="w-4 h-4" /></>}
            </button>
            {error && <div className="mt-3 flex items-center text-red-600 text-xs bg-red-50 p-3 rounded-lg"><AlertCircle className="h-3.5 w-3.5 mr-2 shrink-0" />{error}</div>}
          </div>
        </div>

        <div className="md:col-span-8">
          {!results && !loading && (
            <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl bg-white p-12 text-center">
              <Target className="w-12 h-12 text-slate-300 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Awaiting Resume</h3>
              <p className="text-sm text-slate-500">Upload a resume and specify a role to begin.</p>
            </div>
          )}
          {results && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 bg-white rounded-xl p-6 border border-slate-200 flex flex-col items-center justify-center">
                  <span className="text-xs font-medium text-slate-400 mb-3">ATS SCORE</span>
                  <div className="relative w-20 h-20">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="16" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                      <circle cx="18" cy="18" r="16" fill="none" stroke={results.atsScore >= 80 ? '#10b981' : results.atsScore >= 60 ? '#f59e0b' : '#ef4444'} strokeWidth="3" strokeDasharray={`${results.atsScore}, 100`} strokeLinecap="round" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-slate-900">{results.atsScore}</span>
                  </div>
                </div>
                <div className="md:col-span-8 bg-slate-900 text-white rounded-xl p-6">
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4" /> Priority Fixes</h3>
                  <ul className="space-y-2">
                    {results.prioritizedFixes.map((fix, i) => <li key={i} className="text-sm flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 shrink-0" />{fix}</li>)}
                  </ul>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-5 border border-slate-200">
                  <h4 className="text-xs font-semibold text-slate-500 mb-3">MISSING KEYWORDS</h4>
                  <div className="flex flex-wrap gap-2">
                    {results.missingKeywords.length > 0 ? results.missingKeywords.map((kw, i) => <span key={i} className="px-2.5 py-1 bg-amber-50 text-amber-700 text-xs font-medium rounded-md">{kw}</span>) : <span className="text-emerald-600 text-sm flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> None</span>}
                  </div>
                </div>
                <div className="bg-white rounded-xl p-5 border border-slate-200">
                  <h4 className="text-xs font-semibold text-slate-500 mb-3">WEAK VERBS</h4>
                  <div className="flex flex-wrap gap-2">
                    {results.weakActionVerbs.length > 0 ? results.weakActionVerbs.map((v, i) => <span key={i} className="px-2.5 py-1 bg-red-50 text-red-600 text-xs font-medium rounded-md line-through">{v}</span>) : <span className="text-sm text-emerald-600">None</span>}
                  </div>
                  {results.formattingIssues.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <h4 className="text-xs font-semibold text-slate-500 mb-2">FORMATTING</h4>
                      <ul className="space-y-1">{results.formattingIssues.map((issue, i) => <li key={i} className="text-xs text-slate-600 flex items-start gap-1"><XCircle className="w-3 h-3 text-red-400 mt-0.5 shrink-0" />{issue}</li>)}</ul>
                    </div>
                  )}
                </div>
              </div>
              <div className="bg-white rounded-xl p-5 border border-slate-200">
                <h4 className="text-xs font-semibold text-slate-500 mb-4">SECTION BREAKDOWN</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {Object.entries(results.sectionBreakdown).map(([section, feedback]) => (
                    <div key={section} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="text-xs font-semibold text-slate-900 mb-1">{section}</div>
                      <p className="text-xs text-slate-500 leading-relaxed">{feedback}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [started, setStarted] = useState(false);
  return started ? <Scanner /> : <Landing onStart={() => setStarted(true)} />;
}
