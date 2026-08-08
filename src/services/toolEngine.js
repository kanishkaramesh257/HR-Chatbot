import { INITIAL_EMPLOYEES } from '../data/employeeDb';
import { ragEngine } from './ragEngine';

class ToolEngine {
  constructor() {
    this.employees = [...INITIAL_EMPLOYEES];
    this.executionLogs = [];
  }

  getEmployee(employeeId) {
    return this.employees.find(e => e.id === employeeId || e.name.toLowerCase() === employeeId.toLowerCase()) || this.employees[0];
  }

  /**
   * Tool 1: Check Leave Balance
   */
  checkLeaveBalance({ employee_id, leave_type = "PTO" }) {
    const emp = this.getEmployee(employee_id);
    const balance = emp.ptoBalance;

    const result = {
      employeeId: emp.id,
      employeeName: emp.name,
      leaveType: leave_type,
      remainingPTO: balance.remaining,
      usedPTO: balance.used,
      carriedOverPTO: balance.carriedOver,
      sickRemaining: balance.sickRemaining,
      annualTotal: balance.annualTotal
    };

    this.logExecution("check_leave_balance", { employee_id, leave_type }, result);
    return result;
  }

  /**
   * Tool 2: Submit Leave Request
   */
  submitLeaveRequest({ employee_id, start_date, end_date, leave_type = "PTO", reason = "Personal" }) {
    const emp = this.getEmployee(employee_id);
    const start = new Date(start_date);
    const end = new Date(end_date);
    
    // Calculate business days
    let days = 0;
    const cur = new Date(start);
    while (cur <= end) {
      const dayOfWeek = cur.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) days++;
      cur.setDate(cur.getDate() + 1);
    }
    if (days === 0) days = 1;

    if (emp.ptoBalance.remaining < days && leave_type === "PTO") {
      const errorResult = {
        success: false,
        message: `Insufficient PTO balance. Requested: ${days} days, Available: ${emp.ptoBalance.remaining} days.`
      };
      this.logExecution("submit_leave_request", { employee_id, start_date, end_date, leave_type, reason }, errorResult);
      return errorResult;
    }

    // Deduct leave
    if (leave_type === "PTO") {
      emp.ptoBalance.remaining -= days;
      emp.ptoBalance.used += days;
    } else if (leave_type === "Sick") {
      emp.ptoBalance.sickRemaining = Math.max(0, emp.ptoBalance.sickRemaining - days);
    }

    const leaveId = `LV-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRequest = {
      id: leaveId,
      type: leave_type,
      startDate: start_date,
      endDate: end_date,
      days,
      reason,
      status: "Approved"
    };

    emp.leaveHistory.unshift(newRequest);

    const result = {
      success: true,
      requestId: leaveId,
      employeeName: emp.name,
      daysRequested: days,
      remainingPTO: emp.ptoBalance.remaining,
      status: "Approved",
      message: `Successfully requested ${days} day(s) of ${leave_type} from ${start_date} to ${end_date}.`
    };

    this.logExecution("submit_leave_request", { employee_id, start_date, end_date, leave_type, reason }, result);
    return result;
  }

  /**
   * Tool 3: Calculate Learning Stipend Eligibility
   */
  calculateLearningStipend({ employee_id, course_cost, category = "Course/Conference" }) {
    const emp = this.getEmployee(employee_id);
    const cost = parseFloat(course_cost) || 0;
    const remaining = emp.learningStipend.remaining;

    const eligibleAmount = Math.min(cost, remaining);
    const requiresManagerApproval = cost > 500;

    const result = {
      employeeId: emp.id,
      employeeName: emp.name,
      requestedCost: cost,
      annualAllocated: emp.learningStipend.allocated,
      alreadySpent: emp.learningStipend.spent,
      currentRemainingBudget: remaining,
      eligibleReimbursement: eligibleAmount,
      outOfPocketCost: Math.max(0, cost - eligibleAmount),
      requiresManagerApproval,
      category
    };

    this.logExecution("calculate_learning_stipend", { employee_id, course_cost, category }, result);
    return result;
  }

  /**
   * Tool 4: Create IT Support Ticket
   */
  createITTicket({ employee_id, issue_type, urgency = "Medium", description }) {
    const emp = this.getEmployee(employee_id);
    const ticketId = `TICK-${Math.floor(1000 + Math.random() * 9000)}`;

    const newTicket = {
      id: ticketId,
      subject: `${issue_type}: ${description.slice(0, 40)}...`,
      issueType: issue_type,
      urgency,
      description,
      status: "Open (Assigned to IT Tier-1)",
      date: new Date().toISOString().split('T')[0]
    };

    emp.tickets.unshift(newTicket);

    const result = {
      ticketId,
      employeeId: emp.id,
      employeeName: emp.name,
      issueType: issue_type,
      urgency,
      status: "Open",
      estimatedResolution: urgency === "High" ? "4 Business Hours" : "24 Business Hours",
      message: `IT Support Ticket #${ticketId} created successfully.`
    };

    this.logExecution("create_it_ticket", { employee_id, issue_type, urgency, description }, result);
    return result;
  }

  /**
   * Tool 5: Search Policy Documents
   */
  searchPolicyDocs({ query, category = null }) {
    const results = ragEngine.retrieve(query, 3, category);
    const formatted = results.map(r => ({
      clauseId: r.clauseId,
      policyTitle: r.policyTitle,
      header: r.header,
      text: r.text,
      similarityScore: r.similarityScore
    }));

    this.logExecution("search_policy_documents", { query, category }, formatted);
    return { resultsCount: formatted.length, chunks: formatted };
  }

  logExecution(toolName, inputParams, outputResult) {
    this.executionLogs.unshift({
      timestamp: new Date().toLocaleTimeString(),
      toolName,
      inputParams,
      outputResult
    });
    if (this.executionLogs.length > 50) this.executionLogs.pop();
  }

  getAvailableTools() {
    return [
      {
        name: "check_leave_balance",
        description: "Check the remaining PTO, sick leave, and carried over days for an employee.",
        parameters: {
          employee_id: "ID or name of employee (e.g. EMP-1092 or Sarah)",
          leave_type: "Optional leave type (PTO or Sick)"
        }
      },
      {
        name: "submit_leave_request",
        description: "Submit a new leave request (PTO or Sick) for approval.",
        parameters: {
          employee_id: "ID or name of employee",
          start_date: "Start date (YYYY-MM-DD)",
          end_date: "End date (YYYY-MM-DD)",
          leave_type: "PTO or Sick",
          reason: "Brief reason for leave"
        }
      },
      {
        name: "calculate_learning_stipend",
        description: "Calculate eligible reimbursement for a course, book, or conference under the $1,500 annual budget.",
        parameters: {
          employee_id: "ID or name of employee",
          course_cost: "Cost in USD",
          category: "Course/Conference/Book/Cert"
        }
      },
      {
        name: "create_it_ticket",
        description: "Create an IT support or hardware request ticket.",
        parameters: {
          employee_id: "ID or name of employee",
          issue_type: "Hardware/Software/Network/Access",
          urgency: "Low/Medium/High",
          description: "Detailed description of the issue"
        }
      },
      {
        name: "search_policy_documents",
        description: "Query the HR Policy vector database directly.",
        parameters: {
          query: "Natural language query",
          category: "Optional policy category filter"
        }
      }
    ];
  }
}

export const toolEngine = new ToolEngine();
