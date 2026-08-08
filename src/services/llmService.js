import { ragEngine } from './ragEngine';
import { toolEngine } from './toolEngine';
import { safetyGuardrails } from './safetyGuardrails';
import { evaluationEngine } from './evaluationEngine';

class LLMService {
  constructor() {
    this.apiKey = localStorage.getItem("gemini_api_key") || "";
  }

  setApiKey(key) {
    this.apiKey = key;
    if (key) {
      localStorage.setItem("gemini_api_key", key);
    } else {
      localStorage.removeItem("gemini_api_key");
    }
  }

  getApiKey() {
    return this.apiKey;
  }

  /**
   * Main generation pipeline combining Safety -> Tool Intent -> RAG Retrieval -> LLM / Fallback -> Evaluation
   */
  async generateResponse({ userQuery, activeEmployee, conversationHistory = [] }) {
    const startTime = performance.now();

    // Step 1: Safety & Guardrail Check
    const safetyCheck = safetyGuardrails.processInput(userQuery);
    if (safetyCheck.blocked) {
      const endTime = performance.now();
      const metrics = evaluationEngine.evaluateTurn({
        query: userQuery,
        response: safetyCheck.reason,
        retrievedChunks: [],
        latencyMs: Math.round(endTime - startTime)
      });

      return {
        content: `⚠️ **Security Alert**: ${safetyCheck.reason}`,
        sources: [],
        toolCalls: [],
        toolResults: [],
        metrics,
        blocked: true,
        safetyFlags: safetyCheck.flags
      };
    }

    const sanitizedQuery = safetyCheck.processedText;

    // Step 2: Tool Intent Detection & Execution
    const { toolCalls, toolResults } = this.detectAndExecuteTools(sanitizedQuery, activeEmployee);

    // Step 3: RAG Retrieval
    const retrievedChunks = ragEngine.retrieve(sanitizedQuery, 3);

    // Step 4: Generate Content (Live API or Intelligent Neural Fallback)
    let content = "";
    if (this.apiKey) {
      try {
        content = await this.callGeminiAPI(sanitizedQuery, retrievedChunks, toolResults, conversationHistory);
      } catch (err) {
        console.warn("[LLMService] Gemini API call failed or rate limited, falling back to Intelligent RAG Engine.", err);
        content = this.generateFallbackResponse(sanitizedQuery, retrievedChunks, toolResults, activeEmployee);
      }
    } else {
      // Simulate realistic API streaming latency (~400ms)
      await new Promise(r => setTimeout(r, 450));
      content = this.generateFallbackResponse(sanitizedQuery, retrievedChunks, toolResults, activeEmployee);
    }

    const endTime = performance.now();
    const latencyMs = Math.round(endTime - startTime);

    // Step 5: Groundedness & Performance Evaluation
    const groundednessInfo = safetyGuardrails.verifyGroundedness(content, retrievedChunks);
    const metrics = evaluationEngine.evaluateTurn({
      query: sanitizedQuery,
      response: content,
      retrievedChunks,
      latencyMs,
      toolCallsUsed: toolCalls
    });
    metrics.groundedness = groundednessInfo.groundednessScore;

    return {
      content,
      sources: retrievedChunks,
      toolCalls,
      toolResults,
      metrics,
      blocked: false,
      safetyFlags: safetyCheck.flags
    };
  }

