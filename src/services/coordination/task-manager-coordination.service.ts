/**
 * Task Manager Agent Coordination Interface
 * Implements coordination protocols for pharmaceutical project task management
 * 
 * Features:
 * - Agent capability registration and discovery
 * - Task assignment and progress tracking
 * - DGDA compliance gate management
 * - Pharmaceutical workflow coordination
 * - Real-time progress updates
 */

import { AuditTrailService } from '../audit/audit-trail.service';

export enum TaskStatus {
  NOT_STARTED = 'not-started',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed',
  BLOCKED = 'blocked',
  FAILED = 'failed'
}

export enum TaskPriority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

export enum AgentType {
  T001_PROJECT_INITIALIZATION = 't001-project-initialization',
  T002_DATABASE_DESIGN = 't002-database-design',
  T003_API_DEVELOPMENT = 't003-api-development',
  T004_FRONTEND_DEVELOPMENT = 't004-frontend-development',
  T005_TESTING = 't005-testing',
  T006_DEPLOYMENT = 't006-deployment'
}

export interface PharmaTask {
  taskId: string;
  title: string;
  description: string;
  dgdaRequirements: string[];
  assignedAgent: AgentType | null;
  dependencies: string[];
  status: TaskStatus;
  priority: TaskPriority;
  complianceGate: boolean;
  pharmaceuticalContext: string[];
  bangladeshRequirements: string[];
  estimatedHours: number;
  actualHours?: number;
  startDate?: Date;
  completionDate?: Date;
  blockers: string[];
  progress: number; // 0-100
  validationCriteria: string[];
  deliverables: string[];
}

export interface AgentCapability {
  agentName: string;
  agentType: AgentType;
  pharmaceuticalExpertise: string[];
  dgdaComplianceLevel: 'basic' | 'intermediate' | 'advanced' | 'expert';
  taskTypes: string[];
  availabilityStatus: 'available' | 'busy' | 'offline' | 'maintenance';
  maxConcurrentTasks: number;
  currentTaskCount: number;
  successRate: number; // 0-100
  averageCompletionTime: number; // hours
  specializations: string[];
}

export interface ComplianceGate {
  gateId: string;
  gateName: string;
  dgdaRequirements: string[];
  validationCriteria: string[];
  status: 'pending' | 'passed' | 'failed' | 'bypassed';
  blockingTasks: string[];
  requiredDocuments: string[];
  reviewers: string[];
  deadline: Date;
  priority: TaskPriority;
}

export interface TaskProgress {
  taskId: string;
  agentName: string;
  currentStep: string;
  completedSteps: string[];
  remainingSteps: string[];
  progress: number;
  estimatedCompletion: Date;
  blockers: string[];
  lastUpdate: Date;
  qualityMetrics: Record<string, number>;
}

export interface TaskAssignment {
  taskId: string;
  agentType: AgentType;
  assignmentDate: Date;
  expectedCompletion: Date;
  priorityLevel: TaskPriority;
  specialRequirements: string[];
  resourceAllocation: Record<string, any>;
}

export class TaskManagerCoordinationService {
  private auditService: AuditTrailService;
  private registeredAgents: Map<AgentType, AgentCapability>;
  private activeTasks: Map<string, PharmaTask>;
  private complianceGates: Map<string, ComplianceGate>;
  private taskProgress: Map<string, TaskProgress>;

  constructor(auditService: AuditTrailService) {
    this.auditService = auditService;
    this.registeredAgents = new Map();
    this.activeTasks = new Map();
    this.complianceGates = new Map();
    this.taskProgress = new Map();
    
    this.initializeComplianceGates();
  }

  /**
   * Register agent capabilities with the task manager
   */
  async registerAgent(capability: AgentCapability): Promise<void> {
    this.registeredAgents.set(capability.agentType, capability);
    
    await this.auditService.logAuditEvent({
      userId: 'system',
      action: 'agent_registered',
      resource: 'task_manager',
      resourceId: capability.agentType,
      ipAddress: '127.0.0.1',
      userAgent: 'TaskManagerCoordination/1.0',
      metadata: {
        agentName: capability.agentName,
        pharmaceuticalExpertise: capability.pharmaceuticalExpertise,
        dgdaComplianceLevel: capability.dgdaComplianceLevel
      }
    });
  }

  /**
   * Create a new pharmaceutical task
   */
  async createPharmaTask(taskData: Omit<PharmaTask, 'taskId' | 'status' | 'progress'>): Promise<PharmaTask> {
    const task: PharmaTask = {
      ...taskData,
      taskId: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: TaskStatus.NOT_STARTED,
      progress: 0
    };

    this.activeTasks.set(task.taskId, task);

    await this.auditService.logAuditEvent({
      userId: 'system',
      action: 'task_created',
      resource: 'pharma_task',
      resourceId: task.taskId,
      ipAddress: '127.0.0.1',
      userAgent: 'TaskManagerCoordination/1.0',
      metadata: {
        title: task.title,
        priority: task.priority,
        dgdaRequirements: task.dgdaRequirements,
        complianceGate: task.complianceGate
      }
    });

    return task;
  }

