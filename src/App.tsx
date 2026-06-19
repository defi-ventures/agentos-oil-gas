import React, { useState, useEffect } from "react";
import { AgentOSProvider, useAgentOS } from "./context/AgentOSContext";
import type { WellData, AlertItem, AgentStatus, LossRunItem, DocumentItem } from "./context/AgentOSContext";
import { AiService } from "./services/AiService";
import {
  Activity, AlertTriangle, Database, FileText, Send, RefreshCw, BarChart2, Map,
  Shield, Landmark, Settings, Sun, Moon, Eye, FileSpreadsheet, Trash, Play,
  CheckCircle, ChevronDown, ChevronRight, Check, PlayCircle, Loader2, ArrowUpRight,
  Search, Lock, X, CheckSquare, Plus, Download, Filter, MessageSquare, AlertCircle, Info
} from "lucide-react";

// Ticker live price simulation component
const MarketTicker: React.FC = () => {
  const [prices, setPrices] = useState({
    brent: 82.45,
    wti: 78.12,
    henry: 2.34
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setPrices(prev => ({
        brent: parseFloat((prev.brent + (Math.random() - 0.5) * 0.3).toFixed(2)),
        wti: parseFloat((prev.wti + (Math.random() - 0.5) * 0.25).toFixed(2)),
        henry: parseFloat((prev.henry + (Math.random() - 0.5) * 0.02).toFixed(3))
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-900 border-b border-slate-800 text-slate-300 py-1.5 px-4 text-xs font-mono overflow-x-auto flex items-center justify-between gap-6 shrink-0">
      <div className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span className="font-bold text-slate-400">AgentOS Market Stream:</span>
      </div>
      <div className="flex items-center gap-6">
        <span className="flex items-center gap-1.5">
          <span>Brent Crude:</span>
          <span className="text-white font-bold">$ {prices.brent} / bbl</span>
          <span className={Math.random() > 0.5 ? "text-emerald-400" : "text-rose-400"}>
            {Math.random() > 0.5 ? "▲" : "▼"} {(Math.random() * 0.4).toFixed(2)}%
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <span>WTI Light:</span>
          <span className="text-white font-bold">$ {prices.wti} / bbl</span>
          <span className={Math.random() > 0.5 ? "text-emerald-400" : "text-rose-400"}>
            {Math.random() > 0.5 ? "▲" : "▼"} {(Math.random() * 0.35).toFixed(2)}%
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <span>Henry Hub Gas:</span>
          <span className="text-white font-bold">$ {prices.henry} / MMBtu</span>
          <span className={Math.random() > 0.5 ? "text-emerald-400" : "text-rose-400"}>
            {Math.random() > 0.5 ? "▲" : "▼"} {(Math.random() * 0.8).toFixed(2)}%
          </span>
        </span>
      </div>
      <div className="text-slate-500 text-[10px]">
        Live Spot Feeds via EIA API v2
      </div>
    </div>
  );
};

// Collapsible Agent Specification Panel
const AgentSpecPanel: React.FC<{ agent: AgentStatus }> = ({ agent }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl overflow-hidden transition-all duration-300">
      <button 
        onClick={() => setOpen(!open)}
        className="w-full text-left px-4 py-3 flex justify-between items-center bg-slate-800/80 hover:bg-slate-800 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-sky-400" />
          <span className="text-xs font-semibold text-slate-200">Collapsible Agent Specs: {agent.name}</span>
        </div>
        {open ? <ChevronDown className="h-4 w-4 text-slate-400" /> : <ChevronRight className="h-4 w-4 text-slate-400" />}
      </button>
      {open && (
        <div className="p-4 border-t border-slate-700/50 space-y-3.5 text-xs">
          <div>
            <span className="block font-bold text-slate-400 uppercase text-[9px] tracking-wider mb-1">Inputs Contract</span>
            <div className="flex flex-wrap gap-1.5">
              {agent.spec.inputs.map((inp, idx) => (
                <span key={idx} className="bg-slate-900 border border-slate-700 text-slate-300 px-2 py-0.5 rounded text-[10px]">{inp}</span>
              ))}
            </div>
          </div>
          <div>
            <span className="block font-bold text-slate-400 uppercase text-[9px] tracking-wider mb-1">Processing Engine</span>
            <ol className="list-decimal list-inside text-slate-300 space-y-0.5 font-mono text-[11px]">
              {agent.spec.processing.map((proc, idx) => (
                <li key={idx}>{proc}</li>
              ))}
            </ol>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <span className="block font-bold text-slate-400 uppercase text-[9px] tracking-wider mb-0.5">Outputs</span>
              <p className="text-slate-300 text-[11px] font-medium">{agent.spec.outputs.join(", ")}</p>
            </div>
            <div>
              <span className="block font-bold text-slate-400 uppercase text-[9px] tracking-wider mb-0.5">Frequency</span>
              <p className="text-slate-300 text-[11px] font-medium">{agent.id.startsWith("PLT") ? "On-Demand & Background" : "Event / Auto-Scheduled"}</p>
            </div>
          </div>
          <div className="border-t border-slate-700/40 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="block font-bold text-sky-400 uppercase text-[9px] tracking-wider mb-0.5">Acceptance Criteria</span>
              <p className="text-slate-300 text-[11px]">{agent.spec.criteria}</p>
            </div>
            <div>
              <span className="block font-bold text-emerald-400 uppercase text-[9px] tracking-wider mb-0.5">Business Impact Target</span>
              <p className="text-slate-300 text-[11px]">{agent.spec.target}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Main Layout component
const AgentOSDashboard: React.FC = () => {
  const {
    devMode, setDevMode, dbLogs, clearDbLogs,
    documents, alerts, agents, wells, lossRuns, scadaData, chatHistory, esgHistory,
    setAlerts, setWells, setLossRuns, setScadaData, addChatMessage, runAgent, resolveAlert,
    currentTheme, setCurrentTheme
  } = useAgentOS();

  const [activeTab, setActiveTab] = useState<"command" | "drilling" | "distribution" | "pipeline" | "chat" | "esg">("command");
  
  // Tab-specific details
  const [selectedWell, setSelectedWell] = useState<WellData>(wells[0]);
  const [selectedLossRun, setSelectedLossRun] = useState<LossRunItem>(lossRuns[0]);
  const [chatQuery, setChatQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedMapNode, setSelectedMapNode] = useState<string | null>(null);

  // Benchmarks & reports
  const [wellBenchmark, setWellBenchmark] = useState(() => AiService.benchmarkWell(wells[0].id));
  const [lossBrief, setLossBrief] = useState(() => AiService.generateLossBrief(lossRuns[0].id));
  const [tcfdDraft, setTcfdDraft] = useState(() => AiService.generateTcfdReport());

  // DDR interactive parser state
  const [ddrPastedText, setDdrPastedText] = useState("");
  const [ddrParseOutput, setDdrParseOutput] = useState<any>(null);
  const [parsingDdr, setParsingDdr] = useState(false);

  // Pipeline telemetry detail
  const [activeSegment, setActiveSegment] = useState("South Pipeline Seg 14");

  useEffect(() => {
    setWellBenchmark(AiService.benchmarkWell(selectedWell.id));
  }, [selectedWell]);

  useEffect(() => {
    setLossBrief(AiService.generateLossBrief(selectedLossRun.id));
  }, [selectedLossRun]);

  const handleDdrParse = () => {
    if (!ddrPastedText.trim()) return;
    setParsingDdr(true);
    setTimeout(() => {
      setParsingDdr(false);
      setDdrParseOutput({
        well: "Rig-A1 (Sumatra-East)",
        date: "2026-06-20",
        depth: "12,450 ft",
        nptEvents: [
          { time: "08:15 - 12:45", category: "Mechanical Repair (IADC Code 3A)", desc: "Mud pump #2 piston piston wash out, wash down pipe connection repair", hours: 4.5, estCost: 38500 }
        ],
        calculatedCost: 48900,
        varianceVsBudget: "+8.2% daily margin slip",
        status: "Auto-classified under IADC code standards"
      });
    }, 1200);
  };

  const handleSendMessage = (textToSend?: string) => {
    const query = textToSend || chatQuery;
    if (!query.trim()) return;

    addChatMessage(query, "user");
    setChatQuery("");
    setIsTyping(true);

    setTimeout(() => {
      const response = AiService.chatAnswer(query);
      addChatMessage(response.answer, "agent", response.citations);
      setIsTyping(false);
    }, 1500);
  };

  const handleSuggestedQuestionClick = (q: string) => {
    handleSendMessage(q);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      
      {/* Upper price tickers */}
      <MarketTicker />

      {/* Main Container */}
      <div className="flex flex-row flex-grow overflow-hidden">
        
        {/* Navigation Sidebar */}
        <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
          
          <div className="flex flex-col overflow-y-auto">
            
            {/* Platform logo */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-white text-lg tracking-wider animate-pulse">
                  OS
                </div>
                <div>
                  <h1 className="text-sm font-black text-white uppercase tracking-wider">AgentOS</h1>
                  <span className="text-[10px] text-indigo-400 uppercase tracking-widest font-bold font-mono">Oil & Gas Core</span>
                </div>
              </div>
              <button 
                onClick={() => setCurrentTheme(currentTheme === "dark" ? "light" : "dark")}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors"
                title="Toggle style"
              >
                {currentTheme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>

            {/* Menu options */}
            <nav className="p-4 space-y-1.5">
              <span className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-2 px-2">Operational Suites</span>
              
              <button
                onClick={() => setActiveTab("command")}
                className={"w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all " + (
                  activeTab === "command"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                )}
              >
                <Activity className="h-4.5 w-4.5" />
                <span>Command Centre</span>
              </button>

              <button
                onClick={() => setActiveTab("drilling")}
                className={"w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all " + (
                  activeTab === "drilling"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                )}
              >
                <Database className="h-4.5 w-4.5" />
                <span>Drilling & Subsurface</span>
              </button>

              <button
                onClick={() => setActiveTab("distribution")}
                className={"w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all " + (
                  activeTab === "distribution"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                )}
              >
                <FileSpreadsheet className="h-4.5 w-4.5" />
                <span>Oil Distribution</span>
              </button>

              <button
                onClick={() => setActiveTab("pipeline")}
                className={"w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all " + (
                  activeTab === "pipeline"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                )}
              >
                <Map className="h-4.5 w-4.5" />
                <span>Pipeline Integrity</span>
              </button>

              <span className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mt-5 mb-2 px-2">Knowledge & Compliance</span>

              <button
                onClick={() => setActiveTab("chat")}
                className={"w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all " + (
                  activeTab === "chat"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                )}
              >
                <MessageSquare className="h-4.5 w-4.5" />
                <span>Knowledge & SOP Chat</span>
              </button>

              <button
                onClick={() => setActiveTab("esg")}
                className={"w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all " + (
                  activeTab === "esg"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                )}
              >
                <BarChart2 className="h-4.5 w-4.5" />
                <span>ESG & Carbon TCFD</span>
              </button>

            </nav>
          </div>

          {/* User profile segment */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/60 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white uppercase">
                JD
              </div>
              <div>
                <span className="block font-bold text-white">John Doe</span>
                <span className="text-[10px] text-slate-500">Rig Superintendent</span>
              </div>
            </div>
            <div className="mt-3 text-[10px] bg-slate-950/60 p-2 rounded-lg text-slate-400 border border-slate-800 flex items-center gap-1.5 font-mono">
              <Shield className="h-3 w-3 text-indigo-400 shrink-0" />
              <span>Auth Role: RigSupervisor</span>
            </div>
          </div>

          {/* Dev Mode toggle & Mock connectors panel */}
          <div className="p-4 border-t border-slate-850 bg-slate-950/30 space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5 text-indigo-400" />
                <span className="text-xs font-bold text-slate-300 font-mono">Dev DB Env</span>
              </div>
              <button
                onClick={() => setDevMode(!devMode)}
                className={"relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none " + (
                  devMode ? "bg-indigo-600" : "bg-slate-800"
                )}
              >
                <span
                  className={"pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out " + (
                    devMode ? "translate-x-4" : "translate-x-0"
                  )}
                />
              </button>
            </div>
            {devMode && (
              <div className="text-[9px] bg-slate-950 border border-slate-850 p-2 rounded-lg font-mono text-slate-400 space-y-1 animate-pulse">
                <span className="block font-bold text-indigo-400 text-[8px] uppercase tracking-wider">MOCK CONNECTION STATUS</span>
                <div className="flex items-center justify-between">
                  <span>OSIsoft PI (SCADA):</span>
                  <span className="text-emerald-400 font-bold">CONNECTED</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>SAP / Oracle (ERP):</span>
                  <span className="text-emerald-400 font-bold">ACTIVE</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Sentinel-2 API:</span>
                  <span className="text-emerald-400 font-bold">CONNECTED</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>pgvector DB:</span>
                  <span className="text-emerald-400 font-bold">STABLE</span>
                </div>
              </div>
            )}
          </div>

        </aside>

        {/* Content Viewer Panel */}
        <main className="flex-grow flex flex-col bg-slate-950 overflow-y-auto">
          
          {/* Header toolbar */}
          <header className="bg-slate-900 border-b border-slate-800 py-3.5 px-6 flex justify-between items-center shrink-0">
            <div>
              <span className="text-[9px] font-black uppercase text-indigo-400 tracking-widest font-mono">Platform Environment</span>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mt-0.5">
                {activeTab === "command" && "Command Centre Overview"}
                {activeTab === "drilling" && "Drilling, Exploration & NPT Advisory Suite"}
                {activeTab === "distribution" && "Oil Distribution & Volumetric Loss Detection"}
                {activeTab === "pipeline" && "Pipeline Integrity & Real-time SCADA AI"}
                {activeTab === "chat" && "SuperAI Core - WhatsApp & SOP Intelligence Gateway"}
                {activeTab === "esg" && "HSE ESG & Carbon TCFD Reporting Module"}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs bg-slate-950 border border-slate-800 text-slate-400 px-3 py-1 rounded-lg flex items-center gap-1.5 font-mono">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Sumatra Asset Group</span>
              </span>
            </div>
          </header>

          {/* Dynamic page content */}
          <div className="p-6 space-y-6 flex-grow">
            
            {/* COMMAND CENTRE PAGE */}
            {activeTab === "command" && (
              <div className="space-y-6">
                
                {/* Active alarm banner */}
                {alerts.some(al => al.status === "active") && (
                  <div className="bg-rose-950/30 border border-rose-900/60 p-4.5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4.5">
                    <div className="flex gap-3.5">
                      <div className="p-2.5 bg-rose-900/40 border border-rose-500/40 rounded-xl text-rose-400 shrink-0">
                        <AlertTriangle className="h-6 w-6 animate-bounce" />
                      </div>
                      <div>
                        <span className="text-[10px] bg-rose-500/10 text-rose-400 font-bold px-2 py-0.5 rounded-full border border-rose-500/30 font-mono uppercase">
                          CRITICAL FIELD HAZARDS DETECTED
                        </span>
                        <h3 className="text-sm font-bold text-white mt-1.5">
                          {alerts.filter(al => al.status === "active" && al.severity === "P1").length} P1 Active Leak Anomaly
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Segment 14 pressure drop violates regulatory boundary tolerances. Immediate action needed.
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setActiveTab("pipeline")}
                      className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-lg shadow-rose-600/10 shrink-0 transition-colors"
                    >
                      <span>Diagnose Anomaly</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* Grid layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Asset network visualization */}
                  <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                      <div>
                        <h3 className="font-bold text-white text-sm">Interactive Asset Operational Network Map</h3>
                        <p className="text-xs text-slate-400">Sumatra-East flow paths, wellheads, and satellite geofenced coordinates.</p>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">Click elements to inspect</span>
                    </div>

                    {/* Custom SVG Oil Field Map */}
                    <div className="bg-slate-950/80 rounded-2xl border border-slate-850 h-80 relative flex items-center justify-center p-4 overflow-hidden">
                      <svg className="w-full h-full text-slate-500 max-w-lg" viewBox="0 0 500 300" fill="none">
                        {/* Background grids */}
                        <defs>
                          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(51, 65, 85, 0.15)" strokeWidth="1" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />

                        {/* Pipeline flow paths */}
                        <path d="M 90 80 L 220 80" stroke="#334155" strokeWidth="3" />
                        <path 
                          d="M 220 180 L 380 180" 
                          stroke={alerts.find(a => a.id === "ALT-01" && a.status === "active") ? "#ef4444" : "#10b981"} 
                          strokeWidth="4" 
                          className={alerts.find(a => a.id === "ALT-01" && a.status === "active") ? "animate-pulse" : ""}
                        />
                        <circle cx="280" cy="180" r="4" fill="#ef4444" className="animate-ping" />

                        {/* Sumatra Rig-A1 Wellhead */}
                        <g className="cursor-pointer" onClick={() => setSelectedMapNode("rig-a1")}>
                          <rect x="60" y="50" width="60" height="60" rx="10" fill="#1e293b" stroke="#4f46e5" strokeWidth="2" />
                          <text x="90" y="80" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">RIG-A1</text>
                          <text x="90" y="94" textAnchor="middle" fill="#a78bfa" fontSize="8" fontWeight="bold">DRILLING</text>
                          <circle cx="90" cy="50" r="4" fill="#f59e0b" className="animate-pulse" />
                        </g>

                        {/* Minas Terminal Inflow Depot */}
                        <g className="cursor-pointer" onClick={() => setSelectedMapNode("minas")}>
                          <rect x="190" y="150" width="60" height="60" rx="10" fill="#1e293b" stroke="#334155" strokeWidth="2" />
                          <text x="220" y="180" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">MINAS</text>
                          <text x="220" y="194" textAnchor="middle" fill="#38bdf8" fontSize="8" fontWeight="bold">FLOW GATE</text>
                        </g>

                        {/* Dumai Export Port shipping bay */}
                        <g className="cursor-pointer" onClick={() => setSelectedMapNode("dumai")}>
                          <rect x="350" y="150" width="60" height="60" rx="10" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
                          <text x="380" y="180" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">DUMAI</text>
                          <text x="380" y="194" textAnchor="middle" fill="#34d399" fontSize="8" fontWeight="bold">BERTH</text>
                        </g>

                        {/* Satellite Sentinel-2 ROW boundary sweep */}
                        <circle cx="220" cy="110" r="30" fill="rgba(14, 165, 233, 0.05)" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="3,3" />
                        <line x1="220" y1="110" x2="250" y2="110" stroke="#0ea5e9" strokeWidth="1.5" className="origin-center animate-spin" style={{ transformOrigin: "220px 110px", animationDuration: "12s" }} />
                        <text x="220" y="130" textAnchor="middle" fill="#38bdf8" fontSize="6" fontWeight="mono">SENTINEL-2 SWEEP</text>
                      </svg>

                      {/* Map info overlay popup */}
                      <div className="absolute bottom-4 left-4 bg-slate-900/90 border border-slate-800 p-3 rounded-xl text-xs max-w-xs space-y-1 backdrop-blur-sm">
                        <span className="block font-bold text-white uppercase text-[9px] tracking-wider text-indigo-400">Map Inspection HUD</span>
                        {selectedMapNode === "rig-a1" && (
                          <>
                            <span className="block font-bold text-slate-100">Sumatra Rig-A1 Exploratory</span>
                            <span className="block text-slate-400">Current Depth: 12,450 ft</span>
                            <span className="block text-rose-400 font-bold">Alert: Casing Pressure Elevated (182 psi)</span>
                          </>
                        )}
                        {selectedMapNode === "minas" && (
                          <>
                            <span className="block font-bold text-slate-100">Minas Injection Flow Depot</span>
                            <span className="block text-slate-400">Inbound Flow PT-501: 1240.2 m³/h</span>
                            <span className="block text-slate-400">Active segment: South Pipeline 14</span>
                          </>
                        )}
                        {selectedMapNode === "dumai" && (
                          <>
                            <span className="block font-bold text-slate-100">Dumai Export Port Terminal</span>
                            <span className="block text-slate-400">Receipt Flow FT-502: 1193.1 m³/h</span>
                            <span className="block text-rose-400 font-bold">Unreconciled Variance: -2.46% run loss</span>
                          </>
                        )}
                        {!selectedMapNode && (
                          <span className="text-slate-400 italic">Click Rig-A1, Minas, or Dumai on the SVG to query telemetry.</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Operational Alerts feed */}
                  <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col h-100 overflow-hidden">
                    <div className="border-b border-slate-800 pb-3 mb-4 shrink-0">
                      <h3 className="font-bold text-white text-sm">Unified Incident Alert Feed</h3>
                      <p className="text-xs text-slate-400">Cross-domain telemetry anomalies</p>
                    </div>

                    <div className="space-y-3 flex-grow overflow-y-auto pr-1">
                      {alerts.map(al => (
                        <div 
                          key={al.id} 
                          className={"p-3.5 rounded-xl border text-xs relative " + (
                            al.status === "resolved" 
                              ? "bg-slate-950/40 border-slate-850 opacity-60" 
                              : al.severity === "P1" 
                                ? "bg-rose-950/20 border-rose-900/40" 
                                : al.severity === "P2"
                                  ? "bg-amber-950/20 border-amber-900/40"
                                  : "bg-slate-850/60 border-slate-750"
                          )}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className={"px-2 py-0.5 rounded text-[9px] font-black tracking-widest font-mono uppercase " + (
                              al.severity === "P1" ? "bg-rose-500/10 text-rose-400" : al.severity === "P2" ? "bg-amber-500/10 text-amber-400" : "bg-sky-500/10 text-sky-400"
                            )}>
                              {al.severity} Severity
                            </span>
                            <span className="text-[9px] text-slate-500 font-mono">{al.timestamp}</span>
                          </div>
                          <h4 className="font-bold text-slate-200 mt-1.5">{al.title}</h4>
                          <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">{al.description}</p>
                          
                          {al.status === "active" && (
                            <div className="mt-3 flex justify-end gap-2">
                              <button 
                                onClick={() => resolveAlert(al.id)}
                                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded text-[10px] font-bold border border-slate-700 transition-colors"
                              >
                                Clear Alert
                              </button>
                            </div>
                          )}
                          {al.status === "resolved" && (
                            <span className="absolute bottom-3.5 right-3.5 text-emerald-400 flex items-center gap-1 font-mono text-[9px] font-bold">
                              <CheckCircle className="h-3.5 w-3.5" /> RESOLVED
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* 18 Domain Agent Control Center Dashboard */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-3 mb-5 gap-3">
                    <div>
                      <h3 className="font-bold text-white text-sm">Active AI Agent Orchestration Matrix</h3>
                      <p className="text-xs text-slate-400">Continuous background reasoning engines & status monitors.</p>
                    </div>
                    <div className="flex gap-2 text-[10px] font-mono">
                      <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">🟢 Build Now: 9</span>
                      <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/30">🟡 Needs Client Data: 7</span>
                      <span className="bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded border border-rose-500/30">🔴 Specialist: 2</span>
                    </div>
                  </div>

                  {/* Grid of 18 Agents */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {agents.map(ag => (
                      <div key={ag.id} className="bg-slate-950 border border-slate-850 p-4 rounded-2xl flex flex-col justify-between hover:border-slate-700 transition-colors">
                        <div>
                          <div className="flex justify-between items-start">
                            <span className="font-mono text-[9px] font-black text-slate-500 tracking-wider uppercase">{ag.id}</span>
                            <span className="text-[10px] text-slate-400">{ag.tier}</span>
                          </div>
                          <h4 className="font-bold text-white text-xs sm:text-sm mt-1.5">{ag.name}</h4>
                          
                          <div className="mt-3 flex items-center gap-4.5 text-[11px] text-slate-400">
                            <div>
                              <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold">Operational State</span>
                              <span className={"inline-flex items-center gap-1 font-bold mt-0.5 uppercase text-[9px] " + (
                                ag.status === "running" ? "text-indigo-400 animate-pulse" : ag.status === "alerting" ? "text-rose-400 font-black animate-pulse" : "text-slate-400"
                              )}>
                                <span className={"h-1 w-1 rounded-full bg-current " + (ag.status !== "idle" ? "animate-ping" : "")}></span>
                                {ag.status}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold">Accuracy Index</span>
                              <span className="block text-slate-200 font-mono mt-0.5">{ag.efficiency}</span>
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-2 font-mono">Last Ingest: {ag.lastRun}</p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-900 flex justify-between items-center">
                          <button 
                            onClick={() => {
                              if (ag.domain === "drilling") setActiveTab("drilling");
                              else if (ag.domain === "distribution") setActiveTab("distribution");
                              else if (ag.domain === "pipeline") setActiveTab("pipeline");
                              else if (ag.id === "PLT-02") setActiveTab("esg");
                              else if (ag.id === "PLT-01") setActiveTab("chat");
                            }}
                            className="text-[11px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <span>Open Hub</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => runAgent(ag.id)}
                            disabled={ag.status === "running"}
                            className="text-[10px] bg-slate-900 hover:bg-slate-800 text-slate-200 px-2 py-1 rounded font-bold border border-slate-800 flex items-center gap-1 shrink-0 transition-all disabled:opacity-40"
                          >
                            {ag.status === "running" ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin text-indigo-400" />
                                <span>Running...</span>
                              </>
                            ) : (
                              <>
                                <Play className="h-2.5 w-2.5" />
                                <span>Trigger</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dev Database SQL Transaction Logs Stream */}
                {devMode && (
                  <div className="bg-slate-900 border border-indigo-950 rounded-3xl p-5 space-y-3.5 shadow-lg shadow-indigo-950/5">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
                        <h3 className="font-bold text-white text-sm">Dev DB - Live SQL Transaction Stream</h3>
                      </div>
                      <button
                        onClick={clearDbLogs}
                        className="text-[10px] bg-slate-950 hover:bg-slate-800 text-slate-400 px-2.5 py-1 rounded font-mono border border-slate-850 hover:text-white transition-colors"
                      >
                        CLEAR TRANSACTION BUFFER
                      </button>
                    </div>
                    <div className="bg-slate-950 rounded-2xl border border-slate-850 p-4 h-48 overflow-y-auto font-mono text-[10.5px] leading-relaxed flex flex-col-reverse divide-y divide-slate-900/50">
                      {dbLogs.length > 0 ? (
                        dbLogs.map((log, idx) => (
                          <div key={idx} className="py-2 flex items-start gap-4">
                            <span className="text-slate-500 shrink-0 select-none">[{log.timestamp}]</span>
                            <span className={"shrink-0 font-bold select-none uppercase text-[9px] px-1.5 py-0.5 rounded border " + (
                              log.level === "QUERY" 
                                ? "bg-sky-500/10 text-sky-400 border-sky-500/20" 
                                : log.level === "SUCCESS"
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                  : log.level === "WARN"
                                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                    : "bg-slate-500/15 text-slate-400 border-slate-800"
                            )}>
                              {log.level}
                            </span>
                            <span className={"font-sans tracking-wide " + (log.level === "QUERY" ? "text-sky-300 font-mono" : "text-slate-300")}>
                              {log.message}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600 text-xs italic">
                          <Database className="h-6 w-6 text-slate-800 mb-1.5 animate-bounce" />
                          <span>Waiting for live database transactions...</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            )}


            {/* DRILLING & SUBSURFACE PAGE */}
            {activeTab === "drilling" && (
              <div className="space-y-6">
                
                {/* Collapsible spec card for DRL-02 */}
                <AgentSpecPanel agent={agents.find(a => a.id === "DRL-02")!} />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Well Inventory */}
                  <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-white text-sm">Daily Well Delivery & Cost Tracking</h3>
                        <p className="text-xs text-slate-400">Sumatra exploratory sub-basins vs AFE budgets.</p>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-300">
                        <thead className="bg-slate-950 text-slate-400 text-[10px] font-black uppercase tracking-wider border-b border-slate-800">
                          <tr>
                            <th className="py-2.5 px-3">Well Name</th>
                            <th className="py-2.5 px-3">State</th>
                            <th className="py-2.5 px-3">Depth (ft)</th>
                            <th className="py-2.5 px-3">AFE Budget</th>
                            <th className="py-2.5 px-3">Actuals</th>
                            <th className="py-2.5 px-3">NPT Hours</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                          {wells.map(well => (
                            <tr 
                              key={well.id} 
                              onClick={() => setSelectedWell(well)}
                              className={"cursor-pointer transition-colors " + (selectedWell.id === well.id ? "bg-indigo-600/10 text-white font-medium" : "hover:bg-slate-800/40")}
                            >
                              <td className="py-3.5 px-3 font-bold">{well.name}</td>
                              <td className="py-3.5 px-3">
                                <span className={"inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold " + (
                                  well.status === "drilling" ? "bg-amber-500/10 text-amber-400" : well.status === "producing" ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-500/15 text-slate-400"
                                )}>
                                  <span className="h-1 w-1 rounded-full bg-current"></span>
                                  {well.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-3 font-mono">{well.depth.toLocaleString()}</td>
                              <td className="py-3.5 px-3 font-mono text-slate-400">$ {well.afeBudget.toLocaleString()}</td>
                              <td className="py-3.5 px-3 font-mono">$ {well.actualCost.toLocaleString()}</td>
                              <td className="py-3.5 px-3 font-mono text-rose-400 font-bold">{well.nptHours} h</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* NPT Analysis Card */}
                  <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="border-b border-slate-800 pb-3 mb-4">
                        <span className="text-[9px] text-indigo-400 uppercase tracking-widest font-bold font-mono">DRL-02 AGENT HUD</span>
                        <h3 className="font-bold text-white text-sm mt-0.5">NPT Breakdown: {selectedWell.name}</h3>
                        <p className="text-xs text-slate-400">Classified mechanical down-time statistics</p>
                      </div>

                      {/* Custom SVG NPT Chart */}
                      <div className="h-32 flex items-end gap-6 px-4 bg-slate-950/60 border border-slate-850 rounded-2xl py-3.5 relative">
                        {wellBenchmark.nptBreakdown.map((npt, idx) => {
                          const maxHours = 10;
                          const heightPercent = Math.min(100, Math.max(15, (npt.hours / maxHours) * 100));
                          return (
                            <div key={idx} className="flex-1 flex flex-col items-center group cursor-pointer">
                              <span className="text-[10px] text-slate-200 font-mono font-bold mb-1">{npt.hours} h</span>
                              <div 
                                className="w-8 rounded-t bg-indigo-500 group-hover:bg-indigo-400 transition-colors" 
                                style={{ height: heightPercent + "px" }}
                              ></div>
                              <span className="text-[8px] text-slate-400 text-center truncate w-full mt-2 font-bold">{npt.category}</span>
                            </div>
                          );
                        })}
                        <div className="absolute top-3 right-3 text-[10px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20 font-mono">
                          Est Cost Impact: $ {wellBenchmark.nptBreakdown.reduce((a,c)=>a+c.cost, 0).toLocaleString()}
                        </div>
                      </div>

                      <div className="mt-4 p-3.5 bg-slate-950 rounded-2xl border border-slate-850">
                        <h4 className="font-bold text-white text-xs mb-1">Offset Well Benchmarking</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{wellBenchmark.offsetComparison}</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-800 space-y-2">
                      <span className="block text-[8px] font-black uppercase text-slate-500 tracking-wider">AI Mitigation Advisories</span>
                      <ul className="text-[11px] text-slate-300 space-y-1.5 pl-4 list-disc">
                        {wellBenchmark.aiRecommendations.map((rec, idx) => (
                          <li key={idx} className="leading-relaxed">{rec}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                </div>

                {/* DDR Raw Ingestion Parser tool */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div>
                      <h3 className="font-bold text-white text-sm">Interactive DDR Parsing Assistant</h3>
                      <p className="text-xs text-slate-400">Simulate daily drilling report OCR loading & categorization under IADC standards.</p>
                    </div>
                    <textarea
                      value={ddrPastedText}
                      onChange={(e) => setDdrPastedText(e.target.value)}
                      placeholder="Paste Daily Drilling Report text content here... (e.g. '08:00 mud pump fails, piston washout diagnostics. Rig operations suspended. 4.5 hours down time...')"
                      className="w-full h-32 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-300 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                    ></textarea>
                    <div className="flex justify-between items-center">
                      <button 
                        onClick={() => setDdrPastedText("08:15 mud pump piston washout during casing run on Rig-A1. Suspend drilling, swap mud pump valves, run testing routines. Operational test passed at 12:45. 4.5h NPT.")}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold"
                      >
                        Insert Demo Log
                      </button>
                      <button
                        onClick={handleDdrParse}
                        disabled={parsingDdr || !ddrPastedText.trim()}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-600/10 shrink-0 transition-all disabled:opacity-40"
                      >
                        {parsingDdr ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Parsing DDR...</span>
                          </>
                        ) : (
                          <>
                            <PlayCircle className="h-3.5 w-3.5" />
                            <span>Process log</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* DDR Parse HUD */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5">
                    <div className="border-b border-slate-800 pb-3 mb-4">
                      <h3 className="font-bold text-white text-sm">Ingested DDR Classification Output</h3>
                      <p className="text-xs text-slate-400 font-mono">DDR-Ingestion parser diagnostic result</p>
                    </div>

                    {ddrParseOutput ? (
                      <div className="space-y-3.5 text-xs">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold">Identified Rig/Well</span>
                            <span className="block text-slate-200 font-bold mt-0.5">{ddrParseOutput.well}</span>
                          </div>
                          <div>
                            <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold">Recorded Depth</span>
                            <span className="block text-slate-200 font-mono font-bold mt-0.5">{ddrParseOutput.depth}</span>
                          </div>
                        </div>
                        <div className="border-t border-slate-800/60 pt-3">
                          <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">Classified NPT Events</span>
                          {ddrParseOutput.nptEvents.map((ev, idx) => (
                            <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-850 flex justify-between items-start">
                              <div className="space-y-1">
                                <span className="font-bold text-slate-200 block">{ev.category}</span>
                                <span className="text-slate-400 block text-[11px]">{ev.desc}</span>
                                <span className="text-slate-500 block text-[10px] font-mono">Log Interval: {ev.time} ({ev.hours} hours)</span>
                              </div>
                              <span className="bg-rose-500/10 text-rose-400 px-1.5 py-0.5 rounded font-mono font-bold border border-rose-500/20 text-[10px]">
                                + $ {ev.estCost.toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="border-t border-slate-800/60 pt-3 flex justify-between items-center text-[11px]">
                          <div>
                            <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold">AFE Cost Shift</span>
                            <span className="block text-rose-400 font-bold font-mono mt-0.5">{ddrParseOutput.varianceVsBudget}</span>
                          </div>
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">
                            {ddrParseOutput.status}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="h-44 bg-slate-950/60 rounded-2xl border border-slate-850 border-dashed flex flex-col items-center justify-center text-slate-500 text-xs text-center p-4">
                        <FileText className="h-8 w-8 text-slate-700 mb-2" />
                        <p className="font-semibold">No parsed log cached.</p>
                        <p className="text-[11px] mt-0.5 text-slate-600">Enter log text and process to see classified events.</p>
                      </div>
                    )}
                  </div>

                </div>

                {/* Well Barrier Diagram (NORSOK D-010) */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="font-bold text-white text-sm">Rig-A1 Wellbore Barrier Diagram (NORSOK D-010 Standards)</h3>
                      <p className="text-xs text-slate-400">Real-time casing structural statuses, mud columns, and packer sealing envelopes.</p>
                    </div>
                    <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-bold animate-pulse">
                      MAASP Limit Warning
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    {/* SVG Diagram */}
                    <div className="bg-slate-950 rounded-2xl border border-slate-850 p-4 flex justify-center">
                      <svg className="w-full h-80 max-w-sm text-slate-500" viewBox="0 0 200 300">
                        <rect x="75" y="10" width="50" height="20" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                        <line x1="100" y1="30" x2="100" y2="280" stroke="#0284c7" strokeWidth="6" />
                        
                        <line x1="60" y1="30" x2="60" y2="100" stroke="#64748b" strokeWidth="4" />
                        <line x1="140" y1="30" x2="140" y2="100" stroke="#64748b" strokeWidth="4" />
                        
                        <line x1="70" y1="30" x2="70" y2="200" stroke="#475569" strokeWidth="3" />
                        <line x1="130" y1="30" x2="130" y2="200" stroke="#475569" strokeWidth="3" />

                        <line x1="80" y1="30" x2="80" y2="260" stroke="#334155" strokeWidth="2.5" />
                        <line x1="120" y1="30" x2="120" y2="260" stroke="#334155" strokeWidth="2.5" />

                        <rect x="71" y="100" width="9" height="100" fill="rgba(245, 158, 11, 0.25)" className="animate-pulse" />
                        <rect x="120" y="100" width="9" height="100" fill="rgba(245, 158, 11, 0.25)" className="animate-pulse" />
                        <circle cx="75" cy="140" r="4" fill="#ef4444" className="animate-ping" />

                        <rect x="80" y="220" width="10" height="10" fill="#dc2626" />
                        <rect x="110" y="220" width="10" height="10" fill="#dc2626" />

                        <text x="100" y="15" textAnchor="middle" fill="#94a3b8" fontSize="6" fontWeight="bold">WELLHEAD ASSEMBLY</text>
                        <text x="100" y="240" textAnchor="middle" fill="#f87171" fontSize="5" fontWeight="bold">PACKER SEAL ZONE</text>
                        <text x="100" y="130" textAnchor="middle" fill="#f59e0b" fontSize="6" fontWeight="bold" className="animate-pulse">B-ANNULUS 182 PSI</text>
                      </svg>
                    </div>

                    <div className="space-y-4">
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                        <span className="text-[9px] uppercase tracking-widest font-bold text-rose-400 block font-mono">DRL-03 BARRIER DEFECT ATTESTATION</span>
                        <h4 className="font-bold text-white text-xs">Sustained Casing Pressure Warning on B-Annulus</h4>
                        <p className="text-slate-400 text-[11px] leading-relaxed">
                          Sustained casing pressure on Rig-A1 B-annulus has settled at 182 psi, violating the Maximum Allowable Annular Surface Pressure (MAASP) ceiling of 150 psi. Primary barrier envelope (fluid mud column) remains stable at 12.4 ppg mud density. Secondary containment envelope (liner cement job & casing sleeve) shows localized micro-fractures.
                        </p>
                      </div>

                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                        <span className="text-[9px] uppercase tracking-widest font-bold text-sky-400 block font-mono">DRAFT REGULATORY FILING (MIGAS COMPLIANCE)</span>
                        <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-[10px] font-mono text-slate-300 select-all leading-relaxed whitespace-pre-wrap">
                          {`TO: SKK MIGAS - Division of Drilling Integrity & Well Standards
SUBJECT: Sustained Casing Pressure Notice (Well: Sumatra Rig-A1)

In compliance with MIGAS Regulation No. 11/2018, Section 9.4, John Doe, Rig Superintendent, logs formal notice of casing annulus pressure anomaly. Annular segment B registered pressure built-up to 182 psi on 2026-06-20 01:02, exceeding design MAASP of 150 psi. Operational bleeding protocols initialized. Remedial packer analysis scheduled within 72 hours.`}
                        </div>
                        <p className="text-[10px] text-slate-500 italic">This notification draft is auto-compiled based on live telemetry and regulation templates.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dev Database SQL Transaction Logs Stream */}
                {devMode && (
                  <div className="bg-slate-900 border border-indigo-950 rounded-3xl p-5 space-y-3.5 shadow-lg shadow-indigo-950/5">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
                        <h3 className="font-bold text-white text-sm">Dev DB - Live SQL Transaction Stream</h3>
                      </div>
                      <button
                        onClick={clearDbLogs}
                        className="text-[10px] bg-slate-950 hover:bg-slate-800 text-slate-400 px-2.5 py-1 rounded font-mono border border-slate-850 hover:text-white transition-colors"
                      >
                        CLEAR TRANSACTION BUFFER
                      </button>
                    </div>
                    <div className="bg-slate-950 rounded-2xl border border-slate-850 p-4 h-48 overflow-y-auto font-mono text-[10.5px] leading-relaxed flex flex-col-reverse divide-y divide-slate-900/50">
                      {dbLogs.length > 0 ? (
                        dbLogs.map((log, idx) => (
                          <div key={idx} className="py-2 flex items-start gap-4">
                            <span className="text-slate-500 shrink-0 select-none">[{log.timestamp}]</span>
                            <span className={"shrink-0 font-bold select-none uppercase text-[9px] px-1.5 py-0.5 rounded border " + (
                              log.level === "QUERY" 
                                ? "bg-sky-500/10 text-sky-400 border-sky-500/20" 
                                : log.level === "SUCCESS"
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                  : log.level === "WARN"
                                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                    : "bg-slate-500/15 text-slate-400 border-slate-800"
                            )}>
                              {log.level}
                            </span>
                            <span className={"font-sans tracking-wide " + (log.level === "QUERY" ? "text-sky-300 font-mono" : "text-slate-300")}>
                              {log.message}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600 text-xs italic">
                          <Database className="h-6 w-6 text-slate-800 mb-1.5 animate-bounce" />
                          <span>Waiting for live database transactions...</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            )}


            {/* OIL DISTRIBUTION PAGE */}
            {activeTab === "distribution" && (
              <div className="space-y-6">
                
                {/* Collapsible spec card for DST-01 */}
                <AgentSpecPanel agent={agents.find(a => a.id === "DST-01")!} />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Dispatch Volume Loss logs */}
                  <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-white text-sm">Logistical Volumetric Variance Logs</h3>
                        <p className="text-xs text-slate-400">Terminal loading dockets vs receipt flowmeters (90-day baseline analysis).</p>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-300">
                        <thead className="bg-slate-950 text-slate-400 text-[10px] font-black uppercase tracking-wider border-b border-slate-800">
                          <tr>
                            <th className="py-2.5 px-3">Run ID</th>
                            <th className="py-2.5 px-3">Route Segment</th>
                            <th className="py-2.5 px-3">Driver</th>
                            <th className="py-2.5 px-3">Declared</th>
                            <th className="py-2.5 px-3">Metered</th>
                            <th className="py-2.5 px-3">Variance</th>
                            <th className="py-2.5 px-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                          {lossRuns.map(run => (
                            <tr 
                              key={run.id} 
                              onClick={() => setSelectedLossRun(run)}
                              className={"cursor-pointer transition-colors " + (selectedLossRun.id === run.id ? "bg-indigo-600/10 text-white font-medium" : "hover:bg-slate-800/40")}
                            >
                              <td className="py-3.5 px-3 font-mono font-bold">{run.id}</td>
                              <td className="py-3.5 px-3 max-w-[150px] truncate">{run.route}</td>
                              <td className="py-3.5 px-3">{run.driverName}</td>
                              <td className="py-3.5 px-3 font-mono text-slate-400">{run.declaredVol} bbl</td>
                              <td className="py-3.5 px-3 font-mono">{run.meteredVol} bbl</td>
                              <td className={"py-3.5 px-3 font-mono font-bold " + (run.variance < -1 ? "text-rose-400" : "text-slate-300")}>
                                {run.variance} %
                              </td>
                              <td className="py-3.5 px-3">
                                <span className={"px-2 py-0.5 rounded text-[9px] font-bold uppercase border " + (
                                  run.risk === "Investigate" ? "bg-rose-500/10 text-rose-400 border-rose-500/25" : run.risk === "Review" ? "bg-amber-500/10 text-amber-400 border-amber-500/25" : "bg-slate-500/10 text-slate-400 border-slate-500/20"
                                )}>
                                  {run.risk}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Dynamic Investigation Brief */}
                  <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="border-b border-slate-800 pb-3 mb-4">
                        <span className="text-[9px] text-indigo-400 uppercase tracking-widest font-bold font-mono">DST-01 AGENT AUDIT CORE</span>
                        <h3 className="font-bold text-white text-sm mt-0.5">Logistical Investigation Brief</h3>
                        <p className="text-xs text-slate-400">Run ID: {selectedLossRun.id} • Driver: {selectedLossRun.driverName}</p>
                      </div>

                      <div className="space-y-3">
                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1">
                          <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold">Unscheduled Stops & GPS Audit</span>
                          <span className="block text-rose-400 font-semibold text-xs leading-snug">{selectedLossRun.stopInfo}</span>
                        </div>

                        <div className="space-y-2">
                          <span className="block text-[8px] font-black uppercase text-slate-500 tracking-wider font-mono">Volumetric Audit Steps</span>
                          <div className="space-y-1.5">
                            {lossBrief.auditTrail.map((audit, idx) => (
                              <div key={idx} className="flex items-center gap-2.5 text-[11px]">
                                {audit.status === "passed" && <Check className="h-4 w-4 text-emerald-400 bg-emerald-500/10 p-0.5 rounded-full border border-emerald-500/30" />}
                                {audit.status === "failed" && <X className="h-4 w-4 text-rose-400 bg-rose-500/10 p-0.5 rounded-full border border-rose-500/30 animate-pulse" />}
                                {audit.status === "info" && <Info className="h-4 w-4 text-sky-400 bg-sky-500/10 p-0.5 rounded-full border border-sky-500/30" />}
                                <div>
                                  <span className="block font-bold text-slate-300 leading-none">{audit.step}</span>
                                  <span className="block text-slate-400 text-[10px] mt-0.5">{audit.detail}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                          <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold mb-1">AI Analytical Narrative</span>
                          <p className="text-[11px] text-slate-400 leading-relaxed">{lossBrief.narration}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800">
                      <span className="block text-[8px] font-black uppercase text-slate-500 tracking-wider mb-2">Remedial Action Recommendations</span>
                      <ul className="text-[11px] text-slate-300 space-y-1 pl-4 list-disc">
                        {lossBrief.remedialActions.map((act, idx) => (
                          <li key={idx} className="leading-relaxed">{act}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                </div>

                {/* Demand Forecasting & Offtake Contract summaries */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Demand forecasting card */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div className="border-b border-slate-800 pb-3">
                      <span className="text-[9px] text-indigo-400 uppercase tracking-widest font-bold font-mono">DST-02 AGENT</span>
                      <h3 className="font-bold text-white text-sm mt-0.5">4-Week Petroleum Demand Forecast</h3>
                      <p className="text-xs text-slate-400">Weather-adjusted (OpenMeteo) & EIA stocks integration</p>
                    </div>

                    {/* SVG Forecast Chart */}
                    <div className="h-32 bg-slate-950/60 border border-slate-850 rounded-2xl relative flex items-end justify-between px-6 py-4">
                      <line x1="0" y1="20" x2="100%" y2="20" stroke="#1e293b" strokeDasharray="2,2" />
                      <line x1="0" y1="60" x2="100%" y2="60" stroke="#1e293b" strokeDasharray="2,2" />
                      
                      {/* Weekly forecast points */}
                      {[
                        { wk: "Week 25", demand: 14500, stock: "EIA high stocks factor" },
                        { wk: "Week 26", demand: 15200, stock: "OpenMeteo heatwave adjusting" },
                        { wk: "Week 27", demand: 13900, stock: "Seasonal holiday downturn" },
                        { wk: "Week 28", demand: 16100, stock: "High export demand" }
                      ].map((item, idx) => {
                        const maxVal = 18000;
                        const barHeight = (item.demand / maxVal) * 80;
                        return (
                          <div key={idx} className="flex flex-col items-center group cursor-pointer">
                            <span className="text-[9px] text-slate-300 font-mono font-bold mb-1">{item.demand.toLocaleString()} bbl</span>
                            <div 
                              className="w-12 rounded bg-sky-500/80 group-hover:bg-sky-400 transition-colors" 
                              style={{ height: barHeight + "px" }}
                            ></div>
                            <span className="text-[8.5px] text-slate-400 mt-1.5 font-bold">{item.wk}</span>
                          </div>
                        );
                      })}
                      <div className="absolute top-3 left-3 text-[9px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                        Model MAPE: 5.42% (Backtested 12-month series)
                      </div>
                    </div>
                  </div>

                  {/* Offtake contract card */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div className="border-b border-slate-800 pb-3">
                      <span className="text-[9px] text-indigo-400 uppercase tracking-widest font-bold font-mono">DST-04 AGENT</span>
                      <h3 className="font-bold text-white text-sm mt-0.5">Active Offtake Agreements & Volume Commitments</h3>
                      <p className="text-xs text-slate-400">Contract parsing & obligation checklist</p>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-850 flex justify-between items-center">
                        <div className="space-y-1">
                          <span className="block font-bold text-slate-200">Chevron Midstream Offtake Contract</span>
                          <span className="block text-slate-400 text-[11px]">Clause 14.2: Volume Transfer Tolerances & Invoicing basis</span>
                          <span className="block text-slate-500 text-[10px] font-mono">Expiry: 2028-12-31 • Base Target: 15,000 bbl/month</span>
                        </div>
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded font-bold font-mono text-[10px]">
                          COMPLIANT
                        </span>
                      </div>

                      <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-850 space-y-2">
                        <span className="block text-[8px] font-black uppercase text-slate-500 tracking-wider">Auto-Drafted Nomination Response</span>
                        <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-[10px] font-mono text-slate-300 leading-relaxed whitespace-pre">
                          {`SUBJECT: NOMINATION STATEMENT - CHEVRON OFFTAKE

In accordance with Clause 14.2, we log our Week 25 volume nomination of 14,500 bbl crude grade. Dumai terminal meters will govern invoice. Unreconciled logistics runs are currently under internal diagnostic audits.`}
                        </div>
                        <p className="text-[9px] text-slate-500 italic">Extracted from Offtake Agreement PDF chunk indexing.</p>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}


            {/* PIPELINE INTEGRITY PAGE */}
            {activeTab === "pipeline" && (
              <div className="space-y-6">
                
                {/* Collapsible spec card for PPL-01 */}
                <AgentSpecPanel agent={agents.find(a => a.id === "PPL-01")!} />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* SCADA Telemetry Stream */}
                  <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
                      <div>
                        <h3 className="font-bold text-white text-sm">Real-Time SCADA Telemetry Data Stream</h3>
                        <p className="text-xs text-slate-400">PT (Pressure Transmitters) and FT (Flow Transmitters) sensor streams.</p>
                      </div>
                      <div className="flex gap-2">
                        {["South Pipeline Seg 14", "Central Trunk Seg 3"].map(seg => (
                          <button
                            key={seg}
                            onClick={() => setActiveSegment(seg)}
                            className={"px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-colors " + (
                              activeSegment === seg 
                                ? "bg-indigo-600 border-indigo-600 text-white" 
                                : "bg-slate-950 border-slate-850 text-slate-400 hover:text-white"
                            )}
                          >
                            {seg}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-300">
                        <thead className="bg-slate-950 text-slate-400 text-[10px] font-black uppercase tracking-wider border-b border-slate-800">
                          <tr>
                            <th className="py-2.5 px-3">Sensor Code</th>
                            <th className="py-2.5 px-3">Pipeline Segment</th>
                            <th className="py-2.5 px-3">Value</th>
                            <th className="py-2.5 px-3">Scale Unit</th>
                            <th className="py-2.5 px-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50 font-mono text-[11px]">
                          {scadaData.filter(item => item.segment === activeSegment).map(item => (
                            <tr key={item.id} className="hover:bg-slate-800/20">
                              <td className="py-3 px-3 font-bold text-slate-200">{item.sensor}</td>
                              <td className="py-3 px-3 text-slate-500">{item.segment}</td>
                              <td className={"py-3 px-3 font-bold " + (item.status === "anomaly" ? "text-rose-400" : "text-slate-200")}>{item.value}</td>
                              <td className="py-3 px-3 text-slate-400">{item.unit}</td>
                              <td className="py-3 px-3">
                                <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase " + (
                                  item.status === "anomaly" ? "bg-rose-500/15 text-rose-400" : "bg-emerald-500/10 text-emerald-400"
                                )}>
                                  <span className={"h-1 w-1 rounded-full bg-current " + (item.status === "anomaly" ? "animate-ping" : "")}></span>
                                  {item.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Leak Diagnostic card */}
                  <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="border-b border-slate-800 pb-3 mb-4">
                        <span className="text-[9px] text-indigo-400 uppercase tracking-widest font-bold font-mono">PPL-01 ANOMALY NARRATOR</span>
                        <h3 className="font-bold text-white text-sm mt-0.5">Pipeline Leak Attestation</h3>
                        <p className="text-xs text-slate-400">Mathematical Mass-Balance Diagnostics</p>
                      </div>

                      <div className="space-y-4 text-xs">
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                          <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold">Identified Anomaly Signature</span>
                          <span className="block text-rose-400 font-bold text-xs">Downstream Pressure Deflection (-12.4%)</span>
                          <p className="text-slate-400 text-[11px] mt-2 leading-relaxed">
                            Comparing transmitter **PT-501 (Block 5 Outflow)** vs **PT-502 (Block 6 Inflow)** shows a pressure deficit of **47.1 psi**. Flowmeter FT-502 receipt volume dropped to **1193.1 m³/h** against inflow of **1240.2 m³/h**. Under PHMSA guidelines, this matches a pipeline rupture.
                          </p>
                        </div>

                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                          <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold">AI Recommended Actions</span>
                          <ol className="text-[11px] text-slate-300 space-y-1 pl-4 list-decimal leading-relaxed">
                            <li>Isolate segment 14 block valves immediately.</li>
                            <li>Dispatch Dumai helicopter surveillance to lat: 0.9254, lng: 101.4478.</li>
                            <li>Initiate automated regulatory notice drafts.</li>
                          </ol>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* ROW Encroachment Multi-Spectral image diff tool */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Image Diffing Viewer */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div className="border-b border-slate-800 pb-3">
                      <span className="text-[9px] text-indigo-400 uppercase tracking-widest font-bold font-mono">PPL-03 AGENT</span>
                      <h3 className="font-bold text-white text-sm mt-0.5">ROW Sentinel-2 Multi-Spectral Corridor Scan</h3>
                      <p className="text-xs text-slate-400">Drone & Satellite before/after excavation encroachment diffing</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <span className="block text-[9px] text-slate-500 uppercase font-bold text-center">Baseline (90-day historic)</span>
                        <div className="bg-slate-950 border border-slate-850 rounded-xl h-40 flex items-center justify-center p-4 overflow-hidden relative">
                          <svg className="w-full h-full text-slate-700 max-w-xs" viewBox="0 0 100 100">
                            <line x1="50" y1="0" x2="50" y2="100" stroke="#1e293b" strokeWidth="4" />
                            <circle cx="20" cy="30" r="15" fill="rgba(16, 185, 129, 0.15)" />
                            <circle cx="80" cy="70" r="18" fill="rgba(16, 185, 129, 0.15)" />
                            <circle cx="50" cy="50" r="8" fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
                          </svg>
                          <span className="absolute bottom-2 left-2 text-[8px] bg-slate-900 text-slate-400 px-1 rounded font-mono">Sentinel-2 Bands</span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="block text-[9px] text-rose-400 uppercase font-bold text-center">Current Scan (June 20, 2026)</span>
                        <div className="bg-slate-950 border border-rose-900/40 rounded-xl h-40 flex items-center justify-center p-4 overflow-hidden relative">
                          <svg className="w-full h-full text-slate-700 max-w-xs" viewBox="0 0 100 100">
                            <line x1="50" y1="0" x2="50" y2="100" stroke="#1e293b" strokeWidth="4" />
                            <circle cx="20" cy="30" r="15" fill="rgba(16, 185, 129, 0.15)" />
                            <circle cx="80" cy="70" r="18" fill="rgba(16, 185, 129, 0.1)" />
                            <circle cx="48" cy="45" r="10" fill="rgba(239, 68, 68, 0.2)" stroke="#ef4444" strokeWidth="1" className="animate-pulse" />
                            <rect x="44" y="41" width="8" height="6" fill="#f59e0b" />
                            <circle cx="45" cy="48" r="2" fill="#000" />
                            <circle cx="51" cy="48" r="2" fill="#000" />
                          </svg>
                          <span className="absolute bottom-2 left-2 text-[8px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1 rounded font-mono animate-pulse">Hotspot flagged</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ROW Cease & Desist Letter and Notification details */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div className="border-b border-slate-800 pb-3">
                      <h3 className="font-bold text-white text-sm">ROW Landowner Cease-and-Desist Draft</h3>
                      <p className="text-xs text-slate-400">Distance-proximity center-line violation warning document compiler</p>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div className="p-3 bg-slate-950 border border-slate-850 rounded-2xl">
                        <span className="block text-[8px] uppercase tracking-wider text-slate-500 font-bold mb-1 font-mono">GEO-COORDINATE ENVELOPE</span>
                        <span className="block font-bold text-slate-200">Sector South-Segment 14 (Km 11.2 forest boundary)</span>
                        <span className="block text-slate-400 text-[11px] mt-0.5">Encroachment Distance: **12 meters** from center-line. Allowed corridor boundary: **25 meters**</span>
                      </div>

                      <div className="space-y-2">
                        <span className="block text-[8px] font-black uppercase text-slate-500 tracking-wider font-mono">DRAFT LANDOWNER NOTICE</span>
                        <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-[10px] font-mono text-slate-300 select-all leading-relaxed whitespace-pre-wrap">
                          {`CEASE AND DESIST ORDER - PIPELINE SECURITY ENVELOPE
DATE: 2026-06-20
CORRIDOR SEGMENT: Sumatra-East South-14 (Km 11.2)
TO: PT. Sumatra Plantation & Logging Corp

NOTICE: Multi-spectral Sentinel-2 satellite sweeps on June 20, 2026, detected unlicensed mechanical ground clearing and tractor excavator footprint clearing within 12 meters of the oil mainline center-line. 

This violates MIGAS pipeline ROW safety tolerances (25m safety clearance zone minimum). You are ordered to cease all earth clearing on this segment. Unauthorized excavation poses structural rupture risks to the Sumatra-East pipeline.`}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}


            {/* KNOWLEDGE & SOP CHAT PORTAL */}
            {activeTab === "chat" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-180px)] overflow-hidden">
                
                {/* PDF Document Library Panel */}
                <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col h-full overflow-hidden">
                  <div className="border-b border-slate-800 pb-3 mb-4 shrink-0">
                    <h3 className="font-bold text-white text-sm">Operational Document Corpus</h3>
                    <p className="text-xs text-slate-400">SOPs, drilling designs, and MIGAS codes indexed</p>
                  </div>

                  <div className="space-y-3 flex-grow overflow-y-auto pr-1">
                    {documents.map(doc => (
                      <div key={doc.id} className="bg-slate-950 p-3.5 rounded-2xl border border-slate-850 hover:border-slate-700 transition-colors cursor-pointer text-xs space-y-1.5">
                        <div className="flex justify-between items-start">
                          <span className={"px-2 py-0.5 rounded text-[8px] font-black tracking-widest font-mono uppercase " + (
                            doc.category === "regulation" ? "bg-amber-500/10 text-amber-400" : doc.category === "well-programme" ? "bg-indigo-500/10 text-indigo-400" : "bg-slate-500/15 text-slate-400"
                          )}>
                            {doc.category}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono">{doc.fileSize}</span>
                        </div>
                        <h4 className="font-bold text-slate-200 leading-snug">{doc.title}</h4>
                        <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono pt-1">
                          <span>Pages: {doc.pages}</span>
                          <span>Uploaded: {doc.uploadDate}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* WhatsApp style chat portal */}
                <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col h-full overflow-hidden">
                  
                  {/* Chat header */}
                  <div className="p-4 bg-slate-850 border-b border-slate-800 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center font-bold text-emerald-400 animate-pulse">
                        WA
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-bold text-white">SuperAI Core - WhatsApp Native Pilot</h3>
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 font-mono">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                          ONLINE (Traceable citation engine enabled)
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] bg-slate-950 text-slate-500 font-mono px-2 py-1 rounded">Channel: Meta WhatsApp BSP</span>
                  </div>

                  {/* Messages list */}
                  <div className="flex-grow p-4 space-y-4 overflow-y-auto bg-slate-950/60 font-sans">
                    {chatHistory.map(msg => (
                      <div 
                        key={msg.id} 
                        className={"flex text-xs " + (msg.sender === "user" ? "justify-end" : "justify-start")}
                      >
                        <div className={"max-w-[85%] rounded-2xl p-4 shadow-md " + (
                          msg.sender === "user" 
                            ? "bg-indigo-600 text-white rounded-tr-none" 
                            : "bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none space-y-3"
                        )}>
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                          
                          {/* Render citations if present */}
                          {msg.citations && msg.citations.length > 0 && (
                            <div className="border-t border-slate-800 pt-2.5 mt-2.5">
                              <span className="block text-[8px] font-black uppercase text-indigo-400 tracking-wider mb-2 font-mono">Sources Cited (Audit Trails)</span>
                              <div className="space-y-2">
                                {msg.citations.map((cit, idx) => (
                                  <div key={idx} className="bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                                    <div className="flex justify-between items-center">
                                      <span className="font-bold text-indigo-400 block text-[10px]">{cit.source}</span>
                                      {cit.page && (
                                        <span className="text-[9px] bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                                          Page {cit.page}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[10px] text-slate-400 italic mt-1 leading-normal">"{cit.snippet}"</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <span className={"block text-[8px] text-right mt-1.5 font-mono " + (msg.sender === "user" ? "text-indigo-200" : "text-slate-500")}>
                            {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    ))}
                    {isTyping && (
                      <div className="flex justify-start text-xs">
                        <div className="bg-slate-900 text-slate-400 rounded-2xl rounded-tl-none p-3 border border-slate-800 flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
                          <span className="italic font-mono text-[11px]">SuperAI reasoning over manuals & files...</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Suggested questions list */}
                  <div className="p-3 bg-slate-900 border-t border-slate-800 overflow-x-auto flex gap-2 shrink-0">
                    {[
                      "What are the BOP testing intervals under MIGAS 11/2018?",
                      "Why is Rig-A1 Annulus B pressure rising? Is it a barrier hazard?",
                      "Audit the truck run TR-01 volumetric losses.",
                      "What is our current scope 1 flaring intensity index?"
                    ].map((sq, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSuggestedQuestionClick(sq)}
                        className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-3 py-1.5 rounded-full text-[10px] shrink-0 transition-colors leading-none"
                      >
                        {sq}
                      </button>
                    ))}
                  </div>

                  {/* Chat input footer */}
                  <div className="p-4 bg-slate-850 border-t border-slate-800 flex gap-3 shrink-0">
                    <input
                      type="text"
                      value={chatQuery}
                      onChange={(e) => setChatQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      placeholder="Ask SuperAI Core on Sumatra document repositories... (WhatsApp sandbox)"
                      className="flex-grow bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                    <button
                      onClick={() => handleSendMessage()}
                      disabled={!chatQuery.trim() || isTyping}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-xl flex items-center justify-center shrink-0 transition-all disabled:opacity-40"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>

                </div>

              </div>
            )}


            {/* ESG & CARBON REPORTING PAGE */}
            {activeTab === "esg" && (
              <div className="space-y-6">
                
                {/* Collapsible spec card for PLT-02 */}
                <AgentSpecPanel agent={agents.find(a => a.id === "PLT-02")!} />

                {/* Scope breakdown & Carbon intensity */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Emission Breakdown SVG charts */}
                  <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <div className="border-b border-slate-800 pb-3">
                      <h3 className="font-bold text-white text-sm">Monthly Operational Emissions Tracker (Scope 1, 2, 3)</h3>
                      <p className="text-xs text-slate-400">Combustion flares, electricity draw, and supply chain categories (IPCC AR6 factors).</p>
                    </div>

                    <div className="h-44 bg-slate-950/60 border border-slate-850 rounded-2xl p-4 flex items-end justify-between relative">
                      <line x1="0" y1="20" x2="100%" y2="20" stroke="#1e293b" strokeDasharray="2,2" />
                      <line x1="0" y1="80" x2="100%" y2="80" stroke="#1e293b" strokeDasharray="2,2" />
                      
                      {[
                        { month: "Jan", s1: 18.2, s2: 4.3, s3: 125 },
                        { month: "Feb", s1: 17.5, s2: 4.1, s3: 119 },
                        { month: "Mar", s1: 19.1, s2: 4.4, s3: 132 },
                        { month: "Apr", s1: 16.8, s2: 3.9, s3: 115 },
                        { month: "May", s1: 15.9, s2: 3.8, s3: 108 }
                      ].map((item, idx) => {
                        const total = item.s1 + item.s2 + item.s3;
                        const maxTotal = 160;
                        const s1Height = (item.s1 / maxTotal) * 100;
                        const s2Height = (item.s2 / maxTotal) * 100;
                        const s3Height = (item.s3 / maxTotal) * 100;

                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center group cursor-pointer">
                            <span className="text-[8.5px] text-slate-300 font-mono mb-1">{total.toFixed(1)}k t</span>
                            <div className="w-12 flex flex-col items-center">
                              <div className="w-8 bg-indigo-500/80 group-hover:bg-indigo-400 transition-colors" style={{ height: s3Height + "px" }}></div>
                              <div className="w-8 bg-sky-500/80 group-hover:bg-sky-400 transition-colors" style={{ height: s2Height + "px" }}></div>
                              <div className="w-8 bg-emerald-500/80 group-hover:bg-emerald-400 transition-colors" style={{ height: s1Height + "px" }}></div>
                            </div>
                            <span className="text-[9px] text-slate-400 font-bold mt-2">{item.month}</span>
                          </div>
                        );
                      })}
                      
                      <div className="absolute top-3 right-3 text-[9px] flex gap-3 text-slate-400 font-mono">
                        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500"></span> Scope 1</span>
                        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-sky-500"></span> Scope 2</span>
                        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-indigo-500"></span> Scope 3</span>
                      </div>
                    </div>
                  </div>

                  {/* Carbon intensity indicator */}
                  <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="border-b border-slate-800 pb-3 mb-4">
                        <span className="text-[9px] text-emerald-400 uppercase tracking-widest font-bold font-mono">CARBON INTENSITY HUD</span>
                        <h3 className="font-bold text-white text-sm mt-0.5">May 2026 carbon index</h3>
                        <p className="text-xs text-slate-400">Total emission intensity per produced barrel</p>
                      </div>

                      <div className="text-center py-6 bg-slate-950/80 rounded-2xl border border-slate-850 space-y-1">
                        <span className="text-4xl font-black text-emerald-400 font-mono tracking-tight animate-pulse">13.1</span>
                        <span className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">kgCO2e / bbl produced</span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold mt-2">
                          ▼ 9.1% vs Q1 baseline
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-800 space-y-1.5 text-xs">
                      <span className="block text-[8px] font-black uppercase text-slate-500 tracking-wider">Decarbonization ROI Finder</span>
                      <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 flex justify-between items-center">
                        <div>
                          <span className="block font-bold text-slate-200">High-efficiency Burner Install</span>
                          <span className="block text-slate-500 text-[10px] mt-0.5">Sumatra Rig-A1 • Flare Burners</span>
                        </div>
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded font-mono font-bold text-[10px]">
                          1.8 Year Payback
                        </span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* TCFD Report Four-Pillar draft and compiler tool */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="font-bold text-white text-sm">Compiled TCFD Disclosure (Four-Pillar Framework Draft)</h3>
                      <p className="text-xs text-slate-400 font-mono">PLT-02 ESG engine compliance output compiler</p>
                    </div>
                    <button 
                      onClick={() => alert("Simulating PDF TCFD Export... Citation logs matching IPCC and EPA AP-42 metrics included.")}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1 shadow-lg shadow-indigo-600/10 shrink-0 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export compliance report</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
                    <div className="space-y-4">
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                        <span className="block text-[8.5px] uppercase tracking-widest font-black text-indigo-400 font-mono">PILLAR 1: GOVERNANCE</span>
                        <p className="text-slate-300 font-sans leading-relaxed">{tcfdDraft.governance}</p>
                      </div>
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                        <span className="block text-[8.5px] uppercase tracking-widest font-black text-indigo-400 font-mono">PILLAR 2: STRATEGY</span>
                        <p className="text-slate-300 font-sans leading-relaxed">{tcfdDraft.strategy}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                        <span className="block text-[8.5px] uppercase tracking-widest font-black text-indigo-400 font-mono">PILLAR 3: RISK MANAGEMENT</span>
                        <p className="text-slate-300 font-sans leading-relaxed">{tcfdDraft.riskManagement}</p>
                      </div>
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                        <span className="block text-[8.5px] uppercase tracking-widest font-black text-indigo-400 font-mono">PILLAR 4: METRICS & TARGETS</span>
                        <p className="text-slate-300 font-sans leading-relaxed">{tcfdDraft.metricsAndTargets}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dev Database SQL Transaction Logs Stream */}
                {devMode && (
                  <div className="bg-slate-900 border border-indigo-950 rounded-3xl p-5 space-y-3.5 shadow-lg shadow-indigo-950/5">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
                        <h3 className="font-bold text-white text-sm">Dev DB - Live SQL Transaction Stream</h3>
                      </div>
                      <button
                        onClick={clearDbLogs}
                        className="text-[10px] bg-slate-950 hover:bg-slate-800 text-slate-400 px-2.5 py-1 rounded font-mono border border-slate-850 hover:text-white transition-colors"
                      >
                        CLEAR TRANSACTION BUFFER
                      </button>
                    </div>
                    <div className="bg-slate-950 rounded-2xl border border-slate-850 p-4 h-48 overflow-y-auto font-mono text-[10.5px] leading-relaxed flex flex-col-reverse divide-y divide-slate-900/50">
                      {dbLogs.length > 0 ? (
                        dbLogs.map((log, idx) => (
                          <div key={idx} className="py-2 flex items-start gap-4">
                            <span className="text-slate-500 shrink-0 select-none">[{log.timestamp}]</span>
                            <span className={"shrink-0 font-bold select-none uppercase text-[9px] px-1.5 py-0.5 rounded border " + (
                              log.level === "QUERY" 
                                ? "bg-sky-500/10 text-sky-400 border-sky-500/20" 
                                : log.level === "SUCCESS"
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                  : log.level === "WARN"
                                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                    : "bg-slate-500/15 text-slate-400 border-slate-800"
                            )}>
                              {log.level}
                            </span>
                            <span className={"font-sans tracking-wide " + (log.level === "QUERY" ? "text-sky-300 font-mono" : "text-slate-300")}>
                              {log.message}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600 text-xs italic">
                          <Database className="h-6 w-6 text-slate-800 mb-1.5 animate-bounce" />
                          <span>Waiting for live database transactions...</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>

          {/* Core Footer */}
          <footer className="bg-slate-900 border-t border-slate-800 py-4 text-center text-[10px] text-slate-500 shrink-0 font-mono">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
              <p>© 2026 AgentOS for Oil & Gas Operations. Built on SuperAI Core intelligence model structures.</p>
              <p>Traceable compliance indexes matching SKK MIGAS, PHMSA safety limits & IPCC AR6 metrics.</p>
            </div>
          </footer>

        </main>

      </div>

    </div>
  );
};

export default function App() {
  return (
    <AgentOSProvider>
      <AgentOSDashboard />
    </AgentOSProvider>
  );
}
