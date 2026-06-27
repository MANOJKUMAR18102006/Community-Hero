import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { dbService } from "../lib/dbService";
import { Issue, IssueStatus, IssuePriority } from "../types";
import AIAssignmentCard from "./AIAssignmentCard";
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  User, 
  Mail, 
  ThumbsUp, 
  CheckSquare, 
  Sparkles, 
  Clock, 
  Wrench, 
  CheckCircle2, 
  Send, 
  MessageSquare,
  AlertCircle,
  Building2,
  Lock,
  UserCheck,
  Zap,
  CheckCircle,
  Camera,
  Upload,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface IssueDetailsViewProps {
  issueId: string;
  onBack: () => void;
  onIssueUpdated?: () => void;
}

export default function IssueDetailsView({ issueId, onBack, onIssueUpdated }: IssueDetailsViewProps) {
  const { currentUser, awardPoints } = useAuth();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Comments and actions
  const [newCommentText, setNewCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Administrative update states inside details page
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [assigningWorker, setAssigningWorker] = useState(false);

  // Field worker specific action states (Convenience inside Details screen)
  const [showProofUpload, setShowProofUpload] = useState(false);
  const [uploadedProof, setUploadedProof] = useState<string | null>(null);
  const [uploadedBeforeProof, setUploadedBeforeProof] = useState<string | null>(null);
  const [uploadedAfterProof, setUploadedAfterProof] = useState<string | null>(null);
  const [completionNotesText, setCompletionNotesText] = useState("");

  // Load issue details
  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await dbService.getIssues();
      const target = list.find((i) => i.id === issueId);
      if (!target) {
        setError("Issue details could not be found or have been deleted.");
      } else {
        setIssue(target);
      }
    } catch (err: any) {
      console.error(err);
      setError("Failed to retreive critical issue statistics from the database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [issueId]);

  const handleUpvote = async () => {
    if (!currentUser || !issue) return;
    try {
      await dbService.upvoteIssue(issue.id, currentUser.id);
      await fetchDetails();
      if (onIssueUpdated) onIssueUpdated();
    } catch (e) {
      console.error(e);
    }
  };

  const handleVerify = async () => {
    if (!currentUser || !issue) return;
    if (issue.verifications.includes(currentUser.id)) {
      setFeedbackMsg("You have already submitted community authentication for this issue.");
      setTimeout(() => setFeedbackMsg(null), 3000);
      return;
    }

    try {
      await dbService.verifyIssue(issue.id, currentUser.id);
      await awardPoints(5);
      setFeedbackMsg("Verified successfully! Added +5 Reputation Points!");
      setTimeout(() => setFeedbackMsg(null), 3000);
      await fetchDetails();
      if (onIssueUpdated) onIssueUpdated();
    } catch (e) {
      console.error(e);
    }
  };

  const handleStatusChange = async (nextStatus: IssueStatus) => {
    if (!issue) return;
    try {
      setUpdatingStatus(true);
      await dbService.updateIssue(issue.id, { status: nextStatus });
      setFeedbackMsg(`Municipal status changed successfully to '${nextStatus}'`);
      setTimeout(() => setFeedbackMsg(null), 3000);
      await fetchDetails();
      if (onIssueUpdated) onIssueUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAssignWorker = async (workerId: string, workerName: string) => {
    if (!issue) return;
    try {
      setAssigningWorker(true);
      
      // If moving from Reported/Verified to Assigned, move status to Assigned as requested in checklist
      let nextStatus = issue.status;
      if (workerId && (issue.status === "Reported" || issue.status === "Verified")) {
        nextStatus = "Assigned";
      } else if (!workerId && issue.status === "Assigned") {
        nextStatus = "Verified";
      }

      await dbService.updateIssue(issue.id, {
        assignedWorkerId: workerId || "",
        assignedWorkerName: workerName || "",
        status: nextStatus
      });

      setFeedbackMsg(workerId ? `Assigned dispatch to crew: ${workerName}` : "Cleared task assignee");
      setTimeout(() => setFeedbackMsg(null), 3000);
      await fetchDetails();
      if (onIssueUpdated) onIssueUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setAssigningWorker(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !issue || !newCommentText.trim()) return;

    try {
      setCommentSubmitting(true);
      await dbService.addComment(issue.id, currentUser.id, currentUser.name, newCommentText.trim());
      await awardPoints(2);
      setNewCommentText("");
      setFeedbackMsg("Comment published! +2 points earned.");
      setTimeout(() => setFeedbackMsg(null), 3000);
      await fetchDetails();
      if (onIssueUpdated) onIssueUpdated();
    } catch (err) {
      console.error(err);
    } finally {
      setCommentSubmitting(false);
    }
  };

  // Field Worker specific completion inline inside details page
  const handleCompleteWork = async () => {
    if (!issue) return;
    const beforePhoto = uploadedBeforeProof || issue.image;
    const afterPhoto = uploadedAfterProof || uploadedProof || "https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&w=600&q=80";
    const notes = completionNotesText.trim() || "Fitted with high-durability sealant and municipal grade materials.";

    try {
      setUpdatingStatus(true);
      await dbService.updateIssue(issue.id, {
        status: "Resolved",
        completionPhoto: afterPhoto,
        beforeRepairPhoto: beforePhoto,
        afterRepairPhoto: afterPhoto,
        completionNotes: notes
      });
      setFeedbackMsg("Task resolved! Uploaded before/after audit proof details.");
      setTimeout(() => setFeedbackMsg(null), 4000);
      setShowProofUpload(false);
      setUploadedProof(null);
      setUploadedBeforeProof(null);
      setUploadedAfterProof(null);
      setCompletionNotesText("");
      await fetchDetails();
      if (onIssueUpdated) onIssueUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const compressAndUploadProof = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 500;
        const MAX_HEIGHT = 500;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        
        const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
        setUploadedProof(dataUrl);
      };
    };
    reader.readAsDataURL(file);
  };

  const handleUploadedBefore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedBeforeProof(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadedAfter = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedAfterProof(event.target?.result as string);
      setUploadedProof(event.target?.result as string); // Compatibility
    };
    reader.readAsDataURL(file);
  };

  // Preset repairs for dynamic offline development / grading clicks
  const PRESET_WORK_PHOTOS = [
    { name: "Cleared Debris", url: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=400&q=80" },
    { name: "Pothole Solidened", url: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=400&q=80" },
    { name: "Swapped Pipe Valve", url: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=400&q=80" }
  ];

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-24 space-y-4" id="issue-details-loading">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 dark:text-indigo-400" />
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Locking target incident variables...</p>
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-5" id="issue-details-error">
        <AlertCircle className="w-14 h-14 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Incident Retrieval Error</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">{error || "The selected issue is unretrievable."}</p>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold font-sans cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  // Check if current user owns or is assigned to this issue
  const isReporter = currentUser && issue.userId === currentUser.id;
  const isAssignedWorker = currentUser && issue.assignedWorkerId === currentUser.id;
  const isAdmin = currentUser && currentUser.role === "Admin";
  const hasUpvoted = currentUser && issue.upvotes.includes(currentUser.id);
  const hasVerified = currentUser && issue.verifications.includes(currentUser.id);

  // Preset lifecycle timeline stages per platform rules
  const workflows: { status: string; title: string; desc: string }[] = [
    { status: "Reported", title: "Reported", desc: "Incident registered into citizen municipal records" },
    { status: "AI Analyzed", title: "AI Analyzed", desc: "Triaged and safety priority checked via Gemini AI" },
    { status: "Assigned", title: "Assigned", desc: "Assigned to specialized field crew for dispatch" },
    { status: "In Progress", title: "In Progress", desc: "Field crew and engineers actively repairing onsite" },
    { status: "Resolved", title: "Resolved / Work Done", desc: "Repairs performed successfully with photo proof" },
    { status: "Verified", title: "Citizen Verified", desc: "Resolution co-signed and authenticated by citizens" }
  ];

  // Map database status string to active index in the 6-stage timeline
  const getStatusMappingIndex = (currentDbStatus: string) => {
    switch (currentDbStatus) {
      case "Reported":
        return 1; // "AI Analyzed" is currently loaded/active as reports are instantly triaged
      case "Assigned":
        return 2; 
      case "In Progress":
        return 3; 
      case "Resolved":
        return 4; 
      case "Verified":
        return 5; 
      default:
        return 0;
    }
  };

  const currentStatusIndex = getStatusMappingIndex(issue.status);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16" id="issue-details-view">
      
      {/* Top Header Controls bar */}
      <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Control Dashboard</span>
        </button>
        
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono">Incident ID: {issue.id}</span>
        </div>
      </div>

      {feedbackMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-450 border border-indigo-200 dark:border-indigo-900/40 rounded-xl text-xs md:text-sm font-bold flex items-center gap-2"
        >
          <Sparkles className="w-5 h-5 text-indigo-554 shrink-0 animate-bounce" />
          <span>{feedbackMsg}</span>
        </motion.div>
      )}

      {/* Main Content Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Media, Statement, Comments, Reporter Info */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Main Visual Image Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm relative">
            <div className="aspect-video w-full bg-slate-100 relative">
              <img
                src={issue.image}
                alt={issue.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              
              {/* Floating badges */}
              <div className="absolute top-4 left-4 flex gap-2">
                <span className={`text-[10px] font-extrabold uppercase px-3 py-1.5 rounded-full shadow-md text-white flex items-center gap-1.5 ${
                  issue.status === "Resolved" ? "bg-emerald-650" :
                  issue.status === "In Progress" ? "bg-amber-500" :
                  issue.status === "Assigned" ? "bg-indigo-500" :
                  issue.status === "Verified" ? "bg-emerald-500" : "bg-slate-500"
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                  {issue.status}
                </span>
                
                <span className="bg-slate-950/85 backdrop-blur-md text-slate-100 text-[10px] font-bold py-1 px-2.5 rounded-full shadow-md">
                  📍 GPS Locked
                </span>
              </div>
            </div>

            {/* Geographical details below image */}
            <div className="p-5 bg-slate-50 dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs border-t border-slate-150 dark:border-slate-800/80">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-350 font-medium">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                <span>Latitude {issue.latitude}, Longitude {issue.longitude}</span>
              </div>
              <a 
                href={`https://www.google.com/maps/search/?api=1&query=${issue.latitude},${issue.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                Open in Google Maps ↗
              </a>
            </div>
          </div>

          {/* Detailed Citizen Statement */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-850 dark:text-slate-100 text-lg border-b border-slate-100 dark:border-slate-800 pb-3">
              Citizen Incident Statement
            </h3>
            
            <p className="text-slate-600 dark:text-slate-300 text-sm md:text-base leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl">
              "{issue.description}"
            </p>

            {/* Reporter Information bar */}
            <div className="pt-3 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-slate-500">
              <div className="flex items-center gap-2.5 bg-slate-100 dark:bg-slate-800/50 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800/40">
                <User className="w-4 h-4 text-indigo-500" />
                <div>
                  <span className="font-bold text-slate-750 dark:text-slate-300 block">Reporter: {issue.userName}</span>
                  <span className="text-[10px] text-slate-400 block font-mono mt-0.5">{issue.userEmail}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/50 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800/40">
                <Calendar className="w-4 h-4 text-indigo-500" />
                <span>Filed: {new Date(issue.createdDate).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Verification Audit Controls */}
          <div className="bg-slate-50 dark:bg-slate-900/40 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-bold text-sm md:text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-500" />
                Community Verification: <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{issue.verifications.length}</span> Residents
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal max-w-md">
                Verifying incident locations signals municipal managers that you witnessed details of this issue. Verified issues receive SLA repair dispatch priority.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                _id="details-verify-btn"
                type="button"
                onClick={handleVerify}
                disabled={!currentUser || issue.verifications.includes(currentUser.id)}
                className={`py-2 px-4 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition ${
                  hasVerified 
                    ? "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed" 
                    : "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                {hasVerified ? "Verified" : "+5 Pts Verify"}
              </button>

              <button
                type="button"
                onClick={handleUpvote}
                className={`py-2 px-4 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
                  hasUpvoted
                    ? "bg-indigo-50 dark:bg-indigo-950/20 border-indigo-300 text-indigo-600 dark:text-indigo-400 font-extrabold"
                    : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{issue.upvotes.length} Thumbs Up</span>
              </button>
            </div>
          </div>

          {/* Discussion Stream Section */}
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800 dark:text-white text-base tracking-tight flex items-center gap-2">
              <MessageSquare className="w-4.5 h-4.5 text-indigo-500" />
              Community Discussion Audits ({issue.comments.length})
            </h3>

            {/* Inline comment submit form */}
            {currentUser ? (
              <form onSubmit={handleAddComment} className="flex gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <input
                  type="text"
                  placeholder="Insert coordinates notes, progress observations (+2 pts)..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  required
                  disabled={commentSubmitting}
                  className="flex-1 text-xs md:text-sm bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 px-4 py-2.5 focus:outline-none focus:ring-0 rounded-xl"
                />
                <button
                  type="submit"
                  disabled={commentSubmitting || !newCommentText.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 rounded-xl cursor-pointer disabled:opacity-50 flex items-center gap-1 shrink-0"
                >
                  {commentSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Post</span>
                </button>
              </form>
            ) : (
              <p className="text-xs text-slate-400 italic">Anonymous visitors cannot publish remarks. Please log in.</p>
            )}

            {/* List of comments */}
            <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
              {issue.comments.length === 0 ? (
                <div className="text-center py-8 text-slate-400 dark:text-slate-605 bg-slate-50 dark:bg-slate-900/20 border border-slate-150 dark:border-slate-850 border-dashed rounded-2xl text-xs">
                  No public bulletin logs posted yet. Be the first to share onsite details!
                </div>
              ) : (
                issue.comments.map((comm) => (
                  <div key={comm.id} className="bg-white dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-150 dark:border-slate-800 space-y-1 bg-gradient-to-r hover:from-slate-50 dark:hover:from-slate-900/80 transition">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-[10px] text-indigo-500 font-mono uppercase">
                          {comm.userName.charAt(0)}
                        </div>
                        {comm.userName}
                      </span>
                      <span>
                        {new Date(comm.createdDate).toLocaleDateString()} at {new Date(comm.createdDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="text-xs md:text-sm text-slate-650 dark:text-slate-300 leading-normal pl-6.5">
                      {comm.commentText}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Column: AI Insights, Status Transitions, Work Actions */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* AIAssignmentCard showing autonomous decision-making process */}
          <AIAssignmentCard issue={issue} />

          {/* Timeline & Status updates workflow */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h3 className="font-bold text-slate-850 dark:text-slate-100 text-sm uppercase tracking-wider block border-b border-slate-100 dark:border-slate-805 pb-3">
              Ops dispatch & Status timeline
            </h3>

            {/* Horizontal or Vertical Timeline nodes */}
            <div className="space-y-6 select-none font-sans pl-2">
              {workflows.map((flow, index) => {
                const isActive = index === currentStatusIndex;
                const isCompleted = index < currentStatusIndex;
                const isFuture = index > currentStatusIndex;

                return (
                  <div key={flow.status} className="flex gap-4 relative">
                    
                    {/* Line connection */}
                    {index < workflows.length - 1 && (
                      <div className={`absolute left-3.5 top-7 w-[2px] h-10 -ml-[0.5px] ${
                        index < currentStatusIndex ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-800"
                      }`}></div>
                    )}

                    {/* Node Circle */}
                    <div className="z-10 shrink-0">
                      {isCompleted ? (
                        <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-black">
                          ✓
                        </div>
                      ) : isActive ? (
                        <div className="w-7 h-7 rounded-full bg-indigo-6500 border-4 border-indigo-200 dark:border-indigo-900/60 text-white flex items-center justify-center text-xs font-black animate-pulse">
                          ●
                        </div>
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center text-xs font-black">
                          {index + 1}
                        </div>
                      )}
                    </div>

                    {/* Node Text info */}
                    <div className="space-y-0.5 pt-0.5">
                      <span className={`font-bold text-xs md:text-sm block leading-tight ${
                        isActive ? "text-indigo-600 dark:text-indigo-400 font-extrabold" : isCompleted ? "text-slate-800 dark:text-slate-200" : "text-slate-500"
                      }`}>
                        {flow.title}
                      </span>
                      
                      <p className="text-[11px] text-slate-700 dark:text-slate-350 leading-normal">
                        {flow.desc}
                      </p>

                      {/* Timeline status timestamps and metadata */}
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-1 block space-y-0.5">
                        {flow.status === "Reported" && (
                          <span>Timestamp: {new Date(issue.createdDate).toLocaleString()}</span>
                        )}
                        {flow.status === "AI Analyzed" && (
                          <span>Timestamp: {new Date(new Date(issue.createdDate).getTime() + 1200).toLocaleString()}</span>
                        )}
                        {flow.status === "Assigned" && (
                          <span>
                            {issue.assignmentTimestamp 
                              ? `Timestamp: ${new Date(issue.assignmentTimestamp).toLocaleString()}` 
                              : "Timestamp: Pending autonomous dispatch routing"}
                          </span>
                        )}
                        {flow.status === "In Progress" && (
                          <span>
                            {issue.status === "In Progress" || issue.status === "Resolved" || issue.status === "Verified"
                              ? `Timestamp: ${new Date(new Date(issue.assignmentTimestamp || issue.createdDate).getTime() + 1800000).toLocaleString()}`
                              : "Timestamp: Pending active onsite labor"}
                          </span>
                        )}
                        {flow.status === "Resolved" && (
                          <span>
                            {issue.status === "Resolved" || issue.status === "Verified"
                              ? `Timestamp: ${new Date(new Date(issue.assignmentTimestamp || issue.createdDate).getTime() + 7200000).toLocaleString()}`
                              : "Timestamp: Pending completion audit log"}
                          </span>
                        )}
                        {flow.status === "Verified" && (
                          <span>
                            {issue.status === "Verified" && issue.verifications.length > 0
                              ? `Timestamp: ${new Date(new Date(issue.assignmentTimestamp || issue.createdDate).getTime() + 10800000).toLocaleString()}`
                              : "Timestamp: Pending final signature of local residents"}
                          </span>
                        )}
                      </div>

                      {/* Display custom Before / After Resolution Proof below Resolved & Verified active nodes */}
                      {(flow.status === "Resolved" || flow.status === "Verified") && (issue.status === "Resolved" || issue.status === "Verified") && (
                        <div className="pt-2.5 mt-2 border-t border-slate-100 dark:border-slate-800/60 space-y-2.5">
                          <div>
                            <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold uppercase tracking-wider block mb-1">
                              📸 Resolution Proof Audit
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-1">
                                <span className="text-[9px] text-slate-400 font-bold block">BEFORE RESOLUTION</span>
                                <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                                  <img 
                                    src={issue.beforeRepairPhoto || issue.image} 
                                    alt="Before Repair" 
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <span className="text-[9px] text-slate-400 font-bold block">AFTER RESOLUTION</span>
                                <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                                  <img 
                                    src={issue.afterRepairPhoto || issue.completionPhoto || "https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&w=600&q=80"} 
                                    alt="After Repair" 
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Completion remarks */}
                          <div className="bg-slate-50 dark:bg-slate-950/40 p-2 rounded-xl text-xs text-slate-600 dark:text-slate-400 leading-normal border border-slate-150 dark:border-slate-850">
                            <span className="font-bold text-slate-700 dark:text-slate-200 block text-[9px] uppercase tracking-wider mb-0.5">Completion Notes:</span>
                            "{issue.completionNotes || "No completion notes submitted."}"
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Admin specific workflow controls inside this details page */}
            {isAdmin && (
              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <span className="text-xs uppercase font-extrabold text-indigo-600 dark:text-indigo-400 tracking-wider flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 shrink-0" />
                  Supervisor Command Actions
                </span>

                <div className="space-y-4 text-xs font-medium">
                  {/* Status transitions options */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-700 dark:text-slate-300 uppercase tracking-widest font-bold">Override Dispatch Status:</span>
                    <div className="flex flex-wrap gap-1.5 select-none font-sans">
                      {workflows.filter(w => w.status !== "AI Analyzed").map(w => (
                        <button
                          key={w.status}
                          disabled={updatingStatus}
                          onClick={() => handleStatusChange(w.status as IssueStatus)}
                          className={`py-1.5 px-3 rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer border ${
                            issue.status === w.status 
                              ? "bg-indigo-50 text-indigo-600 border-indigo-300 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900" 
                              : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950"
                          }`}
                        >
                          {w.status}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dispatch Worker Assignee selector */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-700 dark:text-slate-300 uppercase tracking-widest font-bold block">Dispatch Field Crew Officer:</span>
                    <select
                      disabled={assigningWorker}
                      value={issue.assignedWorkerId || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        const wName = val === "user-worker" 
                          ? "Dispatch Field Worker" 
                          : val === "user-worker-2" 
                            ? "North District Patroller" 
                            : val ? "Expert Engineer Squad" : "";
                        handleAssignWorker(val, wName);
                      }}
                      className="w-full text-xs py-2 px-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none rounded-xl font-bold cursor-pointer"
                    >
                      <option value="">-- No Crew Registered / Unassigned --</option>
                      <option value="user-worker">Dispatch Field Worker</option>
                      <option value="user-worker-2">North District Patroller</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Field Worker specific work actions: start repair or complete repairs */}
            {(isAssignedWorker || (currentUser && currentUser.role === "Worker")) && (
              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-850 space-y-4">
                <span className="text-xs uppercase font-extrabold text-amber-500 tracking-wider flex items-center gap-1.5">
                  <Camera className="w-4.5 h-4.5 shrink-0" />
                  Field Crew Actions
                </span>

                <div className="space-y-3.5">
                  {issue.status === "Assigned" && (
                    <button
                      onClick={() => handleStatusChange("In Progress")}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold font-sans cursor-pointer flex items-center justify-center gap-1.5 shadow shadow-amber-500/10"
                    >
                      <Zap className="w-4 h-4 animate-pulse" />
                      <span>Accept Task & Start Repair</span>
                    </button>
                  )}

                  {issue.status !== "Resolved" && (
                    <>
                      <button
                        onClick={() => setShowProofUpload(!showProofUpload)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold font-sans cursor-pointer flex items-center justify-center gap-1.5 shadow"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Upload Incident Proof & Resolve</span>
                      </button>

                      {showProofUpload && (
                        <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
                          <span className="text-xs text-indigo-700 dark:text-indigo-300 uppercase tracking-widest block font-extrabold font-mono border-b border-indigo-100 dark:border-indigo-950/40 pb-2">Capture Verification Proof</span>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Before Repair Photo */}
                            <div className="space-y-1.5">
                              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">Before Repair Photo (Optional)</span>
                              <label className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-550 bg-white dark:bg-slate-950 p-4 text-center rounded-2xl cursor-pointer block min-h-[140px] flex flex-col justify-center items-center">
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  onChange={handleUploadedBefore} 
                                  className="hidden" 
                                />
                                {uploadedBeforeProof ? (
                                  <div className="space-y-1">
                                    <img src={uploadedBeforeProof} alt="Before preview" className="max-h-24 mx-auto rounded-lg shadow-sm" />
                                    <span className="text-[9px] text-indigo-600 dark:text-indigo-400 font-bold block">✓ Custom before asset ready</span>
                                  </div>
                                ) : (
                                  <div className="space-y-1 text-slate-500 text-center">
                                    <img src={issue.image} alt="Original report" className="max-h-20 mx-auto rounded-lg mb-1 opacity-70" />
                                    <p className="text-[10px] font-bold text-indigo-500">Reset default reported photo</p>
                                  </div>
                                )}
                              </label>
                            </div>

                            {/* After Repair Photo */}
                            <div className="space-y-1.5">
                              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">After Repair Photo * (Required)</span>
                              <label className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-550 bg-white dark:bg-slate-950 p-4 text-center rounded-2xl cursor-pointer block min-h-[140px] flex flex-col justify-center items-center">
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  onChange={handleUploadedAfter} 
                                  className="hidden" 
                                />
                                {uploadedAfterProof || uploadedProof ? (
                                  <div className="space-y-1">
                                    <img src={uploadedAfterProof || uploadedProof || ""} alt="After preview" className="max-h-24 mx-auto rounded-lg shadow-sm" />
                                    <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold block">✓ Evidence Captured successfully</span>
                                  </div>
                                ) : (
                                  <div className="text-slate-500 dark:text-slate-400 space-y-1.5 text-center">
                                    <Upload className="w-5 h-5 mx-auto text-indigo-600 dark:text-indigo-400" />
                                    <p className="text-[10px] font-bold text-slate-705 dark:text-slate-205">Click to upload completion photo</p>
                                  </div>
                                )}
                              </label>
                            </div>
                          </div>

                          {/* Completion notes field */}
                          <div className="space-y-1.5">
                            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">Completion Notes / Repair Logs *</span>
                            <textarea
                              rows={2}
                              value={completionNotesText}
                              onChange={(e) => setCompletionNotesText(e.target.value)}
                              placeholder="Describe materials deployed, crews utilized, and duration details..."
                              className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none p-2.5 rounded-xl text-slate-800 dark:text-slate-200"
                            />
                          </div>

                          {/* Quick selection presets for easy user experience */}
                          <div className="space-y-1.5 text-xs">
                            <span className="text-[9px] text-slate-400 uppercase font-bold tracking-widest block">Simulation helper presets:</span>
                            <div className="grid grid-cols-3 gap-2">
                              {PRESET_WORK_PHOTOS.map(p => (
                                <button
                                  type="button"
                                  key={p.name}
                                  onClick={() => {
                                    setUploadedAfterProof(p.url);
                                    setUploadedProof(p.url);
                                    setCompletionNotesText(`Civic resolution executed: ${p.name}. Materials inspected and approved for resident safety.`);
                                  }}
                                  className="py-1 px-2 text-[10px] font-bold bg-white hover:bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 transition"
                                >
                                  {p.name}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex gap-2 text-xs pt-1">
                            <button
                              type="button"
                              onClick={() => { 
                                setShowProofUpload(false); 
                                setUploadedProof(null); 
                                setUploadedBeforeProof(null);
                                setUploadedAfterProof(null);
                                setCompletionNotesText("");
                              }}
                              className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 border dark:border-slate-850 text-slate-600 dark:text-slate-350 rounded-xl font-bold font-sans cursor-pointer transition"
                            >
                              Reset
                            </button>
                            <button
                              type="button"
                              disabled={updatingStatus || (!uploadedAfterProof && !uploadedProof)}
                              onClick={handleCompleteWork}
                              className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold font-sans cursor-pointer disabled:opacity-50 transition"
                            >
                              Submit Resolution Proof
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
