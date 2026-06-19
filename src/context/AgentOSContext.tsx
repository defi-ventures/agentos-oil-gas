import React, { createContext, useContext, useState, useEffect } from "react";

export interface DocumentItem {
  id: string;
  title: string;
  category: "regulation" | "manual" | "contract" | "well-programme";
  pages: number;
  uploadDate: string;
  fileSize: string;
}

export interface AlertItem {
  id: string;
  title: string;
  domain: "drilling" | "distribution" | "pipeline" | "platform";
  severity: "P1" | "P2" | "P3";
  timestamp: string;
  description: string;
  status: "active" | "resolved" | "investigating";
  location?: { lat: number; lng: number };
}

export interface AgentStatus {
  id: string;
  name: string;
  domain: "drilling" | "distribution" | "pipeline" | "platform";
  tier: "🟢 Build Now" | "🟡 Needs Client Data" | "🔴 Specialist";
  status: "idle" | "running" | "alerting" | "scheduled";
  lastRun: string;
  efficiency: string;
  spec: {
    inputs: string[];
    processing: string[];
    outputs: string[];
    criteria: string;
    target: string;
  };
}

export interface WellData {
  id: string;
  name: string;
  status: "drilling" | "producing" | "suspended" | "completed";
  depth: number;
  targetDepth: number;
  afeBudget: number;
  actualCost: number;
  nptHours: number;
  eurForecast: number;
}

export interface LossRunItem {
  id: string;
  route: string;
  driverName: string;
  truckId: string;
  declaredVol: number; // bbl
  meteredVol: number; // bbl
  variance: number; // %
  risk: "Normal" | "Review" | "Investigate";
  stopInfo: string;
  date: string;
}

export interface ScadaNode {
  id: string;
  sensor: string;
  segment: string;
  value: number;
  unit: string;
  status: "normal" | "anomaly";
}

export interface ChatMessage {
  id: string;
  sender: "user" | "agent";
  text: string;
  timestamp: string;
  citations?: { source: string; snippet: string; page?: number }[];
}

export interface EsgCalculation {
  month: string;
  scope1: number; // tCO2e
  scope2: number;
  scope3: number;
  intensity: number; // kgCO2/bbl
}

export interface DbLog {
  timestamp: string;
  level: "INFO" | "QUERY" | "WARN" | "SUCCESS";
  message: string;
}

export interface AgentOSContextProps {
  devMode: boolean;
  setDevMode: (dev: boolean) => void;
  dbLogs: DbLog[];
  addDbLog: (level: DbLog["level"], message: string) => void;
  clearDbLogs: () => void;
  documents: DocumentItem[];
  alerts: AlertItem[];
  agents: AgentStatus[];
  wells: WellData[];
  lossRuns: LossRunItem[];
  scadaData: ScadaNode[];
  chatHistory: ChatMessage[];
  esgHistory: EsgCalculation[];
  setAlerts: React.Dispatch<React.SetStateAction<AlertItem[]>>;
  setWells: React.Dispatch<React.SetStateAction<WellData[]>>;
  setLossRuns: React.Dispatch<React.SetStateAction<LossRunItem[]>>;
  setScadaData: React.Dispatch<React.SetStateAction<ScadaNode[]>>;
  addChatMessage: (text: string, sender: "user" | "agent", citations?: ChatMessage["citations"]) => void;
  runAgent: (agentId: string) => Promise<void>;
  resolveAlert: (alertId: string) => void;
  currentTheme: "dark" | "light";
  setCurrentTheme: (theme: "dark" | "light") => void;
}

const AgentOSContext = createContext<AgentOSContextProps | undefined>(undefined);

