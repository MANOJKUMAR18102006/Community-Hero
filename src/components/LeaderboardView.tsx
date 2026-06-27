import React, { useState, useEffect } from "react";
import { dbService } from "../lib/dbService";
import { UserProfile, Issue } from "../types";
import { Award, ShieldAlert, Trophy, Target, Sparkles, Star, Heart, Flame, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";

export default function LeaderboardView() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLeaderboard = async () => {
    try {
      const data = await dbService.getLeaderboard();
      // Only Citizens should appear in the Community Leaderboard
      const citizensOnly = data.filter((u) => u.role === "Citizen" || !u.role);
      setUsers(citizensOnly);

      const allIssues = await dbService.getIssues();
      setIssues(allIssues);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const getBadgeStyle = (badgeName: string) => {
    switch (badgeName) {
      case "Civic Champion":
        return "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm border border-purple-400";
      case "Community Hero":
        return "bg-amber-100 text-amber-800 dark:bg-amber-950/65 dark:text-amber-400 border border-amber-300 dark:border-amber-900/30";
      case "Local Guardian":
        return "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-350 border border-slate-300 dark:border-slate-800";
      case "Community Helper":
      default:
        return "bg-orange-50 text-orange-850 dark:bg-orange-950/30 dark:text-orange-400 border border-orange-200 dark:border-orange-900/10";
    }
  };

  const scoreRules = [
    { action: "Report A Hyperlocal Issue", points: "+10 Pts", desc: "Awarded automatically upon submitting a detailed citizen report analyzed by Gemini.", icon: Flame, color: "text-red-500 bg-red-50 dark:bg-red-950/40" },
    { action: "Verify An Active Issue", points: "+5 Pts", desc: "Verify coordinates or provide backing evidence on another citizen's filed incident.", icon: Target, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40" },
    { action: "Participate In Comment Thread", points: "+2 Pts", desc: "Add details, status hints, or general coordinate feedback to the issue stream.", icon: Heart, color: "text-rose-500 bg-rose-50 dark:bg-rose-950/40" }
  ];

  return (
    <div className="space-y-8" id="leaderboard-view">
      
      {/* Header section */}
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
          <Trophy className="w-8 h-8 text-amber-500 animate-bounce" style={{ animationDuration: "3s" }} />
          Community Hero Leaderboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Honoring local helpers and civic champions leading local hazard report coordinates in our municipal region.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Leaderboard list - takes 7 cols */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-sm overflow-hidden">
            <h3 className="font-extrabold text-[10px] text-slate-400 uppercase tracking-widest block mb-5 flex items-center gap-1.5 shrink-0">
              <Star className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: "12s" }} />
              Active Citizens Rank
            </h3>

            {/* Structured Table Headers */}
            <div className="hidden sm:grid grid-cols-12 gap-2 pb-3 mb-2 border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">
              <div className="col-span-1 text-center">Rank</div>
              <div className="col-span-4">Citizen Name</div>
              <div className="col-span-3">Badges</div>
              <div className="col-span-2 text-center">Total Reports</div>
              <div className="col-span-2 text-right">Points</div>
            </div>

            {loading ? (
              <p className="text-sm text-slate-400 italic py-4">Querying scores database...</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
                {users.map((profile, index) => {
                  const isTopRank = index < 3;
                  let rankBadge = `${index + 1}`;
                  if (index === 0) rankBadge = "🥇";
                  else if (index === 1) rankBadge = "🥈";
                  else if (index === 2) rankBadge = "🥉";

                  // Dynamic citizen reports count
                  const totalReports = issues.filter((i) => i.userId === profile.id).length;

                  return (
                    <div 
                      key={profile.id} 
                      className={`grid grid-cols-1 sm:grid-cols-12 gap-3 items-center py-4 px-2 hover:bg-slate-50/50 dark:hover:bg-slate-950/35 rounded-xl transition ${
                        isTopRank ? "bg-indigo-50/10 dark:bg-indigo-950/5 border-none my-1" : ""
                      }`}
                    >
                      {/* Rank */}
                      <div className="col-span-1 flex items-center justify-center">
                        <span className={`font-extrabold text-sm md:text-base ${
                          isTopRank ? "text-lg text-amber-500 font-black" : "text-slate-400 font-bold"
                        }`}>
                          {rankBadge}
                        </span>
                      </div>

                      {/* Citizen Name & Email */}
                      <div className="col-span-4 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-slate-800 dark:text-slate-205 text-sm md:text-base">
                            {profile.name}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 truncate">{profile.email}</span>
                      </div>

                      {/* Badge / Badges list */}
                      <div className="col-span-3 flex flex-wrap gap-1.5 items-center">
                        {profile.badges && profile.badges.length > 0 ? (
                          profile.badges.slice(0, 2).map((badge, bId) => (
                            <span 
                              key={bId} 
                              className={`text-[9px] font-extrabold uppercase py-0.5 px-2 rounded-full whitespace-nowrap ${getBadgeStyle(badge)}`}
                            >
                              {badge}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">No Badges Yet</span>
                        )}
                      </div>

                      {/* Total Reports */}
                      <div className="col-span-2 flex sm:justify-center items-center gap-1.5 sm:gap-0">
                        <span className="text-[10px] sm:hidden font-extrabold text-slate-400 uppercase tracking-wider">Reports:</span>
                        <span className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 text-xs font-black py-1 px-3 rounded-xl border border-slate-200/50 dark:border-slate-800">
                          {totalReports} Filed
                        </span>
                      </div>

                      {/* Points */}
                      <div className="col-span-2 flex sm:justify-end items-center gap-1.5 sm:gap-0">
                        <span className="text-[10px] sm:hidden font-extrabold text-slate-400 uppercase tracking-wider">Reputation:</span>
                        <div className="bg-emerald-50 dark:bg-emerald-950/20 py-1.5 px-3 rounded-xl border border-emerald-250 dark:border-emerald-900/40 whitespace-nowrap text-right h-fit shrink-0">
                          <span className="text-xs font-black text-emerald-550 dark:text-emerald-400 font-mono">
                            {profile.points} PTS
                          </span>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Gamification point details - takes 5 cols */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Rules list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
            <div>
              <h3 className="font-extrabold text-[10px] text-slate-400 uppercase tracking-widest block flex items-center gap-1.5 shrink-0">
                <Target className="w-5 h-5 text-emerald-500" />
                Citizen Reward Mechanics
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-xs mt-1 leading-relaxed font-sans">
                Earn reputation and rank high on the municipal roster by supporting city cleaning and reporting hazards.
              </p>
            </div>

            <div className="space-y-4 font-sans">
              {scoreRules.map((ele, id) => {
                const IconComp = ele.icon;
                const finalColor = id === 1 ? "text-emerald-500 bg-emerald-500/10 font-bold" : ele.color;
                return (
                  <div key={id} className="flex gap-4 p-4 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
                    <div className={`p-2.5 rounded-xl shrink-0 h-fit ${finalColor}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 w-full">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-xs md:text-sm">{ele.action}</span>
                        <span className="font-mono text-xs font-black text-emerald-500 shrink-0 pl-2">
                          {ele.points}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{ele.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Badge tier levels */}
          <div className="bg-gradient-to-br from-[#111827] to-slate-900 text-white rounded-3xl p-6 shadow-sm border border-gray-800 space-y-5">
            <div>
              <h3 className="font-extrabold text-xs uppercase tracking-widest block text-emerald-400">
                Honor Badge Tiers
              </h3>
              <p className="text-gray-300 text-xs mt-0.5 leading-relaxed">
                As your reputation points accumulate, automatic civic title badges unlock to match your level:
              </p>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="flex justify-between items-center bg-gray-800/20 border border-gray-800/40 p-2.5 px-3 rounded-xl">
                <span className="font-bold flex items-center gap-1.5 text-gray-200">
                  <Star className="w-3.5 h-3.5 text-orange-400" />
                  Community Helper
                </span>
                <span className="font-mono text-[9px] uppercase p-0.5 px-2 rounded-full bg-slate-850 border border-slate-750 text-slate-400">
                  Unlocks at 10 pts
                </span>
              </div>

              <div className="flex justify-between items-center bg-gray-800/20 border border-gray-800/40 p-2.5 px-3 rounded-xl">
                <span className="font-bold flex items-center gap-1.5 text-gray-200">
                  <ShieldAlert className="w-3.5 h-3.5 text-slate-350" />
                  Local Guardian
                </span>
                <span className="font-mono text-[9px] uppercase p-0.5 px-2 rounded-full bg-slate-850 border border-slate-750 text-slate-400">
                  Unlocks at 30 pts
                </span>
              </div>

              <div className="flex justify-between items-center bg-gray-800/20 border border-gray-800/40 p-2.5 px-3 rounded-xl">
                <span className="font-bold flex items-center gap-1.5 text-gray-200">
                  <Award className="w-3.5 h-3.5 text-amber-500" />
                  Community Hero
                </span>
                <span className="font-mono text-[9px] uppercase p-0.5 px-2 rounded-full bg-slate-850 border border-slate-750 text-slate-400">
                  Unlocks at 70 pts
                </span>
              </div>

              <div className="flex justify-between items-center bg-gray-800/20 border border-gray-800/40 p-2.5 px-3 rounded-xl border-emerald-500/35">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  Civic Champion
                </span>
                <span className="font-mono text-[9px] uppercase p-0.5 px-2 rounded-full bg-emerald-950/40 border border-emerald-900/60 text-emerald-400">
                  Unlocks at 120 pts
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
