import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { motion, AnimatePresence } from "motion/react";
import HomeView from "./components/HomeView";
import LoginView from "./components/LoginView";
import ReportIssueView from "./components/ReportIssueView";
import DashboardView from "./components/DashboardView";
import MapView from "./components/MapView";
import AIInsightsView from "./components/AIInsightsView";
import LeaderboardView from "./components/LeaderboardView";
import AdminPanelView from "./components/AdminPanelView";
import WorkerDashboardView from "./components/WorkerDashboardView";
import AIExplainabilityView from "./components/AIExplainabilityView";
import FloatingChatBot from "./components/FloatingChatBot";
import HackathonDemoConsole from "./components/HackathonDemoConsole";

// Lucide Icons
import { 
  Home, 
  MapPin, 
  FolderLock, 
  Sparkles, 
  Trophy, 
  Compass, 
  PlusCircle, 
  LayoutDashboard, 
  Menu, 
  X, 
  LogOut, 
  Moon, 
  Sun, 
  Award,
  ShieldCheck,
  Building2,
  Lock,
  Workflow
} from "lucide-react";

function formatFriendlyName(name: string, email: string): string {
  if (!name) return "Anonymous Citizen";
  if (name.includes("@")) {
    name = name.split("@")[0];
  }
  const emailLower = email?.toLowerCase();
  if (emailLower === "sarah.j@gmail.com") return "Sarah Jenkins";
  if (emailLower === "charles.h@gmail.com") return "Charles Henderson";
  if (emailLower === "clara.o@outlook.com") return "Clara Oswald";
  if (emailLower === "admin@communityhero.gov") return "Municipal Admin Officer";
  if (emailLower === "worker@communityhero.gov") return "Dispatch Field Worker";

  return name
    .split(/[\._\- ]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function RootContainer() {
  const { currentUser, logout } = useAuth();
  
  // Navigation active state
  const [activeTab, setActiveTab] = useState<string>("home");
  
  // Mobile drawer trigger
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Force logout on first mount so the login page comes first every time the application is opened
  useEffect(() => {
    logout();
  }, []);

  // Auto redirect on login state change to the custom Role-based Home page tab
  useEffect(() => {
    if (currentUser) {
      setActiveTab("home");
    }
  }, [currentUser]);

  // Dark mode trigger
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem("community_hero_dark_theme");
      return stored ? JSON.parse(stored) : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("community_hero_dark_theme", JSON.stringify(isDark));
    } catch (e) {
      console.warn(e);
    }
  }, [isDark]);

  const handleLogout = () => {
    logout();
    setActiveTab("home");
  };

  const navItems = [
    { id: "home", label: "Home", icon: Home, roles: ["Citizen", "Admin", "Worker", null] },
    { id: "citizen-dashboard", label: "Citizen Dashboard", icon: LayoutDashboard, roles: ["Citizen", null] },
    { id: "admin-dashboard", label: "Admin Dashboard", icon: ShieldCheck, roles: ["Admin"], authRequired: true },
    { id: "worker-dashboard", label: "Worker Dashboard", icon: LayoutDashboard, roles: ["Worker"], authRequired: true },
    { id: "map", label: "Map View", icon: Compass, roles: ["Citizen", "Admin", "Worker", null] },
    { id: "insights", label: "AI Insights", icon: Sparkles, roles: ["Citizen", "Admin", null] },
    { id: "explainability", label: "How AI Works", icon: Workflow, roles: ["Citizen", "Admin", "Worker", null] },
    { id: "leaderboard", label: "Leaderboard", icon: Trophy, roles: ["Citizen", "Admin", null] },
    { id: "report", label: "Report Issue", icon: PlusCircle, roles: ["Citizen"], authRequired: true }
  ];

  const visibleNavItems = navItems.filter(item => {
    if (!currentUser) {
      return item.roles.includes(null);
    }
    return item.roles.includes(currentUser.role);
  });

  const renderContent = () => {
    switch (activeTab) {
      case "home":
        return <HomeView setActiveTab={setActiveTab} />;
      case "login":
        return <LoginView setActiveTab={setActiveTab} />;
      case "dashboard":
      case "citizen-dashboard":
        return <DashboardView />;
      case "admin-dashboard":
        return <AdminPanelView />;
      case "worker-dashboard":
        return <WorkerDashboardView />;
      case "map":
        return <MapView />;
      case "insights":
        return <AIInsightsView />;
      case "explainability":
        return <AIExplainabilityView />;
      case "leaderboard":
        return <LeaderboardView />;
      case "report":
        return currentUser ? <ReportIssueView /> : <LoginView setActiveTab={setActiveTab} />;
      default:
        return <HomeView setActiveTab={setActiveTab} />;
    }
  };

  if (!currentUser) {
    return (
      <div className={`${isDark ? "dark" : ""} min-h-screen flex flex-col font-sans transition-colors duration-150`}>
        <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 min-h-screen flex flex-col">
          
          {/* Unauthenticated top header block */}
          <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0 px-4 md:px-6 h-16 flex items-center justify-between shadow-xs select-none">
            <div className="flex items-center gap-2.5">
              <div className="bg-emerald-500 rounded-xl p-2 text-white shadow-md shadow-emerald-500/20">
                <Building2 className="w-5 h-5" />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsDark(!isDark)}
                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
                title="Toggle Dark Mode"
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-650" />}
              </button>
            </div>
          </header>

          {/* Centralized login wrapper block */}
          <main className="flex-1 flex items-center justify-center p-4 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950">
            <LoginView setActiveTab={setActiveTab} />
          </main>

        </div>
      </div>
    );
  }

  return (
    <div className={`${isDark ? "dark" : ""} min-h-screen flex flex-col font-sans transition-colors duration-150`}>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 min-h-screen flex flex-col">
        
        {/* Top header region */}
        <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0 px-4 md:px-6 h-16 flex items-center justify-between shadow-xs select-none">
          <div className="flex items-center gap-3">
            {/* Mobile menu burger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-slate-400 hover:text-slate-200 p-1 rounded-lg"
              title="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* App Branding logo */}
            <div 
              onClick={() => setActiveTab("home")} 
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="bg-emerald-500 rounded-xl p-2 text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-all">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="font-sans font-black tracking-tight text-slate-900 dark:text-slate-100 text-sm md:text-base block leading-none">
                  Community Hero
                </span>
                <span className="text-[9px] text-emerald-500 dark:text-emerald-400 font-extrabold block uppercase font-mono tracking-widest leading-none mt-1">
                  AI Intelligence
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Gamification scoreboard pill */}
            {currentUser && currentUser.role === "Citizen" && (
              <div className="hidden sm:flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100/50 dark:border-indigo-900/30 py-1.5 px-3 rounded-2xl">
                <Award className="w-4 h-4 text-indigo-500 shrink-0 animate-pulse" />
                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 font-mono">
                  {currentUser.points} Pts
                </span>
                <div className="h-3.5 w-[1px] bg-slate-300 dark:bg-slate-800 mx-1"></div>
                <span className="text-[10px] text-indigo-700 dark:text-indigo-305 uppercase font-black tracking-wider text-indigo-850 dark:text-indigo-400 truncate max-w-[100px]">
                  {currentUser.badges[currentUser.badges.length - 1] || "Helper"}
                </span>
              </div>
            )}

            {/* Dark mode switcher */}
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
              title="Toggle Dark Mode"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-650" />}
            </button>

            {/* Profile region log-in and out */}
            {currentUser ? (
              <div className="flex items-center gap-3.5">
                <div className="text-right hidden md:block select-none leading-none">
                  <span className="font-extrabold text-sm text-slate-750 dark:text-slate-200 block">{formatFriendlyName(currentUser.name, currentUser.email)}</span>
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 tracking-widest mt-1 block">
                    {currentUser.role} Account
                  </span>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="bg-slate-100 dark:bg-slate-850 text-slate-500 dark:text-slate-400 hover:text-red-500 p-2.5 rounded-xl cursor-pointer transition flex items-center justify-center"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setActiveTab("login")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl text-xs sm:text-sm cursor-pointer shadow shadow-indigo-600/10 flex items-center gap-1.5 transition"
              >
                <span>Citizen Sign In</span>
              </button>
            )}

          </div>
        </header>

        {/* Outer Workspace */}
        <div className="flex-1 flex flex-col md:flex-row relative">
          
          {/* Navigation Sidebar Drawer */}
          {/* Desktop persistent */}
          <aside className="hidden md:flex flex-col w-64 bg-[#111827] border-r border-gray-800 shrink-0 p-4 justify-between h-[calc(100vh-4rem)] sticky top-16 select-none">
            <nav className="space-y-1.5 flex-1">
              {visibleNavItems.map((item) => {
                const IconComp = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center px-4 py-3 rounded-xl border transition-all cursor-pointer ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold"
                        : "text-gray-400 hover:text-gray-200 hover:bg-gray-850 border-transparent"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full mr-4 shrink-0 transition-colors ${isActive ? "bg-emerald-500" : "bg-gray-650"}`}></span>
                    <IconComp className="w-4 h-4 mr-2" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-gray-800">
              {currentUser ? (
                <div className="bg-gray-800/40 rounded-2xl p-4 border border-gray-800/80">
                  <p className="text-[9px] text-gray-400 uppercase tracking-widest font-semibold mb-1">
                    {currentUser.role === "Admin" ? "Municipal Staff" : currentUser.badges[currentUser.badges.length - 1] || "Community Helper"}
                  </p>
                  <p className="text-white font-bold text-sm truncate">{formatFriendlyName(currentUser.name, currentUser.email)}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="h-1.5 flex-1 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${Math.min(100, (currentUser.points / 120) * 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-mono font-bold shrink-0">{currentUser.points} pts</span>
                  </div>
                </div>
              ) : (
                <div 
                  onClick={() => setActiveTab("login")}
                  className="bg-gray-850/50 hover:bg-gray-800/50 rounded-2xl p-4 border border-gray-850 text-center cursor-pointer transition-all"
                >
                  <p className="text-[10px] text-emerald-400 uppercase tracking-wider font-extrabold mb-1">Anonymous Citizen</p>
                  <p className="text-[11px] text-gray-400 mt-1">Sign in to report hazards & earn badges!</p>
                </div>
              )}
            </div>
          </aside>

          {/* Mobile Overlay Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <div className="fixed inset-0 z-40 md:hidden flex select-none">
                {/* Backdrop overlay */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 bg-black"
                />

                {/* Drawer panel */}
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "tween", duration: 0.2 }}
                  className="bg-white dark:bg-slate-900 w-64 h-full relative z-10 p-5 space-y-4 flex flex-col justify-between border-r border-slate-800"
                >
                  <div className="space-y-6">
                    {/* Brand header */}
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm block tracking-tight uppercase text-indigo-500 font-mono">
                        🧭 Navigation
                      </span>
                      <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded text-slate-400 hover:text-white">
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Navigation items */}
                    <div className="space-y-1">
                      {visibleNavItems.map((item) => {
                        const IconComp = item.icon;
                        const isActive = activeTab === item.id;

                        return (
                          <button
                            key={item.id}
                            onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer ${
                              isActive
                                ? "bg-slate-100 dark:bg-slate-850 text-indigo-650 dark:text-indigo-400 font-extrabold"
                                : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                            }`}
                          >
                            <IconComp className="w-4 h-4" />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {currentUser && (
                    <button
                      onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-red-500 hover:bg-slate-100 rounded-xl text-xs font-bold transition"
                    >
                      <LogOut className="w-4.5 h-4.5" />
                      <span>Log Out Session</span>
                    </button>
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Active view area */}
          <main className="flex-1 p-4 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950 bg-dot-pattern dark:bg-dot-pattern-dark">
            {renderContent()}
          </main>

        </div>

        {/* Floating AI Assistant & Demo Sandbox overlays */}
        <FloatingChatBot />
        <HackathonDemoConsole onRefreshData={() => { window.location.reload(); }} />

      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RootContainer />
    </AuthProvider>
  );
}