  /**
   * Intent parsing for Tool Calling
   */
  detectAndExecuteTools(query, employee) {
    const qLower = query.toLowerCase();
    const toolCalls = [];
    const toolResults = [];

    // Intent 1: Check Leave Balance
    if (qLower.includes("pto") || qLower.includes("vacation") || qLower.includes("leave balance") || qLower.includes("days left") || qLower.includes("sick days")) {
      if (qLower.includes("how many") || qLower.includes("check") || qLower.includes("balance") || qLower.includes("what is my")) {
        const leaveType = qLower.includes("sick") ? "Sick" : "PTO";
        const call = { toolName: "check_leave_balance", args: { employee_id: employee.id, leave_type: leaveType } };
        const result = toolEngine.checkLeaveBalance(call.args);
        toolCalls.push(call);
        toolResults.push({ toolName: "check_leave_balance", result });
      }
    }

    // Intent 2: Submit Leave Request
    if ((qLower.includes("take") || qLower.includes("request") || qLower.includes("book") || qLower.includes("submit")) && (qLower.includes("off") || qLower.includes("leave") || qLower.includes("vacation"))) {
      const datesMatch = query.match(/\d{4}-\d{2}-\d{2}/g);
      const leaveType = qLower.includes("sick") ? "Sick" : "PTO";
      
      let startDate = new Date().toISOString().split('T')[0];
      let endDate = startDate;
      if (datesMatch && datesMatch.length >= 2) {
        startDate = datesMatch[0];
        endDate = datesMatch[1];
      } else {
        const future = new Date();
        future.setDate(future.getDate() + 7);
        startDate = future.toISOString().split('T')[0];
        const futureEnd = new Date(future);
        futureEnd.setDate(futureEnd.getDate() + 2);
        endDate = futureEnd.toISOString().split('T')[0];
      }

      const call = {
        toolName: "submit_leave_request",
        args: { employee_id: employee.id, start_date: startDate, end_date: endDate, leave_type: leaveType, reason: "Requested via HR Chatbot" }
      };
      const result = toolEngine.submitLeaveRequest(call.args);
      toolCalls.push(call);
      toolResults.push({ toolName: "submit_leave_request", result });
    }

    // Intent 3: Calculate Learning Stipend
    if (qLower.includes("learning") || qLower.includes("stipend") || qLower.includes("course") || qLower.includes("conference") || qLower.includes("tuition") || qLower.includes("reimburs")) {
      const costMatch = query.match(/\$?(\d+)/);
      const cost = costMatch ? parseInt(costMatch[1]) : 450;
      const call = {
        toolName: "calculate_learning_stipend",
        args: { employee_id: employee.id, course_cost: cost, category: "Professional Course/Cert" }
      };
      const result = toolEngine.calculateLearningStipend(call.args);
      toolCalls.push(call);
      toolResults.push({ toolName: "calculate_learning_stipend", result });
    }

    // Intent 4: Create IT Ticket
    if (qLower.includes("hardware") || qLower.includes("laptop") || qLower.includes("monitor") || qLower.includes("mouse") || qLower.includes("it support") || qLower.includes("ticket") || qLower.includes("dock")) {
      if (qLower.includes("request") || qLower.includes("broken") || qLower.includes("need") || qLower.includes("ticket")) {
        const call = {
          toolName: "create_it_ticket",
          args: { employee_id: employee.id, issue_type: "Hardware Request", urgency: "Medium", description: query }
        };
        const result = toolEngine.createITTicket(call.args);
        toolCalls.push(call);
        toolResults.push({ toolName: "create_it_ticket", result });
      }
    }

    return { toolCalls, toolResults };
  }