  /**
   * Assign task to the most suitable agent
   */
  async assignTask(taskId: string, preferredAgentType?: AgentType): Promise<TaskAssignment | null> {
    const task = this.activeTasks.get(taskId);
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }

    let selectedAgent: AgentCapability | null = null;

    if (preferredAgentType) {
      selectedAgent = this.registeredAgents.get(preferredAgentType) || null;
    } else {
      // Find best suited agent based on pharmaceutical expertise and availability
      selectedAgent = this.findBestAgent(task);
    }

    if (!selectedAgent) {
      await this.auditService.logAuditEvent({
        userId: 'system',
        action: 'task_assignment_failed',
        resource: 'pharma_task',
        resourceId: taskId,
        ipAddress: '127.0.0.1',
        userAgent: 'TaskManagerCoordination/1.0',
        metadata: { reason: 'No suitable agent available' }
      });
      return null;
    }

    task.assignedAgent = selectedAgent.agentType;
    task.status = TaskStatus.IN_PROGRESS;
    task.startDate = new Date();

    const assignment: TaskAssignment = {
      taskId,
      agentType: selectedAgent.agentType,
      assignmentDate: new Date(),
      expectedCompletion: new Date(Date.now() + task.estimatedHours * 3600000),
      priorityLevel: task.priority,
      specialRequirements: [...task.dgdaRequirements, ...task.bangladeshRequirements],
      resourceAllocation: {
        agent: selectedAgent.agentName,
        pharmaceuticalExpertise: selectedAgent.pharmaceuticalExpertise
      }
    };

    await this.auditService.logAuditEvent({
      userId: 'system',
      action: 'task_assigned',
      resource: 'pharma_task',
      resourceId: taskId,
      ipAddress: '127.0.0.1',
      userAgent: 'TaskManagerCoordination/1.0',
      metadata: {
        agentType: selectedAgent.agentType,
        agentName: selectedAgent.agentName,
        expectedCompletion: assignment.expectedCompletion
      }
    });

