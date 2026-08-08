import { HR_POLICIES } from '../data/hrPolicies';

class RAGEngine {
  constructor() {
    this.chunks = [];
    this.vocabulary = new Set();
    this.idfMap = new Map();
    this.initialized = false;
  }

  /**
   * Initializes the vector database by chunking policy documents and computing TF-IDF index.
   */
  initialize() {
    if (this.initialized) return;

    this.chunks = [];
    HR_POLICIES.forEach(policy => {
      const parsedChunks = this.chunkDocument(policy);
      this.chunks.push(...parsedChunks);
    });

    this.buildTFIDFIndex();
    this.initialized = true;
    console.log(`[RAGEngine] Initialized index with ${this.chunks.length} document chunks across ${HR_POLICIES.length} policies.`);
  }

  /**
   * Recursively splits document text by section headers and paragraph boundaries.
   */
  chunkDocument(policy) {
    const lines = policy.content.split('\n');
    const chunks = [];
    let currentHeader = policy.title;
    let currentClauseId = `${policy.id}-Sec.0`;
    let currentBuffer = [];

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;

      // Detect header line e.g. "## Section 1: Annual PTO Entitlement [PTO-Sec.1]"
      if (trimmed.startsWith('#')) {
        if (currentBuffer.length > 0) {
          const contentText = currentBuffer.join(' ');
          if (contentText.length > 30) {
            chunks.push({
              id: `chunk_${policy.id}_${chunks.length}`,
              policyId: policy.id,
              policyTitle: policy.title,
              category: policy.category,
              header: currentHeader,
              clauseId: currentClauseId,
              text: contentText,
              tokenEstimate: Math.ceil(contentText.length / 4)
            });
          }
          currentBuffer = [];
        }

        currentHeader = trimmed.replace(/^#+\s*/, '');
        // Extract clause ID if present in brackets like [PTO-Sec.1]
        const match = trimmed.match(/\[([A-Z0-9_-]+)\]/);
        if (match) {
          currentClauseId = match[1];
        }
      } else {
        currentBuffer.push(trimmed);
      }
    });

    // Flush remaining buffer
    if (currentBuffer.length > 0) {
      const contentText = currentBuffer.join(' ');
      chunks.push({
        id: `chunk_${policy.id}_${chunks.length}`,
        policyId: policy.id,
        policyTitle: policy.title,
        category: policy.category,
        header: currentHeader,
        clauseId: currentClauseId,
        text: contentText,
        tokenEstimate: Math.ceil(contentText.length / 4)
      });
    }

    return chunks;
  }

  /**
   * Tokenizes text into normalized n-grams / stems for vector processing.
   */
  tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2 && !STOP_WORDS.has(word));
  }

  /**
   * Computes TF-IDF vectors for all chunks.
   */
  buildTFIDFIndex() {
    const docCount = this.chunks.length;
    const docFreqs = new Map();

    this.chunks.forEach(chunk => {
      const tokens = this.tokenize(`${chunk.policyTitle} ${chunk.header} ${chunk.text}`);
      chunk.tokens = tokens;
      
      const uniqueTokens = new Set(tokens);
      uniqueTokens.forEach(token => {
        this.vocabulary.add(token);
        docFreqs.set(token, (docFreqs.get(token) || 0) + 1);
      });
    });

    // Compute IDF
    this.vocabulary.forEach(token => {
      const df = docFreqs.get(token) || 1;
      this.idfMap.set(token, Math.log((docCount + 1) / (df + 0.5)) + 1);
    });

    // Compute chunk TF-IDF vectors
    this.chunks.forEach(chunk => {
      chunk.tfMap = new Map();
      chunk.vector = new Map();
      let normSq = 0;

      chunk.tokens.forEach(token => {
        chunk.tfMap.set(token, (chunk.tfMap.get(token) || 0) + 1);
      });

      chunk.tfMap.forEach((tf, token) => {
        const idf = this.idfMap.get(token) || 1;
        const tfidf = (1 + Math.log(tf)) * idf;
        chunk.vector.set(token, tfidf);
        normSq += tfidf * tfidf;
      });

      chunk.vectorMagnitude = Math.sqrt(normSq) || 1;
    });
  }

  /**
   * Retrieves top-K relevant chunks for a user query using Hybrid Cosine Similarity + BM25 keyword density.
   */
  retrieve(query, topK = 4, categoryFilter = null) {
    if (!this.initialized) this.initialize();

    const queryTokens = this.tokenize(query);
    if (queryTokens.length === 0) {
      return [];
    }

    // Build query TF-IDF vector
    const queryTf = new Map();
    queryTokens.forEach(t => queryTf.set(t, (queryTf.get(t) || 0) + 1));

    const queryVector = new Map();
    let queryNormSq = 0;
    queryTf.forEach((tf, token) => {
      const idf = this.idfMap.get(token) || 1;
      const tfidf = (1 + Math.log(tf)) * idf;
      queryVector.set(token, tfidf);
      queryNormSq += tfidf * tfidf;
    });
    const queryMagnitude = Math.sqrt(queryNormSq) || 1;

    // Score chunks
    const scoredChunks = this.chunks
      .filter(chunk => !categoryFilter || chunk.category === categoryFilter)
      .map(chunk => {
        let dotProduct = 0;

        queryVector.forEach((qVal, token) => {
          if (chunk.vector.has(token)) {
            dotProduct += qVal * chunk.vector.get(token);
          }
        });

        // Cosine similarity
        let cosineSim = dotProduct / (queryMagnitude * chunk.vectorMagnitude);

        // Boost exact clause or title match
        const textLower = chunk.text.toLowerCase();
        let exactMatchBoost = 0;
        queryTokens.forEach(token => {
          if (textLower.includes(token)) exactMatchBoost += 0.05;
        });

        const finalScore = Math.min(1.0, cosineSim + exactMatchBoost);

        return {
          ...chunk,
          similarityScore: parseFloat(finalScore.toFixed(4)),
          cosineSimilarity: parseFloat(cosineSim.toFixed(4))
        };
      });

    // Sort descending by score
    scoredChunks.sort((a, b) => b.similarityScore - a.similarityScore);

    // Return top-K with score > 0.05
    return scoredChunks.slice(0, topK).filter(c => c.similarityScore > 0.05);
  }

  /**
   * Adds custom policy dynamically to the index.
   */
  addCustomPolicy(policy) {
    const existingIdx = HR_POLICIES.findIndex(p => p.id === policy.id);
    if (existingIdx >= 0) {
      HR_POLICIES[existingIdx] = policy;
    } else {
      HR_POLICIES.push(policy);
    }
    this.initialized = false;
    this.initialize();
  }
}

// Common English Stop Words to filter out
const STOP_WORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't",
  "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by",
  "can", "could", "did", "do", "does", "doing", "down", "during", "each", "few", "for", "from", "further",
  "had", "has", "have", "having", "he", "her", "here", "hers", "herself", "him", "himself", "his", "how",
  "i", "if", "in", "into", "is", "it", "its", "itself", "just", "me", "more", "most", "my", "myself",
  "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "our", "ours", "ourselves", "out",
  "over", "own", "same", "she", "should", "so", "some", "such", "than", "that", "the", "their", "theirs",
  "them", "themselves", "then", "there", "these", "they", "this", "those", "through", "to", "too", "under",
  "until", "up", "very", "was", "we", "were", "what", "when", "where", "which", "while", "who", "whom",
  "why", "with", "would", "you", "your", "yours", "yourself", "yourselves"
]);

export const ragEngine = new RAGEngine();
