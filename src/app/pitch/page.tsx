'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Download, 
  Sparkles, 
  ShieldCheck, 
  Code2, 
  Target, 
  Compass, 
  Layers, 
  CheckCircle2, 
  Globe, 
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Video
} from 'lucide-react';

interface Slide {
  id: number;
  timeRange: string;
  phase: string;
  title: string;
  subtitle: string;
  keyMessage: string;
  duration: number; // in seconds
  content: React.ReactNode;
}

export default function PitchVideoPage() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const recordingMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const videoContainerRef = useRef<HTMLDivElement>(null);

  // 180-second breakdown matching the hackathon specifications
  const slides: Slide[] = [
    // 0:00 - 0:30: Problem
    {
      id: 1,
      timeRange: '0:00 – 0:30',
      phase: '1. The Problem (The Vibe)',
      title: 'Resume Inflation vs. Opaque Screening',
      subtitle: 'The Global & Bangladesh AI Talent Paradox',
      keyMessage: 'This Problem Matters',
      duration: 30,
      content: (
        <div className="space-y-6 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-800/60 space-y-3">
              <div className="text-rose-400 font-bold text-xs uppercase tracking-wider">The Candidate Barrier</div>
              <h3 className="text-xl font-bold text-white">Talented Engineers Filtered Out</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Thousands of world-class developers in Bangladesh and emerging tech markets write production-grade PyTorch, Next.js, and Vector DB code daily—yet get rejected by traditional ATS algorithms simply because they lack Western credentials.
              </p>
              <div className="pt-2 text-rose-300 text-xs font-semibold">
                • 78% of traditional tech resumes contain unverified exaggerations
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-amber-950/40 border border-amber-800/60 space-y-3">
              <div className="text-amber-400 font-bold text-xs uppercase tracking-wider">The Recruiter Dilemma</div>
              <h3 className="text-xl font-bold text-white">Drowning in Keyword Fluff</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Global engineering squads spend 60+ engineering hours per hire conducting manual screenings because resumes no longer correlate with real programming execution.
              </p>
              <div className="pt-2 text-amber-300 text-xs font-semibold">
                • Opaque black-box AI screeners introduce hidden demographic bias
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400">The Urgency: </span>
            <span className="text-sm text-white font-medium">
              The world needs verified technical proof, not keyword-stuffed PDFs.
            </span>
          </div>
        </div>
      ),
    },

    // 0:30 - 1:00: Solution
    {
      id: 2,
      timeRange: '0:30 – 1:00',
      phase: '2. The Solution',
      title: 'SkillBridge AI — Evidence-Based Talent Marketplace',
      subtitle: 'Connecting Verified AI Talent with Global Employers',
      keyMessage: 'This Is How We Solve It',
      duration: 30,
      content: (
        <div className="space-y-6 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-blue-950/40 border border-blue-700/60 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <Code2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">1. GitHub Code Proof</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Automated codebase auditing that parses architecture, dependencies, and syntax. Labels skills as Portfolio-Supported with confidence scores.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-indigo-950/40 border border-indigo-700/60 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">2. Deterministic Matching</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Mathematically verifiable formula: 55% required skills, 25% code proof multiplier, 15% preferred, 5% experience. Zero demographic bias.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-purple-950/40 border border-purple-700/60 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center text-white">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">3. RAG Career Guidance</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Grounded career transition pathways powered by dense vector search over O*NET benchmarks and engineering curricula with source citations.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-900/50 to-indigo-900/50 border border-blue-700 text-center text-sm font-semibold text-blue-200">
            System Flow: Public GitHub Repo → SSRF Guard & LLM Extraction → Deterministic Scorer → RAG Transition Blueprint
          </div>
        </div>
      ),
    },

    // 1:00 - 2:00: Demo / Concept Flow
    {
      id: 3,
      timeRange: '1:00 – 2:00',
      phase: '3. Demo / Concept Walkthrough',
      title: 'End-to-End Working Application Walkthrough',
      subtitle: 'From Code Repository Auditing to Recruiter ATS Pipeline',
      keyMessage: 'This Is How It Works',
      duration: 60,
      content: (
        <div className="space-y-6 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Step 1: Portfolio Analyzer */}
            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-blue-400">
                <span>STEP 1: CODE REPO AUDIT</span>
                <span className="bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded">/analyzer</span>
              </div>
              <div className="p-3 bg-slate-900 rounded-xl font-mono text-xs text-slate-300">
                https://github.com/alexchen-dev/rag-enterprise-assistant
              </div>
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
                  <span className="font-bold text-white">FastAPI & Python</span>
                  <span className="text-emerald-400 font-semibold">✓ Portfolio-Supported (95%)</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
                  <span className="font-bold text-white">Vector DBs (pgvector)</span>
                  <span className="text-emerald-400 font-semibold">✓ Portfolio-Supported (88%)</span>
                </div>
              </div>
            </div>

            {/* Step 2: Explainable Match */}
            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-indigo-400">
                <span>STEP 2: EXPLAINABLE SCORING</span>
                <span className="bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">/jobs</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-900 rounded-xl">
                <div>
                  <div className="font-bold text-white text-sm">Junior AI Engineer</div>
                  <div className="text-[11px] text-slate-400">Nexus AI Labs • Global Remote</div>
                </div>
                <div className="text-xl font-black text-blue-400">93% Match</div>
              </div>
              <div className="p-2.5 rounded bg-slate-900/60 text-[11px] text-slate-300 border border-slate-800">
                Score = (1.0 × 0.55) + (0.95 × 0.25) + (0.80 × 0.15) + (1.0 × 0.05) = <strong>93%</strong>
              </div>
            </div>

            {/* Step 3: RAG Advisor */}
            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-purple-400">
                <span>STEP 3: RAG CAREER ADVISOR</span>
                <span className="bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded">/advisor</span>
              </div>
              <div className="text-xs text-slate-300 italic p-2 bg-slate-900 rounded-lg">
                &quot;Grounded in O*NET 15-1251.00 &amp; Production RAG Systems Guide...&quot;
              </div>
              <div className="text-[11px] text-slate-400 space-y-1">
                <div>• Identified Missing: PyTorch, Distributed Training</div>
                <div>• Recommended: End-to-end RAG system with Ragas eval benchmark</div>
              </div>
            </div>

            {/* Step 4: Recruiter ATS */}
            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                <span>STEP 4: RECRUITER ATS KANBAN</span>
                <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">/employer</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-300 font-bold uppercase overflow-x-auto pb-1">
                <span className="px-2 py-1 bg-slate-900 rounded">Matched</span> →
                <span className="px-2 py-1 bg-blue-900/80 text-blue-200 rounded">Applied</span> →
                <span className="px-2 py-1 bg-purple-900/80 text-purple-200 rounded">Assessment</span> →
                <span className="px-2 py-1 bg-emerald-900/80 text-emerald-200 rounded">Offer</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Employers review verified codebase evidence before screening, cutting interview rounds in half.
              </div>
            </div>
          </div>
        </div>
      ),
    },

    // 2:00 - 2:30: AI Approach
    {
      id: 4,
      timeRange: '2:00 – 2:30',
      phase: '4. AI Architecture & Responsible AI',
      title: 'Production-Grade AI & Rigorous Verification',
      subtitle: 'Dense Vector Search, Structured Schemas, and Prompt Injection Defense',
      keyMessage: 'This Is Real AI Thinking',
      duration: 30,
      content: (
        <div className="space-y-6 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-400">Model Stack & Vectors</div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span><strong>Google Gemini 1.5 Flash:</strong> Structured JSON extraction for verified skills and code quotes.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span><strong>text-embedding-004:</strong> 768-dimensional embeddings for dense semantic retrieval.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span><strong>pgvector (HNSW Index):</strong> High-performance cosine distance vector queries in PostgreSQL.</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">Responsible AI Safeguards</div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Prompt Injection Defense:</strong> XML boundary markers ensure retrieved context is treated strictly as passive data.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Zero Demographic Bias:</strong> Strictly excludes gender, ethnicity, and university prestige from calculations.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>SSRF Protection:</strong> Domain whitelisting blocks internal IP scanning; code is never executed.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      ),
    },

    // 2:30 - 3:00: Impact & Vision
    {
      id: 5,
      timeRange: '2:30 – 3:00',
      phase: '5. Impact, Localization & Next Steps',
      title: 'Global Scale & Bangladesh Talent Empowerment',
      subtitle: 'From Low-Margin Freelancing to Global AI Engineering Contracts',
      keyMessage: 'We Can Build and Scale This',
      duration: 30,
      content: (
        <div className="space-y-6 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="p-6 rounded-2xl bg-emerald-950/40 border border-emerald-700/60 space-y-2">
              <div className="text-3xl font-black text-emerald-400">50,000+</div>
              <div className="text-xs font-bold text-white">Engineers in Target</div>
              <p className="text-[11px] text-slate-300">
                Empowering Bangladeshi developers to transition from gig work into verified high-salary global AI contracts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-blue-950/40 border border-blue-700/60 space-y-2">
              <div className="text-3xl font-black text-blue-400">70%</div>
              <div className="text-xs font-bold text-white">Recruitment Time Saved</div>
              <p className="text-[11px] text-slate-300">
                Pre-audited GitHub evidence eliminates unqualified resume screening rounds for hiring managers.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-purple-950/40 border border-purple-700/60 space-y-2">
              <div className="text-3xl font-black text-purple-400">Bangla</div>
              <div className="text-xs font-bold text-white">Localized Career Guidance</div>
              <p className="text-[11px] text-slate-300">
                Multilingual career advisory synthesizing occupational benchmarks in both English and Bengali.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 text-center space-y-1">
            <div className="text-sm font-bold text-white">
              SkillBridge AI: Moving Technical Hiring from Vibe to Production.
            </div>
            <div className="text-xs text-blue-400 font-mono">
              GitHub: https://github.com/sajjadmahmud2003-tech/SkillBridgeAI
            </div>
          </div>
        </div>
      ),
    },
  ];

  const currentSlide = slides[currentSlideIndex];

  // Auto-play timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setElapsedSeconds((prev) => {
          const next = prev + 1;
          if (next >= 180) {
            setIsPlaying(false);
            if (isRecording) stopRecording();
            return 180;
          }

          // Advance slides according to segment durations:
          // Slide 0: 0-30s
          // Slide 1: 30-60s
          // Slide 2: 60-120s
          // Slide 3: 120-150s
          // Slide 4: 150-180s
          if (next < 30) setCurrentSlideIndex(0);
          else if (next < 60) setCurrentSlideIndex(1);
          else if (next < 120) setCurrentSlideIndex(2);
          else if (next < 150) setCurrentSlideIndex(3);
          else setCurrentSlideIndex(4);

          return next;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, isRecording]);

  const handleRestart = () => {
    setIsPlaying(false);
    setElapsedSeconds(0);
    setCurrentSlideIndex(0);
  };

  // Screen recorder using MediaRecorder API
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'browser' },
        audio: false,
      });

      recordedChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'skillbridge_ai_180s_pitch.webm';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setIsRecording(false);
      };

      recordingMediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      handleRestart();
      setIsPlaying(true);
    } catch (err) {
      alert('Screen recording permission denied or not supported in this browser.');
    }
  };

  const stopRecording = () => {
    if (recordingMediaRecorderRef.current && recordingMediaRecorderRef.current.state !== 'inactive') {
      recordingMediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      {/* Top Controller Bar */}
      <div className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-md">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-sm tracking-tight">SkillBridge AI — 180s Pitch Video Generator</div>
            <div className="text-[10px] text-slate-400">Silent Auto-Presentation Mode (Zero Voice Needed)</div>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-mono font-bold">
            <span className={isPlaying ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}>●</span>
            <span>{formatTime(elapsedSeconds)} / 3:00</span>
          </div>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            title={isPlaying ? 'Pause' : 'Play presentation'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            onClick={handleRestart}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Restart from 0:00"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Record Video Button */}
          {!isRecording ? (
            <button
              onClick={startRecording}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-md transition-all animate-pulse"
            >
              <Video className="w-3.5 h-3.5" />
              Record Video (WebM)
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-md transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Stop &amp; Export Video
            </button>
          )}

          <Link
            href="/"
            className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700"
          >
            Back to App
          </Link>
        </div>
      </div>

      {/* Progress Timeline Tracker (180s Timeline) */}
      <div className="w-full bg-slate-900 border-b border-slate-800 px-6 py-2">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => {
                setCurrentSlideIndex(idx);
                const startSecs = [0, 30, 60, 120, 150][idx];
                setElapsedSeconds(startSecs);
              }}
              className={`hover:text-blue-400 transition-colors ${
                currentSlideIndex === idx ? 'text-blue-400 font-extrabold underline decoration-2' : ''
              }`}
            >
              {s.timeRange}: {s.phase.split('.')[1] || s.phase}
            </button>
          ))}
        </div>
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${(elapsedSeconds / 180) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Video Scene Container */}
      <div 
        ref={videoContainerRef}
        className="flex-1 flex flex-col justify-center items-center p-8 sm:p-12 relative overflow-hidden"
      >
        <div className="w-full max-w-5xl space-y-8 animate-in fade-in duration-500 key={currentSlideIndex}">
          {/* Slide Header Banner */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest bg-blue-500/20 text-blue-300 border border-blue-400/40 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              {currentSlide.phase} • {currentSlide.timeRange}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
              {currentSlide.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-medium">
              {currentSlide.subtitle}
            </p>

            <div className="inline-block mt-1 px-3 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-semibold text-emerald-400">
              Key Pitch Takeaway: &ldquo;{currentSlide.keyMessage}&rdquo;
            </div>
          </div>

          {/* Dynamic Slide Content */}
          <div className="pt-4">
            {currentSlide.content}
          </div>
        </div>

        {/* Slide Navigation Arrows */}
        <div className="absolute bottom-6 left-8 right-8 flex items-center justify-between text-xs text-slate-500 pointer-events-none">
          <button
            onClick={() => {
              if (currentSlideIndex > 0) {
                const nextIdx = currentSlideIndex - 1;
                setCurrentSlideIndex(nextIdx);
                setElapsedSeconds([0, 30, 60, 120, 150][nextIdx]);
              }
            }}
            disabled={currentSlideIndex === 0}
            className="pointer-events-auto p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-30 text-white flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Prev Phase
          </button>

          <span className="font-mono">
            Phase {currentSlideIndex + 1} of 5 • {isPlaying ? 'Playing Automatically' : 'Paused (Press Play to Run 180s Pitch)'}
          </span>

          <button
            onClick={() => {
              if (currentSlideIndex < slides.length - 1) {
                const nextIdx = currentSlideIndex + 1;
                setCurrentSlideIndex(nextIdx);
                setElapsedSeconds([0, 30, 60, 120, 150][nextIdx]);
              }
            }}
            disabled={currentSlideIndex === slides.length - 1}
            className="pointer-events-auto p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-30 text-white flex items-center gap-1"
          >
            Next Phase <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
