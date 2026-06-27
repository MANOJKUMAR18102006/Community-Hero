import React from "react";
import { Issue } from "../types";
import { 
  Sparkles, 
  Bot, 
  ShieldCheck, 
  Wrench, 
  User, 
  Calendar, 
  AlertTriangle,
  Flame,
  Clock,
  MapPin
} from "lucide-react";
import { motion } from "motion/react";

interface AIAssignmentCardProps {
  issue: Issue;
  className?: string;
}

export default function AIAssignmentCard({ issue, className = "" }: AIAssignmentCardProps) {
  const getDepartmentIcon = (dept: string) => {
    switch (dept) {
      case "Road Maintenance":
        return <Wrench className="w-4.5 h-4.5 text-amber-500" />;
      case "Water Supply":
        return <Wrench className="w-4.5 h-4.5 text-blue-500" />;
      case "Sanitation":
        return <Wrench className="w-4.5 h-4.5 text-emerald-500" />;
      case "Electrical Department":
        return <Wrench className="w-4.5 h-4.5 text-indigo-500" />;
      default:
        return <Wrench className="w-4.5 h-4.5 text-slate-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-450 dark:bg-rose-950/20 dark:border-rose-900/40";
      case "Medium":
        return "text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-450 dark:bg-amber-950/20 dark:border-amber-900/40";
      default:
        return "text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-450 dark:bg-emerald-950/20 dark:border-emerald-900/40";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`bg-slate-900 dark:bg-slate-950 text-white rounded-3xl p-6 border border-slate-800 dark:border-indigo-950 overflow-hidden relative shadow-lg ${className}`}
      id={`ai-assignment-card-${issue.id}`}
    >
      {/* Dynamic scan line effect inside card */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-pulse pointer-events-none"></div>
      
      {/* Subtle background glow */}
      <div className="absolute -right-16 -top-16 w-36 h-36 bg-indigo-600/30 rounded-full blur-3xl pointer-events-none"></div>

      <div className="space-y-4.5 relative z-10 font-sans">
        
        {/* Card Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/15 rounded-xl border border-indigo-400/25">
              <Bot className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h4 className="text-sm font-black tracking-tight flex items-center gap-1.5">
                🤖 Gemini Assignment Engine
              </h4>
              <p className="text-[10px] opacity-60 font-mono">AUTONOMOUS WORKFLOW ROUTER v3.5</p>
            </div>
          </div>
          <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 py-0.5 px-2.5 rounded-full text-[10px] uppercase font-bold tracking-wider animate-pulse whitespace-nowrap shrink-0">
            <Sparkles className="w-3 h-3" /> Assigned
          </span>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-3.5 text-xs">
          
          {/* Category */}
          <div className="bg-white/5 border border-white/5 p-3 rounded-xl hover:bg-white/8">
            <span className="text-[10px] opacity-50 block uppercase tracking-wider font-semibold font-mono mb-0.5">Category</span>
            <span className="font-extrabold text-indigo-200 text-sm block">
              {issue.aiCategory}
            </span>
          </div>

          {/* Priority */}
          <div className="bg-white/5 border border-white/5 p-3 rounded-xl hover:bg-white/8">
            <span className="text-[10px] opacity-50 block uppercase tracking-wider font-semibold font-mono mb-0.5">Priority</span>
            <span className={`inline-flex items-center gap-1 font-extrabold text-sm ${
              issue.aiPriority === "High" ? "text-red-400 animate-pulse" : issue.aiPriority === "Medium" ? "text-amber-400" : "text-emerald-400"
            }`}>
              <Flame className="w-3.5 h-3.5" />
              {issue.aiPriority}
            </span>
          </div>

          {/* Department */}
          <div className="bg-white/5 border border-white/5 p-3 rounded-xl hover:bg-white/8 col-span-2">
            <span className="text-[10px] opacity-50 block uppercase tracking-wider font-semibold font-mono mb-0.5 font-sans">Department Agency</span>
            <div className="flex items-center gap-2">
              {getDepartmentIcon(issue.aiDepartment)}
              <span className="font-extrabold text-indigo-100 text-sm">
                {issue.aiDepartment}
              </span>
            </div>
          </div>

          {/* Assigned Worker */}
          <div className="bg-indigo-950/60 dark:bg-slate-900 border border-indigo-554/10 p-3.5 rounded-xl col-span-2 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] opacity-50 block uppercase tracking-wider font-semibold font-mono">Assigned Professional Worker</span>
              <span className="font-black text-white hover:text-emerald-400 transition text-sm flex items-center gap-1.5">
                <User className="w-4 h-4 text-emerald-400" />
                {issue.assignedWorkerName || "Expert Dispatch Assigned"}
              </span>
            </div>
            
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-4.5 h-4.5" />
            </div>
          </div>

          {/* Impact Score Wheel info */}
          <div className="bg-white/5 border border-white/5 p-3.5 rounded-xl col-span-2 flex items-center justify-between gap-3">
            <div className="space-y-0.5 flex-1">
              <span className="text-[10px] opacity-50 block uppercase tracking-wider font-semibold font-mono">Impact Urgency Score</span>
              <p className="text-lg font-black font-mono text-indigo-300">{issue.aiImpactScore} / 100</p>
              <p className="text-[10px] opacity-80 leading-relaxed font-sans max-w-xs mt-1">
                Evaluated by municipal hazard classification and descriptive citizen sentiment.
              </p>
              {issue.aiImpactReason && (
                <p className="text-[10px] text-indigo-200 leading-relaxed font-sans mt-2 border-t border-white/5 pt-1.5">
                  <span className="font-bold text-amber-400">Reasoning:</span> {issue.aiImpactReason}
                </p>
              )}
            </div>
            <div className="w-12 h-12 rounded-full border-4 border-indigo-900 flex items-center justify-center relative shrink-0">
              <div 
                className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent" 
                style={{ transform: `rotate(${(issue.aiImpactScore / 100) * 360}deg)` }}
              ></div>
              <span className="text-[10px] font-bold font-mono text-emerald-400">{issue.aiImpactScore}%</span>
            </div>
          </div>

          {/* Additional Log: Assignment Timestamp */}
          {issue.assignmentTimestamp && (
            <div className="col-span-2 pt-1 flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
              <Clock className="w-3.5 h-3.5" />
              <span>Assignment Action Logged: {new Date(issue.assignmentTimestamp).toLocaleString()}</span>
            </div>
          )}

        </div>

      </div>
    </motion.div>
  );
}
