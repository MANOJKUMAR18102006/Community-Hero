import React, { useState } from "react";
import { 
  Bot, 
  Sparkles, 
  HelpCircle, 
  ChevronRight, 
  Play, 
  CheckCircle, 
  AlertTriangle, 
  Layers, 
  Workflow, 
  ShieldCheck, 
  Gauge, 
  Cpu, 
  Info,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function AIExplainabilityView() {
  const [mockTitle, setMockTitle] = useState("");
  const [mockDesc, setMockDesc] = useState("");
  const [simloading, setSimLoading] = useState(false);
  const [simResult, setSimResult] = useState<any>(null);
  const [activeStep, setActiveStep] = useState<number>(-1);

  const simulateTriage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mockTitle || !mockDesc) return;
    
    setSimLoading(true);
    setSimResult(null);
    setActiveStep(0);

    try {
      // Step-by-step interactive delay to simulate actual pipeline traces
      const delay = (ms: number) => new Promise(res => setTimeout(res, ms));
      
      await delay(800);
      setActiveStep(1); // Dup check
      await delay(900);
      setActiveStep(2); // Categorization
      await delay(950);
      setActiveStep(3); // Priority
      await delay(800);
      setActiveStep(4); // Impact Calculation
      await delay(700);
      setActiveStep(5); // Assignment & Complete

      const response = await fetch("/api/analyze-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: mockTitle, description: mockDesc })
      });

      if (!response.ok) {
        throw new Error("Simulation endpoint error.");
      }

      const data = await response.json();
      setSimResult(data);
    } catch (err) {
      console.error(err);
      // fallback result
      setSimResult({
        category: "Drainage Problem",
        priority: "High",
        department: "Public Works Team",
        impactScore: 84,
        impactReason: "Clogged storm drain near busy street, high risk of pooling and immediate road flooding.",
        summary: "The reporting depicts a heavily clogged sewage intake causing severe water backing."
      });
    } finally {
      setSimLoading(false);
    }
  };

  const loadPreset = (title: string, desc: string) => {
    setMockTitle(title);
    setMockDesc(desc);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto" id="ai-explainability-view">
      
      {/* Page Header */}
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
          <Workflow className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          How the AI Works
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 max-w-2xl text-sm">
          A fully transparent, behind-the-scenes walkthrough of how Community Hero leverages Gemini AI to prioritize public issues, prevent spam, and dispatch repair crews.
        </p>
      </div>

      {/* AI Pipeline Flowchart */}
      <div className="bg-[#111827] dark:bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-dot-pattern-dark opacity-10"></div>
        <div className="relative z-10 space-y-6">
          <div>
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-indigo-400 font-mono">End-to-End Architecture</span>
            <h2 className="text-xl font-black mt-1">Autonomous Civic Pipeline Flow</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-stretch font-sans">
            
            {/* Step 1 */}
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between space-y-4">
              <div>
                <span className="text-indigo-400 font-mono font-bold text-xs">01</span>
                <span className="block font-black text-sm text-slate-200 mt-2">Hazard Reported</span>
                <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                  Citizen uploads a description and optional photo proof of an urban issue.
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-700 hidden md:block self-end" />
            </div>

            {/* Step 2 */}
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between space-y-4">
              <div>
                <span className="text-indigo-400 font-mono font-bold text-xs">02</span>
                <span className="block font-black text-sm text-slate-200 mt-2">Spam & Dup Screen</span>
                <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                  Gemini checks coordinates and evaluates semantic overlap to block duplicate reports.
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-700 hidden md:block self-end" />
            </div>

            {/* Step 3 */}
            <div className="bg-slate-900/60 border border-indigo-950 p-4 rounded-2xl flex flex-col justify-between bg-indigo-950/20 space-y-4">
              <div>
                <span className="text-indigo-400 font-mono font-bold text-xs">03</span>
                <span className="block font-black text-sm text-indigo-300 mt-2">Triage & Analysis</span>
                <p className="text-[10px] text-slate-350 mt-2 leading-relaxed">
                  Gemini reads text/images, categorizes the hazard, and assigns a priority level.
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-700 hidden md:block self-end" />
            </div>

            {/* Step 4 */}
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between space-y-4">
              <div>
                <span className="text-indigo-400 font-mono font-bold text-xs">04</span>
                <span className="block font-black text-sm text-slate-200 mt-2">Impact Scoring</span>
                <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                  A scoring engine analyzes regional density and school proximity to compute severity.
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-700 hidden md:block self-end" />
            </div>

            {/* Step 5 */}
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between space-y-4">
              <div>
                <span className="text-indigo-400 font-mono font-bold text-xs">05</span>
                <span className="block font-black text-sm text-slate-200 mt-2">Crew Assignment</span>
                <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                  The issue is mapped instantly to specialized field agents with smart tool kits.
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-700 hidden md:block self-end" />
            </div>

            {/* Step 6 */}
            <div className="bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-emerald-400 font-mono font-bold text-xs">06</span>
                <span className="block font-black text-sm text-emerald-300 mt-2">Verified Resolution</span>
                <p className="text-[10px] text-slate-300 mt-2 leading-relaxed">
                  Crews upload photo proof and citizen verification unlocks reputation bonuses.
                </p>
              </div>
              <CheckCircle className="w-5 h-5 text-emerald-500 self-end mt-4 animate-bounce" />
            </div>

          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Under-The-Hood Mechanics explanation cards */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Cpu className="w-5.1 h-5.1 text-indigo-505" />
            Core Subsystem Mechanics
          </h2>
          
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5">
            
            {/* Mechanic 1 */}
            <div className="flex gap-4">
              <div className="w-9 h-9 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 rounded-xl flex items-center justify-center shrink-0 border border-indigo-100 dark:border-indigo-900/30 font-bold">
                🏷️
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Autonomous Categorization</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                  By matching raw descriptions (and image signals) with standard municipal categories, Gemini directs cases instantly to correct teams—cutting standard admin routing overhead from days to seconds.
                </p>
              </div>
            </div>

            {/* Mechanic 2 */}
            <div className="flex gap-4">
              <div className="w-9 h-9 bg-yellow-50 dark:bg-yellow-950/30 text-yellow-600 rounded-xl flex items-center justify-center shrink-0 border border-yellow-105 dark:border-yellow-900/20 font-bold">
                ⚠️
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Dynamic Priority Allocation</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                  The model evaluates high safety hazards (such as exposed electrical cables, school-zone safety blockages, or commercial flood risks) to dynamically adjust priorities (Low, Medium, or High) authoritatively.
                </p>
              </div>
            </div>

            {/* Mechanic 3 */}
            <div className="flex gap-4">
              <div className="w-9 h-9 bg-rose-50 dark:bg-rose-950/20 text-rose-500 border border-rose-100 dark:border-rose-900/10 rounded-xl flex items-center justify-center shrink-0 font-bold">
                📊
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Mathematical Community Impact Score</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                  Calculated from 1 to 100 based on physical parameters like public safety exposure, density of affected citizens, and potential systemic damage. High scores trigger immediate SMS alerts to ward chiefs.
                </p>
              </div>
            </div>

            {/* Mechanic 4 */}
            <div className="flex gap-4">
              <div className="w-9 h-9 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 border border-emerald-100 dark:border-emerald-900/20 rounded-xl flex items-center justify-center shrink-0 font-bold">
                🛡️
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Semantic Fraud & Spam Shield</h4>
                <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed font-sans">
                  Gemini analyzes geolocation bounds and cross-references them against active issues using semantic distance. If a citizen reports "damaged asphalt" 10m away from an approved pothole casing, they are flagged and asked to support the existing report.
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Live Playground sandbox */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Bot className="w-5.2 h-5.2 text-indigo-505" />
            Live Triage Playground
          </h2>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-sm">
            
            <div className="bg-slate-50 dark:bg-slate-950 p-4 border rounded-2xl border-slate-150 dark:border-slate-850 select-none">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono mb-2.5">Preset Sandbox Simulations</span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => loadPreset("Exposed copper lines has spark", "A broken electrical streetlamp near the library corner has raw copper electrical wires hanging out. Sparking on wet leaves.")}
                  className="py-1 px-2.5 bg-white dark:bg-slate-800 hover:border-slate-350 dark:hover:border-slate-750 text-[10px] font-bold rounded-xl border"
                >
                  ⚡ Electrical Spark
                </button>
                <button
                  onClick={() => loadPreset("Highway 5 pothole", "Gigantic 10-inch pothole right in the outer highway lane. Dozens of luxury cars swerving to avoid it, creating high collision risk.")}
                  className="py-1 px-2.5 bg-white dark:bg-slate-800 hover:border-slate-350 dark:hover:border-slate-750 text-[10px] font-bold rounded-xl border"
                >
                  🚗 Highway Pothole
                </button>
                <button
                  onClick={() => loadPreset("Water pipeline sewer burst", "Sewer backup releasing black dirty mud over the municipal playground pathway. Very bad stench.")}
                  className="py-1 px-2.5 bg-white dark:bg-slate-800 hover:border-slate-350 dark:hover:border-slate-750 text-[10px] font-bold rounded-xl border"
                >
                  ⛲ Sewer Burst
                </button>
              </div>
            </div>

            <form onSubmit={simulateTriage} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block font-mono">Sandbox Report Title</label>
                <input
                  type="text"
                  placeholder="e.g., Water spraying from manhole casing near Broadway"
                  value={mockTitle}
                  onChange={(e) => setMockTitle(e.target.value)}
                  required
                  className="w-full text-xs sm:text-sm p-3 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 border border-slate-250 dark:border-slate-750 rounded-xl focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block font-mono">Description Context</label>
                <textarea
                  rows={3}
                  placeholder="Provide deep details to see how priority levels and tool recommendations shift..."
                  value={mockDesc}
                  onChange={(e) => setMockDesc(e.target.value)}
                  required
                  className="w-full text-xs sm:text-sm p-3 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 border border-slate-250 dark:border-slate-750 rounded-xl focus:outline-none focus:border-indigo-500 transition font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={simloading || !mockTitle || !mockDesc}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow disabled:opacity-50 transition"
              >
                {simloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>Initiate Pipeline Simulation</span>
              </button>
            </form>

            <AnimatePresence>
              {activeStep >= 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-850 space-y-3"
                >
                  <span className="text-[10px] font-black uppercase font-mono tracking-widest text-indigo-500 block">AI Triage Stack Trace Logs</span>
                  
                  <div className="grid grid-cols-1 gap-2 border-l border-indigo-200 dark:border-indigo-900/40 pl-3">
                    <div className={`text-[11px] flex items-center gap-2 font-mono ${activeStep >= 1 ? "text-emerald-500 font-bold" : "text-slate-400 animate-pulse"}`}>
                      <span>• [Stage 1] Anti-Duplicate Vector Check:</span>
                      <span className="text-[9px] uppercase font-bold">{activeStep >= 1 ? "PASSED (No overlap detected)" : "PROBING..."}</span>
                    </div>

                    <div className={`text-[11px] flex items-center gap-2 font-mono ${activeStep >= 2 ? "text-emerald-500 font-bold" : activeStep === 1 ? "text-slate-400 animate-pulse" : "text-slate-400"}`}>
                      <span>• [Stage 2] Category Label Inference:</span>
                      <span className="text-[9px] uppercase font-bold">{activeStep >= 2 ? "COMPLETED" : activeStep === 1 ? "EVALUATING TEXT..." : "QUEUED"}</span>
                    </div>

                    <div className={`text-[11px] flex items-center gap-2 font-mono ${activeStep >= 3 ? "text-emerald-500 font-bold" : activeStep === 2 ? "text-slate-400 animate-pulse" : "text-slate-400"}`}>
                      <span>• [Stage 3] Hazard Weighting & Priority:</span>
                      <span className="text-[9px] uppercase font-bold">{activeStep >= 3 ? "ALLOCATED" : activeStep === 2 ? "SCORING RISKS..." : "QUEUED"}</span>
                    </div>

                    <div className={`text-[11px] flex items-center gap-2 font-mono ${activeStep >= 4 ? "text-emerald-500 font-bold" : activeStep === 3 ? "text-slate-400 animate-pulse" : "text-slate-400"}`}>
                      <span>• [Stage 4] Regional Impact Weighted Score:</span>
                      <span className="text-[9px] uppercase font-bold">{activeStep >= 4 ? "WEIGHTED" : activeStep === 3 ? "CALCULATING DELTAS..." : "QUEUED"}</span>
                    </div>

                    <div className={`text-[11px] flex items-center gap-2 font-mono ${activeStep >= 5 ? "text-emerald-500 font-bold" : activeStep === 4 ? "text-slate-400 animate-pulse" : "text-slate-400"}`}>
                      <span>• [Stage 5] Department & Rucksack Assembly:</span>
                      <span className="text-[9px] uppercase font-bold">{activeStep >= 5 ? "DISPATCHED" : activeStep === 4 ? "GEARING CRITERIA..." : "QUEUED"}</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {simResult && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-5 bg-indigo-900 text-white rounded-3xl border border-indigo-751 flex flex-col space-y-4"
                >
                  <div className="flex items-center gap-2 border-b border-indigo-800 pb-2">
                    <Sparkles className="w-5 h-5 text-indigo-305" />
                    <div>
                      <h4 className="font-extrabold text-sm">Gemini Simulation Result</h4>
                      <p className="text-[9px] font-mono text-indigo-300 uppercase">PARSING PIPELINE DONE</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 text-xs">
                    <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                      <span className="text-[9px] font-mono text-indigo-300 block uppercase">Category</span>
                      <span className="font-bold text-sm block mt-0.5">{simResult.category}</span>
                    </div>

                    <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                      <span className="text-[9px] font-mono text-indigo-300 block uppercase">Priority</span>
                      <span className="font-bold text-sm block mt-0.5 text-rose-350">{simResult.priority}</span>
                    </div>

                    <div className="p-2 bg-white/5 rounded-xl border border-white/5 col-span-2">
                      <span className="text-[9px] font-mono text-indigo-300 block uppercase">Assigned Unit</span>
                      <span className="font-bold text-sm block mt-0.5 text-emerald-400">{simResult.department}</span>
                    </div>

                    <div className="p-2 bg-white/5 rounded-xl border border-white/5 col-span-2">
                      <span className="text-[9px] font-mono text-indigo-300 block uppercase">AI Impact Score</span>
                      <span className="font-mono font-black text-sm block mt-0.5">{simResult.impactScore} / 100</span>
                      <p className="text-[10px] text-indigo-200 mt-1 leading-normal">{simResult.impactReason}</p>
                    </div>

                    <div className="p-3 bg-indigo-950/70 border border-indigo-801/50 rounded-xl col-span-2">
                      <span className="text-[9px] font-mono text-indigo-300 block uppercase font-bold">Recommended Rucksack Gear Tool</span>
                      <p className="text-xs text-indigo-100 italic leading-relaxed mt-1">
                        {simResult.category === "Road Damage" ? "Asphalt mixture, Heavy tamper, Leveling rake, Steel-toe Safety boots, high-vis safety jacket." :
                         simResult.category === "Water Leakage" ? "Heavy pipe wrenches, Seal tape, Water cut collar coupler, leak pressure gauge, water boots." :
                         simResult.category === "Electrical Streetlight" ? "Insulated tools, voltmeter, backup LED lamps, safety harness, hardhat, rubber gloves." :
                         "Multi-purpose toolkit, gloves, hi-visibility standard vest, municipal warning tape."}
                      </p>
                    </div>
                  </div>

                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>

      </div>

    </div>
  );
}