    return assignment;
  }

  /**
   * Update task progress
   */
  async updateTaskProgress(taskId: string, progressData: Partial<TaskProgress>): Promise<void> {
    const task = this.activeTasks.get(taskId);
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }

    const currentProgress = this.taskProgress.get(taskId) || {
      taskId,
      agentName: '',
      currentStep: '',
      completedSteps: [],
      remainingSteps: [],
      progress: 0,
      estimatedCompletion: new Date(),
      blockers: [],
      lastUpdate: new Date(),
      qualityMetrics: {}
    };

    const updatedProgress: TaskProgress = {
      ...currentProgress,
      ...progressData,
      lastUpdate: new Date()
    };

    this.taskProgress.set(taskId, updatedProgress);
    task.progress = updatedProgress.progress;
    task.blockers = updatedProgress.blockers;

    await this.auditService.logAuditEvent({
      userId: 'system',
      action: 'task_progress_updated',
      resource: 'pharma_task',
      resourceId: taskId,
      ipAddress: '127.0.0.1',
      userAgent: 'TaskManagerCoordination/1.0',
      metadata: {
        progress: updatedProgress.progress,
        currentStep: updatedProgress.currentStep,
        blockers: updatedProgress.blockers
      }
    });
  }

  /**
   * Complete a task
   */
  async completeTask(taskId: string, deliverables: string[]): Promise<void> {
    const task = this.activeTasks.get(taskId);
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }

    task.status = TaskStatus.COMPLETED;
    task.progress = 100;
    task.completionDate = new Date();
    task.deliverables = deliverables;

    if (task.startDate) {
      task.actualHours = (task.completionDate.getTime() - task.startDate.getTime()) / 3600000;
    }

    await this.auditService.logAuditEvent({
      userId: 'system',
      action: 'task_completed',
      resource: 'pharma_task',
      resourceId: taskId,
      ipAddress: '127.0.0.1',
      userAgent: 'TaskManagerCoordination/1.0',
      metadata: {
        completionDate: task.completionDate,
        actualHours: task.actualHours,
        deliverables: deliverables
      }
    });
  }

  /**
   * Validate DGDA compliance gate
   */
  async validateComplianceGate(gateId: string, validationResults: Record<string, boolean>): Promise<boolean> {
    const gate = this.complianceGates.get(gateId);
    if (!gate) {
      throw new Error(`Compliance gate ${gateId} not found`);
    }

    const allCriteriaMet = Object.values(validationResults).every(result => result === true);
    gate.status = allCriteriaMet ? 'passed' : 'failed';

    await this.auditService.logAuditEvent({
      userId: 'system',
      action: 'compliance_gate_validated',
      resource: 'compliance_gate',
      resourceId: gateId,
      ipAddress: '127.0.0.1',
      userAgent: 'TaskManagerCoordination/1.0',
      metadata: {
        gateName: gate.gateName,
        status: gate.status,
        validationResults
      }
    });

    return allCriteriaMet;
  }

  /**
   * Get pharmaceutical progress dashboard data
   */
  getPharmaProgressDashboard(): any {
    const totalTasks = this.activeTasks.size;
    const completedTasks = Array.from(this.activeTasks.values()).filter(t => t.status === TaskStatus.COMPLETED).length;
    const inProgressTasks = Array.from(this.activeTasks.values()).filter(t => t.status === TaskStatus.IN_PROGRESS).length;
    const blockedTasks = Array.from(this.activeTasks.values()).filter(t => t.status === TaskStatus.BLOCKED).length;

    const complianceGateStatus = Array.from(this.complianceGates.values()).map(gate => ({
      gateId: gate.gateId,
      gateName: gate.gateName,
      status: gate.status,
      deadline: gate.deadline
    }));

    return {
      taskSummary: {
        total: totalTasks,
        completed: completedTasks,
        inProgress: inProgressTasks,
        blocked: blockedTasks,
        completionRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0
      },
      agentStatus: Array.from(this.registeredAgents.values()).map(agent => ({
        agentType: agent.agentType,
        agentName: agent.agentName,
        status: agent.availabilityStatus,
        currentTaskCount: agent.currentTaskCount,
        successRate: agent.successRate
      })),
      complianceGates: complianceGateStatus,
      recentProgress: Array.from(this.taskProgress.values())
        .sort((a, b) => b.lastUpdate.getTime() - a.lastUpdate.getTime())
        .slice(0, 10)
    };
  }

  /**
   * Find the best agent for a pharmaceutical task
   */
  private findBestAgent(task: PharmaTask): AgentCapability | null {
    const availableAgents = Array.from(this.registeredAgents.values())
      .filter(agent => agent.availabilityStatus === 'available')
      .filter(agent => agent.currentTaskCount < agent.maxConcurrentTasks);

    if (availableAgents.length === 0) {
      return null;
    }

    // Score agents based on pharmaceutical expertise and DGDA compliance level
    const scoredAgents = availableAgents.map(agent => {
      let score = 0;
      
      // Pharmaceutical expertise matching
      const expertiseMatch = task.pharmaceuticalContext.filter(context => 
        agent.pharmaceuticalExpertise.includes(context)
      ).length;
      score += expertiseMatch * 10;
      
      // DGDA compliance level
      const complianceScores = { basic: 1, intermediate: 2, advanced: 3, expert: 4 };
      score += complianceScores[agent.dgdaComplianceLevel] * 5;
      
      // Success rate
      score += agent.successRate * 0.1;
      
      // Availability (lower current task count is better)
      score += (agent.maxConcurrentTasks - agent.currentTaskCount) * 2;

      return { agent, score };
    });

    scoredAgents.sort((a, b) => b.score - a.score);
    return scoredAgents[0]?.agent || null;
  }

  /**
   * Initialize standard DGDA compliance gates
   */
  private initializeComplianceGates(): void {
    const gates: ComplianceGate[] = [
      {
        gateId: 'dgda_data_protection',
        gateName: 'DGDA Data Protection Compliance',
        dgdaRequirements: ['data_encryption', 'audit_trail', 'access_control'],
        validationCriteria: ['AES-256 encryption implemented', 'Comprehensive audit logging', 'Role-based access control'],
        status: 'pending',
        blockingTasks: [],
        requiredDocuments: ['encryption_certificate', 'audit_report', 'access_control_matrix'],
        reviewers: ['dgda_compliance_officer'],
        deadline: new Date(Date.now() + 30 * 24 * 3600000), // 30 days
        priority: TaskPriority.CRITICAL
      },
      {
        gateId: 'bangladesh_market_compliance',
        gateName: 'Bangladesh Market Compliance',
        dgdaRequirements: ['local_regulations', 'language_support', 'payment_integration'],
        validationCriteria: ['Bengali language support', 'Local payment methods', 'Regulatory documentation'],
        status: 'pending',
        blockingTasks: [],
        requiredDocuments: ['localization_report', 'payment_integration_test', 'regulatory_compliance_report'],
        reviewers: ['market_compliance_officer'],
        deadline: new Date(Date.now() + 45 * 24 * 3600000), // 45 days
        priority: TaskPriority.HIGH
      }
    ];

    gates.forEach(gate => {
      this.complianceGates.set(gate.gateId, gate);
    });
  }

  /**
   * Get agent capabilities for task assignment
   */
  getAgentCapabilities(): AgentCapability[] {
    return Array.from(this.registeredAgents.values());
  }

  /**
   * Get active pharmaceutical tasks
   */
  getActiveTasks(): PharmaTask[] {
    return Array.from(this.activeTasks.values());
  }

  /**
   * Get compliance gate status
   */
  getComplianceGates(): ComplianceGate[] {
    return Array.from(this.complianceGates.values());
  }
}