export const AgentOSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState<"dark" | "light">("dark");
  const [devMode, setDevModeState] = useState<boolean>(false);
  const [dbLogs, setDbLogs] = useState<DbLog[]>([]);

  const addDbLog = (level: DbLog["level"], message: string) => {
    const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setDbLogs((prev) => [
      { timestamp: time, level, message },
      ...prev.slice(0, 49) // Keep last 50 logs
    ]);
  };

  const clearDbLogs = () => setDbLogs([]);

  // Base Pilot Documents
  const pilotDocuments: DocumentItem[] = [
    { id: "DOC-01", title: "MIGAS Regulation No. 11/2018 - Well Standards & Safety", category: "regulation", pages: 142, uploadDate: "2026-02-15", fileSize: "14.2 MB" },
    { id: "DOC-02", title: "PHMSA 49 CFR Part 192 - Gas Pipeline Safety Standards", category: "regulation", pages: 310, uploadDate: "2026-03-01", fileSize: "28.6 MB" },
    { id: "DOC-03", title: "HSE Standard Operating Procedures - Rig Floor Safety v4", category: "manual", pages: 85, uploadDate: "2026-04-12", fileSize: "8.1 MB" },
    { id: "DOC-04", title: "Well Programme - Rig-A1 Exploratory Well Design", category: "well-programme", pages: 188, uploadDate: "2026-05-20", fileSize: "19.5 MB" },
    { id: "DOC-05", title: "Offtake Agreement - Chevron Midstream & SuperEnergy Corp", category: "contract", pages: 45, uploadDate: "2026-05-22", fileSize: "4.8 MB" },
    { id: "DOC-06", title: "EPA AP-42 - Fugitive Greenhouse Gas Calculations", category: "regulation", pages: 95, uploadDate: "2026-01-10", fileSize: "9.2 MB" },
    { id: "DOC-07", title: "Terminal Operating Manual - Dumai Port Operations v1.2", category: "manual", pages: 120, uploadDate: "2026-03-18", fileSize: "11.3 MB" },
  ];

  // Dev Document Set (Expanded Chunks)
  const devDocuments: DocumentItem[] = [
    ...pilotDocuments,
    { id: "DOC-08", title: "PHMSA 49 CFR Part 195 - Liquid Pipeline Safety Codes", category: "regulation", pages: 280, uploadDate: "2026-05-10", fileSize: "24.1 MB" },
    { id: "DOC-09", title: "SKK MIGAS PTK-007 Revision IV - Procurement Guidelines", category: "regulation", pages: 412, uploadDate: "2026-01-05", fileSize: "38.9 MB" },
    { id: "DOC-10", title: "Sumatra-East Basin Stratigraphic Core Analysis Summary", category: "well-programme", pages: 64, uploadDate: "2026-06-01", fileSize: "12.0 MB" },
  ];

  // Base Pilot Wells
  const pilotWells: WellData[] = [
    { id: "W-01", name: "Rig-A1 (Sumatra-East)", status: "drilling", depth: 12450, targetDepth: 14000, afeBudget: 2400000, actualCost: 2180000, nptHours: 14.5, eurForecast: 450000 },
    { id: "W-02", name: "Well-B4 (Duri-Block)", status: "producing", depth: 8900, targetDepth: 8900, afeBudget: 1800000, actualCost: 1820000, nptHours: 4.0, eurForecast: 680000 },
    { id: "W-03", name: "Wildcat-X2 (Minas-Prospect)", status: "suspended", depth: 9200, targetDepth: 12000, afeBudget: 3200000, actualCost: 3410000, nptHours: 34.0, eurForecast: 290000 },
    { id: "W-04", name: "Rokan-42 (Pilot)", status: "completed", depth: 11200, targetDepth: 11200, afeBudget: 2100000, actualCost: 2050000, nptHours: 8.5, eurForecast: 510000 }
  ];

  // Dev Wells Set (10+ wells for heavy loading)
  const devWells: WellData[] = [
    ...pilotWells,
    { id: "W-05", name: "Minas-08 (Infill)", status: "producing", depth: 9400, targetDepth: 9400, afeBudget: 1500000, actualCost: 1480000, nptHours: 2.5, eurForecast: 380000 },
    { id: "W-06", name: "Duri-12 (Thermal-Recovery)", status: "drilling", depth: 4200, targetDepth: 5500, afeBudget: 1100000, actualCost: 980000, nptHours: 6.0, eurForecast: 750000 },
    { id: "W-07", name: "Sebanga-03 (Exploratory)", status: "drilling", depth: 10800, targetDepth: 13500, afeBudget: 2800000, actualCost: 2950000, nptHours: 28.5, eurForecast: 410000 },
    { id: "W-08", name: "Petapahan-01 (Wildcat)", status: "suspended", depth: 8500, targetDepth: 11000, afeBudget: 2500000, actualCost: 2600000, nptHours: 42.0, eurForecast: 180000 },
    { id: "W-09", name: "Kasikan-05 (Completed)", status: "completed", depth: 9100, targetDepth: 9100, afeBudget: 1700000, actualCost: 1650000, nptHours: 7.0, eurForecast: 520000 },
    { id: "W-10", name: "Minas-15 (Water-Injection)", status: "producing", depth: 8800, targetDepth: 8800, afeBudget: 1400000, actualCost: 1430000, nptHours: 1.5, eurForecast: 0 },
  ];

  // Base Pilot Loss Runs
  const pilotLossRuns: LossRunItem[] = [
    { id: "TR-01", route: "Minas Terminal → Dumai Port", driverName: "Agus Santoso", truckId: "BM-9241-XX", declaredVol: 480, meteredVol: 468.2, variance: -2.46, risk: "Investigate", stopInfo: "Unscheduled stop near Chevron compound (24 mins)", date: "2026-06-20" },
    { id: "TR-02", route: "Bagan Siapi-api → Dumai Port", driverName: "Bambang Wijaya", truckId: "BM-8143-AB", declaredVol: 420, meteredVol: 411.5, variance: -2.02, risk: "Review", stopInfo: "Unscheduled stop at Km 42 forest boundary (18 mins)", date: "2026-06-20" },
    { id: "TR-03", route: "Duri Depot → Dumai Terminal", driverName: "Hendra Setiawan", truckId: "BM-7320-YT", declaredVol: 550, meteredVol: 548.8, variance: -0.22, risk: "Normal", stopInfo: "No unscheduled stops, direct delivery", date: "2026-06-20" },
    { id: "TR-04", route: "Minas Terminal → Dumai Port", driverName: "Agus Santoso", truckId: "BM-9241-XX", declaredVol: 480, meteredVol: 478.4, variance: -0.33, risk: "Normal", stopInfo: "No unscheduled stops", date: "2026-06-19" }
  ];

  // Dev Loss Runs Set (Expanded Logistics Hub)
  const devLossRuns: LossRunItem[] = [
    ...pilotLossRuns,
    { id: "TR-05", route: "Duri Depot → Dumai Terminal", driverName: "Eko Prasetyo", truckId: "BM-6512-JK", declaredVol: 520, meteredVol: 508.4, variance: -2.23, risk: "Investigate", stopInfo: "Stop at side road village path (22 mins)", date: "2026-06-20" },
    { id: "TR-06", route: "Minas Terminal → Dumai Port", driverName: "Joko Susilo", truckId: "BM-4491-TR", declaredVol: 490, meteredVol: 486.5, variance: -0.71, risk: "Normal", stopInfo: "Brief rest stop at toll compound (5 mins)", date: "2026-06-20" },
    { id: "TR-07", route: "Sebanga Station → Dumai Port", driverName: "Adi Widjaja", truckId: "BM-5523-LK", declaredVol: 450, meteredVol: 441.2, variance: -1.96, risk: "Review", stopInfo: "Prolonged idle at palm oil crossing (19 mins)", date: "2026-06-19" },
    { id: "TR-08", route: "Bagan Siapi-api → Dumai Port", driverName: "Bambang Wijaya", truckId: "BM-8143-AB", declaredVol: 420, meteredVol: 418.9, variance: -0.26, risk: "Normal", stopInfo: "Direct transit", date: "2026-06-19" },
    { id: "TR-09", route: "Duri Depot → Dumai Terminal", driverName: "Hendra Setiawan", truckId: "BM-7320-YT", declaredVol: 550, meteredVol: 549.2, variance: -0.15, risk: "Normal", stopInfo: "Direct transit", date: "2026-06-18" },
    { id: "TR-10", route: "Minas Terminal → Dumai Port", driverName: "Eko Prasetyo", truckId: "BM-6512-JK", declaredVol: 520, meteredVol: 518.7, variance: -0.25, risk: "Normal", stopInfo: "Direct transit", date: "2026-06-18" },
  ];

  // Base Pilot SCADA data
  const pilotScada: ScadaNode[] = [
    { id: "SCD-01", sensor: "PT-501 (Block 5 Outflow)", segment: "South Pipeline Seg 14", value: 342.5, unit: "psi", status: "normal" },
    { id: "SCD-02", sensor: "FT-501 (Block 5 flowmeter)", segment: "South Pipeline Seg 14", value: 1240.2, unit: "m³/h", status: "normal" },
    { id: "SCD-03", sensor: "PT-502 (Block 6 Inflow)", segment: "South Pipeline Seg 14", value: 295.4, unit: "psi", status: "anomaly" },
    { id: "SCD-04", sensor: "FT-502 (Block 6 flowmeter)", segment: "South Pipeline Seg 14", value: 1193.1, unit: "m³/h", status: "anomaly" },
    { id: "SCD-05", sensor: "PT-701 (Duri Mainline)", segment: "Central Trunk Seg 3", value: 410.2, unit: "psi", status: "normal" },
    { id: "SCD-06", sensor: "FT-701 (Duri flowmeter)", segment: "Central Trunk Seg 3", value: 1850.5, unit: "m³/h", status: "normal" },
  ];

  // Dev SCADA data (Expanded segments and telemetry)
  const devScada: ScadaNode[] = [
    ...pilotScada,
    { id: "SCD-07", sensor: "PT-801 (Sebanga Station)", segment: "North Pipeline Seg 8", value: 385.2, unit: "psi", status: "normal" },
    { id: "SCD-08", sensor: "FT-801 (Sebanga meter)", segment: "North Pipeline Seg 8", value: 920.4, unit: "m³/h", status: "normal" },
    { id: "SCD-09", sensor: "PT-802 (Kasihan Inbound)", segment: "North Pipeline Seg 8", value: 381.1, unit: "psi", status: "normal" },
    { id: "SCD-10", sensor: "FT-802 (Kasihan meter)", segment: "North Pipeline Seg 8", value: 919.8, unit: "m³/h", status: "normal" },
    { id: "SCD-11", sensor: "PT-901 (Minas West)", segment: "West Trunk Line", value: 425.6, unit: "psi", status: "normal" },
    { id: "SCD-12", sensor: "FT-901 (Minas West meter)", segment: "West Trunk Line", value: 1540.2, unit: "m³/h", status: "normal" },
    { id: "SCD-13", sensor: "PT-902 (Rokan Receipt)", segment: "West Trunk Line", value: 422.4, unit: "psi", status: "normal" },
    { id: "SCD-14", sensor: "FT-902 (Rokan meter)", segment: "West Trunk Line", value: 1539.1, unit: "m³/h", status: "normal" },
  ];

  const [documents, setDocuments] = useState<DocumentItem[]>(pilotDocuments);
  const [wells, setWells] = useState<WellData[]>(pilotWells);
  const [lossRuns, setLossRuns] = useState<LossRunItem[]>(pilotLossRuns);
  const [scadaData, setScadaData] = useState<ScadaNode[]>(pilotScada);

  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: "ALT-01",
      title: "Leak Detected - South Pipeline Segment 14",
      domain: "pipeline",
      severity: "P1",
      timestamp: "2026-06-20 00:45",
      description: "Pressure drop of -12.4 psi and flow balance variance of -3.8% detected between Block 5 & Block 6. Highly indicative of mechanical rupture.",
      status: "active",
      location: { lat: 0.9254, lng: 101.4478 },
    },
    {
      id: "ALT-02",
      title: "ROW Encroachment - Sentinel-2 Multi-Spectral Image Diff Alert",
      domain: "pipeline",
      severity: "P2",
      timestamp: "2026-06-20 01:00",
      description: "Excavator activity and ground clearing detected within 12 meters of pipeline center line. Distance violation under MIGAS regulation.",
      status: "active",
      location: { lat: 1.1235, lng: 101.3214 },
    },
    {
      id: "ALT-03",
      title: "Sustained Casing Pressure - Rig-A1 Annular Pressure B",
      domain: "drilling",
      severity: "P3",
      timestamp: "2026-06-20 01:02",
      description: "Pressure on B-annulus has risen steadily to 182 psi. MAASP limit is 150 psi. Actionable check on packer sealing recommended.",
      status: "active",
      location: { lat: 1.6214, lng: 101.1425 },
    },
    {
      id: "ALT-04",
      title: "AFE Cost Overrun Warning - Rig-A1 Mud Pump Fail NPT",
      domain: "drilling",
      severity: "P3",
      timestamp: "2026-06-19 18:30",
      description: "Daily Drilling Report logged mud pump #2 piston wash out, triggering 4.5h NPT. Cost impact estimated at $38,500.",
      status: "resolved",
      location: { lat: 1.6214, lng: 101.1425 },
    },
  ]);

  const [agents, setAgents] = useState<AgentStatus[]>([
    {
      id: "DRL-01",
      name: "Knowledge & SOP Agent",
      domain: "drilling",
      tier: "🟢 Build Now",
      status: "idle",
      lastRun: "2026-06-20 00:50",
      efficiency: "98.5%",
      spec: {
        inputs: ["Well Programmes", "HSE SOPs", "MIGAS/PHMSA PDF manuals", "Incident logs"],
        processing: ["Chunking with overlap", "Embedding generation", "Vector semantic search", "Claude long-context reasoning"],
        outputs: ["WhatsApp responses", "Document citations", "Coverage gap audits", "Field safety answers"],
        criteria: "95%+ valid citations, <8s response latency, zero hallucinations",
        target: "Save 15+ engineer hours per team weekly"
      }
    },
    {
      id: "DRL-02",
      name: "Drilling Cost & NPT Agent",
      domain: "drilling",
      tier: "🟢 Build Now",
      status: "scheduled",
      lastRun: "2026-06-20 06:00 (Scheduled)",
      efficiency: "92.4%",
      spec: {
        inputs: ["Daily Drilling Reports (DDRs)", "AFE Budgets", "IADC NPT classification codes", "Offset well databases"],
        processing: ["Natural-language DDR parsing", "AFE variance calculations", "Offset well benchmarking", "Root-cause classification"],
        outputs: ["Daily Cost vs AFE reports", "Classified NPT event logs", "Estimated financial impact summaries"],
        criteria: "90%+ event classification matches, cost variance within 2%",
        target: "15-30% NPT reduction, saving $120k-$400k per well"
      }
    },
    {
      id: "DRL-03",
      name: "Well Integrity Monitoring Agent",
      domain: "drilling",
      tier: "🟡 Needs Client Data",
      status: "running",
      lastRun: "2026-06-20 01:00",
      efficiency: "95.1%",
      spec: {
        inputs: ["Casing/cement bond logs", "Pressure test records", "SCADA annular sensors", "Corrosion logs"],
        processing: ["NORSOK D-010 barrier element mapping", "Steady build-up pattern detection", "Regulatory threshold cross-checks"],
        outputs: ["Auto-updated well barrier diagrams", "Well risk indicators", "Draft MIGAS notification reports"],
        criteria: "Live barrier updates within 6h, false positive rate <5%",
        target: "Prevent catastrophic wellbore blowouts"
      }
    },
    {
      id: "DRL-04",
      name: "Reservoir & Production Forecast Agent",
      domain: "drilling",
      tier: "🟡 Needs Client Data",
      status: "idle",
      lastRun: "2026-06-18 10:00",
      efficiency: "89.8%",
      spec: {
        inputs: ["Production history CSVs", "EIA tight oil statistics", "Decline curve calculations"],
        processing: ["Decline Curve Analysis (DCA)", "Actuals vs forecast variance audits", "Intervention timing advisory"],
        outputs: ["Estimated Ultimate Recovery forecasts", "Intervention memos", "Confidence interval outlooks"],
        criteria: "EUR model projection accuracy within 4.5% on backtested wells",
        target: "Improved reservoir management and production timing"
      }
    },
    {
      id: "DRL-05",
      name: "Real-Time Drilling Optimizer",
      domain: "drilling",
      tier: "🔴 Specialist",
      status: "idle",
      lastRun: "N/A (Advisory only)",
      efficiency: "84.2%",
      spec: {
        inputs: ["WITSML standard logs", "Real-time surface telemetry", "Bit wear profiles"],
        processing: ["Mechanical Specific Energy (MSE) modeling", "Vibration analysis", "Rate of Penetration (ROP) forecasting"],
        outputs: ["Next-day optimization recommendations", "Vibration warning notifications"],
        criteria: "Improves simulated ROP by 12% against offset baseline",
        target: "Drilling time minimization and bit life extension"
      }
    },
    {
      id: "DRL-06",
      name: "Geology & Seismic Interpreter",
      domain: "drilling",
      tier: "🔴 Specialist",
      status: "idle",
      lastRun: "N/A",
      efficiency: "88.0%",
      spec: {
        inputs: ["SEG-Y seismic data", "Formation tops DBs", "Offset core imagery"],
        processing: ["Core image feature segmentation", "AI stratigraphic correlation and assist layer"],
        outputs: ["Lithology summary notes", "Fault and horizon detection notes"],
        criteria: "Stratigraphic matches within 5 meters of expert core analysis",
        target: "Accelerates geophysics core analysis by 3x"
      }
    },
    {
      id: "DST-01",
      name: "Loss & Theft Detection Agent",
      domain: "distribution",
      tier: "🟡 Needs Client Data",
      status: "alerting",
      lastRun: "2026-06-20 01:05",
      efficiency: "99.1%",
      spec: {
        inputs: ["Meter logs", "Terminal load dockets", "Truck dispatch GPS", "Driver manifests"],
        processing: ["Meter-to-meter balance calculations", "GPS waypoint stop-time audit", "Anomalous discharge pattern score"],
        outputs: ["Per-run variance reports", "Investigation briefs", "Alert flags", "Driver risk scorecards"],
        criteria: "Flags volume variances >2%, drafts investigation briefs under 5 mins",
        target: "Recover 0.3-2% of distributed volume ($80k-$400k/yr per site)"
      }
    },
    {
      id: "DST-02",
      name: "Demand Forecasting Agent",
      domain: "distribution",
      tier: "🟢 Build Now",
      status: "idle",
      lastRun: "2026-06-15 07:00",
      efficiency: "94.6%",
      spec: {
        inputs: ["EIA Petroleum stock API", "Client historical sales", "OpenMeteo weather factors"],
        processing: ["Seasonal trend decomposition", "EIA stock correlation modeling", "Weather-adjusted projections"],
        outputs: ["4-week demand curves", "Reorder schedules", "Stockout alerts"],
        criteria: "Mean Absolute Percentage Error (MAPE) < 8% on backtests",
        target: "10-15% working inventory reduction"
      }
    },
    {
      id: "DST-03",
      name: "Price Intelligence & Trading AI",
      domain: "distribution",
      tier: "🟢 Build Now",
      status: "running",
      lastRun: "2026-06-20 01:00",
      efficiency: "91.3%",
      spec: {
        inputs: ["EIA price ticks", "CME exchange prices", "OPEC public statements", "Trading news web scraping"],
        processing: ["Sentiment polarity auditing", "Price regression forecasting", "Volatility threshold testing"],
        outputs: ["Daily trading memos", "Hedging recommendations", "Spread volatility flags"],
        criteria: "Predicts daily spread shifts correctly in 72% of test intervals",
        target: "Protect distribution refining margin from pricing volatility"
      }
    },
    {
      id: "DST-04",
      name: "Contract & Offtake AI Agent",
      domain: "distribution",
      tier: "🟢 Build Now",
      status: "idle",
      lastRun: "2026-06-19 14:00",
      efficiency: "97.5%",
      spec: {
        inputs: ["Contract PDFs", "Nomination spreadsheets", "ERP transaction sheets"],
        processing: ["Claude document entity extraction", "Clause SLA comparison", "Volume obligation check"],
        outputs: ["Contract summary cards", "Breach alarms", "Auto-drafted nomination slips"],
        criteria: "Extracts dates, volumes, penalties with 98% accuracy vs legal",
        target: "Eliminate manual contract compliance verification overhead"
      }
    },
    {
      id: "DST-06",
      name: "Terminal & Berth Scheduling Agent",
      domain: "distribution",
      tier: "🟡 Needs Client Data",
      status: "idle",
      lastRun: "2026-06-20 00:00",
      efficiency: "93.2%",
      spec: {
        inputs: ["Berth schedule files", "Vessel AIS coordinates (MarineTraffic)", "Demurrage terms"],
        processing: ["AIS ETA calculation", "Queue sorting and slot packing algorithm"],
        outputs: ["Optimized ship slot calendars", "Demurrage risk highlights", "WhatsApp captain pings"],
        criteria: "Vessel arrival timeline match within 20 mins, reduces conflicts",
        target: "Demurrage and idle boat time reduction"
      }
    },
    {
      id: "PPL-01",
      name: "Leak Detection & Anomaly Agent",
      domain: "pipeline",
      tier: "🟡 Needs Client Data",
      status: "alerting",
      lastRun: "2026-06-20 01:05",
      efficiency: "99.8%",
      spec: {
        inputs: ["SCADA pressure & flow sensor arrays", "Segment coordinates", "Kaggle leakage records"],
        processing: ["Statistical Process Control (SPC)", "Segment-level mass balance auditing", "Rupture pattern ML classification"],
        outputs: ["Real-time rupture alerts", "P1 alarm files", "Valve isolation advisories"],
        criteria: "Latency under 5 mins, false positive rates <3% post-calibration",
        target: "Minutes-not-hours leak containment, reducing environmental fines"
      }
    },
    {
      id: "PPL-03",
      name: "ROW Encroachment Monitor Agent",
      domain: "pipeline",
      tier: "🟢 Build Now",
      status: "alerting",
      lastRun: "2026-06-20 01:00",
      efficiency: "96.4%",
      spec: {
        inputs: ["Sentinel-2 multi-spectral bands", "OSM Pipeline track vector", "Drone video captures"],
        processing: ["Multi-spectral change vector analysis", "Center-line proximity geofencing", "Object segmentation"],
        outputs: ["Corridor alerts", "Visual before/after comparisons", "Drone inspection routing"],
        criteria: "Identifies excavator size activity inside 25m at 90%+ confidence",
        target: "Third-party mechanical rupture risk mitigation"
      }
    },
    {
      id: "PPL-04",
      name: "Corrosion & Pigging Analysis Agent",
      domain: "pipeline",
      tier: "🟡 Needs Client Data",
      status: "idle",
      lastRun: "2026-06-10 15:00",
      efficiency: "91.9%",
      spec: {
        inputs: ["Inline Inspection (ILI) datasets", "Cathodic protection logs", "Pigging coupon PDFs"],
        processing: ["ILI run alignment and historical comparisons", "Metal-loss sizing and corrosion calculations"],
        outputs: ["Prioritized pipe repair lists", "Predicted wall thickness wear rates"],
        criteria: "Aligns 99.2% of ILI features across decade-long surveys",
        target: "Avoid integrity shutdowns and localized corrosion failures"
      }
    },
    {
      id: "PPL-06",
      name: "Regulatory Compliance & IMP Agent",
      domain: "pipeline",
      tier: "🟢 Build Now",
      status: "idle",
      lastRun: "2026-06-19 09:00",
      efficiency: "95.5%",
      spec: {
        inputs: ["PHMSA regulations", "MIGAS safety rules", "Client inspection records"],
        processing: ["SLA regulatory mapping", "Inspection documentation completeness checking"],
        outputs: ["Compliance gaps grid", "Completed Integrity Management audits", "Draft filings"],
        criteria: "Zero missing inspections overlooked vs compliance calendar",
        target: "Frictionless regulatory audit response and safety permit protection"
      }
    },
    {
      id: "PLT-01",
      name: "Knowledge & SOP System Module",
      domain: "platform",
      tier: "🟢 Build Now",
      status: "idle",
      lastRun: "Continuous",
      efficiency: "98.9%",
      spec: {
        inputs: ["Full corporate PDF/Doc library", "Safety guidelines", "Regulatory codes"],
        processing: ["Hybrid vector & lexical search", "Strict citation alignment", "User query tracing"],
        outputs: ["Traceable answers", "Quality coverage feedback"],
        criteria: "Cites exact page/paragraph for 95%+ of queries",
        target: "Unified enterprise intelligence with zero hallucination exposure"
      }
    },
    {
      id: "PLT-02",
      name: "ESG & Carbon Reporting Module",
      domain: "platform",
      tier: "🟢 Build Now",
      status: "running",
      lastRun: "2026-06-20 01:00",
      efficiency: "97.2%",
      spec: {
        inputs: ["Fuel usage spreadsheets", "Flare efficiency parameters", "IPCC factors", "EPA AP-42"],
        processing: ["Scope 1 combustion calcs", "Scope 2 grid based factors", "Scope 3 categories model", "TCFD narrative drafting"],
        outputs: ["Audit-ready Scope 1/2/3 reports", "Completed TCFD drafts", "Decarbonization opportunities matrices"],
        criteria: "Math matches third-party audit within 3%, reduces filing time by 5x",
        target: "Fast TCFD disclosures and permit threshold management"
      }
    }
  ]);

  // Set Dev Mode - Swaps seed data sets instantly and outputs system logs
  const setDevMode = (dev: boolean) => {
    setDevModeState(dev);
    if (dev) {
      setDocuments(devDocuments);
      setWells(devWells);
      setLossRuns(devLossRuns);
      setScadaData(devScada);
      addDbLog("SUCCESS", "Swapped to Dev Database environment. Initialized 10 Wells, 10 Logistics Churn runs, 14 telemetry streams.");
      addDbLog("INFO", "Copernicus Satellite API, OSIsoft PI, Twilio WhatsApp, and pgvector mock connectors verified.");
    } else {
      setDocuments(pilotDocuments);
      setWells(pilotWells);
      setLossRuns(pilotLossRuns);
      setScadaData(pilotScada);
      addDbLog("INFO", "Reverted to Standard Pilot database environment. Loaded 4 target wells.");
    }
  };

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "C-01",
      sender: "agent",
      text: "Selamat Datang. I am **SuperAI Core**, the intelligence engine powering AgentOS. I have parsed **7 operational safety manuals and regulations** in your document library.\n\nHow can I support your exploration, safety, or ESG audits today?",
      timestamp: "2026-06-20 01:00"
    }
  ]);

  const [esgHistory] = useState<EsgCalculation[]>([
    { month: "Jan 2026", scope1: 18200, scope2: 4300, scope3: 125000, intensity: 14.1 },
    { month: "Feb 2026", scope1: 17500, scope2: 4100, scope3: 119000, intensity: 13.9 },
    { month: "Mar 2026", scope1: 19100, scope2: 4400, scope3: 132000, intensity: 14.4 },
    { month: "Apr 2026", scope1: 16800, scope2: 3900, scope3: 115000, intensity: 13.5 },
    { month: "May 2026", scope1: 15900, scope2: 3800, scope3: 108000, intensity: 13.1 },
  ]);

  // Simulate SCADA Telemetry Stream fluctuations
  useEffect(() => {
    const timer = setInterval(() => {
      setScadaData((prev) =>
        prev.map((item) => {
          const fluctuation = (Math.random() - 0.5) * (item.status === "normal" ? 1.5 : 0.8);
          const newVal = parseFloat((item.value + fluctuation).toFixed(1));
          
          if (devMode && Math.random() > 0.85) {
            addDbLog("QUERY", `SELECT value FROM scada_telemetry WHERE sensor = '${item.sensor}' AND segment = '${item.segment}' (Result: ${newVal} ${item.unit})`);
          }
          return { ...item, value: newVal };
        })
      );
    }, 4000);

    return () => clearInterval(timer);
  }, [devMode]);

  // Seed log operations when switching
  useEffect(() => {
    if (devMode) {
      const logTimer = setInterval(() => {
        const sqlPhrases = [
          "SELECT * FROM wells WHERE status = 'drilling' ORDER BY depth DESC",
          "SELECT SUM(declaredVol - meteredVol) AS loss_variance FROM dispatch_logs",
          "SELECT text_chunk, cosine_similarity(embedding, '[0.12,-0.42,...]') FROM document_vectors ORDER BY similarity DESC LIMIT 5",
          "UPDATE well_barrier_elements SET integrity_status = 'warning' WHERE well_id = 'W-01' AND annulus = 'B'",
          "INSERT INTO system_heartbeats (timestamp, component, ping_latency_ms) VALUES (NOW(), 'copernicus_sentinel2_service', 142)",
          "SELECT scope1_combustion, flaring_burners_efficiency FROM carbon_logs WHERE month = 'May 2026'"
        ];
        const randomSql = sqlPhrases[Math.floor(Math.random() * sqlPhrases.length)];
        addDbLog("QUERY", randomSql);
      }, 7000);

      return () => clearInterval(logTimer);
    }
  }, [devMode]);

  const addChatMessage = (text: string, sender: "user" | "agent", citations?: ChatMessage["citations"]) => {
    const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const date = new Date().toISOString().split("T")[0];
    
    if (devMode) {
      addDbLog("SUCCESS", `Appended conversation node to database (sender: ${sender})`);
      addDbLog("QUERY", `INSERT INTO chat_sessions (id, session_id, message, sender, timestamp) VALUES (gen_random_uuid(), 'session_sumatra_east_99', '${text.slice(0, 30)}...', '${sender}', NOW())`);
    }

    setChatHistory((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        sender,
        text,
        timestamp: `${date} ${time}`,
        citations
      }
    ]);
  };

  const runAgent = async (agentId: string) => {
    setAgents((prev) => prev.map((a) => (a.id === agentId ? { ...a, status: "running" } : a)));
    
    if (devMode) {
      addDbLog("WARN", `Triggering background container run for Agent ID: ${agentId}`);
      addDbLog("QUERY", `UPDATE agent_orchestration_registry SET state = 'running', last_manual_trigger = NOW() WHERE agent_id = '${agentId}'`);
    }

    await new Promise((resolve) => setTimeout(resolve, 1500));

    setAgents((prev) =>
      prev.map((a) => {
        if (a.id === agentId) {
          const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
          const date = new Date().toISOString().split("T")[0];
          
          if (devMode) {
            addDbLog("SUCCESS", `Agent container '${agentId}' executed successfully with accuracy index ${a.efficiency}`);
          }
          return { ...a, status: "idle", lastRun: `${date} ${time}` };
        }
        return a;
      })
    );
  };

  const resolveAlert = (alertId: string) => {
    if (devMode) {
      addDbLog("SUCCESS", `Operator flagged alert ${alertId} as resolved in database registry`);
      addDbLog("QUERY", `UPDATE alert_ledger SET state = 'resolved', resolved_at = NOW(), resolved_by = 'John Doe' WHERE alert_id = '${alertId}'`);
    }
    setAlerts((prev) =>
      prev.map((alert) => (alert.id === alertId ? { ...alert, status: "resolved" } : alert))
    );
  };

  return (
    <AgentOSContext.Provider
      value={{
        devMode,
        setDevMode,
        dbLogs,
        addDbLog,
        clearDbLogs,
        documents,
        alerts,
        agents,
        wells,
        lossRuns,
        scadaData,
        chatHistory,
        esgHistory,
        setAlerts,
        setWells,
        setLossRuns,
        setScadaData,
        addChatMessage,
        runAgent,
        resolveAlert,
        currentTheme,
        setCurrentTheme
      }}
    >
      <div className={currentTheme === "dark" ? "dark" : ""}>
        {children}
      </div>
    </AgentOSContext.Provider>
  );
};

export const useAgentOS = () => {
  const context = useContext(AgentOSContext);
  if (!context) throw new Error("useAgentOS must be used within an AgentOSProvider");
  return context;
};
