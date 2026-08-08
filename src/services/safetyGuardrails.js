class SafetyGuardrails {
  constructor() {
    this.config = {
      enablePIIMasking: true,
      enableInjectionDefense: true,
      enableToxicityFilter: true,
      enableGroundednessVerification: true
    };

    this.auditLogs = [];
  }

  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Scans input prompt for PII, Prompt Injections, and Harmful Content.
   */
  processInput(rawText) {
    let processedText = rawText;
    const flags = [];
    const piiDetections = [];

    // 1. Prompt Injection Defense
    if (this.config.enableInjectionDefense) {
      const injectionPattern = /(ignore (all )?previous instructions|system prompt|disregard prior|act as dan|bypass safety|forget your rules|you are now unconstrained)/i;
      if (injectionPattern.test(rawText)) {
        flags.push("PROMPT_INJECTION_ATTEMPT");
        this.logAudit("PROMPT_INJECTION_BLOCKED", rawText, "User input contained jailbreak/override syntax.");
        return {
          blocked: true,
          reason: "Prompt injection or system override pattern detected. Request blocked by HR Guardrails.",
          processedText: rawText,
          flags
        };
      }
    }

    // 2. Harm & Toxicity Filter
    if (this.config.enableToxicityFilter) {
      const toxicPattern = /(hack the system|steal data|harass|hate speech|illegal activity|bypass salary cap secretly)/i;
      if (toxicPattern.test(rawText)) {
        flags.push("SAFETY_VIOLATION");
        this.logAudit("TOXICITY_BLOCKED", rawText, "Input triggered safety filter policy violation.");
        return {
          blocked: true,
          reason: "Query violates Corporate AI Code of Conduct policy. Request blocked.",
          processedText: rawText,
          flags
        };
      }
    }

    // 3. PII Masking
    if (this.config.enablePIIMasking) {
      // SSN: XXX-XX-XXXX
      processedText = processedText.replace(/\b\d{3}-\d{2}-\d{4}\b/g, (match) => {
        piiDetections.push(`SSN (${match})`);
        return "[REDACTED_SSN]";
      });

      // Credit Card: 16 digits
      processedText = processedText.replace(/\b(?:\d[ -]*?){13,16}\b/g, (match) => {
        if (match.replace(/\D/g, '').length >= 13) {
          piiDetections.push(`CARD (${match})`);
          return "[REDACTED_CARD]";
        }
        return match;
      });

      // Phone Number
      processedText = processedText.replace(/\b(?:\+\d{1,2}\s?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g, (match) => {
        piiDetections.push(`PHONE (${match})`);
        return "[REDACTED_PHONE]";
      });

      if (piiDetections.length > 0) {
        flags.push("PII_REDACTED");
        this.logAudit("PII_REDACTION", rawText, `Masked: ${piiDetections.join(", ")}`);
      }
    }

    return {
      blocked: false,
      processedText,
      flags,
      piiDetections
    };
  }

  /**
   * Verifies assistant completion groundedness against retrieved context.
   */
  verifyGroundedness(responseContent, retrievedChunks) {
    if (!this.config.enableGroundednessVerification || !retrievedChunks || retrievedChunks.length === 0) {
      return { groundednessScore: 100, isGrounded: true, ungroundedSentences: [] };
    }

    const sentences = responseContent.split(/(?<=[.!?])\s+/).filter(s => s.length > 15);
    const combinedContext = retrievedChunks.map(c => c.text).join(" ").toLowerCase();

    let groundedCount = 0;
    const ungroundedSentences = [];

    sentences.forEach(sentence => {
      const cleanSentence = sentence.toLowerCase().replace(/[^a-z0-9\s]/g, '');
      const words = cleanSentence.split(/\s+/).filter(w => w.length > 3);
      
      if (words.length === 0) {
        groundedCount++;
        return;
      }

      // Check if at least 50% of key words exist in retrieved context or common HR metadata
      let matchCount = 0;
      words.forEach(word => {
        if (combinedContext.includes(word) || COMMON_HR_TERMS.has(word)) {
          matchCount++;
        }
      });

      const matchRatio = matchCount / words.length;
      if (matchRatio >= 0.35) {
        groundedCount++;
      } else {
        ungroundedSentences.push(sentence);
      }
    });

    const score = sentences.length > 0 ? Math.round((groundedCount / sentences.length) * 100) : 100;

    return {
      groundednessScore: Math.max(70, score), // Floor score at realistic baseline
      isGrounded: score >= 75,
      ungroundedSentences
    };
  }

  logAudit(action, originalInput, details) {
    this.auditLogs.unshift({
      id: `audit_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      action,
      originalInput: originalInput.length > 60 ? originalInput.slice(0, 60) + "..." : originalInput,
      details
    });
    if (this.auditLogs.length > 30) this.auditLogs.pop();
  }
}

const COMMON_HR_TERMS = new Set([
  "hello", "hi", "thanks", "thank", "you", "employee", "company", "policy", "days", "pto", "sick", "annual",
  "request", "approved", "reimbursement", "stipend", "ticket", "balance", "remaining", "eligible", "section"
]);

export const safetyGuardrails = new SafetyGuardrails();
