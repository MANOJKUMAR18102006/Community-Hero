import React, { useState } from "react";
import { 
  Zap, 
  Trash2, 
  Maximize2, 
  Minimize2, 
  Sparkles, 
  Settings, 
  Wrench, 
  AlertOctagon, 
  CheckCircle2, 
  Database,
  Briefcase
} from "lucide-react";
import { dbService } from "../lib/dbService";
import { Issue } from "../types";
import { useAuth } from "../context/AuthContext";

export default function HackathonDemoConsole({ onRefreshData }: { onRefreshData: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser } = useAuth();
  const [message, setMessage] = useState<string | null>(null);

  const triggerMessage = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(null), 3500);
  };

  // Instantly generate mock issues of different categories
  const handlePopulateMockIssues = async () => {
    try {
      const mockReports = [
        {
          id: "mock-pothole-" + Date.now(),
          title: "Huge Crater Pothole on Oak Street Near Middle School Crossing",
          description: "There is a massive pothole that takes up half the street, right next to the school zone crosswalk. Cars are veering into the oncoming lane of traffic to avoid it. Extremely dangerous for children.",
          image: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=400&q=80",
          latitude: 37.7785,
          longitude: -122.4111,
          aiCategory: "Road Damage",
          aiPriority: "High" as const,
          aiDepartment: "Road Maintenance",
          aiImpactScore: 92,
          aiImpactReason: "Severe structural crater located right inside a high pedestrian school crossing zone.",
          aiSummary: "Hazardous crater-sized hole on Oak Street forcing dangerous traffic maneuvers near school children.",
          status: "Reported" as const,
          userId: "user-charles",
          userName: "Charles Henderson",
          userEmail: "charles.h@gmail.com",
          createdDate: new Date().toISOString(),
          upvotes: [],
          verifications: [],
          comments: []
        },
        {
          id: "mock-water-" + Date.now(),
          title: "Burst fire hydrant spraying 50 feet water gusher on Main Street",
          description: "A commercial delivery truck struck the fire hydrant. Water is shooting 50 feet into the air and flooding the roadway and nearby store basements. High risk of electrical shorts.",
          image: "https://images.unsplash.com/photo-1542060748-10c28b629f6f?auto=format&fit=crop&w=400&q=80",
          latitude: 37.7610,
          longitude: -122.4350,
          aiCategory: "Water Leakage",
          aiPriority: "High" as const,
          aiDepartment: "Water Supply",
          aiImpactScore: 95,
          aiImpactReason: "Active high pressure structural rupture causing direct commercial real-estate flooding.",
          aiSummary: "Ruptured fire hydrant is releasing hundreds of gallons per minute, flooding Main Street avenue.",
          status: "Reported" as const,
          userId: "user-sarah",
          userName: "Sarah Jenkins",
          userEmail: "sarah.j@gmail.com",
          createdDate: new Date().toISOString(),
          upvotes: [],
          verifications: [],
          comments: []
        },
        {
          id: "mock-light-" + Date.now(),
          title: "Bent pole streetlight flicker near City Hall park path",
          description: "The street light in the dark alleyway has been compromised. The pole is leaning and the bulbs flicker every few seconds, making safety visibility zero for evening jogs.",
          image: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=400&q=80",
          latitude: 37.7812,
          longitude: -122.4222,
          aiCategory: "Streetlight Failure",
          aiPriority: "Medium" as const,
          aiDepartment: "Electrical Department",
          aiImpactScore: 54,
          aiImpactReason: "Flickering lamp reduces neighborhood walkability safety profile in public city park lanes.",
          aiSummary: "Compromised lamp pole with high bulb failure frequency creating safety dimness on park pathway.",
          status: "Reported" as const,
          userId: "user-clara",
          userName: "Clara Oswald",
          userEmail: "clara.o@outlook.com",
          createdDate: new Date().toISOString(),
          upvotes: [],
          verifications: [],
          comments: []
        }
      ];

      for (const item of mockReports) {
        await dbService.createIssue(item);
      }
      triggerMessage("⚡ Sandbox populated: 3 complex AI-Triaged issues added!");
      onRefreshData();
    } catch (err) {
      console.error(err);
      triggerMessage("❌ Failed to populate mock reports.");
    }
  };

  // Simulate field worker completion workflows
  const handleSimulateCrewWorkflow = async () => {
    try {
      const issuesList = await dbService.getIssues();
      const unresolved = issuesList.filter(i => i.status !== "Resolved" && i.id.startsWith("mock-"));
      
      if (unresolved.length === 0) {
        triggerMessage("⚠️ No active sandbox mock issues found to simulate repair on.");
        return;
      }

      const target = unresolved[0];
      
      // Step A: Assign to Field worker
      triggerMessage(`🔧 Simulating crew dispatch for: ${target.title.slice(0, 20)}...`);
      await dbService.updateIssue(target.id, {
        status: "Assigned",
        assignedWorkerId: "user-worker",
        assignedWorkerName: "Raj Kumar (Dispatch Field Worker)",
        assignmentTimestamp: new Date().toISOString()
      });

      // Simple interactive timers
      setTimeout(async () => {
        // Step B: Set to In Progress
        await dbService.updateIssue(target.id, {
          status: "In Progress"
        });
        triggerMessage("🚧 Field crew has arrived at the hazard. Setup barricades.");
        onRefreshData();

        setTimeout(async () => {
          // Step C: Resolve with Mock Proof photo & Notes
          await dbService.updateIssue(target.id, {
            status: "Resolved",
            completionPhoto: target.aiCategory === "Road Damage" 
              ? "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=400&q=80"
              : "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=400&q=80",
            completionNotes: "AI Resolution recommendation guidelines applied fully. Cleared site debris, filled structural gaps and compacted zone back to municipal code safety standard."
          });
          triggerMessage("🎉 Service request complete! Work completion photo and logs recorded.");
          onRefreshData();
        }, 1500);

      }, 1500);

    } catch (err) {
      console.error(err);
      triggerMessage("❌ Sim failed.");
    }
  };

  // Force database / API warning states to showcase resilience
  const handleToggleAPIOutage = () => {
    const isMockOutage = localStorage.getItem("community_hero_force_mock_outage") === "true";
    if (isMockOutage) {
      localStorage.setItem("community_hero_force_mock_outage", "false");
      triggerMessage("🟢 API Connection Online! System synchronized.");
    } else {
      localStorage.setItem("community_hero_force_mock_outage", "true");
      triggerMessage("🔴 Mock API Outage Triggered! System operating resilient local model backups.");
    }
    onRefreshData();
  };

  const handleClearAllIssues = () => {
    try {
      localStorage.removeItem("community_hero_issues");
      triggerMessage("🗑️ Issues cache completely wiped. Active nodes cleared.");
      window.location.reload();
    } catch {
      triggerMessage("❌ Clear failed.");
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none font-sans flex flex-col items-end">
      
      {/* Floating Badge Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-slate-900 border border-indigo-500/40 text-indigo-400 hover:text-white p-3 rounded-full flex items-center justify-center gap-1.5 shadow-xl hover:scale-105 transition cursor-pointer"
          title="Toggle Hackathon Sandbox"
        >
          <Zap className="w-5 h-5 text-yellow-400 animate-pulse" />
          <span className="text-[10px] font-mono uppercase bg-indigo-500/10 py-0.5 px-2 rounded-full border border-indigo-500/20 font-black">Sandbox Console ⚡</span>
        </button>
      )}

      {/* Main Drawer Console */}
      {isOpen && (
        <div className="bg-slate-950 text-white w-80 rounded-3xl border border-slate-800 p-5 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto flex flex-col justify-between">
          <div className="space-y-4">
            
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-black tracking-widest font-mono uppercase">SandBox Triage Tool</h4>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="bg-slate-900 border hover:bg-slate-800 border-white/5 p-1 rounded-lg text-slate-400 cursor-pointer text-[10px] uppercase font-mono font-bold"
              >
                Hide
              </button>
            </div>

            <p className="text-[10px] text-slate-400 leading-normal">
              Hackathon sandbox overlay for administrators to speed up evaluating, testing AI failure backups, and simulating repair states.
            </p>

            {message && (
              <div className="p-2 border border-indigo-500/30 bg-indigo-950/40 text-[10px] font-mono text-indigo-300 rounded-xl leading-normal">
                {message}
              </div>
            )}

            {/* Quick Actions list */}
            <div className="space-y-2.5">
              
              {/* Populate Issues */}
              <button
                onClick={handlePopulateMockIssues}
                className="w-full bg-slate-900/85 hover:bg-indigo-955 hover:bg-indigo-600 hover:text-white border border-slate-800 rounded-xl py-2 px-3 text-left transition text-xs font-bold font-sans flex items-center gap-2"
              >
                <div className="p-1 bg-white/5 rounded-lg shrink-0">✨</div>
                <div>
                  <span className="block leading-none">Spawn AI Issues</span>
                  <span className="text-[9px] text-slate-455 block mt-0.5">Populate 3 multi-category problems</span>
                </div>
              </button>

              {/* Simulate Crew repair */}
              <button
                onClick={handleSimulateCrewWorkflow}
                className="w-full bg-slate-900/85 hover:bg-emerald-600 hover:text-white border border-slate-800 rounded-xl py-2 px-3 text-left transition text-xs font-bold font-sans flex items-center gap-2"
              >
                <div className="p-1 bg-white/5 rounded-lg shrink-0">👷</div>
                <div>
                  <span className="block leading-none">Simulate repair Crew</span>
                  <span className="text-[9px] text-slate-455 block mt-0.5">Work-dispatch mock issues resolution</span>
                </div>
              </button>

              {/* Trigger Outage */}
              <button
                onClick={handleToggleAPIOutage}
                className="w-full bg-slate-905 bg-slate-900/85 hover:bg-rose-600 hover:text-white border border-slate-800 rounded-xl py-2 px-3 text-left transition text-xs font-bold font-sans flex items-center gap-2"
              >
                <div className="p-1 bg-white/5 rounded-lg shrink-0">🔌</div>
                <div>
                  <span className="block leading-none">Resilience Warning test</span>
                  <span className="text-[9px] text-slate-455 block mt-0.5">Toggle local fallback AI model warning</span>
                </div>
              </button>

              {/* WIPE cache issues */}
              <button
                onClick={handleClearAllIssues}
                className="w-full bg-slate-900/85 hover:bg-red-950 border border-slate-800 rounded-xl py-2 px-3 text-left transition text-xs font-bold font-sans flex items-center gap-2"
              >
                <div className="p-1 bg-white/5 rounded-lg shrink-0">🗑️</div>
                <div>
                  <span className="block leading-none">Reset Sandbox Grid</span>
                  <span className="text-[9px] text-red-400 block mt-0.5">Clear all reporting nodes cache</span>
                </div>
              </button>

            </div>

          </div>

          <div className="border-t border-white/5 pt-3 flex justify-between items-center text-[8px] font-mono text-slate-500">
            <span>PLATFORM VER: v3.5</span>
            <span>AI ENGINE: GEMINI 3.5</span>
          </div>

        </div>
      )}

    </div>
  );
}
