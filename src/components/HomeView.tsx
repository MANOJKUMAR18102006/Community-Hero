import React, { useState, useEffect } from "react";
import { dbService } from "../lib/dbService";
import { useAuth } from "../context/AuthContext";
import { 
  Building2, 
  Sparkles, 
  Trophy, 
  Compass, 
  CheckCircle2, 
  Users, 
  ShieldCheck, 
  ArrowRight, 
  Flame, 
  Target, 
  Heart,
  Wrench,
  AlertCircle,
  FileCheck2,
  Award,
  Loader2,
  Lock,
  PlusCircle,
  Clock,
  ShieldQuestion
} from "lucide-react";
import { motion } from "motion/react";
import { Issue } from "../types";

export default function HomeView({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { currentUser } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      dbService.getIssues(),
      dbService.getLeaderboard()
    ]).then(([issuesData, usersData]) => {
      setIssues(issuesData);
      setUsers(usersData);
    }).catch(err => {
      console.error(err);
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20" id="home-view-loading">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  // Render CITIZEN tailored dashboard home
  const renderCitizenHome = () => {
    const userRole = currentUser?.role || "Citizen";
    const userName = currentUser?.name || "Sarah Jenkins";
    const userPoints = currentUser?.points || 0;
    const userBadges = currentUser?.badges || ["Helper"];

    const myIssuesCount = issues.filter(i => i.userId === currentUser?.id).length;
    const myVerificationsCount = issues.filter(i => i.verifications?.includes(currentUser?.id || "")).length;
    const myUpvotesCount = issues.filter(i => i.upvotes?.includes(currentUser?.id || "")).length;
    const activeHotspotsCount = issues.filter(i => i.status !== "Resolved").length;

    return (
      <div className="space-y-10" id="citizen-home-view">
        {/* Welcome Banner */}
        <div className="relative rounded-[32px] overflow-hidden bg-gradient-to-br from-[#064e3b] via-[#022c22] to-slate-950 text-white p-8 md:p-12 shadow-sm border border-emerald-950">
          <div className="absolute -top-24 -right-12 w-96 h-96 bg-emerald-500 rounded-full blur-3xl opacity-15 pointer-events-none"></div>
          <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-teal-555 rounded-full blur-3xl opacity-10 pointer-events-none"></div>

          <div className="max-w-2xl space-y-6 relative z-10">
            <span className="text-xs uppercase font-extrabold tracking-widest bg-emerald-500/15 text-emerald-400 py-1.5 px-3.5 rounded-full border border-emerald-550/30">
              ✦ Citizen Safety Ledger Active
            </span>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
              Welcome back, <br />
              Citizen {userName}! 👋
            </h1>

            <p className="text-emerald-100/90 text-sm md:text-base leading-relaxed font-sans">
              Your dedication directly drives our city's resolution speed. Report potholes, verify nearby reports, and earn direct reputation medals to upgrade your official district service classification.
            </p>

            <div className="flex flex-wrap gap-3 pt-2 select-none">
              <button
                type="button"
                onClick={() => setActiveTab("report")}
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-6 rounded-2xl text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-lg shadow-emerald-550/20"
              >
                <PlusCircle className="w-4 h-4" />
                <span>File Hazard Incident</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("citizen-dashboard")}
                className="bg-teal-900/60 hover:bg-teal-900 border border-teal-850 text-teal-200 font-bold py-3 px-6 rounded-2xl text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Target className="w-4 h-4" />
                <span>My Volunteer Log</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("map")}
                className="bg-slate-900/80 hover:bg-slate-850 text-slate-200 font-bold py-3 px-6 rounded-2xl text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer border border-slate-850 transition"
              >
                <Compass className="w-4 h-4" />
                <span>Interactive Hub Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic customized statistics cards */}
        <div>
          <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500 mb-4 block">
            My Citizen Engagement Statistics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Reliability Points</span>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-500" />
                <span className="text-3xl font-black text-slate-800 dark:text-white font-mono">{userPoints} pts</span>
              </div>
              <span className="text-[10px] text-emerald-500 font-bold font-sans">Rank: {userBadges[userBadges.length - 1] || "Volunteer Helper"}</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">My Filed Inquiries</span>
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-emerald-500" />
                <span className="text-3xl font-black text-slate-800 dark:text-white font-mono">{myIssuesCount}</span>
              </div>
              <span className="text-[10px] text-slate-455 font-medium">Earn +10 Pts per report</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Active verifications</span>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-purple-500" />
                <span className="text-3xl font-black text-slate-800 dark:text-white font-mono">{myVerificationsCount}</span>
              </div>
              <span className="text-[10px] text-slate-455 font-medium">Confirmed local details</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Unresolved District Alerts</span>
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500 animate-pulse" />
                <span className="text-3xl font-black text-slate-800 dark:text-white font-mono">{activeHotspotsCount}</span>
              </div>
              <span className="text-[10px] text-amber-500 font-extrabold uppercase font-mono">Needs community support</span>
            </div>
          </div>
        </div>

        {/* Citizen Step Process */}
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">Active Citizen Responsibilities Ledger</h2>
            <p className="text-xs text-slate-455">How to help municipal dispatch team verify concerns and earn reputation points.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-2xl flex gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-black font-mono text-sm shrink-0">1</div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-xs md:text-sm text-slate-800 dark:text-white">Pinpoint Incident</h4>
                <p className="text-[11px] text-slate-500 leading-normal">Submit broken lights, potholes, or pipe leaks instantly via GPS Pinpoint tool.</p>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-2xl flex gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-50 dark:bg-purple-950 text-purple-600 flex items-center justify-center font-black font-mono text-sm shrink-0">2</div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-xs md:text-sm text-slate-800 dark:text-white">Witness Upvote Verification</h4>
                <p className="text-[11px] text-slate-500 leading-normal">Visit mapped hazard locations, click "Verify" with evidence details to secure +5 points.</p>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-2xl flex gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-650 flex items-center justify-center font-black font-mono text-sm shrink-0">3</div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-xs md:text-sm text-slate-800 dark:text-white">Promoted Role Status</h4>
                <p className="text-[11px] text-slate-500 leading-normal">Increase points to get promoted to system Volunteer Field Worker to handle advanced tasks!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render WORKER / SERVICE TEAM tailored dashboard home
  const renderWorkerHome = () => {
    const userName = currentUser?.name || "Official Officer";
    const workerId = currentUser?.id || "user-worker";

    // Compute dynamic dashboard stats
    const assignedTasks = issues.filter(i => i.assignedWorkerId === workerId && i.status !== "Resolved");
    const completedTasksCount = issues.filter(i => i.assignedWorkerId === workerId && i.status === "Resolved").length;
    const unassignedCount = issues.filter(i => !i.assignedWorkerId && (i.status === "Verified" || i.status === "Reported")).length;
    
    return (
      <div className="space-y-10" id="worker-home-view">
        {/* Welcome Banner */}
        <div className="relative rounded-[32px] overflow-hidden bg-gradient-to-br from-[#1e1b4b] via-[#0f0e17] to-slate-950 text-white p-8 md:p-12 shadow-sm border border-indigo-950">
          <div className="absolute -top-24 -right-12 w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-15 pointer-events-none"></div>
          <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-slate-900 rounded-full blur-3xl opacity-10 pointer-events-none"></div>

          <div className="max-w-2xl space-y-6 relative z-10">
            <span className="text-xs uppercase font-extrabold tracking-widest bg-indigo-500/15 text-indigo-400 py-1.5 px-3.5 rounded-full border border-indigo-550/30">
              ⚡ Field Service Personnel Console
            </span>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
              Welcome, Crew Officer <br />
              {userName}! 👷
            </h1>

            <p className="text-indigo-200/95 text-sm md:text-base leading-relaxed font-sans">
              Municipal response systems are online. Access your dispatch queue to perform maintenance repairs, verify hazards, map new structural issues, and upload real-time completion pictures.
            </p>

            <div className="flex flex-wrap gap-3 pt-2 select-none">
              <button
                type="button"
                onClick={() => setActiveTab("worker-dashboard")}
                className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-2xl text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-lg"
              >
                <Wrench className="w-4 h-4 text-indigo-300" />
                <span>My Dispatch Queue</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("map")}
                className="bg-indigo-900/60 hover:bg-indigo-900 border border-indigo-850 text-indigo-205 font-bold py-3 px-6 rounded-2xl text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Compass className="w-4 h-4 text-indigo-300" />
                <span>Operational GIS Map</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("report")}
                className="bg-slate-900 hover:bg-slate-850 text-slate-200 font-bold py-3 px-6 rounded-2xl text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer border border-slate-850 transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Report Field Hazard</span>
              </button>
            </div>
          </div>
        </div>

        {/* Worker statistics cards */}
        <div>
          <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500 mb-4 block animate-pulse">
            Field Officer Operations Metrics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Active Assigned Tasks</span>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-500 animate-spin" />
                <span className="text-3xl font-black text-slate-850 dark:text-white font-mono">{assignedTasks.length}</span>
              </div>
              <span className="text-[10px] text-indigo-500 font-bold">Awaiting Repair Actions</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Resolved Incidents</span>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span className="text-3xl font-black text-slate-850 dark:text-white font-mono">{completedTasksCount}</span>
              </div>
              <span className="text-[10px] text-emerald-500 font-bold">Successfully closed out</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">District Unassigned Tasks</span>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-500" />
                <span className="text-3xl font-black text-slate-850 dark:text-white font-mono">{unassignedCount}</span>
              </div>
              <span className="text-[10px] text-slate-455 font-medium">Verified by municipal community</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Task Force Status</span>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-605" />
                <span className="text-lg font-black text-indigo-650 dark:text-indigo-400 font-mono uppercase tracking-widest leading-none">ACTIVE CRU</span>
              </div>
              <span className="text-[10px] text-slate-455 font-medium">GPS location tracked</span>
            </div>
          </div>
        </div>

        {/* Worker guides */}
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">Maintenance Operations Workflow</h2>
            <p className="text-xs text-slate-455">Standard operating procedures for district field crew members.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 font-sans">
            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs font-black text-indigo-505 dark:text-indigo-400 tracking-wider block uppercase">Step 01</span>
              <h4 className="font-extrabold text-slate-800 dark:text-white text-sm">Accept Dispatch</h4>
              <p className="text-[11px] text-slate-500 leading-normal">Open your dispatch queue and pick assigned priority issues from admin.</p>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs font-black text-indigo-505 dark:text-indigo-400 tracking-wider block uppercase">Step 02</span>
              <h4 className="font-extrabold text-slate-800 dark:text-white text-sm">Deploy onsite</h4>
              <p className="text-[11px] text-slate-500 leading-normal">Navigate to location coordinates via maps and execute physical engineering repair.</p>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs font-black text-indigo-505 dark:text-indigo-400 tracking-wider block uppercase">Step 03</span>
              <h4 className="font-extrabold text-slate-800 dark:text-white text-sm">Evidence Photo</h4>
              <p className="text-[11px] text-slate-500 leading-normal">Take a digital photo of resolved pothole/wire/pipe structure as evidence.</p>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs font-black text-indigo-505 dark:text-indigo-400 tracking-wider block uppercase">Step 04</span>
              <h4 className="font-extrabold text-slate-800 dark:text-white text-sm">Close Ticket</h4>
              <p className="text-[11px] text-slate-500 leading-normal">Upload photo on dashboard block to submit status change instantly.</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render ADMIN tailored dashboard home
  const renderAdminHome = () => {
    const userName = currentUser?.name || "Command Administrator";

    // Calculations
    const activeHotspotsCount = issues.filter(i => i.status !== "Resolved").length;
    const criticalPriorityCount = issues.filter(i => i.aiPriority === "High" && i.status !== "Resolved").length;
    const workersCount = users.filter(u => u.role === "Worker").length;
    const SLAPercentage = Math.round((issues.filter(i => i.status === "Resolved").length / (issues.length || 1)) * 100);

    return (
      <div className="space-y-10" id="admin-home-view">
        {/* Welcome Banner */}
        <div className="relative rounded-[32px] overflow-hidden bg-gradient-to-br from-[#4c0519] via-[#1c000c] to-slate-950 text-white p-8 md:p-12 shadow-sm border border-rose-950">
          <div className="absolute -top-24 -right-12 w-96 h-96 bg-rose-500 rounded-full blur-3xl opacity-15 pointer-events-none"></div>
          <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-slate-900 rounded-full blur-3xl opacity-10 pointer-events-none"></div>

          <div className="max-w-2xl space-y-6 relative z-10">
            <span className="text-xs uppercase font-extrabold tracking-widest bg-rose-500/15 text-rose-455 py-1.5 px-3.5 rounded-full border border-rose-550/30">
              🛡️ Municipal Governance Command Panel
            </span>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
              Honorable Supervisor <br />
              {userName} 🏢
            </h1>

            <p className="text-rose-100/90 text-sm md:text-base leading-relaxed font-sans">
              Municipal overview system running completely. Route reported issues, update citizen points, verify user roles, assign workers, and coordinate with real-time Gemini AI-predicted department priorities.
            </p>

            <div className="flex flex-wrap gap-3 pt-2 select-none">
              <button
                type="button"
                onClick={() => setActiveTab("admin-dashboard")}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 px-6 rounded-2xl text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-lg"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Municipal Control Center</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("insights")}
                className="bg-rose-950/60 hover:bg-rose-950 border border-rose-900 text-rose-201 font-bold py-3 px-6 rounded-2xl text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Insights & Triages</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("map")}
                className="bg-slate-900 hover:bg-slate-850 text-slate-205 font-bold py-3 px-6 rounded-2xl text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer border border-slate-850 transition"
              >
                <Compass className="w-4 h-4" />
                <span>Interactive Maps</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("leaderboard")}
                className="bg-amber-900/40 hover:bg-amber-905 text-amber-200 font-bold py-3 px-6 rounded-2xl text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer transition border border-amber-950/50"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Citizen Leaderboard</span>
              </button>
            </div>
          </div>
        </div>

        {/* Admin Statistics Cards */}
        <div>
          <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500 mb-4 block">
            District Operational Command Statistics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Open District Concerns</span>
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-500 animate-pulse" />
                <span className="text-3xl font-black text-rose-650 dark:text-rose-400 font-mono">{activeHotspotsCount}</span>
              </div>
              <span className="text-[10px] text-slate-455 font-bold font-sans">Active reports mapped</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Urgent Action Items (High)</span>
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-red-500" />
                <span className="text-3xl font-black text-red-600 font-mono">{criticalPriorityCount}</span>
              </div>
              <span className="text-[10px] text-red-500 font-extrabold leading-none">Immediate SLA focus</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Registered Field Crew</span>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-500" />
                <span className="text-3xl font-black text-slate-850 dark:text-white font-mono">{workersCount} Personnel</span>
              </div>
              <span className="text-[10px] text-emerald-500 font-bold">Authorized maintenance crew</span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[24px] shadow-xs flex flex-col justify-between h-36">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Global Resolution Rate</span>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-500" />
                <span className="text-3xl font-black text-slate-850 dark:text-white font-mono">{SLAPercentage}%</span>
              </div>
              <span className="text-[10px] text-slate-455 font-medium">SLA compliance target: 80%</span>
            </div>
          </div>
        </div>

        {/* Admin Guides */}
        <div className="space-y-4 font-sans">
          <div>
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">Supervisor Governance Guidelines</h2>
            <p className="text-xs text-slate-455">Best practices for administering community safety and infrastructure upkeep.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-2xl flex gap-3">
              <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-600 flex items-center justify-center font-black font-mono text-sm shrink-0">1</div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-slate-800 dark:text-white text-xs md:text-sm">Triage with Gemini AI</h4>
                <p className="text-[11px] text-slate-500 leading-normal">Inspect AI insights tab to examine recommended priorities, departments, and community feedback summaries.</p>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-2xl flex gap-3">
              <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-600 flex items-center justify-center font-black font-mono text-sm shrink-0">2</div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-slate-800 dark:text-white text-xs md:text-sm">Manage Volunteer Roles</h4>
                <p className="text-[11px] text-slate-500 leading-normal">Promote highly active citizen helpers on the User Panel to authorized Field Workers to expand repair coverage.</p>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-2xl flex gap-3">
              <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-600 flex items-center justify-center font-black font-mono text-sm shrink-0">3</div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-slate-800 dark:text-white text-xs md:text-sm">Track District Performance</h4>
                <p className="text-[11px] text-slate-500 leading-normal">Maintain track of resolving SLAs, assign specific workers to critical tasks from the Control Desk.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Safe fallback if role is undefined
  const userRole = currentUser?.role || "Citizen";

  if (userRole === "Admin") {
    return renderAdminHome();
  } else if (userRole === "Worker") {
    return renderWorkerHome();
  } else {
    return renderCitizenHome();
  }
}
