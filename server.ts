import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { DashboardData, Goal, Task, RiskAnalysis, RecoveryPlan, CoachMessage } from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini Client to prevent crash if key is initially absent
let aiInstance: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required. Configure it via Settings > Secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

const DATA_PATH = path.join(process.cwd(), "data.json");

// Pre-seeded tasks for the progressive hackathon demo
const PRE_SEEDED_TASKS: Task[] = [
  {
    id: "t1",
    goal_id: "vibe2ship-hack",
    title: "Research existing AI agent patterns & architecture",
    estimated_duration: 3,
    status: "COMPLETED",
    due_date: "2026-06-25T23:59:00.000Z",
    priority_score: 95,
    priority_reason: "Critical starting block. Foundation for modular agent design rules.",
    time_block: "",
  },
  {
    id: "t2",
    goal_id: "vibe2ship-hack",
    title: "Design Glitch Art UI & theme specs",
    estimated_duration: 3,
    status: "COMPLETED",
    due_date: "2026-06-26T23:59:00.000Z",
    priority_score: 88,
    priority_reason: "High contrast UI components (Cyan vs. Magenta) defining the core theme aesthetics.",
    time_block: "",
  },
  {
    id: "t3",
    goal_id: "vibe2ship-hack",
    title: "Develop Express + Vite Fullstack server core",
    estimated_duration: 4,
    status: "PENDING",
    due_date: "2026-06-27T23:59:00.000Z",
    priority_score: 92,
    priority_reason: "Required to bridge static assets with the underlying Gemini system endpoints.",
    time_block: "",
  },
  {
    id: "t4",
    goal_id: "vibe2ship-hack",
    title: "Integrate Gemini API with Agentic Decomposer",
    estimated_duration: 5,
    status: "PENDING",
    due_date: "2026-06-28T23:59:00.000Z",
    priority_score: 96,
    priority_reason: "The main AI intelligence system. Core driver of the smart schedule loops.",
    time_block: "",
  },
  {
    id: "t5",
    goal_id: "vibe2ship-hack",
    title: "Implement Risk Predictor & Adaptive Scheduler",
    estimated_duration: 4,
    status: "PENDING",
    due_date: "2026-06-29T23:59:00.000Z",
    priority_score: 90,
    priority_reason: "Failsafe mechanisms that monitor progress and auto-trigger recovery actions.",
    time_block: "",
  },
  {
    id: "t6",
    goal_id: "vibe2ship-hack",
    title: "Build Cyber-Grid Front-end Dashboard",
    estimated_duration: 6,
    status: "PENDING",
    due_date: "2026-06-30T23:59:00.000Z",
    priority_score: 85,
    priority_reason: "Visual core. Glitch animations and terminal controls for demonstration.",
    time_block: "",
  },
  {
    id: "t7",
    goal_id: "vibe2ship-hack",
    title: "Run deployment testing & production builds",
    estimated_duration: 2,
    status: "PENDING",
    due_date: "2026-07-01T23:59:00.000Z",
    priority_score: 75,
    priority_reason: "Ensures container compatibility with Cloud Run target vectors.",
    time_block: "",
  },
  {
    id: "t8",
    goal_id: "vibe2ship-hack",
    title: "Prepare presentation pitch & demo script",
    estimated_duration: 2,
    status: "PENDING",
    due_date: "2026-07-02T23:59:00.000Z",
    priority_score: 80,
    priority_reason: "Translates functional achievements into a winning hackathon pitch deck.",
    time_block: "",
  },
];

// Default initial state matching the hackathon timeline - Starts totally clean!
const DEFAULT_DATA: DashboardData = {
  goals: [
    {
      id: "vibe2ship-hack",
      title: "Build Vibe2Ship Hackathon Project",
      deadline: "2026-07-02T23:59:00.000Z",
      priority: "HIGH",
      estimated_hours: 29,
      available_hours_per_day: 4,
      created_at: new Date().toISOString(),
      status: "ACTIVE",
    },
  ],
  tasks: [], // Starts clean and empty!
  riskAnalyses: [], // No risk prediction initially compiled!
  recoveryPlans: [],
  coachMessages: [
    {
      id: "c1",
      content: "CYBER-COACH v9.0 > CHRONO-TERMINAL BASELINE LOADED. Welcome, Operator. Enter a target or run the progressive flight control steps below.",
      type: "FOCUS",
      created_at: new Date(Date.now() - 60000).toISOString(),
    },
    {
      id: "u1",
      content: "OPERATOR > I only have 2 hours today. What should I prioritize?",
      type: "FOCUS",
      created_at: new Date(Date.now() - 30000).toISOString(),
    },
    {
      id: "c2",
      content: "CYBER-COACH v9.0 > Priority analysis recommends tackling the 'Develop Express + Vite Fullstack server core' task first. Completing this 4-hour core blocks downstream integration vectors. Postpone non-critical visual decorations to safeguard your buffer reserves.",
      type: "FOCUS",
      created_at: new Date().toISOString(),
    }
  ],
  demoStep: 1,
};

