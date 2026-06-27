import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { dbService } from "../lib/dbService";
import { Issue, IssueStatus, IssuePriority } from "../types";
import IssueDetailsView from "./IssueDetailsView";
import { 
  CheckCircle2, 
  Clock, 
  FileText, 
  Search, 
  MapPin, 
  Filter, 
  ThumbsUp, 
  CheckSquare, 
  MessageSquare, 
  X, 
  Building2, 
  Award, 
  Sparkles,
  BarChart2,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function DashboardView() {
  const { currentUser, awardPoints } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter/Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"recent" | "upvotes" | "verified" | "impact">("recent");
  const [trackOwnReports, setTrackOwnReports] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);

  // Selected Issue detail sub-view
  const [detailedIssueId, setDetailedIssueId] = useState<string | null>(null);

  // Selected Issue detail modal
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [newCommentText, setNewCommentText] = useState("");

  const loadData = async () => {
    try {
      const data = await dbService.getIssues();
      setIssues(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Refresh every 10 seconds to keep live
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleUpvote = async (issueId: string) => {
    if (!currentUser) return;
    await dbService.upvoteIssue(issueId, currentUser.id);
    await loadData();
    // Update active modal selected details
    if (selectedIssue && selectedIssue.id === issueId) {
      const updated = (await dbService.getIssues()).find(i => i.id === issueId);
      if (updated) setSelectedIssue(updated);
    }
  };

  const handleVerify = async (issueId: string) => {
    if (!currentUser) return;
    
    // Check if user already verified
    const target = issues.find(i => i.id === issueId);
    if (target && target.verifications.includes(currentUser.id)) {
      setVerificationFeedback("You have already verified this incident.");
      setTimeout(() => setVerificationFeedback(null), 4000);
      return;
    }

    await dbService.verifyIssue(issueId, currentUser.id);
    await awardPoints(5); // Updates context points & badges
    setVerificationFeedback("Verification submitted successfully! +5 Points!");
    setTimeout(() => setVerificationFeedback(null), 4000);
    await loadData();

    // Update active modal selected details
    if (selectedIssue && selectedIssue.id === issueId) {
      const updated = (await dbService.getIssues()).find(i => i.id === issueId);
      if (updated) setSelectedIssue(updated);
    }
  };

  const handleAddComment = async (e: React.FormEvent, issueId: string) => {
    e.preventDefault();
    if (!currentUser || !newCommentText.trim()) return;

    await dbService.addComment(issueId, currentUser.id, currentUser.name, newCommentText.trim());
    await awardPoints(2); // Updates point scoring for commenting
    setNewCommentText("");
    await loadData();

    // Update active modal state
    const updated = (await dbService.getIssues()).find(i => i.id === issueId);
    if (updated) setSelectedIssue(updated);
  };

  // Calculations for KPI widgets
  const totalIssues = issues.length;
  const openIssues = issues.filter(i => i.status === "Reported" || i.status === "Verified").length;
  const inProgressIssues = issues.filter(i => i.status === "In Progress").length;
  const resolvedIssues = issues.filter(i => i.status === "Resolved").length;

  // Process & Filter issues list
  const filteredIssues = issues.filter((iss) => {
    const matchesSearch = 
      iss.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      iss.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      iss.aiSummary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || iss.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || iss.aiCategory === categoryFilter;
    const matchesOwn = !trackOwnReports || (currentUser && iss.userId === currentUser.id);
    return matchesSearch && matchesStatus && matchesCategory && matchesOwn;
  });

  // Sort issues list
  const sortedIssues = [...filteredIssues].sort((a, b) => {
    if (sortBy === "recent") {
      return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
    }
    if (sortBy === "upvotes") {
      return b.upvotes.length - a.upvotes.length;
    }
    if (sortBy === "verified") {
      return b.verifications.length - a.verifications.length;
    }
    if (sortBy === "impact") {
      return b.aiImpactScore - a.aiImpactScore;
    }
    return 0;
  });

  if (detailedIssueId) {
    return (
      <IssueDetailsView 
        issueId={detailedIssueId}
        onBack={() => { setDetailedIssueId(null); loadData(); }}
        onIssueUpdated={loadData}
      />
    );
  }

  return (
    <div className="space-y-8" id="dashboard-view">
      {/* Header widget */}
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Citizen Operations Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Monitor open municipal concerns, collaborate on community audits, and support upvoting priorities.
          </p>
        </div>
        
        {/* Toggle between All Reports and Track Own Reports */}
        {currentUser && (
          <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl w-fit border border-slate-200 dark:border-slate-800 select-none shrink-0">
            <button
              onClick={() => setTrackOwnReports(false)}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                !trackOwnReports 
                  ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm" 
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              All Community Issues
            </button>
            <button
              onClick={() => setTrackOwnReports(true)}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                trackOwnReports 
                  ? "bg-indigo-600 text-white shadow-sm font-bold" 
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              <span>Track My Reports</span>
              <span className="bg-indigo-700 text-white rounded-md px-1.5 py-0.5 text-[9px] font-mono leading-none">
                {issues.filter(i => i.userId === currentUser.id).length}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* KPI Stats widgets - Bento format */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition duration-250 flex flex-col justify-between min-h-[120px]">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 block">Total Reported</span>
          <div className="flex items-center justify-between mt-3">
            <span className="text-3xl font-black text-slate-900 dark:text-white">{totalIssues}</span>
            <div className="bg-indigo-500/10 p-2.5 rounded-xl text-indigo-500 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition duration-250 flex flex-col justify-between min-h-[120px]">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 block">Open Reports</span>
          <div className="flex items-center justify-between mt-3">
            <span className="text-3xl font-black text-rose-500">{openIssues}</span>
            <div className="bg-rose-505/10 p-2.5 rounded-xl text-rose-500 shrink-0">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition duration-250 flex flex-col justify-between min-h-[120px]">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 block">In Progress</span>
          <div className="flex items-center justify-between mt-3">
            <span className="text-3xl font-black text-amber-500">{inProgressIssues}</span>
            <div className="bg-amber-500/10 p-2.5 rounded-xl text-amber-550 shrink-0">
              <BarChart2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition duration-250 flex flex-col justify-between min-h-[120px]">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 block">Resolved Cases</span>
          <div className="flex items-center justify-between mt-3">
            <span className="text-3xl font-black text-emerald-500">{resolvedIssues}</span>
            <div className="bg-emerald-501/10 p-2.5 rounded-xl text-emerald-500 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Database control filters bar */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search bar */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reports, summaries, AI departments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Status filter */}
          <div className="md:col-span-2.5 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-xs md:text-sm py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Reported">Reported</option>
              <option value="Verified">Verified</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          {/* Category filter */}
          <div className="md:col-span-2.5">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full text-xs md:text-sm py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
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
          </div>

          {/* Sorting */}
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full text-xs md:text-sm py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none font-medium"
            >
              <option value="recent">Sort: Recent</option>
              <option value="impact">Sort: AI Impact</option>
              <option value="upvotes">Sort: Thumbs Up</option>
              <option value="verified">Sort: Verifications</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Issues */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mb-2" />
          <p className="text-sm">Retrieving civil concerns from Firestore...</p>
        </div>
      ) : sortedIssues.length === 0 ? (
        <div className="bg-slate-50 dark:bg-slate-900/30 border border-dashed border-slate-200 dark:border-slate-800 text-center py-16 px-4 rounded-2xl flex flex-col items-center justify-center">
          <Building2 className="w-12 h-12 text-slate-350 dark:text-slate-600 mb-3" />
          <span className="font-bold text-slate-700 dark:text-slate-400 text-base">No active issues found matching selection</span>
          <p className="text-slate-400 text-xs md:text-sm max-w-sm mt-1">
            Try resetting your filters or report a new local problem nearby to see it pop up.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {sortedIssues.map((iss) => {
            const hasUpvoted = currentUser ? iss.upvotes.includes(currentUser.id) : false;
            const hasVerified = currentUser ? iss.verifications.includes(currentUser.id) : false;

            return (
              <motion.div
                key={iss.id}
                layoutId={`card-${iss.id}`}
                onClick={() => setDetailedIssueId(iss.id)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 rounded-3xl overflow-hidden shadow-sm hover:shadow-md cursor-pointer flex flex-col justify-between transition-all duration-200 group"
              >
                <div>
                  {/* Photo Section */}
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                    <img
                      src={iss.image}
                      alt={iss.title}
                      className="w-full h-full object-cover group-hover:scale-102 transition duration-300"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Status badge */}
                    <span className={`absolute top-3 left-3 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full shadow-sm text-white flex items-center gap-1.5 ${
                      iss.status === "Resolved" ? "bg-emerald-650" :
                      iss.status === "In Progress" ? "bg-amber-500" :
                      iss.status === "Verified" ? "bg-emerald-500" :
                      iss.status === "Assigned" ? "bg-indigo-600" : "bg-slate-550"
                    }`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                      {iss.status}
                    </span>

                    {/* Impact Score badge */}
                    <span className="absolute top-3 right-3 text-[11px] font-mono font-bold bg-slate-900/80 backdrop-blur-sm text-slate-105 py-1 px-2.5 rounded-xl flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      Impact {iss.aiImpactScore}
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-bold tracking-tight text-slate-400 uppercase">
                      <span>{iss.aiCategory}</span>
                      <span>•</span>
                      <span className={`${
                        iss.aiPriority === "High" ? "text-red-550 font-extrabold" :
                        iss.aiPriority === "Medium" ? "text-amber-550 font-extrabold" : "text-emerald-500 font-extrabold"
                      }`}>{iss.aiPriority} PRIORITY</span>
                    </div>

                    <h2 className="font-extrabold text-slate-900 dark:text-white text-base leading-tight line-clamp-1 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors">
                      {iss.title}
                    </h2>

                    <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 md:leading-relaxed">
                      {iss.aiSummary || iss.description}
                    </p>

                    {iss.assignedWorkerName && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center gap-1.5 text-[10px] font-extrabold text-indigo-650 dark:text-indigo-400 font-mono">
                        <span className="bg-indigo-50 dark:bg-indigo-950/40 py-0.5 px-2 rounded-md">👷 Assigned: {iss.assignedWorkerName}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-5 py-4 bg-slate-50/50 dark:bg-slate-900/40 border-t border-slate-150 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-3.5">
                    {/* Upvote counter link */}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleUpvote(iss.id); }}
                      className={`flex items-center gap-1 font-bold transition-colors ${
                        hasUpvoted ? "text-emerald-500 dark:text-emerald-450" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      }`}
                    >
                      <ThumbsUp className="w-4 h-4" />
                      <span>{iss.upvotes.length}</span>
                    </button>

                    {/* Comment count */}
                    <div className="flex items-center gap-1 font-bold text-slate-400">
                      <MessageSquare className="w-4 h-4" />
                      <span>{iss.comments.length}</span>
                    </div>
                  </div>

                  <span className="font-semibold text-[10px] uppercase text-slate-400 font-mono tracking-wider">
                    {new Date(iss.createdDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal detail card */}
      <AnimatePresence>
        {selectedIssue && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              layoutId={`card-${selectedIssue.id}`}
              className="bg-white dark:bg-slate-950 w-full max-w-3xl rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[90vh] flex flex-col"
            >
              {/* Image banner */}
              <div className="relative aspect-[21/9] w-full bg-slate-100 shrink-0">
                <img
                  src={selectedIssue.image}
                  alt={selectedIssue.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                {/* Close modal */}
                <button
                  type="button"
                  onClick={() => setSelectedIssue(null)}
                  className="absolute top-4 right-4 bg-slate-900/70 text-white p-2 rounded-full hover:bg-slate-900 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Status indicator */}
                <span className={`absolute bottom-4 left-4 text-xs font-extrabold uppercase px-3 py-1.5 rounded-full shadow-sm text-white ${
                  selectedIssue.status === "Resolved" ? "bg-emerald-600" :
                  selectedIssue.status === "In Progress" ? "bg-amber-500" :
                  selectedIssue.status === "Verified" ? "bg-indigo-600" : "bg-slate-500"
                }`}>
                  {selectedIssue.status}
                </span>
              </div>

              {/* Modal Body: Scrollable area */}
              <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-wide uppercase">
                    <span className="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-lg">
                      {selectedIssue.aiCategory}
                    </span>
                    <span className={`${
                      selectedIssue.aiPriority === "High" ? "bg-red-50 text-red-600 dark:bg-red-950/20" :
                      selectedIssue.aiPriority === "Medium" ? "bg-amber-50 text-amber-600 dark:bg-amber-950/20" :
                      "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20"
                    } px-2.5 py-1 rounded-lg`}>
                      {selectedIssue.aiPriority} Priority
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">
                    Reported on {new Date(selectedIssue.createdDate).toLocaleString()}
                  </span>
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                    {selectedIssue.title}
                  </h2>
                  <p className="text-xs text-slate-400 flex items-center gap-1 font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    Coordinates: ({selectedIssue.latitude}, {selectedIssue.longitude}) • Reported by {selectedIssue.userName}
                  </p>
                </div>

                {/* Gemini AI Summary Banner */}
                <div className="bg-indigo-50/60 dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl p-4 md:p-5 relative overflow-hidden">
                  <div className="absolute right-4 top-4 text-indigo-400/40">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest mb-1.5">
                    <Sparkles className="w-4 h-4 shrink-0 text-indigo-500" />
                    Gemini AI Executive Analysis
                  </div>
                  <p className="text-xs md:text-sm text-indigo-900/90 dark:text-indigo-100/95 font-medium leading-relaxed">
                    {selectedIssue.aiSummary}
                  </p>

                  <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-indigo-100/40 dark:border-indigo-900/20">
                    <div>
                      <span className="text-[10px] text-indigo-400 uppercase tracking-wider block font-bold">Assigned Responder</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block mt-0.5">
                        {selectedIssue.aiDepartment}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-indigo-400 uppercase tracking-wider block font-bold">Safeguard Impact Score</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block mt-0.5 font-mono">
                        {selectedIssue.aiImpactScore} / 100
                      </span>
                    </div>
                  </div>
                </div>

                {/* Description content */}
                <div className="space-y-2">
                  <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Detailed Citizen Statement
                  </h3>
                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-900 p-4 rounded-xl">
                    {selectedIssue.description}
                  </p>
                </div>

                {/* Community verification & upvoting */}
                <div className="bg-slate-50 dark:bg-slate-900 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-sm text-slate-700 dark:text-slate-200">
                      Verified by <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{selectedIssue.verifications.length}</span> citizens
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Verifying alerts municipality engineers that you witnessed the issue. Points: +5.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 items-end shrink-0">
                    <div className="flex gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleVerify(selectedIssue.id)}
                        disabled={!currentUser || selectedIssue.verifications.includes(currentUser.id)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-indigo-600/10 cursor-pointer disabled:bg-slate-200 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 disabled:text-slate-400 disabled:cursor-not-allowed flex items-center gap-1.5"
                      >
                        <CheckSquare className="w-4 h-4" />
                        {currentUser && selectedIssue.verifications.includes(currentUser.id) ? "Verified" : "Verify Issue"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpvote(selectedIssue.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                          currentUser && selectedIssue.upvotes.includes(currentUser.id)
                            ? "bg-indigo-50 dark:bg-indigo-950/30 border-indigo-300 text-indigo-600 dark:text-indigo-400 font-extrabold"
                            : "border-slate-250 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                        }`}
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span>{selectedIssue.upvotes.includes(currentUser?.id || "") ? "Upvoted" : "Upvote"}</span>
                      </button>
                    </div>
                    {verificationFeedback && (
                      <span className="text-[10px] md:text-xs font-bold text-indigo-600 dark:text-indigo-400 animate-pulse text-right">
                        {verificationFeedback}
                      </span>
                    )}
                  </div>
                </div>

                {/* Comments Section */}
                <div className="space-y-4">
                  <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                    <MessageSquare className="w-4 h-4 text-indigo-500" />
                    Discussion Stream ({selectedIssue.comments.length})
                  </h3>

                  {/* Add comment */}
                  {currentUser ? (
                    <form onSubmit={(e) => handleAddComment(e, selectedIssue.id)} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Add dynamic on-site comments (+2 pts)..."
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        required
                        className="flex-1 text-xs md:text-sm border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                      <button
                        type="submit"
                        className="bg-slate-900 border border-slate-850 dark:bg-indigo-600 dark:border-none text-white hover:bg-slate-800 dark:hover:bg-indigo-700 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                      >
                        Send
                      </button>
                    </form>
                  ) : (
                    <p className="text-xs text-slate-400">Please sign in to take part in community discussions.</p>
                  )}

                  {/* Comments list */}
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {selectedIssue.comments.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-2">No comments published yet. Be the first!</p>
                    ) : (
                      selectedIssue.comments.map((comm) => (
                        <div key={comm.id} className="bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-750 dark:text-slate-200">
                              {comm.userName}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(comm.createdDate).toLocaleDateString()} at {new Date(comm.createdDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">
                            {comm.commentText}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