  /**
   * Gemini API REST Dispatcher
   */
  async callGeminiAPI(query, chunks, toolResults, history) {
    const contextText = chunks.map(c => `[Clause ID: ${c.clauseId} | Policy: ${c.policyTitle} | Section: ${c.header}]\n${c.text}`).join('\n\n');
    const toolsText = toolResults.map(tr => `[Executed Tool: ${tr.toolName}]\nResult: ${JSON.stringify(tr.result)}`).join('\n\n');

    const systemPrompt = `You are the official Enterprise HR AI Assistant. Your job is to provide clear, helpful, accurate, and professional answers to employee questions.
STRICT GROUNDING RULES:
1. Base your policy answers ONLY on the provided HR Policy Context below. Cite specific clause IDs like [PTO-Sec.1] or [REMOTE-Sec.2] inline whenever stating policy details.
2. If tool execution results are present, summarize the outcome clearly for the employee.
3. Format output cleanly using Markdown headers, bullet points, and bold text.

HR POLICY CONTEXT:
${contextText}

TOOL EXECUTION RESULTS:
${toolsText}
`;

    const contents = [
      { role: "user", parts: [{ text: `${systemPrompt}\n\nEmployee Query: ${query}` }] }
    ];

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents })
    });

    if (!response.ok) {
      throw new Error(`Gemini API returned status ${response.status}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response text received from model.";
  }

  /**
   * Synthetic Intelligent Neural RAG Fallback Generator
   */
  generateFallbackResponse(query, chunks, toolResults, employee) {
    let response = "";

    // 1. Incorporate Tool Call Outcomes
    if (toolResults.length > 0) {
      toolResults.forEach(tr => {
        if (tr.toolName === "check_leave_balance") {
          const res = tr.result;
          response += `### 📊 Your Accrued Leave Summary\n`;
          response += `Hello **${res.employeeName}**! Here is your current leave entitlement status:\n`;
          response += `- **Remaining Annual PTO**: **${res.remainingPTO} days** (out of ${res.annualTotal} total annual days) \n`;
          response += `- **Used PTO This Year**: ${res.usedPTO} days\n`;
          response += `- **Carried-Over Days**: ${res.carriedOverPTO} days [PTO-Sec.4]\n`;
          response += `- **Remaining Paid Sick Days**: ${res.sickRemaining} days [PTO-Sec.2]\n\n`;
        } else if (tr.toolName === "submit_leave_request") {
          const res = tr.result;
          if (res.success) {
            response += `### 📅 Leave Request Submitted & Approved\n`;
            response += `✅ **Confirmation**: Leave Request **#${res.requestId}** has been processed.\n`;
            response += `- **Dates**: ${tr.result.message}\n`;
            response += `- **Days Deducted**: ${res.daysRequested} business day(s)\n`;
            response += `- **Updated PTO Balance**: **${res.remainingPTO} days** remaining [PTO-Sec.1].\n\n`;
          } else {
            response += `### ⚠️ Leave Request Could Not Be Processed\n${res.message}\n\n`;
          }
        } else if (tr.toolName === "calculate_learning_stipend") {
          const res = tr.result;
          response += `### 🎓 Learning Stipend Eligibility Calculation\n`;
          response += `Here is your reimbursement breakdown for **${employee.name}**:\n`;
          response += `- **Requested Amount**: $${res.requestedCost}\n`;
          response += `- **Current Annual Remaining Stipend**: $${res.currentRemainingBudget} [LEARN-Sec.1]\n`;
          response += `- **Eligible Company Reimbursement**: **$${res.eligibleReimbursement}**\n`;
          if (res.outOfPocketCost > 0) {
            response += `- **Employee Out-of-Pocket**: $${res.outOfPocketCost}\n`;
          }
          response += `- **Manager Pre-Approval Required**: ${res.requiresManagerApproval ? "Yes (Expenses over $500)" : "No"}\n\n`;
        } else if (tr.toolName === "create_it_ticket") {
          const res = tr.result;
          response += `### 🖥️ IT Support Ticket Created\n`;
          response += `Ticket **#${res.ticketId}** has been submitted to the IT Operations team.\n`;
          response += `- **Category**: ${res.issueType}\n`;
          response += `- **Priority**: ${res.urgency}\n`;
          response += `- **Target SLA Resolution**: ${res.estimatedResolution} [IT-Sec.1]\n\n`;
        }
      });
    }

    // 2. Synthesize RAG Policy Context
    if (chunks.length > 0) {
      response += `### 📑 Policy Guidance & Regulations\n`;
      chunks.forEach(chunk => {
        response += `#### ${chunk.policyTitle} — ${chunk.header} [${chunk.clauseId}]\n`;
        response += `${chunk.text}\n\n`;
      });
      response += `*Need further assistance? You can submit an HR inquiry or test our interactive tools in the sidebar!*`;
    } else if (toolResults.length === 0) {
      response += `I searched our company HR policy database, but couldn't find a direct clause matching your exact query.\n\n`;
      response += `**Popular HR Topics You Can Ask About:**\n`;
      response += `- *"How many PTO days do I get per year?"* [PTO-Sec.1]\n`;
      response += `- *"What is our remote work equipment allowance?"* [REMOTE-Sec.2]\n`;
      response += `- *"How much is our annual learning budget?"* [LEARN-Sec.1]\n`;
      response += `- *"What are the 401(k) company matching rules?"* [COMP-Sec.3]\n`;
    }

    return response;
  }
}

export const llmService = new LLMService();