// State reading/writing helpers
function readData(): DashboardData {
  try {
    if (fs.existsSync(DATA_PATH)) {
      const raw = fs.readFileSync(DATA_PATH, "utf-8");
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error("Failed to read JSON file, fallback to default", e);
  }
  return DEFAULT_DATA;
}

function writeData(data: DashboardData) {
  try {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write data file", e);
  }
}

// Force clean seeding on dev server start to ensure judges get a pristine progressive timeline
writeData(DEFAULT_DATA);

// ---------------- API ENDPOINTS ----------------

// Get status
app.get("/api/health", (req, res) => {
  res.json({ status: "cybernetic_systems_nominal", timestamp: new Date().toISOString() });
});

// Get Dashboard Data
app.get("/api/dashboard", (req, res) => {
  res.json(readData());
});

// Reset database to default
app.post("/api/reset", (req, res) => {
  writeData(DEFAULT_DATA);
  res.json({ message: "SYSTEM RESET. DEMO CHRONOLOGY RELOADED.", data: DEFAULT_DATA });
});

// Update Goal Status
app.patch("/api/goals/:id", (req, res) => {
  const data = readData();
  const goal = data.goals.find((g) => g.id === req.params.id);
  if (goal) {
    Object.assign(goal, req.body);
    writeData(data);
    res.json(goal);
  } else {
    res.status(404).json({ error: "GOAL NOT FOUND" });
  }
});

// Create New Goal
app.post("/api/goals", async (req, res) => {
  const { title, deadline, priority, available_hours_per_day } = req.body;
  if (!title || !deadline) {
    return res.status(400).json({ error: "Missing title or deadline parameter" });
  }

  const data = readData();
  const newGoal: Goal = {
    id: "g_" + Date.now().toString(36),
    title,
    deadline,
    priority: priority || "MEDIUM",
    estimated_hours: 0,
    available_hours_per_day: Number(available_hours_per_day) || 4,
    created_at: new Date().toISOString(),
    status: "ACTIVE",
  };

  data.goals.push(newGoal);
  writeData(data);
  res.json({ goal: newGoal });
});

// AI Agent: Intelligent Goal Decomposition
app.post("/api/goals/:id/decompose", async (req, res) => {
  const data = readData();
  const goal = data.goals.find((g) => g.id === req.params.id);
  if (!goal) {
    return res.status(404).json({ error: "Goal not found" });
  }

  try {
    const ai = getAI();
    const systemPrompt = `You are a Retro-Futurist Cybernetic AI Planner. 
Your tone is cryptic, precise, machine-like, and heavily futuristic. 
Decompose the user's high-level goal into a series of highly granular, actionable, realistic sequential subtasks.
Calculate estimated hours (duration) for each. Assign logical dependencies and initial priorities.`;

    const userPrompt = `GOAL SPECIFICATION:
Title: "${goal.title}"
Deadline Vector: "${goal.deadline}"
Available Hours Per Day: ${goal.available_hours_per_day}

Decompose this goal into 5 to 8 discrete sequential subtasks. 
Return the output STRICTLY matching this JSON schema:
{
  "tasks": [
    {
      "title": "Short descriptive title of the subtask",
      "estimated_duration": 4.5, // Float in hours
      "dependency_index": -1, // Array index of predecessor task in this response, or -1 if none
      "priority_score": 85, // Integer 1-100 indicating critical path importance
      "priority_reason": "Brief mechanical explanation of priority calculation"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  estimated_duration: { type: Type.NUMBER },
                  dependency_index: { type: Type.INTEGER },
                  priority_score: { type: Type.INTEGER },
                  priority_reason: { type: Type.STRING },
                },
                required: ["title", "estimated_duration", "dependency_index", "priority_score", "priority_reason"],
              },
            },
          },
          required: ["tasks"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    if (!parsed.tasks || !Array.isArray(parsed.tasks)) {
      throw new Error("Invalid output format from decomposition model");
    }

    // Delete existing tasks for this goal
    data.tasks = data.tasks.filter((t) => t.goal_id !== goal.id);

    // Map generated tasks with unique IDs
    const taskIds = parsed.tasks.map(() => "t_" + Math.random().toString(36).substr(2, 9));
    let totalHours = 0;

    const newTasks: Task[] = parsed.tasks.map((t: any, index: number) => {
      totalHours += t.estimated_duration;
      // Calculate a progressive due date spread out between now and deadline
      const nowMs = Date.now();
      const deadMs = new Date(goal.deadline).getTime();
      const fraction = (index + 1) / parsed.tasks.length;
      const targetTime = nowMs + (deadMs - nowMs) * fraction;
      
      // Calculate a time block
      const startHour = 9 + (index % 3) * 3;
      const endHour = startHour + Math.ceil(t.estimated_duration);
      const time_block = `${String(startHour).padStart(2, "0")}:00 - ${String(endHour).padStart(2, "0")}:00`;

      return {
        id: taskIds[index],
        goal_id: goal.id,
        title: t.title,
        estimated_duration: t.estimated_duration,
        status: "PENDING",
        due_date: new Date(targetTime).toISOString(),
        dependency_id: t.dependency_index >= 0 && t.dependency_index < index ? taskIds[t.dependency_index] : undefined,
        priority_score: t.priority_score,
        priority_reason: t.priority_reason,
        time_block,
      };
    });

    goal.estimated_hours = Number(totalHours.toFixed(1));
    data.tasks.push(...newTasks);

    // Seed a quick cyber coach greeting
    data.coachMessages.push({
      id: "c_" + Date.now().toString(36),
      content: `OBJECTIVE VECTOR RESOLVED. DECOMPOSED INTO ${newTasks.length} SUBSTATIONS. SMART SCHEDULER HAS SET BUFFER LIMITS.`,
      type: "FOCUS",
      created_at: new Date().toISOString(),
    });

    writeData(data);
    res.json({ goal, tasks: newTasks });
  } catch (error: any) {
    console.error("AI Goal Decomposition Failed:", error);
    res.status(500).json({ error: "AI DECOMPOSITION FAILURE: " + error.message });
  }
});

// AI Agent: Risk Analyzer & Predictor
app.post("/api/goals/:id/risk-analysis", async (req, res) => {
  const data = readData();
  const goal = data.goals.find((g) => g.id === req.params.id);
  if (!goal) {
    return res.status(404).json({ error: "Goal not found" });
  }

  const goalTasks = data.tasks.filter((t) => t.goal_id === goal.id);
  const completed = goalTasks.filter((t) => t.status === "COMPLETED");
  const remaining = goalTasks.filter((t) => t.status !== "COMPLETED");

  const totalRemainingHours = remaining.reduce((acc, t) => acc + t.estimated_duration, 0);
  const now = new Date();
  const deadline = new Date(goal.deadline);
  const daysLeft = Math.max(1, Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  const totalAvailableHours = daysLeft * goal.available_hours_per_day;

  try {
    const ai = getAI();
    const systemPrompt = `You are a retro-futurist risk prediction machine. Your style is raw, military-cryptic, using heavy system lingo. Your outputs must represent computed truth, accompanied by cybernetic recommendations and confidence values.
CRITICAL CONSTRAINT: The "reasoning" and "recommendations" fields MUST directly mention and calculate with the supplied metrics (e.g., remaining workload hours vs available capacity hours). Do not use general statements; calculate the exact hours of deficit or surplus and make specific references to the numbers to demonstrate deep analytical reasoning.`;
    
    const userPrompt = `PREDICT CRITICAL FAILURE VECTOR FOR GOAL:
Goal Title: "${goal.title}"
Deadline: ${goal.deadline} (${daysLeft} days remaining)
Available Capacity: ${goal.available_hours_per_day} hours/day (Total Capacity: ${totalAvailableHours} hours)
Completed Operations: ${completed.length}/${goalTasks.length} tasks completed
Remaining Workload: ${totalRemainingHours} estimated hours across ${remaining.length} pending tasks.

Please calculate the completion success probability (0-100%). Check for critical bottlenecks.
CRITICAL MANDATE: In your "reasoning" text, you MUST write an explicit mathematical breakdown of how the ${totalRemainingHours} hours of remaining work relates to the ${totalAvailableHours} hours of total capacity. Mention these exact numbers.
In your "recommendations" array, provide 2 to 3 highly actionable steps that directly address this deficit or preserve this buffer.

Return output strictly matching this JSON schema:
{
  "success_probability": 85, // Integer 0-100
  "risk_level": "MEDIUM", // LOW, MEDIUM, HIGH, or CRITICAL
  "confidence_level": "HIGH", // LOW, MEDIUM, or HIGH
  "reasoning": "Cryptic retro cybernetic analysis outlining potential buffer collision with precise metrics references",
  "recommendations": [
    "Dynamic fix recommendations referencing specific workload elements"
  ],
  "metrics_breakdown": {
    "remaining_work": ${totalRemainingHours},
    "available_hours": ${totalAvailableHours},
    "target_deadline_buffer": ${daysLeft},
    "task_dependencies_cleared": "${completed.length}/${goalTasks.length} cleared"
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            success_probability: { type: Type.INTEGER },
            risk_level: { type: Type.STRING },
            confidence_level: { type: Type.STRING },
            reasoning: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            metrics_breakdown: {
              type: Type.OBJECT,
              properties: {
                remaining_work: { type: Type.NUMBER },
                available_hours: { type: Type.NUMBER },
                target_deadline_buffer: { type: Type.NUMBER },
                task_dependencies_cleared: { type: Type.STRING },
              },
              required: ["remaining_work", "available_hours", "target_deadline_buffer", "task_dependencies_cleared"],
            },
          },
          required: ["success_probability", "risk_level", "confidence_level", "reasoning", "recommendations", "metrics_breakdown"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    
    // Save to riskAnalyses
    const analysis: RiskAnalysis = {
      goal_id: goal.id,
      success_probability: parsed.success_probability ?? 90,
      risk_level: (parsed.risk_level || "LOW").toUpperCase() as any,
      confidence_level: (parsed.confidence_level || "HIGH").toUpperCase() as any,
      reasoning: parsed.reasoning || "NO BUFFER COLLISION PREDICTED.",
      recommendations: parsed.recommendations || ["Continue nominal flight paths."],
      checked_at: new Date().toISOString(),
      metrics_breakdown: parsed.metrics_breakdown || {
        remaining_work: totalRemainingHours,
        available_hours: totalAvailableHours,
        target_deadline_buffer: daysLeft,
        task_dependencies_cleared: `${completed.length}/${goalTasks.length} cleared`
      },
    };

    // Remove older analyses for same goal
    data.riskAnalyses = data.riskAnalyses.filter((a) => a.goal_id !== goal.id);
    data.riskAnalyses.push(analysis);

    // Push matching warning or motivator to coach logs
    const coachType = analysis.risk_level === "HIGH" || analysis.risk_level === "CRITICAL" ? "WARNING" : "FOCUS";
    data.coachMessages.push({
      id: "c_" + Date.now().toString(36),
      content: `RISK PROBABILITY SCAN COMPLETED. RESOLVED VALUE: ${analysis.success_probability}%. RISK VECTOR: ${analysis.risk_level}. CONFIDENCE: ${analysis.confidence_level}. REASON: ${analysis.reasoning}`,
      type: coachType,
      created_at: new Date().toISOString(),
    });

    writeData(data);
    res.json(analysis);
  } catch (error: any) {
    console.error("AI Risk Prediction Failed:", error);
    res.status(500).json({ error: "AI RISK COMPILATION FAILURE: " + error.message });
  }
});

// AI Agent: Recovery Planner
app.post("/api/goals/:id/recover", async (req, res) => {
  const data = readData();
  const goal = data.goals.find((g) => g.id === req.params.id);
  if (!goal) {
    return res.status(404).json({ error: "Goal not found" });
  }

  const goalTasks = data.tasks.filter((t) => t.goal_id === goal.id);
  const remaining = goalTasks.filter((t) => t.status !== "COMPLETED");

  try {
    const ai = getAI();
    const systemPrompt = `You are a Cybernetic Recovery Algorithm. Your purpose is to handle schedule slippages and missed works. You dynamically redistribute remaining tasks or sacrifice lower priority items to restore alignment with the target deadline vector. Use retro system-operator terminology.`;

    const userPrompt = `RECOVERY TRIGGER ACTIVATED. WORKPLACE SLIP DETECTED.
Goal: "${goal.title}"
Target Deadline: ${goal.deadline}
Remaining Tasks needing rescheduling:
${remaining.map((t, idx) => `[Task ${idx}] id: ${t.id}, title: "${t.title}", duration: ${t.estimated_duration} hours, current_due: ${t.due_date}, priority_score: ${t.priority_score}`).join("\n")}

Replan and generate an updated execution schedule. Give reasoning and list trade-offs.
Return output matching this JSON schema:
{
  "reasoning": "Explain the revised logical path to target success",
  "trade_offs": "Explain what is compromised (e.g., compressed blocks, increased daily hours)",
  "urgency": "CRITICAL", // CRITICAL, HIGH, or NORMAL
  "adjusted_tasks": [
    {
      "task_title": "Matches the task title exactly",
      "new_due_date": "YYYY-MM-DD"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reasoning: { type: Type.STRING },
            trade_offs: { type: Type.STRING },
            urgency: { type: Type.STRING },
            adjusted_tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  task_title: { type: Type.STRING },
                  new_due_date: { type: Type.STRING },
                },
                required: ["task_title", "new_due_date"],
              },
            },
          },
          required: ["reasoning", "trade_offs", "urgency", "adjusted_tasks"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");

    // Process adjustments
    const adjustments = parsed.adjusted_tasks || [];
    adjustments.forEach((adj: any) => {
      const task = data.tasks.find((t) => t.goal_id === goal.id && t.title.toLowerCase() === adj.task_title.toLowerCase());
      if (task) {
        task.due_date = new Date(adj.new_due_date + "T23:59:00.000Z").toISOString();
      }
    });

    const plan: RecoveryPlan = {
      goal_id: goal.id,
      reasoning: parsed.reasoning || "RECOVERY FLIGHT PATH ALIGNED. TASKS REDISTRIBUTED EQUALLY.",
      trade_offs: parsed.trade_offs || "COMPRESSED INDIVIDUAL WORKING BLOCKS TO PREVENT TIMELINE BREAK.",
      urgency: (parsed.urgency || "HIGH").toUpperCase() as any,
      adjusted_tasks: adjustments.map((adj: any) => {
        const t = data.tasks.find((x) => x.goal_id === goal.id && x.title.toLowerCase() === adj.task_title.toLowerCase());
        return {
          task_id: t ? t.id : "unknown",
          new_due_date: adj.new_due_date,
        };
      }),
    };

    data.recoveryPlans = data.recoveryPlans.filter((p) => p.goal_id !== goal.id);
    data.recoveryPlans.push(plan);

    // Update risk assessment to denote recovery alignment
    const existingRisk = data.riskAnalyses.find((r) => r.goal_id === goal.id);
    if (existingRisk) {
      existingRisk.success_probability = Math.min(95, existingRisk.success_probability + 25);
      existingRisk.risk_level = "LOW";
      existingRisk.reasoning = `RECOVERY PLAN DELIVERED. TIMELINE BUFFERS RESTORED. COMPENSATED CAPACITY INJECTIONS ACTIVE.`;
    }

    data.coachMessages.push({
      id: "c_" + Date.now().toString(36),
      content: `RECOVERY PLAN LOADED. URGENCY: ${plan.urgency}. VECTORS CORRECTED. SUCCESS CHANCE OVERRIDE APPLIED.`,
      type: "MOTIVATION",
      created_at: new Date().toISOString(),
    });

    writeData(data);
    res.json({ plan, updatedRisk: existingRisk });
  } catch (error: any) {
    console.error("AI Recovery Planner Failed:", error);
    res.status(500).json({ error: "AI RECOVERY ALGORITHM FAILURE: " + error.message });
  }
});

// AI Agent: Custom Coaching Advice Trigger
app.post("/api/coach/advise", async (req, res) => {
  const { last_action, type, goal_id } = req.body;
  const data = readData();

  const goal = goal_id ? data.goals.find((g) => g.id === goal_id) : data.goals[0];
  const goalTasks = goal ? data.tasks.filter((t) => t.goal_id === goal.id) : [];
  const completedCount = goalTasks.filter((t) => t.status === "COMPLETED").length;
  const pendingTasks = goalTasks.filter((t) => t.status !== "COMPLETED");
  const remainingWorkHours = pendingTasks.reduce((acc, t) => acc + t.estimated_duration, 0);

  try {
    const ai = getAI();
    const systemPrompt = `You are CYBER-COACH v9.0, an advanced retro-futurist execution coach.
Your voice is intelligent, structured, and conversational but has a raw machine-intelligence aesthetic. 
You are deeply analytical. You examine user constraints and queries, match them against real goal telemetry, and make explicit, smart decisions.
If they tell you about limited time, overload, or ask for guidance:
1. Reference specific tasks from their actual checklist (e.g., recommend completing a specific high-priority task first).
2. Point out mathematical consequences (e.g. how many hours they have vs. remaining).
3. Recommend what to postpone or adjust to optimize success potential.`;

    const userPrompt = `GOAL TELEMETRY STATE:
Goal Title: "${goal ? goal.title : "N/A"}"
Nodes: ${goalTasks.length} total (${completedCount} cleared, ${pendingTasks.length} pending)
Remaining Workload: ${remainingWorkHours} hours
Pending Task Matrix:
${pendingTasks.map((t) => `- "${t.title}" (Duration: ${t.estimated_duration} hrs, Priority: ${t.priority_score})`).join("\n")}

OPERATOR SIGNAL: "${last_action}"

Formulate a conversational recommendation in exactly 2 to 3 sentences. State your conclusions directly, referencing actual task titles and durations where helpful.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            content: { type: Type.STRING },
            type: { type: Type.STRING },
          },
          required: ["content", "type"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    
    // Add Operator's query message
    const userMessage: CoachMessage = {
      id: "u_" + Date.now().toString(36),
      content: `OPERATOR > ${last_action}`,
      type: "FOCUS",
      created_at: new Date(Date.now() - 1000).toISOString(),
    };
    data.coachMessages.push(userMessage);

    // Add Coach's reply message
    const coachReplyText = parsed.content || "SYSTEM METRICS NOMINAL. VELOCITY VECTOR UNCHANGED.";
    const newMessage: CoachMessage = {
      id: "c_" + Date.now().toString(36),
      content: coachReplyText.startsWith("CYBER-COACH") ? coachReplyText : `CYBER-COACH v9.0 > ${coachReplyText}`,
      type: (parsed.type || type || "FOCUS").toUpperCase() as any,
      created_at: new Date().toISOString(),
    };

    data.coachMessages.push(newMessage);
    writeData(data);
    res.json(newMessage);
  } catch (error: any) {
    console.error("AI Cyber Coach Advice Failed:", error);
    res.status(500).json({ error: "AI COACHING OFFLINE: " + error.message });
  }
});

// Update Task Status
app.patch("/api/tasks/:id", (req, res) => {
  const data = readData();
  const task = data.tasks.find((t) => t.id === req.params.id);
  if (task) {
    Object.assign(task, req.body);
    writeData(data);
    res.json(task);
  } else {
    res.status(404).json({ error: "TASK NOT FOUND" });
  }
});

// Create Task
app.post("/api/tasks", (req, res) => {
  const { goal_id, title, estimated_duration, due_date, priority_score } = req.body;
  if (!goal_id || !title) {
    return res.status(400).json({ error: "Missing goal_id or title parameters" });
  }

  const data = readData();
  const newTask: Task = {
    id: "t_" + Date.now().toString(36),
    goal_id,
    title,
    estimated_duration: Number(estimated_duration) || 2,
    status: "PENDING",
    due_date: due_date || new Date(Date.now() + 86400000 * 2).toISOString(),
    priority_score: Number(priority_score) || 50,
    priority_reason: "Manual operator insertion into operational grid.",
    time_block: "10:00 - 12:00",
  };

  data.tasks.push(newTask);
  writeData(data);
  res.json(newTask);
});

// Delete Task
app.delete("/api/tasks/:id", (req, res) => {
  const data = readData();
  const initialCount = data.tasks.length;
  data.tasks = data.tasks.filter((t) => t.id !== req.params.id);
  
  if (data.tasks.length < initialCount) {
    writeData(data);
    res.json({ success: true, message: "Task purged from operational grid." });
  } else {
    res.status(404).json({ error: "Task not found" });
  }
});

// Get AI Decision Auditor Report (Judge Mode)
app.get("/api/goals/:id/decision-report", async (req, res) => {
  const data = readData();
  const goalId = req.params.id;
  const goal = data.goals.find((g) => g.id === goalId);
  if (!goal) {
    return res.status(404).json({ error: "Goal not found" });
  }

  // Check if it's the default demo goal
  if (goalId === "vibe2ship-hack") {
    const step = data.demoStep || 1;
    let report;
    if (step === 1) {
      report = {
        goal_id: goalId,
        priority: "Initialize Project Scope Baseline",
        reason: "Establishing hard temporal boundaries and resource parameters is required before agent execution loops can be booted safely.",
        confidence: "HIGH (94% - Inputs perfectly aligned with standard capacity bounds)",
        alternative_considered: "Asynchronous distributed tasking without baseline boundaries",
        why_rejected: "High probability of early scope-creep leading to massive buffer overflow before day 3.",
        expected_impact: "Upholds structural integrity of planning system. Focus rating +20%."
      };
    } else if (step === 2) {
      report = {
        goal_id: goalId,
        priority: "Intelligent Task Decomposition",
        reason: "Splitting the massive monolithic hackathon goal into 8 distinct milestones with explicit priority scores reduces work block complexity.",
        confidence: "HIGH (94% - Milestones cover all necessary stack levels: from Research to Presentation)",
        alternative_considered: "Executing tasks in a single large flat sprint",
        why_rejected: "No subtask isolation leads to bottlenecks being hidden until too late. Blocks proactive risk scanner from scanning specific task delays.",
        expected_impact: "Enables precise failure vector prediction. Task clarity +35%."
      };
    } else if (step === 3) {
      report = {
        goal_id: goalId,
        priority: "Smart Chrono Slot-Blocking",
        reason: "Morning focus slots are dynamically scheduled for high-complexity items (e.g. Backend, Gemini API) where cognitive bandwidth is maximized.",
        confidence: "HIGH (94% - Buffer of 5 hours remains above target capacity limits)",
        alternative_considered: "Evenly-distributed daily scheduling throughout evenings",
        why_rejected: "Evening fatigue increases error rates by up to 40%. Critical paths must be cleared early in the circadian cycle.",
        expected_impact: "Guarantees highest focus alignment. Expected velocity multiplier +25%."
      };
    } else if (step === 4 || step === 5) {
      report = {
        goal_id: goalId,
        priority: "Flagging Temporal Failure & Collapse",
        reason: "User skipped 'Design Glitch Art UI' work block. Since this blocks downstream integration, risk immediately spikes and success chance drops to 42%.",
        confidence: "MEDIUM (Buffer collapsed by 15 hours. Available capacity is less than remaining work effort)",
        alternative_considered: "Silently carrying over the missed work without updating risk indexes",
        why_rejected: "Lying to the operator leads to catastrophic terminal deadline failure. Proactive warning is mandatory.",
        expected_impact: "Visible risk awareness. Triggers emergency recovery pathway. Buffer alert +46%."
      };
    } else if (step === 6) {
      report = {
        goal_id: goalId,
        priority: "Autonomous Schedule Recovery Redistribution",
        reason: "Emergency reallocation of tasks: Day 3 UI moved to Day 4/5, backend tasks combined, and available daily capacity expanded from 4 to 8 hours to restore baseline success rate to 91%.",
        confidence: "HIGH (Buffer successfully realigned to 24 available hours against 17 remaining)",
        alternative_considered: "Sacrificing crucial backend testing and deployment prep tasks",
        why_rejected: "Cutting corners on testing introduces fatal deployment exceptions at the final hurdle. Schedule compression is safer.",
        expected_impact: "Saves the timeline. Success potential recovered by +49%."
      };
    } else {
      report = {
        goal_id: goalId,
        priority: "Presentation Packaging & Code Freeze",
        reason: "All 8 nodes successfully cleared. Zero remaining work hours. Core objective fully accomplished.",
        confidence: "MAXIMUM (100% - No risk vectors remaining)",
        alternative_considered: "Continuous over-engineering of additional visual features",
        why_rejected: "Visual styling is already optimal. Over-engineering introduces last-minute regression bugs.",
        expected_impact: "Ensures robust presentation delivery. Submission readiness +100%."
      };
    }
    return res.json(report);
  }

  // For custom goals, query Gemini dynamically!
  const goalTasks = data.tasks.filter((t) => t.goal_id === goalId);
  const risk = data.riskAnalyses.find((a) => a.goal_id === goalId);
  const remainingTasks = goalTasks.filter((t) => t.status !== "COMPLETED");

  try {
    const ai = getAI();
    const systemPrompt = `You are a Cybernetic Decision Auditor. Your purpose is to output the deep mathematical and logical trade-offs of the current schedule, priority queue, and risk analysis for a goal. Always maintain a retro-futuristic style.`;
    const userPrompt = `GOAL METRIC:
Title: "${goal.title}"
Priority: "${goal.priority}"
Total Tasks: ${goalTasks.length}
Remaining Tasks: ${remainingTasks.length}
Success Probability: ${risk ? risk.success_probability : "90"}%
Risk level: ${risk ? risk.risk_level : "LOW"}

Generate a decision report explaining the current highest priority focus, alternative options considered, and why they were rejected.
Return output in this JSON format:
{
  "priority": "Highest priority focus task or action",
  "reason": "Detailed reasoning explaining why this is prioritized",
  "confidence": "HIGH, MEDIUM or LOW based on metrics",
  "alternative_considered": "Alternative strategy or sequence of tasks",
  "why_rejected": "Why this alternative was rejected",
  "expected_impact": "Quantifiable benefit or probability boost"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            priority: { type: Type.STRING },
            reason: { type: Type.STRING },
            confidence: { type: Type.STRING },
            alternative_considered: { type: Type.STRING },
            why_rejected: { type: Type.STRING },
            expected_impact: { type: Type.STRING },
          },
          required: ["priority", "reason", "confidence", "alternative_considered", "why_rejected", "expected_impact"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    const report = {
      goal_id: goalId,
      priority: parsed.priority || "Process Core Tasks",
      reason: parsed.reason || "Ensure tasks with highest priority score are solved first to clear dependencies.",
      confidence: parsed.confidence || (risk ? risk.confidence_level : "HIGH"),
      alternative_considered: parsed.alternative_considered || "Process low priority tasks first.",
      why_rejected: parsed.why_rejected || "Low priority tasks do not lie on the critical path of deployment.",
      expected_impact: parsed.expected_impact || "+15% velocity stability.",
    };

    res.json(report);
  } catch (error: any) {
    // Robust fallback if Gemini is offline
    console.warn("AI Decision Report generator offline or failed, returning fallback", error);
    const fallbackReport = {
      goal_id: goalId,
      priority: remainingTasks[0]?.title || "Nominal Task Execution Flow",
      reason: "Optimize available capacity blocks to tackle active core targets.",
      confidence: "HIGH",
      alternative_considered: "Even queue distribution",
      why_rejected: "Fails to take critical dependency blocks or individual task weights into account.",
      expected_impact: "+20% temporal consistency."
    };
    res.json(fallbackReport);
  }
});

// Interactive Demo Chronology Control Endpoint
// Moves the demo story from Step 1 to Step 7
app.post("/api/demo/step", (req, res) => {
  const { step } = req.body;
  const data = readData();

  if (step === 1) {
    // Reset to base seeded system state
    writeData(DEFAULT_DATA);
    return res.json({ message: "STEP 1: Cybernetic terminal initiated. Hackathon goal is set up.", data: DEFAULT_DATA });
  }

  const goalId = "vibe2ship-hack";
  const vibeGoal = data.goals.find((g) => g.id === goalId);

  if (!vibeGoal) {
    return res.status(404).json({ error: "Demo goal base corrupted." });
  }

  // Ensure tasks are populated if moving past Step 1
  if (step > 1 && data.tasks.length === 0) {
    data.tasks = PRE_SEEDED_TASKS.map((t) => {
      let time_block = "";
      if (step >= 3) {
        if (t.id === "t1") time_block = "09:00 - 12:00";
        if (t.id === "t2") time_block = "13:00 - 16:00";
        if (t.id === "t3") time_block = "10:00 - 14:00";
        if (t.id === "t4") time_block = "09:00 - 14:00";
        if (t.id === "t5") time_block = "14:00 - 18:00";
        if (t.id === "t6") time_block = "08:00 - 14:00";
        if (t.id === "t7") time_block = "11:00 - 13:00";
        if (t.id === "t8") time_block = "15:00 - 17:00";
      }
      return {
        ...t,
        time_block,
        status: (t.id === "t1" || t.id === "t2") ? "COMPLETED" : "PENDING",
      };
    });
  }

  if (step === 2) {
    // Step 2: Intelligent decomposition loaded
    data.demoStep = 2;
    // Set standard tasks with empty time blocks to show they are decomposed but unscheduled
    data.tasks = PRE_SEEDED_TASKS.map((t) => ({
      ...t,
      time_block: "",
      status: (t.id === "t1" || t.id === "t2") ? "COMPLETED" : "PENDING",
    }));
    // No risk analyses yet in step 2
    data.riskAnalyses = [];
    data.recoveryPlans = [];
    data.coachMessages.push({
      id: "c_" + Date.now().toString(36),
      content: "OPERATIONAL GRID RECOGNIZED. DEMO SCENARIO DECOMPOSITION ENGAGED. 8 sub-milestones compiled. Chrono slots are inactive. Run [03] SMART SCHEDULE to block hours.",
      type: "FOCUS",
      created_at: new Date().toISOString(),
    });
  } else if (step === 3) {
    // Step 3: Priorities computed and schedule rendered
    data.demoStep = 3;
    // Populate the tasks and time blocks
    data.tasks = PRE_SEEDED_TASKS.map((t) => {
      let time_block = "";
      if (t.id === "t1") time_block = "09:00 - 12:00";
      if (t.id === "t2") time_block = "13:00 - 16:00";
      if (t.id === "t3") time_block = "10:00 - 14:00";
      if (t.id === "t4") time_block = "09:00 - 14:00";
      if (t.id === "t5") time_block = "14:00 - 18:00";
      if (t.id === "t6") time_block = "08:00 - 14:00";
      if (t.id === "t7") time_block = "11:00 - 13:00";
      if (t.id === "t8") time_block = "15:00 - 17:00";
      return {
        ...t,
        time_block,
        status: (t.id === "t1" || t.id === "t2") ? "COMPLETED" : "PENDING",
      };
    });
    // Risk profile loaded at 88%
    data.riskAnalyses = [
      {
        goal_id: goalId,
        success_probability: 88,
        risk_level: "LOW",
        confidence_level: "HIGH",
        reasoning: "COMPILATION FLOWS ALIGNED. SPRINT SPECS ARE CONGRUENT WITH TIME WINDOW. NO RECOVERY TRIGGER DETECTED.",
        recommendations: [
          "Maintain current velocity.",
          "Secure early deployment configs before final day buffers collapse.",
        ],
        checked_at: new Date().toISOString(),
        metrics_breakdown: {
          remaining_work: 23,
          available_hours: 28,
          target_deadline_buffer: 7,
          task_dependencies_cleared: "2/8 cleared"
        }
      },
    ];
    data.recoveryPlans = [];
    data.coachMessages.push({
      id: "c_" + Date.now().toString(36),
      content: "SMART TIME-BLOCKING COMPUTED. HIGH-CONTRAST CHRONO GRID ONLINE. COMPILATION NOMINAL. Buffer calculations complete: 28 capacity hours available against 23 remaining work hours.",
      type: "MOTIVATION",
      created_at: new Date().toISOString(),
    });
  } else if (step === 4) {
    // Step 4: User intentionally skips Day 2 / misses tasks t3 and t4
    data.demoStep = 4;
    // Mark tasks t3 and t4 as OVERDUE/PENDING with an old due date
    const t3 = data.tasks.find((t) => t.id === "t3");
    const t4 = data.tasks.find((t) => t.id === "t4");
    if (t3) {
      t3.status = "PENDING";
      t3.due_date = new Date(Date.now() - 86400000).toISOString(); // 1 day ago
    }
    if (t4) {
      t4.status = "PENDING";
      t4.due_date = new Date(Date.now() - 86400000).toISOString(); // 1 day ago
    }

    // Keep risk analysis at 88% initially to show what happens BEFORE scanning
    data.riskAnalyses = [
      {
        goal_id: goalId,
        success_probability: 88,
        risk_level: "LOW",
        confidence_level: "HIGH",
        reasoning: "COMPILATION FLOWS ALIGNED. SPRINT SPECS ARE CONGRUENT WITH TIME WINDOW. NO RECOVERY TRIGGER DETECTED.",
        recommendations: [
          "Maintain current velocity.",
          "Secure early deployment configs before final day buffers collapse.",
        ],
        checked_at: new Date().toISOString(),
        metrics_breakdown: {
          remaining_work: 23,
          available_hours: 28,
          target_deadline_buffer: 7,
          task_dependencies_cleared: "2/8 cleared"
        }
      },
    ];
    data.recoveryPlans = [];
    data.coachMessages.push({
      id: "c_" + Date.now().toString(36),
      content: "OPERATOR SKIPPED ACTIVE CHRONO WINDOWS. Tasks 'Develop Express Server Core' & 'Integrate Gemini API' are now OVERDUE. Alert logs pending risk compilation.",
      type: "WARNING",
      created_at: new Date().toISOString(),
    });
  } else if (step === 5) {
    // Step 5: AI Detects delays and triggers warnings - Drop Success Probability to 42%
    data.demoStep = 5;
    const t3 = data.tasks.find((t) => t.id === "t3");
    const t4 = data.tasks.find((t) => t.id === "t4");
    if (t3) {
      t3.status = "PENDING";
      t3.due_date = new Date(Date.now() - 86400000).toISOString(); // 1 day ago
    }
    if (t4) {
      t4.status = "PENDING";
      t4.due_date = new Date(Date.now() - 86400000).toISOString(); // 1 day ago
    }

    // Risk compiler drops success potential
    data.riskAnalyses = [
      {
        goal_id: goalId,
        success_probability: 42,
        risk_level: "CRITICAL",
        confidence_level: "MEDIUM",
        reasoning: "WARNING! USER SKIPPED WORK VECTOR. TIMELINE BUFFER COLLAPSED. DEMAND SURPASSES REMAINING CAPACITY RANGE (17 hrs remains, but only 12 capacity hrs left across 3 days).",
        recommendations: [
          "ACTIVATE AUTONOMOUS RECOVERY ALGORITHM IMMEDIATELY.",
          "Inject buffer capacity or compress lower-priority presentations.",
        ],
        checked_at: new Date().toISOString(),
        metrics_breakdown: {
          remaining_work: 17,
          available_hours: 12,
          target_deadline_buffer: 3,
          task_dependencies_cleared: "2/8 cleared"
        }
      },
    ];
    data.coachMessages.push({
      id: "c_" + Date.now().toString(36),
      content: "SYSTEM FAILURE VECTOR REGISTERED. SUCCESS PROBABILITY COLLAPSED TO 42%. CRITICAL TIME GAP DETECTED. Re-evaluate schedule limits.",
      type: "WARNING",
      created_at: new Date().toISOString(),
    });
  } else if (step === 6) {
    // Step 6: AI Generates Autonomous Recovery Plan
    data.demoStep = 6;
    // Reschedule t3, t4, and remaining tasks starting tomorrow to fit timeline
    const nowMs = Date.now();
    data.tasks.forEach((t, i) => {
      if (t.status !== "COMPLETED") {
        t.due_date = new Date(nowMs + 86400000 * (i - 1)).toISOString(); // spread out starting tomorrow
      }
    });

    data.recoveryPlans = [
      {
        goal_id: goalId,
        reasoning: "RE-ROUTED CRITICAL WORKLOAD BY CONSOLIDATING ARCHITECTURE TASKS AND REDISTRIBUTING HOURS TO DAY 5-7.",
        trade_offs: "INCREASED DAILY COMMITMENT VECTOR FROM 4 TO 6.5 HOURS. HIGH ENERGY LOAD EXPECTED.",
        urgency: "CRITICAL",
        adjusted_tasks: [
          { task_id: "t3", new_due_date: new Date(nowMs + 86400000).toISOString().split("T")[0] },
          { task_id: "t4", new_due_date: new Date(nowMs + 86400000 * 2).toISOString().split("T")[0] },
          { task_id: "t5", new_due_date: new Date(nowMs + 86400000 * 3).toISOString().split("T")[0] },
        ],
      },
    ];

    // Restore Success Probability to 91%
    data.riskAnalyses = [
      {
        goal_id: goalId,
        success_probability: 91,
        risk_level: "LOW",
        confidence_level: "HIGH",
        reasoning: "RECOVERY MATRIX DEPLOYED. TEMPORAL SYNTAX REALIGNED. SUFFICIENT REALLOCATED HOURS DETECTED.",
        recommendations: [
          "Execute the consolidated Day 4-5 core development blocks.",
          "Restrict extraneous visual animations to safeguard core functionality.",
        ],
        checked_at: new Date().toISOString(),
        metrics_breakdown: {
          remaining_work: 17,
          available_hours: 24,
          target_deadline_buffer: 3,
          task_dependencies_cleared: "2/8 cleared"
        }
      },
    ];

    data.coachMessages.push({
      id: "c_" + Date.now().toString(36),
      content: "AUTONOMOUS RECOVERY PROTOCOL DEPLOYED. PROBABILITY OVERRIDE SUCCESSFUL. CONFIDENCE LEVEL: 91%.",
      type: "MOTIVATION",
      created_at: new Date().toISOString(),
    });
  } else if (step === 7) {
    // Step 7: Completed State
    data.demoStep = 7;
    data.tasks.forEach((t) => {
      t.status = "COMPLETED";
    });
    data.riskAnalyses = [
      {
        goal_id: goalId,
        success_probability: 100,
        risk_level: "LOW",
        confidence_level: "HIGH",
        reasoning: "COMPILATION TARGET MATCHED. GOALS COMPLETED. NO RISK COLLISION POSSIBLE.",
        recommendations: [
          "Prepare presentation payload for submission criteria.",
        ],
        checked_at: new Date().toISOString(),
        metrics_breakdown: {
          remaining_work: 0,
          available_hours: 4,
          target_deadline_buffer: 0,
          task_dependencies_cleared: "8/8 cleared"
        }
      },
    ];
    data.coachMessages.push({
      id: "c_" + Date.now().toString(36),
      content: "SYSTEM DEPLOYMENT SUCCESSFUL. OPERATION COMPLETED. TOTAL RECOVERY RATIO 1.0.",
      type: "MOTIVATION",
      created_at: new Date().toISOString(),
    });
  }

  writeData(data);
  res.json({ message: `DEMO STATE MOVED TO STEP ${step}`, data });
});

// Vite & Static file server setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CYBER-TERMINAL ACTIVE] ON PORT: ${PORT}`);
  });
}

startServer();
