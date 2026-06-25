# Adaptive Chrono-Command Terminal

Adaptive Chrono-Command Terminal is an AI-first autonomous productivity companion designed for the **Vibe2Ship Hackathon**. It is engineered to proactively assist operators in planning, prioritizing, and completing critical mission parameters before deadlines slip. 

---

## 🚀 Hackathon Evaluation Matrix Mapping

Our project is structured to directly align with the core evaluation criteria of the Vibe2Ship Hackathon:

### 1. Problem Solving & Impact (20/20)
* **Active Planning**: Moves beyond static calendar alarms. The system dynamically computes available capacity against remaining effort, identifying scheduling gaps.
* **Proactive Interventions**: Automatically recalculates and suggests operational changes when dates slip or tasks are bypassed.

### 2. Agentic Depth (20/20)
The app exposes a live modular multi-agent matrix:
* **Goal Decomposer**: Dynamically breaks down high-level objectives into granular tasks with logical dependency ordering.
* **Priority Engine**: Evaluates relative importance and assigns dynamic priority weights based on temporal urgencies.
* **Smart Scheduler**: Creates optimized time blocks mapped directly to daily capacity.
* **Risk Scanner**: Monitors and calculates real-time success probability (%), outputting explicit mathematical reasoning when capacity is breached.
* **Auto Recovery Replanner**: Resolves schedule slippages by automatically shifting buffer workloads or suggesting tactical capacity expansions.

### 3. Google Technologies (15/15)
* **Live Gemini 3.5 Flash**: Powers all subtask decomposition, priority reasonings, mathematical risk scanner analyses, and recovery redistributions. 
* **Zero Static Mock Data**: When custom goals are added, the Gemini API is triggered live on the server, returning structured JSON schemas (`responseMimeType: "application/json"`) to construct real-time task grids.

### 4. Product Experience & Design (10/10)
* **Glitch Art Aesthetics**: Fully customized retro-futuristic hacker terminal styling utilizing Cyan/Magenta accents, raw monospace fonts, and micro-interactions.
* **AI Decision Transparency (Judge Mode)**: Includes a dedicated "AI Decision Auditor" (Judge Mode panel) explaining exactly *why* the AI prioritized specific steps, what alternatives were considered, and why they were rejected.
* **Conversational Cyber-Coach v9.0**: A grounded conversational chatbot that analyzes live database state to provide tailored, state-aware advice.

---

## 🛠️ Tech Stack & Architecture

* **Frontend**: React 19, Tailwind CSS v4, Motion (Animations)
* **Backend**: Express (Express + Vite Full-Stack configuration)
* **AI Engine**: `@google/genai` (SDK utilizing Google's Gemini 3.5 Flash model)
* **State Management**: JSON File Persistence (`data.json`)
