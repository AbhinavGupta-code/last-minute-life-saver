export interface Goal {
  id: string;
  title: string;
  deadline: string; // ISO String
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  estimated_hours: number;
  available_hours_per_day: number;
  created_at: string;
  status: 'ACTIVE' | 'COMPLETED' | 'FAILED';
}

export interface Task {
  id: string;
  goal_id: string;
  title: string;
  estimated_duration: number; // in hours
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  due_date: string; // ISO String
  dependency_id?: string;
  priority_score: number; // 1 to 100
  priority_reason: string;
  time_block?: string; // e.g. "09:00 - 11:00"
}

export interface RiskAnalysis {
  goal_id: string;
  success_probability: number; // 0 to 100
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  reasoning: string;
  recommendations: string[];
  checked_at: string;
  confidence_level?: 'LOW' | 'MEDIUM' | 'HIGH';
  metrics_breakdown?: {
    remaining_work: number; // in hours
    available_hours: number; // in hours
    target_deadline_buffer: number; // in days
    task_dependencies_cleared: string; // e.g. "2/8 cleared"
  };
}

export interface RecoveryPlan {
  goal_id: string;
  reasoning: string;
  trade_offs: string;
  urgency: 'CRITICAL' | 'HIGH' | 'NORMAL';
  adjusted_tasks: { task_id: string; new_due_date: string }[];
}

export interface CoachMessage {
  id: string;
  content: string;
  type: 'FOCUS' | 'MOTIVATION' | 'BREAK' | 'WARNING';
  created_at: string;
}

export interface AIDecisionReport {
  goal_id: string;
  priority: string;
  reason: string;
  confidence: string;
  alternative_considered: string;
  why_rejected: string;
  expected_impact: string;
}

export interface DashboardData {
  goals: Goal[];
  tasks: Task[];
  riskAnalyses: RiskAnalysis[];
  recoveryPlans: RecoveryPlan[];
  coachMessages: CoachMessage[];
  demoStep: number; // to control the interactive demo story
  decisionReports?: AIDecisionReport[];
}
