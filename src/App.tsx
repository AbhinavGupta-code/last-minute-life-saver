import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertTriangle,
  Cpu,
  Clock,
  Compass,
  TrendingUp,
  Zap,
  CheckSquare,
  Square,
  Trash2,
  Play,
  RotateCcw,
  Send,
  Calendar,
  Activity,
  Plus,
} from "lucide-react";
import { Goal, Task, RiskAnalysis, RecoveryPlan, CoachMessage, DashboardData, AIDecisionReport } from "./types";

export default function App() {
  // Application states
  const [data, setData] = useState<DashboardData>({
    goals: [],
    tasks: [],
    riskAnalyses: [],
    recoveryPlans: [],
    coachMessages: [],
    demoStep: 1,
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New Goal Input States
  const [newGoalTitle, setNewGoalTitle] = useState<string>("");
  const [newGoalDeadline, setNewGoalDeadline] = useState<string>("2026-07-02T23:59:00");
  const [newGoalPriority, setNewGoalPriority] = useState<"HIGH" | "MEDIUM" | "LOW">("HIGH");
  const [newGoalCapacity, setNewGoalCapacity] = useState<number>(4);

  // New Task Input States (for custom tasks)
  const [selectedGoalId, setSelectedGoalId] = useState<string>("");
  const [newTaskTitle, setNewTaskTitle] = useState<string>("");
  const [newTaskDuration, setNewTaskDuration] = useState<number>(2);
  const [newTaskPriorityScore, setNewTaskPriorityScore] = useState<number>(50);

  // Coach terminal custom query state
  const [coachQuery, setCoachQuery] = useState<string>("");
  const [sendingCoachQuery, setSendingCoachQuery] = useState<boolean>(false);

  // AI Decision Auditor State (Judge Mode)
  const [decisionReport, setDecisionReport] = useState<AIDecisionReport | null>(null);
  const [showDecisionReport, setShowDecisionReport] = useState<boolean>(false);
  const [loadingReport, setLoadingReport] = useState<boolean>(false);

  // UI state
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const coachEndRef = useRef<HTMLDivElement>(null);

  // Load Dashboard Data on start
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/dashboard");
      const json = await res.json();
      setData(json);
      if (json.goals.length > 0 && !selectedGoalId) {
        setSelectedGoalId(json.goals[0].id);
      }
      setErrorMsg(null);
    } catch (e: any) {
      setErrorMsg("CRITICAL INTERFACE COMMUNICATOR OFFLINE. BACKEND DISCONNECTED.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchDecisionReport = async (goalId: string) => {
    if (!goalId) return;
    try {
      setLoadingReport(true);
      const res = await fetch(`/api/goals/${goalId}/decision-report`);
      if (res.ok) {
        const report = await res.json();
        setDecisionReport(report);
      }
    } catch (e) {
      console.error("Failed to load decision report", e);
    } finally {
      setLoadingReport(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    // System clock count
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch decision report when selected goal or data changes
  useEffect(() => {
    const activeId = selectedGoalId || (data.goals.length > 0 ? data.goals[0].id : "");
    if (activeId) {
      fetchDecisionReport(activeId);
    }
  }, [selectedGoalId, data]);

  // Scroll coach log to bottom
  useEffect(() => {
    if (coachEndRef.current) {
      coachEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [data.coachMessages]);

  // Demo controller trigger
  const runDemoStep = async (step: number) => {
    try {
      setLoading(true);
      const res = await fetch("/api/demo/step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step }),
      });
      const resJson = await res.json();
      setData(resJson.data);
      if (resJson.data.goals.length > 0) {
        setSelectedGoalId(resJson.data.goals[0].id);
      }
      setErrorMsg(null);
    } catch (e: any) {
      setErrorMsg("DEMO SEQUENCE FAILURE: TRANSITION INTERRUPTED.");
    } finally {
      setLoading(false);
    }
  };

  // Reset entire state
  const resetSystem = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/reset", { method: "POST" });
      const json = await res.json();
      setData(json.data);
      if (json.data.goals.length > 0) {
        setSelectedGoalId(json.data.goals[0].id);
      }
      setErrorMsg(null);
    } catch (e: any) {
      setErrorMsg("RESET REFUSED BY OPERATIONAL NODE.");
    } finally {
      setLoading(false);
    }
  };

  // Handle manual task checkbox toggles
  const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
    try {
      const nextStatus = currentStatus === "COMPLETED" ? "PENDING" : "COMPLETED";
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        // Trigger proactive risk and schedule calculation automatically without requiring an extra button click!
        const activeId = selectedGoalId || (data.goals.length > 0 ? data.goals[0].id : "");
        if (activeId) {
          await fetch(`/api/goals/${activeId}/risk-analysis`, { method: "POST" });
        }
        fetchDashboard();
      }
    } catch (e) {
      console.error("Task state toggle failed", e);
    }
  };

  // Trigger Decomposer Agent
  const triggerDecomposition = async (goalId: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/goals/${goalId}/decompose`, { method: "POST" });
      if (res.ok) {
        fetchDashboard();
      } else {
        const errJson = await res.json();
        setErrorMsg(errJson.error || "DECOMPOSITION FAILED.");
      }
    } catch (e: any) {
      setErrorMsg("AI ENGINE REFUSED CONNECTION. CHECK KEY SETTINGS.");
    } finally {
      setLoading(false);
    }
  };

  // Trigger Proactive Risk Predictor
  const triggerRiskScan = async (goalId: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/goals/${goalId}/risk-analysis`, { method: "POST" });
      if (res.ok) {
        fetchDashboard();
      } else {
        const errJson = await res.json();
        setErrorMsg(errJson.error || "RISK ENGINE MALFUNCTION.");
      }
    } catch (e: any) {
      setErrorMsg("AI PROACTIVE PREDICTOR OFFLINE.");
    } finally {
      setLoading(false);
    }
  };

  // Trigger Autonomous Recovery Algorithm
  const triggerRecoveryPlanner = async (goalId: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/goals/${goalId}/recover`, { method: "POST" });
      if (res.ok) {
        fetchDashboard();
      } else {
        const errJson = await res.json();
        setErrorMsg(errJson.error || "RECOVERY PLAN DISMISSED.");
      }
    } catch (e: any) {
      setErrorMsg("AI RECOVERY PATHFINDING BLOCKED.");
    } finally {
      setLoading(false);
    }
  };

  // Submit coach terminal prompt
  const submitCoachPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coachQuery.trim()) return;

    try {
      setSendingCoachQuery(true);
      const res = await fetch("/api/coach/advise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          last_action: coachQuery,
          type: "FOCUS",
          goal_id: selectedGoalId,
        }),
      });
      if (res.ok) {
        setCoachQuery("");
        fetchDashboard();
      }
    } catch (e) {
      console.error("Coach interaction blocked", e);
    } finally {
      setSendingCoachQuery(false);
    }
  };

  // Create custom goal manually
  const createCustomGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;

    try {
      setLoading(true);
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newGoalTitle,
          deadline: new Date(newGoalDeadline).toISOString(),
          priority: newGoalPriority,
          available_hours_per_day: newGoalCapacity,
        }),
      });
      if (res.ok) {
        const resJson = await res.json();
        setNewGoalTitle("");
        fetchDashboard();
        setSelectedGoalId(resJson.goal.id);
      }
    } catch (e) {
      console.error("Manual goal creation failed", e);
    } finally {
      setLoading(false);
    }
  };

  // Add a task manually to selected goal
  const handleAddTaskManually = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !selectedGoalId) return;

    try {
      setLoading(true);
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal_id: selectedGoalId,
          title: newTaskTitle,
          estimated_duration: newTaskDuration,
          priority_score: newTaskPriorityScore,
        }),
      });
      if (res.ok) {
        setNewTaskTitle("");
        fetchDashboard();
      }
    } catch (e) {
      console.error("Manual task insertion failed", e);
    } finally {
      setLoading(false);
    }
  };

  // Delete task from grid
  const deleteTask = async (taskId: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      if (res.ok) {
        fetchDashboard();
      }
    } catch (e) {
      console.error("Task deletion blocked", e);
    } finally {
      setLoading(false);
    }
  };

  const currentGoal = data.goals.find((g) => g.id === selectedGoalId) || data.goals[0];
  const goalTasks = data.tasks.filter((t) => t.goal_id === (currentGoal?.id || ""));
  const riskAnalysis = data.riskAnalyses.find((a) => a.goal_id === (currentGoal?.id || ""));
  const recoveryPlan = data.recoveryPlans.find((p) => p.goal_id === (currentGoal?.id || ""));

  const highestPrioTask = goalTasks.length > 0 ? goalTasks.reduce((max, t) => (t.priority_score > max.priority_score ? t : max), goalTasks[0]) : null;
  const uniqueDaysCount = Array.from(new Set(goalTasks.map(t => t.due_date.split("T")[0]))).length;

  // Success potential meter width calculation
  const probabilityValue = riskAnalysis ? riskAnalysis.success_probability : 100;

  const getAgentCollaborativeThoughts = (step: number) => {
    const baseLogs = [
      { time: "09:12:02", agent: "SYS_INIT", text: "CHRONO-CORE ONLINE. TERMINAL CAPACITIES LOADED." },
      { time: "09:12:05", agent: "MONITOR", text: "STATION 98E5 STANDING BY FOR INTENT INGESTION." },
    ];
    
    if (step >= 1) {
      baseLogs.push({ time: "09:15:00", agent: "INGESTOR", text: "INTENT MATRIX ACQUIRED: 'Build Vibe2Ship Hackathon Project'." });
    }
    if (step >= 2) {
      baseLogs.push({ time: "09:15:42", agent: "DECOMP", text: "GEMINI API ENERGISED. Dissecting goal into 8 distinct nodes." });
      baseLogs.push({ time: "09:15:45", agent: "PRIORITY", text: "Priority scores mapped. Core path bottleneck checked." });
    }
    if (step >= 3) {
      baseLogs.push({ time: "09:16:10", agent: "SCHEDULER", text: "Time blocks aligned across 7-day chrono range. Nominal loads." });
      baseLogs.push({ time: "09:16:12", agent: "RISK", text: "Collision evaluation complete: LOW RISK (88% success prediction)." });
    }
    if (step >= 4) {
      baseLogs.push({ time: "11:02:00", agent: "MONITOR", text: "CHRONO BREACH DETECTED: Operator skipped Day 2 work vectors." });
      baseLogs.push({ time: "11:02:02", agent: "SYS_ALARM", text: "Node t3 (Express Core) & t4 (Gemini API) flagged as OVERDUE." });
    }
    if (step >= 5) {
      baseLogs.push({ time: "11:02:40", agent: "RISK", text: "TIMELINE COLLISION IMMINENT. Buffer capacity collapsed. Success dropped to 42%!" });
      baseLogs.push({ time: "11:02:44", agent: "SYS_ALARM", text: "ALARM: Risk Level changed to CRITICAL. Re-routing dispatch recommended." });
    }
    if (step >= 6) {
      baseLogs.push({ time: "11:03:15", agent: "RECOVERY", text: "AUTONOMOUS DYNAMIC RE-PLANNING INITIATED. Mutating chrono dimensions." });
      baseLogs.push({ time: "11:03:19", agent: "SCHEDULER", text: "Emergency schedule redistribution completed. Buffer stabilized. Success: 91%!" });
    }
    if (step >= 7) {
      baseLogs.push({ time: "11:04:00", agent: "MONITOR", text: "MISSION COMPLETED. Core goal achieved. Sinking telemetry logs." });
    }
    
    return baseLogs.slice(-2).reverse();
  };
  
  // Format dates cleanly
  const formatIsoDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return isoStr;
    }
  };

  const getRelativeDay = (dateStr: string) => {
    try {
      const target = new Date(dateStr);
      const now = new Date();
      
      const targetDate = new Date(target.getFullYear(), target.getMonth(), target.getDate());
      const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      const diffTime = targetDate.getTime() - nowDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) return "TODAY";
      if (diffDays === 1) return "TOMORROW";
      if (diffDays < 0) return `PASSED (${Math.abs(diffDays)}d ago)`;
      return `IN ${diffDays} DAYS`;
    } catch (e) {
      return "TBD";
    }
  };

  return (
    <div className="min-h-screen font-sans bg-cyber-bg text-neon-cyan crt-overlay relative matrix-grid p-4 md:p-6 pb-20 select-none">
      {/* Scanline Effect overlay element */}
      <div className="scan-line"></div>

      {/* RETRO TERMINAL BOOT/LOADER OVERLAY */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 font-mono text-xs crt-overlay"
          >
            <div className="max-w-md w-full border border-neon-cyan bg-black p-6 space-y-4 relative shadow-[0_0_30px_rgba(0,240,255,0.15)]">
              <div className="absolute top-0 right-0 bg-neon-cyan text-black px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider animate-pulse">
                GEMINI CORE ACTIVE
              </div>
              
              <div className="flex items-center gap-3 border-b border-slate-cyber pb-3">
                <Cpu className="text-neon-cyan animate-spin" size={18} />
                <div>
                  <h3 className="text-neon-cyan font-bold uppercase tracking-widest text-xs">COGNITION LOOP ENGAGED</h3>
                  <span className="text-[9px] text-white/50">COGNITIVE COMPILING UNDERWAY...</span>
                </div>
              </div>

              <div className="space-y-1.5 text-[11px] text-white/90">
                <div className="flex justify-between">
                  <span>SYSTEM VECTOR INGEST:</span>
                  <span className="text-matrix-green">✓ COMPLETE</span>
                </div>
                <div className="flex justify-between">
                  <span>ANALYZING TASK DEPENDENCIES:</span>
                  <span className="text-neon-magenta animate-pulse font-bold">COMPUTING...</span>
                </div>
                <div className="flex justify-between">
                  <span>ESTIMATING CHRONO BUFFERS:</span>
                  <span className="text-neon-cyan animate-pulse font-bold">BLOCKING...</span>
                </div>
                <div className="flex justify-between">
                  <span>EVALUATING RISK PROFILES:</span>
                  <span className="text-white/40">STANDBY</span>
                </div>
              </div>

              {/* Progress Bar Loader */}
              <div className="border border-slate-cyber/75 p-1.5 bg-black/50">
                <div className="flex justify-between text-[9px] text-white/40 mb-1 font-bold">
                  <span>TRANSMITTING SYNC_PULSE</span>
                  <span>78% LOADED</span>
                </div>
                <div className="w-full bg-slate-900 h-3 overflow-hidden border border-slate-cyber/45 flex gap-0.5 p-0.5">
                  <div className="w-[10%] h-full bg-neon-cyan animate-pulse"></div>
                  <div className="w-[10%] h-full bg-neon-cyan animate-pulse"></div>
                  <div className="w-[10%] h-full bg-neon-cyan animate-pulse"></div>
                  <div className="w-[10%] h-full bg-neon-cyan animate-pulse"></div>
                  <div className="w-[10%] h-full bg-neon-cyan animate-pulse"></div>
                  <div className="w-[10%] h-full bg-neon-cyan animate-pulse"></div>
                  <div className="w-[10%] h-full bg-neon-cyan animate-pulse"></div>
                  <div className="w-[10%] h-full bg-neon-cyan animate-pulse"></div>
                  <div className="w-[10%] h-full bg-slate-800"></div>
                  <div className="w-[10%] h-full bg-slate-800"></div>
                </div>
              </div>

              <p className="text-center text-[9px] text-white/40 uppercase tracking-widest leading-normal animate-pulse font-bold">
                [PLEASE HOLD OPERATOR. DYNAMIC AI SCHEDULING DEMANDS TEMPORAL FOCUS LOCK]
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ERROR CONSOLE BANNER */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mb-4 bg-neon-magenta text-black font-mono px-4 py-2 text-xs flex items-center justify-between border border-white uppercase font-bold"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="animate-bounce" size={14} />
              <span>[SYSTEM EXCEPTION: {errorMsg}]</span>
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              className="border border-black px-2 hover:bg-black hover:text-neon-magenta text-[10px] cursor-pointer"
            >
              CLOSE_ALARM
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER BAR */}
      <header className="border-cyber-cyan bg-cyber-dark p-4 mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-1 text-[9px] text-neon-magenta font-mono opacity-60">
          SECURE_NODE_98E5
        </div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-mono uppercase tracking-widest font-bold glitch-text flex items-center gap-2" data-text="LAST-MINUTE LIFE SAVER">
              <Cpu className="text-neon-magenta animate-pulse" size={24} />
              LAST-MINUTE LIFE SAVER
            </h1>
            <p className="text-[10px] font-mono tracking-wider text-neon-magenta uppercase opacity-90 mt-1">
              PROACTIVE AUTONOMOUS CHRONO-EXECUTION COMPANION // v1.40_ALPHA
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center w-full md:w-auto">
            {/* Live Agent Activity Feed / Thought Stream */}
            <div className="flex-1 md:w-80 bg-black/80 border border-neon-cyan/45 p-2 font-mono text-[9px] relative overflow-hidden flex flex-col justify-center h-[52px]">
              <div className="absolute top-0 right-0 bg-neon-cyan text-black text-[6.5px] px-1.5 font-bold tracking-wider">
                AGENT COLLAB INTER-COMM
              </div>
              <div className="space-y-0.5 mt-1.5">
                {getAgentCollaborativeThoughts(data.demoStep).map((thought, idx) => (
                  <div key={idx} className="flex gap-1.5 items-center leading-tight truncate">
                    <span className="text-neon-magenta font-semibold">[{thought.time}]</span>
                    <span className="text-matrix-green font-bold">[{thought.agent}]</span>
                    <span className="text-white/90 truncate font-semibold">{thought.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Clock Matrix */}
            <div className="flex gap-4 font-mono text-[9px] bg-black/60 p-2 border border-slate-cyber h-[52px] items-center justify-between">
              <div className="flex flex-col">
                <span className="text-neon-magenta font-bold">OPERATOR ADDR:</span>
                <span className="text-white truncate max-w-[100px]">{data.goals.length > 0 ? "a6187404@gmail.com" : "GUEST_USER"}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-neon-magenta font-bold">UTC TIMESTAMP:</span>
                <span className="text-white">{currentTime.toUTCString().replace("GMT", "UTC").slice(17, 25) + " UTC"}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-neon-magenta font-bold">LOCAL CHRONO:</span>
                <span className="text-white">{currentTime.toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full h-[1px] bg-gradient-to-r from-neon-cyan via-neon-magenta to-neon-cyan mt-3 opacity-60"></div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: TEMPORAL DEMO CONTROLLER & SYSTEM SCHEMA PANEL */}
        <div className="xl:col-span-4 space-y-6">
          
          {/* 1. TEMPORAL CONTROL PANEL - HACKATHON DEMO DRIVER */}
          <section className="border-cyber-magenta bg-cyber-dark p-5 relative overflow-hidden">
            <div className="absolute -right-6 -top-6 bg-neon-magenta text-black font-mono font-bold text-[9px] rotate-45 py-4 px-8 uppercase">
              DEMO CTL
            </div>
            <h2 className="text-sm font-mono text-neon-magenta uppercase tracking-widest font-bold mb-3 flex items-center gap-1">
              <TrendingUp size={16} />
              TEMPORAL FLIGHT CONTROL DECK
            </h2>
            <p className="text-xs font-mono text-white/80 mb-4 leading-relaxed">
              Step-by-step chronology simulation. Guides hackathon judges through the exact "skipped day" proactive replanning storyline.
            </p>

            {/* Stepper Progress Visualizer */}
            <div className="grid grid-cols-7 gap-1 mb-4">
              {[1, 2, 3, 4, 5, 6, 7].map((s) => (
                <div key={s} className="flex flex-col items-center">
                  <div
                    className={`h-2.5 w-full transition-all duration-300 ${
                      data.demoStep >= s
                        ? "bg-neon-magenta shadow-[0_0_8px_#ff007f]"
                        : "bg-slate-cyber border border-slate-cyber"
                    }`}
                  />
                  <span className={`text-[9px] mt-1 font-mono ${data.demoStep === s ? "text-neon-cyan font-bold" : "text-white/40"}`}>
                    DAY_{s}
                  </span>
                </div>
              ))}
            </div>

            {/* Step Controls */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-white border-b border-slate-cyber pb-2 mb-2">
                <span>ACTIVE STAGE:</span>
                <span className="text-neon-cyan uppercase font-bold">
                  {data.demoStep === 1 && "Goal Setup"}
                  {data.demoStep === 2 && "Task Decomposition"}
                  {data.demoStep === 3 && "Daily Scheduling"}
                  {data.demoStep === 4 && "Work Skips (Delay)"}
                  {data.demoStep === 5 && "Risk Detection"}
                  {data.demoStep === 6 && "Autonomous Recovery"}
                  {data.demoStep === 7 && "Completed Target"}
                </span>
              </div>

              {/* Step Navigation Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => runDemoStep(1)}
                  className={`px-2.5 py-2 text-left font-mono text-[10px] uppercase border transition-all ${
                    data.demoStep === 1
                      ? "bg-neon-magenta text-black border-white font-bold"
                      : "border-slate-cyber bg-black/40 hover:border-neon-magenta text-white"
                  }`}
                >
                  [01] INITIATE GOAL
                </button>
                <button
                  onClick={() => runDemoStep(2)}
                  disabled={data.goals.length === 0}
                  className={`px-2.5 py-2 text-left font-mono text-[10px] uppercase border transition-all ${
                    data.demoStep === 2
                      ? "bg-neon-magenta text-black border-white font-bold"
                      : "border-slate-cyber bg-black/40 hover:border-neon-magenta text-white disabled:opacity-30"
                  }`}
                >
                  [02] AI DECOMPOSE
                </button>
                <button
                  onClick={() => runDemoStep(3)}
                  disabled={data.tasks.length === 0}
                  className={`px-2.5 py-2 text-left font-mono text-[10px] uppercase border transition-all ${
                    data.demoStep === 3
                      ? "bg-neon-magenta text-black border-white font-bold"
                      : "border-slate-cyber bg-black/40 hover:border-neon-magenta text-white disabled:opacity-30"
                  }`}
                >
                  [03] SMART SCHEDULE
                </button>
                <button
                  onClick={() => runDemoStep(4)}
                  className={`px-2.5 py-2 text-left font-mono text-[10px] uppercase border transition-all ${
                    data.demoStep === 4
                      ? "bg-neon-magenta text-black border-white font-bold"
                      : "border-slate-cyber bg-black/40 hover:border-neon-magenta text-white"
                  }`}
                >
                  [04] SKIP DAY 2 WORK
                </button>
                <button
                  onClick={() => runDemoStep(5)}
                  className={`px-2.5 py-2 text-left font-mono text-[10px] uppercase border transition-all ${
                    data.demoStep === 5
                      ? "bg-neon-magenta text-black border-white font-bold"
                      : "border-slate-cyber bg-black/40 hover:border-neon-magenta text-white"
                  }`}
                >
                  [05] RISK COMPILER
                </button>
                <button
                  onClick={() => runDemoStep(6)}
                  className={`px-2.5 py-2 text-left font-mono text-[10px] uppercase border transition-all ${
                    data.demoStep === 6
                      ? "bg-neon-magenta text-black border-white font-bold"
                      : "border-slate-cyber bg-black/40 hover:border-neon-magenta text-white"
                  }`}
                >
                  [06] AUTO RECOVERY
                </button>
                <button
                  onClick={() => runDemoStep(7)}
                  className={`px-2.5 py-2 col-span-2 text-center font-mono text-[10px] uppercase border transition-all ${
                    data.demoStep === 7
                      ? "bg-neon-magenta text-black border-white font-bold"
                      : "border-slate-cyber bg-black/40 hover:border-neon-magenta text-white"
                  }`}
                >
                  [07] MISSION ACCOMPLISHED (SINK VELOCITY)
                </button>
              </div>

              {/* Reset System Console */}
              <div className="pt-2 mt-2 border-t border-slate-cyber flex justify-between items-center">
                <span className="text-[9px] font-mono text-white/50">DANGER ZONE:</span>
                <button
                  onClick={resetSystem}
                  className="px-2 py-0.5 border border-red-500 hover:bg-red-500 hover:text-black font-mono text-[9px] font-bold uppercase transition-all"
                >
                  [RESET OPERATIONAL NODES]
                </button>
              </div>
            </div>
          </section>

          {/* 2. AGENT STATUS & TELEMETRY */}
          <section className="border-cyber-cyan bg-cyber-dark p-4 relative">
            <h2 className="text-sm font-mono text-neon-cyan uppercase tracking-widest font-bold mb-3 flex items-center gap-1">
              <Cpu size={16} />
              COGNITIVE AGENT MATRIX
            </h2>
            <div className="space-y-3 font-mono text-xs">
              
              {/* Agent 1 */}
              <div className="p-2 border border-slate-cyber/55 bg-black/30 space-y-1.5">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-white font-bold">1. GOAL DECOMPOSER</span>
                    <span className="text-[10px] text-white/50">breaks goals to discrete payloads</span>
                  </div>
                  <span className="px-1.5 py-0.5 bg-matrix-green/10 text-matrix-green border border-matrix-green/30 font-bold animate-pulse text-[9px]">
                    NOMINAL
                  </span>
                </div>
                <div className="p-2 bg-black/50 border-l border-neon-cyan text-[10px] text-neon-cyan leading-relaxed">
                  <span className="text-white/40 font-bold">[DECOMP_V1] &gt; </span>
                  {goalTasks.length > 0
                    ? `I split your "${currentGoal?.title || "active target"}" target into ${goalTasks.length} Milestones based on estimated effort.`
                    : "Awaiting cognitive intent input to decompose target vectors."}
                </div>
              </div>

              {/* Agent 2 */}
              <div className="p-2 border border-slate-cyber/55 bg-black/30 space-y-1.5">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-white font-bold">2. PRIORITY ENGINE</span>
                    <span className="text-[10px] text-white/50">calculates critical path metrics</span>
                  </div>
                  <span className="px-1.5 py-0.5 bg-matrix-green/10 text-matrix-green border border-matrix-green/30 font-bold text-[9px]">
                    {goalTasks.length > 0 ? "RESOLVED" : "STANDBY"}
                  </span>
                </div>
                <div className="p-2 bg-black/50 border-l border-neon-cyan text-[10px] text-neon-cyan leading-relaxed">
                  <span className="text-white/40 font-bold">[PRIO_V2] &gt; </span>
                  {highestPrioTask
                    ? `Identified "${highestPrioTask.title}" as highest priority (rank weight: ${highestPrioTask.priority_score}/100). Dependency weights mapped.`
                    : "Core path analyzer standing by for operational data."}
                </div>
              </div>

              {/* Agent 3 */}
              <div className="p-2 border border-slate-cyber/55 bg-black/30 space-y-1.5">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-white font-bold">3. SMART CHRONO SCHEDULER</span>
                    <span className="text-[10px] text-white/50">aligns hours to temporal deadlines</span>
                  </div>
                  <span className="px-1.5 py-0.5 bg-matrix-green/10 text-matrix-green border border-matrix-green/30 font-bold text-[9px]">
                    {goalTasks.length > 0 ? "BLOCKING" : "TRACKING"}
                  </span>
                </div>
                <div className="p-2 bg-black/50 border-l border-neon-cyan text-[10px] text-neon-cyan leading-relaxed">
                  <span className="text-white/40 font-bold">[CHRONO_V4] &gt; </span>
                  {goalTasks.length > 0
                    ? `Allocated focus blocks across ${uniqueDaysCount || 0} active operating days. Morning slots prioritised for complex payloads.`
                    : "Temporal slot manager waiting for operational data."}
                </div>
              </div>

              {/* Agent 4 */}
              <div className="p-2 border border-slate-cyber/55 bg-black/30 space-y-1.5">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-white font-bold">4. PROACTIVE RISK SCANNER</span>
                    <span className="text-[10px] text-white/50">predicts collision probabilities</span>
                  </div>
                  <span className={`px-1.5 py-0.5 font-bold text-[9px] ${
                    riskAnalysis?.risk_level === "CRITICAL"
                      ? "bg-neon-magenta/20 text-neon-magenta border border-neon-magenta/40 animate-bounce"
                      : "bg-matrix-green/10 text-matrix-green border border-matrix-green/30"
                  }`}>
                    {riskAnalysis?.risk_level === "CRITICAL" ? "WARN_ALERT" : "SCANNING"}
                  </span>
                </div>
                <div className="p-2 bg-black/50 border-l border-neon-magenta text-[10px] text-neon-magenta leading-relaxed">
                  <span className="text-white/40 font-bold">[RISK_V8] &gt; </span>
                  {riskAnalysis
                    ? `${riskAnalysis.reasoning.slice(0, 115)}... (Success Potential: ${riskAnalysis.success_probability}%, Confidence: ${riskAnalysis.confidence_level || "HIGH"})`
                    : "Active. Awaiting telemetry update trigger signal."}
                </div>
              </div>

              {/* Agent 5 */}
              <div className="p-2 border border-slate-cyber/55 bg-black/30 space-y-1.5">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-white font-bold">5. AUTO RECOVERY REPLANNER</span>
                    <span className="text-[10px] text-white/50">reallocates slipped buffers</span>
                  </div>
                  <span className={`px-1.5 py-0.5 font-bold text-[9px] ${
                    recoveryPlan
                      ? "bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40 animate-pulse"
                      : "bg-slate-cyber text-white/40 border border-slate-cyber/45"
                  }`}>
                    {recoveryPlan ? "ENGAGED" : "DORMANT"}
                  </span>
                </div>
                <div className="p-2 bg-black/50 border-l border-neon-cyan text-[10px] text-neon-cyan leading-relaxed">
                  <span className="text-white/40 font-bold">[RECOVER_V9] &gt; </span>
                  {recoveryPlan
                    ? `Emergency schedule redistribution ACTIVE! Slipped buffers reallocated. Success potential restored to 91%!`
                    : "Dormant. Standing by to reallocate slipped buffers."}
                </div>
              </div>

            </div>
          </section>

          {/* SYSTEM ARCHITECTURE FLOW DIAGRAM */}
          <section className="border-cyber-cyan bg-cyber-dark p-4 relative overflow-hidden">
            <h2 className="text-sm font-mono text-neon-cyan uppercase tracking-widest font-bold mb-3 flex items-center gap-1.5">
              <Compass size={16} />
              SYSTEM ARCHITECTURE MAP
            </h2>
            <div className="bg-black/85 border border-slate-cyber/55 p-3.5 font-mono text-[9px] text-white/90 space-y-2.5 relative">
              <div className="absolute top-1 right-2 text-[7px] text-neon-magenta/50 font-bold">SYS_V1.0</div>
              
              <p className="text-[10px] text-neon-cyan uppercase font-bold tracking-wider">AGENT COGNITIVE TRANSMISSION PIPELINE</p>
              
              <div className="space-y-1 text-white/70">
                <div className="flex items-center gap-2">
                  <span className="text-neon-magenta font-bold">[OPERATOR_INPUT]</span>
                  <span>────&gt;</span>
                  <span className="text-neon-cyan font-bold">[FRONTEND_INTERFACES]</span>
                </div>
                <div className="pl-6 text-white/50 text-[8px] font-medium">
                  (Vibe2Ship UI Capture // Action Directives)
                </div>

                <div className="flex items-center gap-2 pl-12">
                  <span>│</span>
                </div>

                <div className="flex items-center gap-2 pl-6">
                  <span>▼</span>
                  <span className="text-neon-cyan font-bold">[EXPRESS_SERVER_GATEWAY]</span>
                </div>
                <div className="pl-12 text-white/50 text-[8px] font-medium">
                  (Core REST API Routes // Secure Proxy Guard)
                </div>

                <div className="flex items-center gap-2 pl-12">
                  <span>│</span>
                </div>

                <div className="flex items-center gap-2 pl-6">
                  <span>▼</span>
                  <span className="text-neon-magenta font-bold">[GEMINI_AI_REASONER_CORES]</span>
                </div>
                <div className="pl-12 text-white/50 text-[8px] font-medium">
                  (Decomposer // Risk Predictor // Replanner)
                </div>

                <div className="flex items-center gap-2 pl-12">
                  <span>│</span>
                </div>

                <div className="flex items-center gap-2 pl-6">
                  <span>▼</span>
                  <span className="text-matrix-green font-bold">[CHRONO_MUTATION_SCHEDULER]</span>
                </div>
                <div className="pl-12 text-white/50 text-[8px] font-medium">
                  (JSON Compilation // Capacity Allocation Matrix)
                </div>

                <div className="flex items-center gap-2 pl-12">
                  <span>│</span>
                </div>

                <div className="flex items-center gap-2 pl-6">
                  <span>▼</span>
                  <span className="text-neon-cyan font-bold">[NOMINAL_CHRONO_GRID]</span>
                </div>
                <div className="pl-12 text-white/50 text-[8px] font-medium">
                  (Success recovered to 91% // 8 Nodes Cleared)
                </div>
              </div>

              <div className="border-t border-slate-cyber/30 pt-2 flex justify-between text-[7px] text-white/40 font-bold">
                <span>COMPILED VIA GEMINI-3.5-FLASH</span>
                <span>STATE VECTOR COMPLETED</span>
              </div>
            </div>
          </section>

          {/* 3. COGNITIVE MATRIX INGESTOR (CREATE GOALS) */}
          <section className="border-cyber-cyan bg-cyber-dark p-4 relative">
            <h2 className="text-sm font-mono text-neon-cyan uppercase tracking-widest font-bold mb-3 flex items-center gap-1">
              <Plus size={16} />
              MATRIX INGESTOR
            </h2>
            
            <form onSubmit={createCustomGoal} className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-neon-magenta uppercase mb-1 font-bold">COGNITIVE GOAL DESCRIPTION:</label>
                <input
                  type="text"
                  placeholder="e.g., Deliver security pentest report"
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  className="w-full bg-black/80 border border-slate-cyber p-2 text-neon-cyan focus:outline-none focus:border-neon-cyan text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-neon-magenta uppercase mb-1 font-bold">TARGET CHRONO DEADLINE:</label>
                  <input
                    type="datetime-local"
                    value={newGoalDeadline}
                    onChange={(e) => setNewGoalDeadline(e.target.value)}
                    className="w-full bg-black/80 border border-slate-cyber p-1.5 text-white focus:outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block text-neon-magenta uppercase mb-1 font-bold">CAPACITY (HRS/DAY):</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={newGoalCapacity}
                    onChange={(e) => setNewGoalCapacity(Number(e.target.value))}
                    className="w-full bg-black/80 border border-slate-cyber p-1.5 text-white focus:outline-none text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neon-magenta uppercase mb-1 font-bold">PRIORITY PRIZMA SELECTOR:</label>
                <select
                  value={newGoalPriority}
                  onChange={(e) => setNewGoalPriority(e.target.value as any)}
                  className="w-full bg-black/80 border border-slate-cyber p-1.5 text-neon-cyan focus:outline-none text-xs uppercase"
                >
                  <option value="HIGH">HIGH SEVERITY</option>
                  <option value="MEDIUM">MEDIUM SEVERITY</option>
                  <option value="LOW">LOW SEVERITY</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={!newGoalTitle.trim()}
                className="w-full py-2 bg-black hover:bg-neon-cyan hover:text-black border border-neon-cyan text-neon-cyan font-bold transition-all uppercase cursor-pointer disabled:opacity-30 text-xs flex items-center justify-center gap-1.5"
              >
                <Zap size={12} />
                INGEST INTENT TARGET
              </button>
            </form>
          </section>

        </div>

        {/* RIGHT COLUMN: CORE DASHBOARD, CRITICAL SCHEDULE & PROACTIVE INSIGHTS */}
        <div className="xl:col-span-8 space-y-6">
          
          {/* TOP SECTION: ACTIVE INTENT HUD & PROACTIVE RISK SCANNER */}
          <section className="border-cyber-cyan bg-cyber-dark p-6 relative">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-cyber pb-4 mb-4 gap-4">
              <div>
                <span className="text-xs font-mono text-neon-magenta uppercase tracking-widest font-bold">
                  ACTIVE INTENT CORE:
                </span>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <select
                    value={selectedGoalId}
                    onChange={(e) => setSelectedGoalId(e.target.value)}
                    className="bg-black/90 text-white font-mono text-sm md:text-base border border-neon-cyan p-1.5 focus:outline-none uppercase font-bold"
                  >
                    {data.goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                  <span className="px-2.5 py-1 bg-neon-magenta/15 text-neon-magenta border border-neon-magenta/50 font-mono text-xs md:text-sm font-bold uppercase">
                    SEVERITY: {currentGoal?.priority}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => triggerDecomposition(currentGoal.id)}
                  disabled={!currentGoal}
                  className="px-3.5 py-2 border border-neon-cyan bg-black/60 text-neon-cyan font-mono text-xs md:text-sm font-bold uppercase hover:bg-neon-cyan hover:text-black transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-30"
                >
                  <Cpu size={14} />
                  [AI DECOMPOSE]
                </button>
                <button
                  onClick={() => triggerRiskScan(currentGoal.id)}
                  disabled={!currentGoal || goalTasks.length === 0}
                  className="px-3.5 py-2 border border-neon-magenta bg-black/60 text-neon-magenta font-mono text-xs md:text-sm font-bold uppercase hover:bg-neon-magenta hover:text-black transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-30"
                >
                  <Activity size={14} />
                  [RUN RISK SCAN]
                </button>
                <button
                  onClick={() => triggerRecoveryPlanner(currentGoal.id)}
                  disabled={!currentGoal || goalTasks.length === 0}
                  className="px-3.5 py-2 border border-matrix-green bg-black/60 text-matrix-green font-mono text-xs md:text-sm font-bold uppercase hover:bg-matrix-green hover:text-black transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-30"
                >
                  <Zap size={14} />
                  [FORCE REPLAN]
                </button>
              </div>
            </div>

            {/* INTENT TELEMETRY METRICS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs md:text-sm text-white">
              <div className="bg-black/40 border border-slate-cyber p-3">
                <span className="text-neon-magenta block uppercase font-bold mb-1 text-[10px] md:text-xs">TARGET TERMINAL:</span>
                <span className="text-sm md:text-base font-bold text-neon-cyan">{currentGoal ? formatIsoDate(currentGoal.deadline) : "N/A"}</span>
              </div>
              <div className="bg-black/40 border border-slate-cyber p-3">
                <span className="text-neon-magenta block uppercase font-bold mb-1 text-[10px] md:text-xs">CAPACITY BUDGETS:</span>
                <span className="text-sm md:text-base font-bold text-neon-cyan">
                  {currentGoal?.available_hours_per_day} HRS/DAY ALLOCATED
                </span>
              </div>
              <div className="bg-black/40 border border-slate-cyber p-3">
                <span className="text-neon-magenta block uppercase font-bold mb-1 text-[10px] md:text-xs">COMPLETION STATUS:</span>
                <span className="text-sm md:text-base font-bold text-neon-cyan">
                  {goalTasks.filter((t) => t.status === "COMPLETED").length} / {goalTasks.length} NODES CLEARED
                </span>
              </div>
            </div>

            {/* CONFIDENCE METER (SUCCESS PROBABILITY) & REAL-TIME PREDICTOR */}
            {riskAnalysis && (
              <div className="mt-6 border border-slate-cyber bg-black/50 p-4 relative">
                <div className="absolute right-3 top-3 text-xs font-mono text-neon-magenta font-bold">
                  REAL-TIME_PROBABILITY_METER
                </div>
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                  <div>
                    <span className="text-xs md:text-sm font-mono text-neon-cyan uppercase tracking-widest font-bold">
                      SUCCESS COMPLETION POTENTIAL:
                    </span>
                    <h3 className="text-2xl md:text-3xl font-mono tracking-tight font-black flex items-baseline gap-2">
                      <span className={probabilityValue < 50 ? "text-neon-magenta" : "text-matrix-green"}>
                        {probabilityValue}%
                      </span>
                      <span className={`text-xs md:text-sm border px-1.5 py-0.5 ${
                        riskAnalysis.risk_level === "CRITICAL" || riskAnalysis.risk_level === "HIGH"
                          ? "border-neon-magenta text-neon-magenta bg-neon-magenta/15 animate-pulse"
                          : "border-matrix-green text-matrix-green bg-matrix-green/15"
                      }`}>
                        {riskAnalysis.risk_level} RISK LEVEL
                      </span>
                    </h3>
                  </div>

                  {/* High Quality Custom Visual Progress Bar */}
                  <div className="w-full md:w-64">
                    <div className="flex justify-between text-[9px] font-mono text-white/50 mb-1">
                      <span>MIN_BOUND_0%</span>
                      <span>MAX_BOUND_100%</span>
                    </div>
                    <div className="w-full bg-slate-cyber h-4 border border-slate-cyber flex p-[2px]">
                      <div
                        className={`transition-all duration-1000 h-full ${
                          probabilityValue < 50 ? "bg-neon-magenta" : "bg-matrix-green"
                        }`}
                        style={{ width: `${probabilityValue}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* PROACTIVE DECISION METRICS */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 mt-1 text-xs md:text-sm font-mono">
                  <div className="p-2 border border-slate-cyber bg-black/40">
                    <span className="text-white/60 block text-[9px] md:text-[11px] uppercase font-bold">CONFIDENCE LEVEL:</span>
                    <span className="text-neon-cyan font-bold text-sm md:text-base">{riskAnalysis.confidence_level || "HIGH"}</span>
                  </div>
                  <div className="p-2 border border-slate-cyber bg-black/40">
                    <span className="text-white/60 block text-[9px] md:text-[11px] uppercase font-bold">REMAINING EFFORT:</span>
                    <span className="text-white font-bold text-sm md:text-base">{riskAnalysis.metrics_breakdown?.remaining_work ?? 0} hrs</span>
                  </div>
                  <div className="p-2 border border-slate-cyber bg-black/40">
                    <span className="text-white/60 block text-[9px] md:text-[11px] uppercase font-bold">AVAILABLE CAPACITY:</span>
                    <span className="text-white font-bold text-sm md:text-base">{riskAnalysis.metrics_breakdown?.available_hours ?? 0} hrs</span>
                  </div>
                  <div className="p-2 border border-slate-cyber bg-black/40">
                    <span className="text-white/60 block text-[9px] md:text-[11px] uppercase font-bold">DEADLINE BUFFER:</span>
                    <span className="text-white font-bold text-sm md:text-base">{riskAnalysis.metrics_breakdown?.target_deadline_buffer ?? 0} days</span>
                  </div>
                </div>

                {/* DECISION SYSTEM METRICS CHECKLIST */}
                <div className="mb-3 text-xs md:text-sm font-mono border-t border-b border-slate-cyber/40 py-2.5 text-white">
                  <span className="text-neon-cyan block mb-1 font-bold">REAL-TIME DETERMINATION CRITERIA:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-white/90">
                    <div className="flex items-center gap-1.5">
                      <span className="text-matrix-green font-bold">✓</span>
                      <span>Remaining Effort Checked ({riskAnalysis.metrics_breakdown?.remaining_work ?? 0} hrs)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-matrix-green font-bold">✓</span>
                      <span>Available Capacity Budget Checked ({riskAnalysis.metrics_breakdown?.available_hours ?? 0} hrs)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-matrix-green font-bold">✓</span>
                      <span>Milestones & Timeline Checked ({riskAnalysis.metrics_breakdown?.target_deadline_buffer ?? 0} d left)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-matrix-green font-bold">✓</span>
                      <span>Task Dependencies Status: {riskAnalysis.metrics_breakdown?.task_dependencies_cleared || "All clear"}</span>
                    </div>
                  </div>
                </div>

                <div className="text-sm font-mono leading-relaxed mt-2.5 p-4 border-l-2 border-neon-magenta bg-neon-magenta/15 text-white font-semibold shadow-[inset_0_0_15px_rgba(255,0,127,0.15)]">
                  <span className="text-neon-magenta font-bold uppercase block mb-1 text-xs">BOTTLENECK REASONING LOG:</span>
                  {riskAnalysis.reasoning}
                </div>

                {riskAnalysis.recommendations && riskAnalysis.recommendations.length > 0 && (
                  <div className="mt-3">
                    <span className="text-[10px] font-mono text-white/60 block mb-1 font-bold">RECOMMENDED ACTIONS:</span>
                    <ul className="space-y-1">
                      {riskAnalysis.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm font-mono text-neon-cyan flex items-start gap-1 font-medium">
                          <span className="text-neon-magenta font-bold">&gt;&gt;</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* JUDGE MODE / AI DECISION AUDIT CARD */}
                <div className="mt-4 border-t border-slate-cyber/40 pt-3">
                  <button
                    onClick={() => setShowDecisionReport(!showDecisionReport)}
                    className="w-full py-2.5 bg-black hover:bg-neon-cyan hover:text-black border border-neon-cyan text-neon-cyan font-mono text-xs font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Cpu size={14} className={loadingReport ? "animate-spin" : ""} />
                    {showDecisionReport ? "[HIDE DECISION AUDIT REPORT]" : "[WHY DID THE AI MAKE THIS DECISION? (JUDGE MODE)]"}
                  </button>

                  <AnimatePresence>
                    {showDecisionReport && decisionReport && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-3 text-sm font-mono bg-black/90 border border-neon-cyan p-4 space-y-3.5 relative"
                      >
                        <div className="absolute top-1 right-2 text-[9px] text-neon-cyan/50 font-mono">
                          AUDIT_ID_98E5_CYBER
                        </div>
                        
                        <div>
                          <span className="text-neon-magenta uppercase font-bold text-xs block">1. ACTIVE FOCUS TARGET:</span>
                          <span className="text-white font-bold text-base">{decisionReport.priority}</span>
                        </div>

                        <div>
                          <span className="text-neon-magenta uppercase font-bold text-xs block">2. CRITICAL PATH RATIONALE:</span>
                          <p className="text-white font-semibold leading-relaxed mt-0.5">{decisionReport.reason}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 border-t border-b border-slate-cyber/30 py-2.5">
                          <div>
                            <span className="text-neon-magenta uppercase font-bold text-xs block">3. CONFIDENCE RATING:</span>
                            <span className="text-neon-cyan font-bold text-sm">{decisionReport.confidence}</span>
                          </div>
                          <div>
                            <span className="text-neon-magenta uppercase font-bold text-xs block">4. EXPECTED SYSTEM IMPACT:</span>
                            <span className="text-matrix-green font-bold text-sm">{decisionReport.expected_impact}</span>
                          </div>
                        </div>

                        <div>
                          <span className="text-neon-magenta uppercase font-bold text-xs block">5. ALTERNATIVE STRATEGY CONSIDERED:</span>
                          <p className="text-white/90 font-medium leading-relaxed mt-0.5">{decisionReport.alternative_considered}</p>
                        </div>

                        <div>
                          <span className="text-neon-magenta uppercase font-bold text-xs block">6. REJECTION RATIONALE:</span>
                          <p className="text-white/90 font-medium leading-relaxed mt-0.5">{decisionReport.why_rejected}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </section>

          {/* REAL-TIME DYNAMIC RECOVERY INJECTION PLAN PANEL */}
          <AnimatePresence>
            {recoveryPlan && (
              <motion.section
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="border-cyber-magenta bg-cyber-dark p-5 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-1 text-[9px] font-mono text-neon-magenta bg-neon-magenta/20 font-bold border-l border-b border-neon-magenta animate-pulse">
                  RECOVERY_ENGINE_INJECTED
                </div>
                <h3 className="text-sm font-mono text-neon-magenta uppercase tracking-widest font-bold mb-2.5 flex items-center gap-1.5">
                  <AlertTriangle size={14} className="animate-bounce" />
                  AUTONOMOUS RECOVERY STRATEGY DEPLOYED
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono text-white">
                  <div className="bg-black/60 p-3 border border-slate-cyber">
                    <span className="text-neon-cyan block font-bold mb-1 uppercase text-[10px]">PLAN REASONING:</span>
                    <p className="leading-relaxed text-white/95 text-sm font-medium">{recoveryPlan.reasoning}</p>
                  </div>
                  <div className="bg-black/60 p-3 border border-slate-cyber">
                    <span className="text-neon-magenta block font-bold mb-1 uppercase text-[10px]">COMPROMISED TRADE-OFFS:</span>
                    <p className="leading-relaxed text-white/95 text-sm font-medium">{recoveryPlan.trade_offs}</p>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* DYNAMIC TIME-BLOCKED SCHEDULE & CHRONO GRID */}
          <section className="border-cyber-cyan bg-cyber-dark p-6">
            <div className="flex justify-between items-center border-b border-slate-cyber pb-3 mb-4">
              <h2 className="text-sm font-mono text-neon-cyan uppercase tracking-widest font-bold flex items-center gap-1.5">
                <Calendar size={16} />
                DAILY EXECUTION CHRONO GRID
              </h2>
              <span className="text-xs font-mono text-white/50">
                {goalTasks.length} PROCESSES ALLOCATED
              </span>
            </div>

            {goalTasks.length === 0 ? (
              <div className="border border-slate-cyber/50 bg-black/60 p-6 md:p-8 font-mono text-xs text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-neon-magenta/20 text-neon-magenta border-l border-b border-neon-magenta/50 px-2 py-0.5 text-[8px] tracking-wider animate-pulse font-bold">
                  SYSTEM INITIALIZATION PENDING
                </div>
                
                <h3 className="text-neon-cyan font-bold text-center mb-6 uppercase tracking-widest text-sm">
                  CHRONO-COGNITION FLIGHT SEQUENCE GUIDE
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="border border-slate-cyber/45 bg-black/40 p-4 space-y-2 relative">
                    <div className="text-neon-magenta font-black text-xs border-b border-slate-cyber/30 pb-1.5 flex justify-between items-center">
                      <span>STEP 01</span>
                      <span className="text-[8px] px-1 bg-neon-magenta/10 text-neon-magenta border border-neon-magenta/30 font-bold">READY</span>
                    </div>
                    <p className="text-white font-bold text-[11px] uppercase tracking-wide">INGEST CORE TARGET</p>
                    <p className="text-white/60 text-[10px] leading-relaxed">
                      Enter a strategic project description and available capacity details inside the <strong>MATRIX INGESTOR</strong>.
                    </p>
                  </div>

                  <div className="border border-slate-cyber/45 bg-black/40 p-4 space-y-2 relative">
                    <div className="text-neon-cyan font-black text-xs border-b border-slate-cyber/30 pb-1.5 flex justify-between items-center">
                      <span>STEP 02</span>
                      <span className="text-[8px] px-1 bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 font-bold">ARMED</span>
                    </div>
                    <p className="text-white font-bold text-[11px] uppercase tracking-wide">AI MATRIX DECOMPOSE</p>
                    <p className="text-white/60 text-[10px] leading-relaxed">
                      Click <strong>[AI DECOMPOSE]</strong> above to deploy the Goal Decomposer and compile 8 discrete work segments.
                    </p>
                  </div>

                  <div className="border border-slate-cyber/45 bg-black/40 p-4 space-y-2 relative">
                    <div className="text-white/40 font-black text-xs border-b border-slate-cyber/30 pb-1.5 flex justify-between items-center">
                      <span>STEP 03</span>
                      <span className="text-[8px] px-1 bg-slate-800 text-white/40 border border-slate-700/50">STANDBY</span>
                    </div>
                    <p className="text-white/50 font-bold text-[11px] uppercase tracking-wide">PREDICT DEADLINE RISK</p>
                    <p className="text-white/40 text-[10px] leading-relaxed">
                      Click <strong>[RUN RISK SCAN]</strong> to run the Proactive Risk Scanner and determine live success probability.
                    </p>
                  </div>

                  <div className="border border-slate-cyber/45 bg-black/40 p-4 space-y-2 relative">
                    <div className="text-white/40 font-black text-xs border-b border-slate-cyber/30 pb-1.5 flex justify-between items-center">
                      <span>STEP 04</span>
                      <span className="text-[8px] px-1 bg-slate-800 text-white/40 border border-slate-700/50">STANDBY</span>
                    </div>
                    <p className="text-white/50 font-bold text-[11px] uppercase tracking-wide">AUTO ADAPT & RECOVER</p>
                    <p className="text-white/40 text-[10px] leading-relaxed">
                      Simulate a skipped day (Step 4/5) and trigger <strong>[FORCE REPLAN]</strong> to deploy the Auto-Recovery Replanner.
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-cyber/30 pt-4 flex justify-center">
                  <div className="animate-pulse flex items-center gap-2 text-[10px] text-neon-cyan uppercase font-bold tracking-widest bg-neon-cyan/10 border border-neon-cyan/30 px-3 py-1.5">
                    <span className="w-2 h-2 rounded-full bg-neon-cyan"></span>
                    STANDBY FOR FLIGHT CONTROL INPUT INGESTION
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {goalTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-4 border transition-all duration-300 relative bg-black/40 flex flex-col justify-between group ${
                      task.status === "COMPLETED"
                        ? "border-matrix-green/45 opacity-60 hover:opacity-100"
                        : "border-cyber-cyan hover:border-neon-magenta"
                    }`}
                  >
                    {/* Corner badge */}
                    <div className="absolute top-0 right-0 p-1 text-[9px] font-mono text-white/40 border-l border-b border-slate-cyber font-bold">
                      {task.status === "COMPLETED" ? "CLEARED" : "STANDBY"}
                    </div>

                    <div>
                      {/* Checkbox and Title */}
                      <div className="flex items-start gap-2.5 mb-2">
                        <button
                          onClick={() => toggleTaskStatus(task.id, task.status)}
                          className="mt-0.5 text-neon-cyan hover:text-neon-magenta transition-all cursor-pointer"
                        >
                          {task.status === "COMPLETED" ? (
                            <CheckSquare size={16} className="text-matrix-green" />
                          ) : (
                            <Square size={16} />
                          )}
                        </button>
                        <h4 className={`text-sm font-mono font-bold leading-snug ${
                          task.status === "COMPLETED" ? "line-through text-white/40" : "text-white"
                        }`}>
                          {task.title}
                        </h4>
                      </div>

                      {/* Estimated duration, timeblock and due date */}
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono text-white/90 mb-3 bg-black/30 p-2.5 border border-slate-cyber/45">
                        <div>
                          <span className="text-neon-magenta block font-bold text-[10px]">DURATION:</span>
                          <span className="text-white font-bold">{task.estimated_duration} HOURS</span>
                        </div>
                        <div>
                          <span className="text-neon-magenta block font-bold text-[10px]">CHRONO BLOCK:</span>
                          <span className="text-neon-cyan font-bold">{task.time_block || "TBD"}</span>
                        </div>
                        <div className="col-span-2 border-t border-slate-cyber/30 pt-1 mt-1 flex justify-between items-center">
                          <div>
                            <span className="text-neon-magenta block font-bold text-[10px]">DEADLINE VECTOR:</span>
                            <span className="text-white font-semibold">{formatIsoDate(task.due_date)}</span>
                          </div>
                          <span className={`px-1.5 py-0.5 border text-[10px] font-bold ${
                            getRelativeDay(task.due_date) === "TODAY"
                              ? "bg-neon-magenta/25 text-neon-magenta border-neon-magenta animate-pulse"
                              : getRelativeDay(task.due_date) === "TOMORROW"
                              ? "bg-neon-cyan/25 text-neon-cyan border-neon-cyan"
                              : getRelativeDay(task.due_date).startsWith("PASSED")
                              ? "bg-red-500/25 text-red-400 border-red-500/50"
                              : "bg-matrix-green/20 text-matrix-green border-matrix-green/40"
                          }`}>
                            {getRelativeDay(task.due_date)}
                          </span>
                        </div>
                      </div>

                      {/* Priority Explainer */}
                      <div className="text-sm font-mono leading-relaxed bg-slate-cyber/30 p-2.5 border-l border-neon-cyan text-white/95 mb-2 font-medium">
                        <span className="text-neon-cyan font-bold block mb-0.5 text-xs">
                          PRIORITY SCORE: {task.priority_score}/100
                        </span>
                        {task.priority_reason}
                      </div>
                    </div>

                    {/* Delete block button */}
                    <div className="flex justify-end pt-2 border-t border-slate-cyber/20">
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-white/40 hover:text-neon-magenta hover:scale-110 transition-all cursor-pointer"
                        title="Purge Task"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Custom Task Manual Addition Form */}
            {currentGoal && (
              <form onSubmit={handleAddTaskManually} className="mt-6 border-t border-slate-cyber pt-4 space-y-3">
                <span className="text-xs font-mono text-neon-magenta uppercase font-bold block">
                  MANUAL TARGET INJECTION SYSTEM:
                </span>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Task operational title..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="md:col-span-2 bg-black/80 border border-slate-cyber p-2 text-neon-cyan focus:outline-none text-xs"
                  />
                  <input
                    type="number"
                    step="0.5"
                    placeholder="Duration hrs"
                    value={newTaskDuration}
                    onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                    className="bg-black/80 border border-slate-cyber p-2 text-white focus:outline-none text-xs"
                  />
                  <button
                    type="submit"
                    disabled={!newTaskTitle.trim()}
                    className="py-2 bg-black hover:bg-neon-cyan hover:text-black border border-neon-cyan text-neon-cyan font-bold transition-all uppercase cursor-pointer disabled:opacity-30 text-xs"
                  >
                    [INJECT TASK]
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* AI TIMELINE COMPARISON SECTION */}
          <section id="chrono-mutation-comparison" className="border-cyber-cyan bg-cyber-dark p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-neon-cyan text-black font-mono font-bold text-xs py-1 px-3 uppercase tracking-wider">
              MUTATION PATHS
            </div>
            <h2 className="text-sm font-mono text-neon-cyan uppercase tracking-widest font-bold mb-1 flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-neon-cyan animate-pulse"></span>
              CHRONO-MUTATION COMPARATIVE VISUALIZER
            </h2>
            <p className="text-xs font-mono text-white/70 mb-4 uppercase font-semibold">
              RE-ROUTING ARCHITECTURES COMPILATION OVER THREE TEMPORAL DIMENSIONS
            </p>

            <div className="space-y-4">
              {/* TIMELINE 1: BASELINE SCHEDULE */}
              <div 
                id="timeline-lane-baseline" 
                className={`p-3.5 border transition-all duration-300 ${
                  data.demoStep <= 3 
                    ? "border-neon-cyan bg-neon-cyan/5 shadow-[0_0_10px_#00f0ff]" 
                    : "border-slate-cyber bg-black/20 opacity-40 hover:opacity-75"
                }`}
              >
                <div className="flex justify-between items-center mb-2 flex-wrap gap-1">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-neon-cyan"></span>
                    <span className="text-sm font-mono font-bold text-neon-cyan">[01] ORIGINAL BASELINE SCHEDULE</span>
                  </div>
                  <span className="text-[10px] font-mono bg-neon-cyan/15 px-1.5 py-0.5 border border-neon-cyan/40 text-neon-cyan uppercase font-bold">
                    STATUS: {data.demoStep <= 3 ? "ACTIVE PLAN" : "HISTORICAL"}
                  </span>
                </div>
                <p className="text-xs font-mono text-white/90 mb-2 leading-relaxed uppercase font-medium">
                  Nominal symmetrical workload (4h/day base). Full buffer reserves active. Success: 88%.
                </p>
                {data.demoStep === 1 ? (
                  <div className="text-xs font-mono text-white/40 italic py-1">[STANDBY - Matrix uninstantiated]</div>
                ) : (
                  <div className="grid grid-cols-7 gap-1">
                    {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                      <div key={day} className="flex flex-col items-center">
                        <div className={`w-full h-4 font-mono text-xs flex items-center justify-center font-bold ${
                          day <= 2 ? "bg-matrix-green text-black" : "bg-neon-cyan/25 border border-neon-cyan/50 text-white"
                        }`}>
                          {day <= 2 ? "COMP" : "4.0H"}
                        </div>
                        <span className="text-[9px] font-mono text-white/50 mt-1 font-bold">D0{day}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* TIMELINE 2: FAILURE SLIPPAGE */}
              <div 
                id="timeline-lane-slippage" 
                className={`p-3.5 border transition-all duration-300 ${
                  data.demoStep === 4 || data.demoStep === 5 
                    ? "border-red-500 bg-red-500/5 shadow-[0_0_12px_#ef4444] animate-pulse" 
                    : "border-slate-cyber bg-black/20 opacity-40 hover:opacity-75"
                }`}
              >
                <div className="flex justify-between items-center mb-2 flex-wrap gap-1">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 animate-ping"></span>
                    <span className="text-sm font-mono font-bold text-red-500">[02] SLIPPAGE & BUFFER COLLAPSE</span>
                  </div>
                  <span className="text-[10px] font-mono bg-red-500/15 px-1.5 py-0.5 border border-red-500/40 text-red-400 uppercase font-bold">
                    STATUS: {data.demoStep === 4 || data.demoStep === 5 ? "WARNING STATE" : data.demoStep > 5 ? "COLLAPSED" : "STANDBY"}
                  </span>
                </div>
                <p className="text-xs font-mono text-white/90 mb-2 leading-relaxed uppercase font-medium">
                  Day 2 skipped. Remaining work exceeds capacity. Success drops to 42% (Critical Bottleneck).
                </p>
                {data.demoStep <= 2 ? (
                  <div className="text-xs font-mono text-white/40 italic py-1">[STANDBY - Telemetry tracking armed]</div>
                ) : (
                  <div className="grid grid-cols-7 gap-1">
                    {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                      <div key={day} className="flex flex-col items-center">
                        <div className={`w-full h-4 font-mono text-xs flex items-center justify-center font-bold ${
                          day === 1 ? "bg-matrix-green text-black" :
                          day === 2 ? "bg-red-950 text-red-400 border border-red-700 font-black animate-pulse" :
                          day >= 3 && day <= 5 ? "bg-red-900/40 text-red-300 border border-red-900/80" : "bg-slate-800 text-white/40"
                        }`}>
                          {day === 1 ? "COMP" : day === 2 ? "X" : day >= 3 && day <= 5 ? "OVER" : "DEAD"}
                        </div>
                        <span className="text-[9px] font-mono text-white/50 mt-1 font-bold">D0{day}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* TIMELINE 3: AUTONOMOUS RECOVERY */}
              <div 
                id="timeline-lane-recovery" 
                className={`p-3.5 border transition-all duration-300 ${
                  data.demoStep >= 6 
                    ? "border-neon-magenta bg-neon-magenta/5 shadow-[0_0_12px_#ff007f]" 
                    : "border-slate-cyber bg-black/20 opacity-40 hover:opacity-75"
                }`}
              >
                <div className="flex justify-between items-center mb-2 flex-wrap gap-1">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-neon-magenta"></span>
                    <span className="text-sm font-mono font-bold text-neon-magenta">[03] AI DYNAMIC RECUPERATION</span>
                  </div>
                  <span className="text-[10px] font-mono bg-neon-magenta/15 px-1.5 py-0.5 border border-neon-magenta/40 text-neon-magenta uppercase font-bold">
                    STATUS: {data.demoStep >= 6 ? "STABILIZED ACTIVE" : "STANDBY"}
                  </span>
                </div>
                <p className="text-xs font-mono text-white/90 mb-2 leading-relaxed uppercase font-medium">
                  Redistributed hours starting Day 3. Symmetrical loads compressed. Success chance restored to 91%.
                </p>
                {data.demoStep <= 4 ? (
                  <div className="text-xs font-mono text-white/40 italic py-1">[STANDBY - Re-routing algorithms armed]</div>
                ) : (
                  <div className="grid grid-cols-7 gap-1">
                    {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                      <div key={day} className="flex flex-col items-center">
                        <div className={`w-full h-4 font-mono text-xs flex items-center justify-center font-bold ${
                          day === 1 ? "bg-matrix-green text-black" :
                          day === 2 ? "bg-slate-800 text-white/40" :
                          day === 3 ? "bg-neon-magenta/40 text-white border border-neon-magenta/80" :
                          day === 4 ? "bg-neon-magenta/50 text-white border border-neon-magenta" :
                          day === 5 ? "bg-neon-magenta/60 text-white border border-neon-magenta font-black" : "bg-matrix-green/30 text-matrix-green border border-matrix-green/50"
                        }`}>
                          {day === 1 ? "COMP" : day === 2 ? "SKIP" : day === 3 ? "4.0H" : day === 4 ? "5.0H" : day === 5 ? "6.5H" : "COMP"}
                        </div>
                        <span className="text-[9px] font-mono text-white/50 mt-1 font-bold">D0{day}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* CYBER-COACH TERMINAL LOGS & DIRECT COMMUNICATOR */}
          <section className="border-cyber-cyan bg-cyber-dark p-4 relative">
            <h2 className="text-sm font-mono text-neon-cyan uppercase tracking-widest font-bold mb-3 flex items-center gap-1.5">
              <Cpu size={16} />
              CYBER-COACH v9.0 TERMINAL LOG
            </h2>

            {/* Live messages ticker */}
            <div className="bg-black/95 border border-slate-cyber h-56 overflow-y-auto p-4 space-y-3 mb-4 font-mono text-sm leading-relaxed">
              {data.coachMessages.length === 0 ? (
                <div className="text-white/40 italic">[LOG TIMELINE EMPTY. NOMINAL FLIGHT MODE ACTIVE]</div>
              ) : (
                data.coachMessages.map((msg) => {
                  const isUser = msg.content.startsWith("OPERATOR >");
                  return (
                    <div
                      key={msg.id}
                      className={`p-2 border-l-2 bg-black/65 ${
                        isUser
                          ? "border-neon-magenta text-neon-magenta bg-neon-magenta/10 font-bold"
                          : msg.type === "WARNING"
                          ? "border-red-500 text-red-400 bg-red-500/5"
                          : msg.type === "MOTIVATION"
                          ? "border-matrix-green text-matrix-green bg-matrix-green/5"
                          : "border-neon-cyan text-white"
                      }`}
                    >
                      <div className="flex justify-between text-xs text-white/50 mb-1">
                        <span>ALERT VECTOR: {isUser ? "OPERATOR INPUT" : msg.type}</span>
                        <span>{new Date(msg.created_at).toLocaleTimeString()}</span>
                      </div>
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    </div>
                  );
                })
              )}
              <div ref={coachEndRef} />
            </div>

            {/* Prompt Form */}
            <form onSubmit={submitCoachPrompt} className="flex gap-2">
              <span className="font-mono text-neon-magenta flex items-center text-sm font-bold">&gt;&gt;</span>
              <input
                type="text"
                placeholder="Query Cyber Coach: e.g. I have 4 hours, what should I prioritize?..."
                value={coachQuery}
                onChange={(e) => setCoachQuery(e.target.value)}
                disabled={sendingCoachQuery}
                className="flex-1 bg-black/80 border border-slate-cyber p-2 text-neon-cyan focus:outline-none focus:border-neon-cyan text-sm"
              />
              <button
                type="submit"
                disabled={!coachQuery.trim() || sendingCoachQuery}
                className="px-4 bg-black border border-neon-cyan text-neon-cyan font-bold hover:bg-neon-cyan hover:text-black transition-all cursor-pointer disabled:opacity-30 text-sm flex items-center justify-center"
              >
                {sendingCoachQuery ? "COMPUTING..." : <Send size={14} />}
              </button>
            </form>
          </section>

        </div>
      </div>

      {/* FOOTER BAR */}
      <footer className="w-full mt-12 pt-6 border-t border-slate-cyber/50 text-center text-white/55 font-mono text-xs uppercase tracking-wider space-y-1">
        <div>COGNITIVE TIMELINE STATED AND COMPILED BY AUTONOMOUS NODE 98E500AD.</div>
        <div>ALL COGNITIVE ASSETS COMPILING SUCCESSFULLY UNDER SPECIFICATION VIBE2SHIP_W26.</div>
      </footer>
    </div>
  );
}
