import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { dbService } from "../lib/dbService";
import { Issue, IssueStatus, IssuePriority, UserProfile } from "../types";
import IssueDetailsView from "./IssueDetailsView";
import { 
  Building2, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  ExternalLink, 
  AlertTriangle, 
  Loader2, 
  Settings2, 
  TrendingUp, 
  Database,
  Grid,
  MapPin,
  ClipboardList,
  X,
  Users,
  Shield,
  UserPlus,
  Award
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function AdminPanelView() {
  const { currentUser } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  // Custom administrative tabs
  const [activeAdminTab, setActiveAdminTab] = useState<"issues" | "users">("issues");
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Administrative filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Status transition loading state
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Selector detail modal
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [detailedIssueId, setDetailedIssueId] = useState<string | null>(null);

  // User management feedbacks
  const [userFeedback, setUserFeedback] = useState<string | null>(null);

  const loadIssues = async () => {
    try {
      const data = await dbService.getIssues();
      setIssues(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadUsersList = async () => {
    try {
      setLoadingUsers(true);
      const list = await dbService.getLeaderboard();
      setAllUsers(list);
    } catch (err) {
      console.error("Could not fetch user list:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    loadIssues();
    loadUsersList();
    const interval = setInterval(() => {
      loadIssues();
      loadUsersList();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const getAutoAssignDetails = (department: string, category: string) => {
    const deptLower = (department || "").toLowerCase();
    const catLower = (category || "").toLowerCase();
    if (deptLower.includes("road") || catLower.includes("road") || catLower.includes("pothole")) {
      return { id: "worker-road", name: "Raj Kumar" };
    } else if (deptLower.includes("water") || catLower.includes("water") || catLower.includes("leak") || catLower.includes("pipe")) {
      return { id: "worker-water", name: "Suresh Patel" };
    } else if (deptLower.includes("electrical") || deptLower.includes("light") || catLower.includes("light") || catLower.includes("street")) {
      return { id: "worker-electrical", name: "Amit Sharma" };
    } else if (deptLower.includes("sanitation") || deptLower.includes("waste") || catLower.includes("waste") || catLower.includes("garbage")) {
      return { id: "worker-sanitation", name: "Vijay Singh" };
    } else if (deptLower.includes("public") || deptLower.includes("drain") || catLower.includes("drain") || catLower.includes("stormwater")) {
      return { id: "worker-publicworks", name: "Ramesh Chand" };
    }
    return { id: "worker-publicworks", name: "Ramesh Chand" };
  };

  // Update Status Workflow: Reported -> Verified -> In Progress -> Resolved
  const handleUpdateStatus = async (issueId: string, nextStatus: IssueStatus) => {
    try {
      setUpdatingId(issueId);
      const currentIssue = issues.find(i => i.id === issueId);
      const updates: Partial<Issue> = { status: nextStatus };
      
      // Auto-assign worker if status moves to Assigned or In Progress, and no assignee is currently set
      if ((nextStatus === "Assigned" || nextStatus === "In Progress" || nextStatus === "Resolved") && currentIssue && !currentIssue.assignedWorkerId) {
        const autoDetails = getAutoAssignDetails(currentIssue.aiDepartment, currentIssue.aiCategory);
        updates.assignedWorkerId = autoDetails.id;
        updates.assignedWorkerName = autoDetails.name;
        updates.assignmentTimestamp = new Date().toISOString();
      }
      
      await dbService.updateIssue(issueId, updates);
      await loadIssues();

      // Reflect change in active modal context
      if (selectedIssue && selectedIssue.id === issueId) {
        const updated = (await dbService.getIssues()).find(i => i.id === issueId);
        if (updated) setSelectedIssue(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAssignWorker = async (issueId: string, workerId: string, workerName: string) => {
    try {
      setUpdatingId(issueId);
      const currentIssue = issues.find(i => i.id === issueId);
      const currentStatus = currentIssue?.status || "Reported";
      await dbService.updateIssue(issueId, { 
        assignedWorkerId: workerId || "", 
        assignedWorkerName: workerName || "",
        assignmentTimestamp: workerId ? new Date().toISOString() : "",
        status: (workerId && (currentStatus === "Reported" || currentStatus === "Verified")) ? "Assigned" : currentStatus
      });
      await loadIssues();

      // Reflect change in active modal context
      if (selectedIssue && selectedIssue.id === issueId) {
        const updated = (await dbService.getIssues()).find(i => i.id === issueId);
        if (updated) setSelectedIssue(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateUserRole = async (userId: string, newRole: "Citizen" | "Worker" | "Admin") => {
    try {
      await dbService.updateUserProfile(userId, { role: newRole });
      setUserFeedback(`Successfully modified user's classification to ${newRole}`);
      setTimeout(() => setUserFeedback(null), 4000);
      await loadUsersList();
    } catch (e) {
      console.error(e);
    }
  };

  const handleModifyPoints = async (userId: string, delta: number) => {
    try {
      await dbService.updateUserPoints(userId, delta);
      setUserFeedback(`Successfully adjusted points by ${delta >= 0 ? "+" : ""}${delta}`);
      setTimeout(() => setUserFeedback(null), 4000);
      await loadUsersList();
    } catch (e) {
      console.error(e);
    }
  };

  // Computations for Admin Analytics Panel
  const totalReports = issues.length;
  const highPriorityCount = issues.filter(i => i.aiPriority === "High").length;
  const resolvedCount = issues.filter(i => i.status === "Resolved").length;
  const resolutionRate = totalReports === 0 ? 0 : Math.round((resolvedCount / totalReports) * 100);

  // Helper to determine category with highest volume
  const getMostCommonCategory = () => {
    if (issues.length === 0) return "N/A";
    const counts: Record<string, number> = {};
    issues.forEach(i => {
      counts[i.aiCategory] = (counts[i.aiCategory] || 0) + 1;
    });
    return Object.entries(counts).sort((a,b) => b[1] - a[1])[0]?.[0] || "None";
  };

  const mostCommonCategory = getMostCommonCategory();

  // Filter lists
  const filteredIssues = issues.filter((iss) => {
    const matchesSearch = 
      iss.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      iss.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      iss.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      iss.aiSummary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || iss.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || iss.aiCategory === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  if (detailedIssueId) {
    return (
      <IssueDetailsView 
        issueId={detailedIssueId}
        onBack={() => { setDetailedIssueId(null); loadIssues(); }}
        onIssueUpdated={loadIssues}
      />
    );
  }

  if (currentUser?.role !== "Admin") {
    return (
      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 p-8 rounded-3xl text-center max-w-lg mx-auto my-12 space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-red-750 dark:text-red-400">Unauthorized Officer Access</h2>
        <p className="text-xs text-red-600/80 dark:text-slate-400">
          This panel is secured for municipal staff and commissioners only. Please register or log in using an Admin role account in the login menu.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8" id="admin-panel-view">
      
      {/* Header section */}
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            <Settings2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            Governor Administration Console
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Official municipal manager tools to filter reports, assess hot zones, track verification levels, and dispatch task crews.
          </p>
        </div>
        <div className="bg-red-50 dark:bg-red-950/40 p-2.5 px-4 font-bold border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2 shrink-0">
          <span>● Administrative Session Active</span>
        </div>
      </div>

      {/* Tab Selectors */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6 select-none shrink-0 text-slate-700 dark:text-slate-350">
        <button
          onClick={() => setActiveAdminTab("issues")}
          className={`pb-4 px-1 text-sm font-bold flex items-center gap-2 border-b-2 transition ${
            activeAdminTab === "issues"
              ? "border-indigo-600 text-indigo-650 dark:text-indigo-400 font-extrabold"
              : "border-transparent text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 cursor-pointer"
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>Issues Dispatch Centre</span>
          <span className="bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 rounded-md px-1.5 py-0.5 text-[10px] font-mono leading-none font-extrabold">
            {issues.length}
          </span>
        </button>

        <button
          onClick={() => setActiveAdminTab("users")}
          className={`pb-4 px-1 text-sm font-bold flex items-center gap-2 border-b-2 transition ${
            activeAdminTab === "users"
              ? "border-indigo-600 text-indigo-650 dark:text-indigo-400 font-extrabold"
              : "border-transparent text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 cursor-pointer"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Profiles & Volunteer Management</span>
          <span className="bg-slate-100 dark:bg-slate-850 text-slate-705 dark:text-slate-350 rounded-md px-1.5 py-0.5 text-[10px] font-mono leading-none font-extrabold">
            {allUsers.length}
          </span>
        </button>
      </div>

      {userFeedback && (
        <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 border border-indigo-250 dark:border-indigo-800/50 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0 animate-bounce" />
          <span>{userFeedback}</span>
        </div>
      )}

      {/* Analytics KPI bar */}
      {activeAdminTab === "issues" ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] tracking-wider uppercase font-extrabold text-slate-400 block mb-0.5">Total Reports</span>
            <div className="flex justify-between items-center">
              <span className="text-3xl font-black text-slate-800 dark:text-slate-200">{totalReports}</span>
              <span className="text-xs text-indigo-500 font-bold bg-indigo-50 dark:bg-indigo-950/40 p-1.5 px-2.5 rounded-lg">All Areas</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] tracking-wider uppercase font-extrabold text-slate-400 block mb-0.5">Resolution SLA</span>
            <div className="flex justify-between items-center">
              <span className="text-3xl font-black text-slate-800 dark:text-slate-200">{resolutionRate}%</span>
              <span className="text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 py-1 px-2 rounded-lg font-bold">Rate</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] tracking-wider uppercase font-extrabold text-slate-400 block mb-0.5">High Priority HOT</span>
            <div className="flex justify-between items-center">
              <span className="text-3xl font-black text-red-600">{highPriorityCount}</span>
              <span className="text-[10px] bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold p-1 px-2 rounded-lg">Critical</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] tracking-wider uppercase font-extrabold text-slate-400 block mb-0.5">Most Prevalent Crisis</span>
            <div className="flex justify-between items-center">
              <span className="text-sm font-extrabold text-slate-805 dark:text-slate-200 truncate pr-2 max-w-[124px]">{mostCommonCategory}</span>
              <span className="text-xs text-slate-455">Category</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] tracking-wider uppercase font-extrabold text-slate-400 block mb-0.5">Registered Users</span>
            <div className="flex justify-between items-center">
              <span className="text-3xl font-black text-slate-805 dark:text-slate-100">{allUsers.length}</span>
              <span className="text-[10px] text-indigo-650 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 py-1 px-2 rounded-lg font-black">Online Total</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] tracking-wider uppercase font-extrabold text-slate-400 block mb-0.5">Active Volunteers & Crew</span>
            <div className="flex justify-between items-center">
              <span className="text-3xl font-black text-emerald-500">{allUsers.filter(u => u.role === "Worker").length}</span>
              <span className="text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 py-1 px-2 rounded-lg font-bold">Field Officers</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] tracking-wider uppercase font-extrabold text-slate-400 block mb-0.5">Lead Administrators</span>
            <div className="flex justify-between items-center">
              <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">{allUsers.filter(u => u.role === "Admin").length}</span>
              <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 font-bold p-1 px-2 rounded-lg">Staff</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <span className="text-[10px] tracking-wider uppercase font-extrabold text-slate-400 block mb-0.5">Agency Resolution Rate</span>
            <div className="flex justify-between items-center">
              <span className="text-3xl font-black text-emerald-500">
                {issues.length > 0 ? Math.round((issues.filter(i => i.status === "Resolved").length / issues.length) * 100) : 100}%
              </span>
              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-650 dark:text-emerald-400 font-bold p-1 px-2 rounded-lg">Performance</span>
            </div>
          </div>
        </div>
      )}

      {activeAdminTab === "issues" && (
        <>
          {/* Control filters bar */}
          <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Query by keywords, reporter name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs md:text-sm pl-9 pr-4 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-850 dark:text-slate-200 focus:outline-none rounded-xl"
                />
              </div>

              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full text-xs md:text-sm py-2 px-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none rounded-xl"
                >
                  <option value="All">All Status Levels</option>
                  <option value="Reported">Reported</option>
                  <option value="Verified">Verified</option>
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full text-xs md:text-sm py-2 px-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none rounded-xl"
                >
                  <option value="All">All Incident Types</option>
                  <option value="Road Damage">Road Damage</option>
                  <option value="Water Leakage">Water Leakage</option>
                  <option value="Waste Management">Waste Management</option>
                  <option value="Streetlight Failure">Streetlight Failure</option>
                  <option value="Drainage Problem">Drainage Problem</option>
                  <option value="Public Safety">Public Safety</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800/80">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                <span className="font-extrabold text-indigo-600 dark:text-indigo-400">⚡ Smart AI Dispatch:</span> Automatically pair unassigned hazards with specialized active field workers based on department triage.
              </div>
              <button
                onClick={async () => {
                  try {
                    setUpdatingId("bulk-assign");
                    let count = 0;
                    for (const iss of issues) {
                      if (!iss.assignedWorkerId) {
                        const autoDetails = getAutoAssignDetails(iss.aiDepartment, iss.aiCategory);
                        const nextStatus = (iss.status === "Reported" || iss.status === "Verified") ? "Assigned" : iss.status;
                        await dbService.updateIssue(iss.id, {
                          assignedWorkerId: autoDetails.id,
                          assignedWorkerName: autoDetails.name,
                          assignmentTimestamp: new Date().toISOString(),
                          status: nextStatus
                        });
                        count++;
                      }
                    }
                    await loadIssues();
                    setUserFeedback(`AI Smart Dispatch successfully assigned ${count} unassigned reports to specialized field units!`);
                    setTimeout(() => setUserFeedback(null), 5000);
                  } catch (e) {
                    console.error("Bulk auto assignment failed:", e);
                  } finally {
                    setUpdatingId(null);
                  }
                }}
                disabled={updatingId !== null}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold text-[11px] py-2 px-4 rounded-xl uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-600/10 self-stretch sm:self-auto justify-center"
              >
                <span>⚡ Auto-Assign All Unassigned</span>
              </button>
            </div>
          </div>

          {/* Database grid tables lists */}
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
          ) : filteredIssues.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-950/20 border border-dashed rounded-3xl border-slate-200 dark:border-slate-800">
              <Database className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <span className="font-extrabold text-sm text-slate-700 dark:text-slate-400 block">No matching databases entries</span>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Please shift the filters terms or search criteria.</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs md:text-sm font-sans">
                  <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none shrink-0">
                    <tr>
                      <th className="py-4 px-5">Incident Title</th>
                      <th className="py-4 px-5">AI Category & Department</th>
                      <th className="py-4 px-5">AI Priority & Impact</th>
                      <th className="py-4 px-5">Assigned Worker</th>
                      <th className="py-4 px-5">Assignment Timestamp</th>
                      <th className="py-4 px-5">State Dispatch</th>
                      <th className="py-4 px-5 text-right">Dispatch Workflow Operations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-800/60 font-medium">
                    {filteredIssues.map((iss) => (
                      <tr 
                        key={iss.id} 
                        className="hover:bg-slate-50/55 dark:hover:bg-slate-950/30 transition cursor-pointer"
                        onClick={() => setDetailedIssueId(iss.id)}
                      >
                        {/* Title */}
                        <td className="py-4 px-5 font-normal">
                          <div className="flex items-center gap-3">
                            <img 
                              src={iss.image} 
                              alt="Evidence" 
                              className="w-10 h-8 rounded-lg object-cover shrink-0 bg-slate-100"
                              referrerPolicy="no-referrer"
                            />
                            <div className="max-w-[180px] truncate">
                              <span className="font-bold text-slate-805 dark:text-slate-200 block text-sm">{iss.title}</span>
                              <span className="text-[10px] text-slate-400 font-mono mt-0.5 block truncate">{iss.aiSummary || "No summary."}</span>
                            </div>
                          </div>
                        </td>

                        {/* AI Category & Department */}
                        <td className="py-4 px-5">
                          <div className="space-y-0.5">
                            <span className="font-black text-slate-700 dark:text-slate-300 block">{iss.aiCategory}</span>
                            <span className="text-[10px] text-indigo-500 block font-bold uppercase font-mono">{iss.aiDepartment}</span>
                          </div>
                        </td>

                        {/* AI Priority & Impact */}
                        <td className="py-4 px-5">
                          <div className="space-y-1">
                            <span className={`text-[10px] font-extrabold uppercase py-0.5 px-2 rounded-full inline-block ${
                              iss.aiPriority === "High" ? "bg-red-50 text-red-600 dark:bg-red-950/20" :
                              iss.aiPriority === "Medium" ? "bg-amber-50 text-amber-600 dark:bg-amber-950/20" :
                              "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20"
                            }`}>
                              {iss.aiPriority}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono">Impact: {iss.aiImpactScore}/100</span>
                          </div>
                        </td>

                        {/* Assigned Worker */}
                        <td className="py-4 px-5">
                          <span className="font-bold text-slate-800 dark:text-slate-300 block text-xs">
                            👷 {iss.assignedWorkerName || "Unassigned"}
                          </span>
                        </td>

                        {/* Assignment Timestamp */}
                        <td className="py-4 px-5">
                          <span className="text-[10px] font-mono text-slate-550 dark:text-slate-400 block leading-tight">
                            {iss.assignmentTimestamp ? new Date(iss.assignmentTimestamp).toLocaleString() : "N/A"}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-4 px-5">
                          <span className={`text-[10px] font-extrabold uppercase py-1 px-2.5 rounded-full text-white inline-flex items-center gap-1.5 ${
                            iss.status === "Resolved" ? "bg-emerald-600" :
                            iss.status === "In Progress" ? "bg-amber-500" :
                            iss.status === "Assigned" ? "bg-blue-500" :
                            iss.status === "Verified" ? "bg-indigo-650" : "bg-slate-400/90"
                          }`}>
                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                            {iss.status}
                          </span>
                        </td>

                        {/* Operations */}
                        <td className="py-4 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                          {updatingId === iss.id ? (
                            <Loader2 className="w-5 h-5 animate-spin text-indigo-500 inline-block" />
                          ) : (
                            <div className="flex items-center justify-end gap-1.5">
                              {iss.status === "Reported" && (
                                <button
                                  onClick={() => handleUpdateStatus(iss.id, "Verified")}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] uppercase tracking-wider cursor-pointer"
                                >
                                  Verify
                                </button>
                              )}
                              {(iss.status === "Reported" || iss.status === "Verified" || iss.status === "Assigned") && (
                                <button
                                  onClick={() => handleUpdateStatus(iss.id, "In Progress")}
                                  className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] uppercase tracking-wider cursor-pointer"
                                >
                                  Dispatch Crew
                                </button>
                              )}
                              {iss.status === "In Progress" && (
                                <button
                                  onClick={() => handleUpdateStatus(iss.id, "Resolved")}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] uppercase tracking-wider cursor-pointer"
                                >
                                  Resolve
                                </button>
                              )}
                              {iss.status === "Resolved" && (
                                <span className="text-emerald-500 font-bold font-mono text-[11px] uppercase tracking-widest">
                                  ✓ Completed
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* User Volunteer & Crew Profiles Tab Content */}
      {activeAdminTab === "users" && (
        <div className="space-y-6">
          <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500 shrink-0" />
              Direct User Gaging, Promotions & Volunteer Assignments Board
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Elevate active citizens to official field worker roles so they can accept tasks, complete field reports, and verification tasks in their dispatch queues.
            </p>
          </div>

          {loadingUsers ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs md:text-sm font-sans">
                  <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none">
                    <tr>
                      <th className="py-4 px-5">Username</th>
                      <th className="py-4 px-5">Email Address</th>
                      <th className="py-4 px-5">System Role / Classification</th>
                      <th className="py-4 px-5">Reliability Points</th>
                      <th className="py-4 px-5">Earned Medals</th>
                      <th className="py-4 px-5 text-right">Administrative Gaging Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-800/60 font-medium">
                    {allUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/55 dark:hover:bg-slate-950/30 transition">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 font-black text-xs text-slate-600 dark:text-slate-350 flex items-center justify-center border border-slate-200 dark:border-slate-700 font-mono uppercase shrink-0">
                              {u.name.charAt(0)}
                            </div>
                            <div>
                              <span className="font-extrabold text-slate-808 dark:text-slate-200 block text-sm">{u.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono block">ID: {u.id}</span>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-5 font-mono">
                          <span className="text-slate-650 dark:text-slate-400 text-xs">{u.email}</span>
                        </td>

                        <td className="py-4 px-5">
                          <select
                            value={u.role}
                            onChange={(e) => handleUpdateUserRole(u.id, e.target.value as any)}
                            className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 py-1.5 px-2.5 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            <option value="Citizen">Citizen</option>
                            <option value="Worker">field worker</option>
                            <option value="Admin">Admin</option>
                          </select>
                        </td>

                        <td className="py-4 px-5">
                          {u.role === "Citizen" || !u.role ? (
                            <div className="flex items-center gap-2.5">
                              <span className="font-black text-xs md:text-sm text-slate-805 dark:text-slate-200 font-mono">{u.points} pts</span>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  onClick={() => handleModifyPoints(u.id, 10)}
                                  className="w-6 h-6 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-600 border border-emerald-100 dark:border-emerald-900/40 hover:bg-emerald-100 font-black text-[10px] flex items-center justify-center transition cursor-pointer font-sans"
                                  title="Add 10 Points"
                                >
                                  +10
                                </button>
                                <button
                                  onClick={() => handleModifyPoints(u.id, -10)}
                                  className="w-6 h-6 rounded-md bg-red-50 dark:bg-red-950 text-red-650 border border-red-100 dark:border-red-900/40 hover:bg-red-100 font-black text-[10px] flex items-center justify-center transition cursor-pointer font-sans"
                                  title="Remove 10 Points"
                                >
                                  -10
                                </button>
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-455 font-bold italic">N/A (Staff)</span>
                          )}
                        </td>

                        <td className="py-4 px-5">
                          <div className="flex flex-wrap gap-1">
                            {u.badges && u.badges.length > 0 ? (
                              u.badges.map((b, idxBadge) => (
                                <span key={idxBadge} className="text-[9px] font-black uppercase bg-indigo-50 dark:bg-indigo-950/40 text-indigo-750 dark:text-indigo-400 py-0.5 px-2 rounded-md tracking-wider">
                                  🏆 {b}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] text-slate-455">No Medals</span>
                            )}
                          </div>
                        </td>

                        <td className="py-4 px-5 text-right">
                          <span className="text-[10px] uppercase font-bold text-emerald-500 font-mono bg-emerald-50 dark:bg-emerald-950/40 py-1 px-2.5 rounded-lg border border-emerald-200 dark:border-emerald-800/20">
                            ✓ Active Profile
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Admin Details Dialog */}
      <AnimatePresence>
        {selectedIssue && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-950 w-full max-w-2xl rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[90vh] flex flex-col">
              
              <div className="relative aspect-video w-full bg-slate-100 shrink-0">
                <img
                  src={selectedIssue.image}
                  alt={selectedIssue.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                <button
                  type="button"
                  onClick={() => setSelectedIssue(null)}
                  className="absolute top-4 right-4 bg-slate-900/70 text-white p-2 rounded-full hover:bg-slate-900 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs md:text-sm">
                
                <div className="flex justify-between items-center">
                  <span className={`text-[10px] font-extrabold uppercase py-1 px-2.5 rounded-full text-white ${
                    selectedIssue.status === "Resolved" ? "bg-emerald-600" :
                    selectedIssue.status === "In Progress" ? "bg-amber-500" :
                    selectedIssue.status === "Verified" ? "bg-indigo-600" : "bg-slate-400"
                  }`}>
                    {selectedIssue.status} State
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    Lodged: {new Date(selectedIssue.createdDate).toLocaleDateString()}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{selectedIssue.title}</h3>
                  <p className="text-xs text-slate-400">Reporter: {selectedIssue.userName} ({selectedIssue.userEmail})</p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-850 space-y-2">
                  <span className="font-extrabold text-[10px] text-indigo-600 dark:text-indigo-400 uppercase font-mono block">
                    AI Analysis Parameters
                  </span>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase">CATEGORY</span>
                      <span className="font-bold text-slate-700 dark:text-slate-200 block">{selectedIssue.aiCategory}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase">DEPARTMENT</span>
                      <span className="font-bold text-slate-700 dark:text-slate-200 block">{selectedIssue.aiDepartment}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase">PRIORITY</span>
                      <span className={`font-bold block ${selectedIssue.aiPriority === "High" ? "text-red-500" : "text-amber-500"}`}>{selectedIssue.aiPriority}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase">IMPACT SCORE</span>
                      <span className="font-bold text-indigo-700 dark:text-indigo-400 font-mono block">{selectedIssue.aiImpactScore} / 100</span>
                    </div>
                  </div>
                </div>

                {/* Assignment & Dispatch section */}
                <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <span className="font-extrabold text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-mono block">
                    Field Crew Worker Assignment
                  </span>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <div>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-350">Current Assignee:</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-bold">
                        {selectedIssue.assignedWorkerId ? `👷 ${selectedIssue.assignedWorkerName || "Crew Dispatch"}` : "⚠️ Unassigned - Needs Crew Dispatch"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={selectedIssue.assignedWorkerId || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          const workerMap: Record<string, string> = {
                            "worker-road": "Raj Kumar",
                            "worker-water": "Suresh Patel",
                            "worker-electrical": "Amit Sharma",
                            "worker-sanitation": "Vijay Singh",
                            "worker-publicworks": "Ramesh Chand",
                            "user-worker": "Dispatch Field Worker"
                          };
                          const workerName = workerMap[val] || (val ? "External Responder Squad" : "");
                          handleAssignWorker(selectedIssue.id, val, workerName);
                        }}
                        className="text-xs py-2 px-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-750 dark:text-slate-200 focus:outline-none rounded-xl font-bold cursor-pointer"
                      >
                        <option value="">-- Unassigned / Clear Crew --</option>
                        <option value="worker-road">Raj Kumar (Road Maintenance)</option>
                        <option value="worker-water">Suresh Patel (Water Supply)</option>
                        <option value="worker-electrical">Amit Sharma (Electrical Dept)</option>
                        <option value="worker-sanitation">Vijay Singh (Sanitation)</option>
                        <option value="worker-publicworks">Ramesh Chand (Public Works)</option>
                        <option value="user-worker">Dispatch Field Worker (Supervisor)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 p-4 rounded-xl">
                  {selectedIssue.description}
                </p>

                {/* Dispatch operations inside popup */}
                <div className="flex flex-col gap-3 pt-4 border-t border-slate-100 dark:border-slate-850">
                  <span className="font-bold text-xs text-slate-700 dark:text-slate-350">
                    Shift Administrative Dispatch State:
                  </span>
                  
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleUpdateStatus(selectedIssue.id, "Reported")}
                      className={`py-1.5 px-3 rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer border ${
                        selectedIssue.status === "Reported" ? "bg-slate-100 text-slate-700 border-slate-300" : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Reported
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedIssue.id, "Verified")}
                      className={`py-1.5 px-3 rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer border ${
                        selectedIssue.status === "Verified" ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Verified
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedIssue.id, "Assigned")}
                      className={`py-1.5 px-3 rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer border ${
                        selectedIssue.status === "Assigned" ? "bg-blue-50 border-blue-200 text-blue-700" : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Assigned
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedIssue.id, "In Progress")}
                      className={`py-1.5 px-3 rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer border ${
                        selectedIssue.status === "In Progress" ? "bg-amber-50 border-amber-200 text-amber-700" : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      In Progress
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedIssue.id, "Resolved")}
                      className={`py-1.5 px-3 rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer border ${
                        selectedIssue.status === "Resolved" ? "bg-emerald-55 border-emerald-200 text-emerald-700" : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Resolved
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
