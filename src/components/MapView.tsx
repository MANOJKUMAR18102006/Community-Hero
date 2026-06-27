import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { dbService } from "../lib/dbService";
import { Issue } from "../types";
import { 
  MapPin, 
  Layers, 
  Navigation, 
  ZoomIn, 
  ZoomOut, 
  Compass, 
  Sparkles, 
  AlertCircle,
  ThumbsUp,
  ExternalLink,
  Search,
  CheckCircle2,
  ListFilter,
  BarChart2,
  Flame,
  Activity,
  Map as MapIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function MapView() {
  const { currentUser } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedPin, setSelectedPin] = useState<Issue | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"pins" | "heatmap">("pins");

  const loadIssues = () => {
    dbService.getIssues().then((data) => {
      setIssues(data);
      const high = data.find(i => i.aiPriority === "High");
      if (high) setSelectedPin(high);
      else if (data.length > 0) setSelectedPin(data[0]);
    });
  };

  useEffect(() => {
    loadIssues();
    const interval = setInterval(loadIssues, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleUpvote = async (issueId: string) => {
    if (!currentUser) return;
    await dbService.upvoteIssue(issueId, currentUser.id);
    const updated = await dbService.getIssues();
    setIssues(updated);
    const currentSelected = updated.find(i => i.id === issueId);
    if (currentSelected) setSelectedPin(currentSelected);
  };

  const getRelativeCoords = (lat: number, lng: number) => {
    const latMin = 37.75;
    const latMax = 37.81;
    const lngMin = -122.46;
    const lngMax = -122.40;

    const x = ((lng - lngMin) / (lngMax - lngMin)) * 100;
    const y = 100 - (((lat - latMin) / (latMax - latMin)) * 100);

    const posX = Math.max(8, Math.min(x, 92));
    const posY = Math.max(10, Math.min(y, 90));

    return { posX, posY };
  };

  const filteredIssues = issues.filter((iss) => {
    const matchesCat = categoryFilter === "All" || iss.aiCategory === categoryFilter;
    const matchesPriority = priorityFilter === "All" || iss.aiPriority === priorityFilter;
    return matchesCat && matchesPriority;
  });

  // Calculate coordinates clusters for beautiful smart heat density calculation in relative space %
  const getClusters = () => {
    const clusters: Array<{
      posX: number;
      posY: number;
      count: number;
      items: Issue[];
      density: "High" | "Medium" | "Low";
    }> = [];

    const thresholdPercent = 14; // grouping threshold of coordinate percent distance

    filteredIssues.forEach((issue) => {
      const { posX, posY } = getRelativeCoords(issue.latitude, issue.longitude);
      let match = clusters.find((c) => {
        const dx = Math.abs(c.posX - posX);
        const dy = Math.abs(c.posY - posY);
        return Math.sqrt(dx * dx + dy * dy) < thresholdPercent;
      });

      if (match) {
        match.count += 1;
        match.items.push(issue);
      } else {
        clusters.push({
          posX,
          posY,
          count: 1,
          items: [issue],
          density: "Low"
        });
      }
    });

    clusters.forEach((c) => {
      if (c.count >= 3) {
        c.density = "High";
      } else if (c.count === 2) {
        c.density = "Medium";
      } else {
        c.density = "Low";
      }
    });

    return clusters;
  };

  const clusters = getClusters();

  // Aggregate stats
  const getCategoriesDistribution = () => {
    const d: Record<string, number> = {};
    filteredIssues.forEach(i => {
      d[i.aiCategory] = (d[i.aiCategory] || 0) + 1;
    });
    return Object.entries(d).sort((a,b)=>b[1]-a[1]);
  };

  const distCategories = getCategoriesDistribution();

  return (
    <div className="space-y-6" id="map-view-root">
      
      {/* Header section */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            <Compass className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" style={{ animationDuration: '8s' }} />
            Interactive Hyperlocal Map
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Interactive mission-control style map plotting community reported hotspots, density layers, and active dispatch locations.
          </p>
        </div>

        {/* View Mode Switcher and Legends */}
        <div className="flex flex-wrap items-center gap-4">
          
          {/* Toggles */}
          <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl flex">
            <button
              onClick={() => setViewMode("pins")}
              className={`py-1.5 px-3 rounded-lg text-xs font-bold cursor-pointer transition ${
                viewMode === "pins" 
                  ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border shadow"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              📍 Pin Markers
            </button>
            <button
              onClick={() => setViewMode("heatmap")}
              className={`py-1.5 px-3 rounded-lg text-xs font-bold cursor-pointer transition ${
                viewMode === "heatmap" 
                  ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border shadow"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              🔴 Smart Heatmap
            </button>
          </div>

          <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 text-[11px] font-semibold rounded-xl">
            {viewMode === "pins" ? (
              <>
                <div className="flex items-center gap-1 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                  <span>High Priority ({issues.filter(i => i.aiPriority === "High" && i.status !== "Resolved").length})</span>
                </div>
                <div className="flex items-center gap-1 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span>Medium/Low ({issues.filter(i => i.aiPriority !== "High" && i.status !== "Resolved").length})</span>
                </div>
                <div className="flex items-center gap-1 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span>Resolved ({issues.filter(i => i.status === "Resolved").length})</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-1 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-650 bg-red-550 bg-red-500"></span>
                  <span>🔴 High Complaint Density</span>
                </div>
                <div className="flex items-center gap-1 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                  <span>🟠 Medium Density</span>
                </div>
                <div className="flex items-center gap-1 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span>🟢 Low Density Point</span>
                </div>
              </>
            )}
          </div>

        </div>
      </div>

      {/* Control filters bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-950/20 p-3.5 border border-slate-200 dark:border-slate-800/80 rounded-2xl items-center">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest shrink-0 flex items-center gap-1.5 animate-pulse">
          <ListFilter className="w-4 h-4 text-indigo-500" /> Filter Map Layers:
        </span>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="text-xs bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none w-full sm:w-auto"
        >
          <option value="All">All Categories</option>
          <option value="Road Damage">Road Damage</option>
          <option value="Water Leakage">Water Leakage</option>
          <option value="Waste Management">Waste Management</option>
          <option value="Streetlight Failure">Streetlight Failure</option>
          <option value="Drainage Problem">Drainage Problem</option>
          <option value="Public Safety">Public Safety</option>
          <option value="Other">Other</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="text-xs bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none w-full sm:w-auto"
        >
          <option value="All">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Map Grid canvas element - take 3 cols */}
        <div className="lg:col-span-3 bg-slate-900 dark:bg-slate-950 aspect-[4/3] rounded-3xl border border-slate-800 relative shadow-inner overflow-hidden select-none">
          
          <div className="absolute inset-0 opacity-15 bg-dot-pattern-dark"></div>

          {/* District waterways SVG simulation */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
            <path d="M -50 400 C 200 450, 450 150, 950 200 L 950 350 C 450 300, 200 650, -50 600 Z" fill="#1e3a8a" />
            <path d="M 400 -50 C 350 250, 150 450, 200 950" stroke="#1e293b" strokeWidth="8" strokeDasharray="5,10" fill="none" />
            <path d="M -10 150 L 950 220" stroke="#334155" strokeWidth="4" fill="none" />
            <path d="M 280 -10 L 320 850" stroke="#334155" strokeWidth="4" fill="none" />
            <path d="M -10 500 C 300 350, 600 650, 950 550" stroke="#334155" strokeWidth="3" fill="none" />
            <rect x="50" y="50" width="180" height="120" rx="10" stroke="#14532d" strokeWidth="1" strokeDasharray="4,4" fill="#052e16" fillOpacity="0.2" />
            <rect x="550" y="380" width="220" height="200" rx="12" stroke="#14532d" strokeWidth="1" strokeDasharray="4,4" fill="#052e16" fillOpacity="0.2" />
          </svg>

          {/* Road markings / Streets labels */}
          <div className="absolute top-8 left-12 text-[10px] font-extrabold font-mono text-slate-700 tracking-widest uppercase">
            Greenwood Nature Reserve
          </div>
          <div className="absolute top-1/4 right-20 text-[10px] font-extrabold font-mono text-slate-700 tracking-widest uppercase">
            Downtown Commercial Hub
          </div>
          <div className="absolute bottom-12 left-16 text-[10px] font-extrabold font-mono text-slate-700 tracking-widest uppercase">
            Bay Canal Waterways
          </div>

          {/* Compass grid HUD widget */}
          <div className="absolute bottom-4 right-4 bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex items-center gap-3 select-none text-slate-500 shrink-0">
            <Compass className="w-5 h-5 text-indigo-400 shrink-0" />
            <div className="text-[10px] font-mono leading-none">
              <span className="block text-slate-400 font-bold">GRID GPS MAP SYSTEM</span>
              <span className="block text-slate-650 mt-1">LAT: 37.7749° / LONG: -122.4194°</span>
            </div>
          </div>

          <div className="absolute top-4 left-4 flex flex-col gap-1.5">
            <button className="bg-slate-900/95 border border-slate-850 text-slate-400 hover:text-white p-2 rounded-xl transition cursor-not-allowed shadow" title="Zoom In (Simulated)">
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button className="bg-slate-900/95 border border-slate-850 text-slate-400 hover:text-white p-2 rounded-xl transition cursor-not-allowed shadow" title="Zoom Out (Simulated)">
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Rendering conditional overlays: pins vs heatmap */}
          {viewMode === "pins" ? (
            filteredIssues.map((iss) => {
              const { posX, posY } = getRelativeCoords(iss.latitude, iss.longitude);
              const isSelected = selectedPin && selectedPin.id === iss.id;
              
              let pinColor = "bg-amber-500 text-white";
              let pingEffect = "bg-amber-500";
              if (iss.status === "Resolved") {
                pinColor = "bg-emerald-600 text-white";
                pingEffect = "bg-emerald-600";
              } else if (iss.aiPriority === "High") {
                pinColor = "bg-red-500 text-white";
                pingEffect = "bg-red-500";
              }

              return (
                <button
                  key={iss.id}
                  onClick={() => setSelectedPin(iss)}
                  style={{ left: `${posX}%`, top: `${posY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 focus:outline-none transition group hover:scale-115"
                >
                  <div className="relative animate-fade-in">
                    <span className={`absolute -inset-2 rounded-full opacity-35 animate-ping ${pingEffect}`}></span>
                    <div className={`p-2 rounded-full relative z-10 shadow-lg flex items-center justify-center transition-all ${
                      isSelected ? "scale-120 ring-4 ring-indigo-500/50" : ""
                    } ${pinColor}`}>
                      <MapPin className="w-4 h-4" />
                    </div>
                    <span className="absolute left-1/2 -translate-x-1/2 top-7 bg-slate-950 border border-slate-800 text-white text-[9px] py-0.5 px-2 rounded-md font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition duration-150 shadow pointer-events-none">
                      {iss.title.slice(0, 18)}...
                    </span>
                  </div>
                </button>
              );
            })
          ) : (
            // HEATMAP MODE: Plot soft blurred radial ambient glows
            clusters.map((c, index) => {
              let overlayFill = "from-emerald-500/35 to-transparent";
              let borderRing = "border-emerald-550/20";
              if (c.density === "High") {
                overlayFill = "from-red-550/50 to-transparent";
                borderRing = "border-red-500/30";
              } else if (c.density === "Medium") {
                overlayFill = "from-orange-500/40 to-transparent";
                borderRing = "border-orange-500/20";
              }

              return (
                <div
                  key={index}
                  style={{ left: `${c.posX}%`, top: `${c.posY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 font-sans"
                >
                  <div className="relative flex items-center justify-center">
                    
                    {/* Pulsing core */}
                    <div className="w-2.5 h-2.5 rounded-full bg-white relative z-20 shadow-sm" />

                    {/* Massive blurred heat glow */}
                    <div className={`w-32 h-32 rounded-full bg-gradient-to-radial ${overlayFill} blur-xl absolute opacity-80 animate-pulse`} />

                    {/* Outer radar boundary line */}
                    <div className={`w-20 h-20 rounded-full border border-dashed ${borderRing} absolute animate-spin`} style={{ animationDuration: '30s' }} />
                    <div className={`w-36 h-36 rounded-full border border-double ${borderRing} absolute opacity-50`} />

                    {/* Group info count tab */}
                    <div className="absolute top-10 flex flex-col items-center bg-slate-950/80 border border-slate-800 px-2 py-0.5 rounded-md text-[8px] font-mono font-bold text-white whitespace-nowrap pointer-events-auto cursor-pointer"
                         onClick={() => { if (c.items[0]) setSelectedPin(c.items[0]); }}>
                      <span>🚨 Density: {c.density} ({c.count} items)</span>
                    </div>

                  </div>
                </div>
              );
            })
          )}

          <div className="absolute top-4 right-4 bg-indigo-950/65 border border-indigo-900/30 font-semibold text-xs text-indigo-300 py-1.5 px-3 rounded-full flex items-center gap-1.5 shadow-sm">
            <span>● Smart Cluster HUD Layer Active</span>
          </div>

        </div>

        {/* Selected target slider drawer / Heatmap overview details panel */}
        <div className="lg:col-span-1 space-y-4">
          
          <AnimatePresence mode="wait">
            {selectedPin ? (
              <motion.div
                key={selectedPin.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-205 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 font-sans"
              >
                <div className="space-y-4">
                  <div className="relative h-36 rounded-2xl overflow-hidden bg-slate-100 shadow-xs">
                    <img
                      src={selectedPin.image}
                      alt={selectedPin.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className={`absolute top-2.5 left-2.5 text-[9px] font-extrabold uppercase py-0.5 px-2 rounded-full text-white ${
                      selectedPin.status === "Resolved" ? "bg-emerald-600" : "bg-slate-500"
                    }`}>
                      {selectedPin.status}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-extrabold uppercase header-font">
                      <span className="text-indigo-600 dark:text-indigo-400">{selectedPin.aiCategory}</span>
                      <span className="text-amber-500">{selectedPin.aiPriority} priority</span>
                    </div>

                    <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm leading-tight line-clamp-2">
                      {selectedPin.title}
                    </h3>

                    <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl mt-1 text-[11px] leading-relaxed">
                      <span className="text-[9px] text-indigo-600 dark:text-indigo-400 uppercase font-mono font-bold block mb-0.5 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> AI Summary
                      </span>
                      <p className="text-slate-500 dark:text-slate-400 line-clamp-3">
                        {selectedPin.aiSummary || selectedPin.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-850/60">
                  <button
                    type="button"
                    onClick={() => handleUpvote(selectedPin.id)}
                    disabled={!currentUser}
                    className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
                  >
                    <ThumbsUp className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{currentUser && selectedPin.upvotes.includes(currentUser.id) ? "Upvoted!" : "Upvote incident"}</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 p-5 rounded-3xl text-center">
                <span className="text-xs font-bold text-slate-455 block">No Node Selected</span>
              </div>
            )}
          </AnimatePresence>

          {/* Density Heatmap Statistics and trends cards */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-sm font-sans">
            <div>
              <span className="text-[9px] font-black uppercase text-indigo-505 dark:text-indigo-405 tracking-widest block font-mono">Dynamic Area Auditing</span>
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-250 mt-0.5">Municipal Core Density KPIs</h3>
            </div>

            <div className="space-y-3 pt-2 text-[11px] leading-relaxed">
              
              {/* Density Areas metrics */}
              <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850 rounded-xl space-y-1">
                <span className="font-extrabold text-[10px] text-slate-400 uppercase tracking-wider block font-mono">Most Affected Areas</span>
                <span className="text-slate-700 dark:text-slate-200 font-bold block">
                  {clusters.filter(c => c.density === "High").length > 0 
                    ? "Downtown central commercial park crossing & Oak street school pathways" 
                    : "No high-density hazardous warnings mapped yet"}
                </span>
              </div>

              {/* Volume stats categories */}
              <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850 rounded-xl space-y-1">
                <span className="font-extrabold text-[10px] text-slate-400 uppercase tracking-wider block font-mono font-sans">Most Reported Category</span>
                <span className="text-slate-700 dark:text-slate-200 font-bold block">
                  {distCategories.length > 0 
                    ? `${distCategories[0][0]} (${distCategories[0][1]} active cases)` 
                    : "Grid empty"}
                </span>
              </div>

              {/* Density trends forecasts */}
              <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850 rounded-xl space-y-1">
                <span className="font-extrabold text-[10px] text-slate-400 uppercase tracking-wider block font-mono">Density Accumulation Trends</span>
                <p className="text-slate-500 dark:text-slate-405 leading-normal mt-1">
                  Active sewer flow backups nearby are increasing. Commuters are advised to avoid water-pool zones flagged with orange radar signatures.
                </p>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
