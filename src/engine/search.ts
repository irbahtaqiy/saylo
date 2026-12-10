export interface SearchDocument {
  id: string;
  title: string;
  body: string;
  tags?: string[];
}

export interface SearchHit {
  id: string;
  score: number;
}

export interface SearchResponse {
  hits: SearchHit[];
  correctedQuery: string | null;
}

const ALPHABET = "abcdefghijklmnopqrstuvwxyz'";

function tokenize(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z0-9']+/g);
  return matches ?? [];
}

function edits1(word: string): Set<string> {
  const edits = new Set<string>();
  for (let i = 0; i <= word.length; i++) {
    const left = word.slice(0, i);
    const right = word.slice(i);
    if (right.length > 0) edits.add(left + right.slice(1));
    if (right.length > 1) edits.add(left + right[1] + right[0] + right.slice(2));
    if (right.length > 0) {
      for (const ch of ALPHABET) {
        edits.add(left + ch + right.slice(1));
      }
    }
    for (const ch of ALPHABET) {
      edits.add(left + ch + right);
    }
  }
  return edits;
}

// Offline inverted index with TF-IDF ranking and Norvig 1-edit query auto-correction.
export class OfflineVocabSearchEngine {
  private invertedIndex = new Map<string, Set<string>>();
  private docTermCounts = new Map<string, Map<string, number>>();
  private docLengths = new Map<string, number>();
  private corpusFrequency = new Map<string, number>();
  private docIds = new Set<string>();

  constructor(documents: SearchDocument[] = []) {
    for (const doc of documents) {
      this.addDocument(doc);
    }
  }

  addDocument(doc: SearchDocument): void {
    this.docIds.add(doc.id);
    // Repeat title tokens twice so title matches rank higher than body mentions.
    const combined = `${doc.title} ${doc.title} ${doc.body} ${(doc.tags ?? []).join(' ')}`;
    const tokens = tokenize(combined);
    const termMap = new Map<string, number>();

    for (const token of tokens) {
      termMap.set(token, (termMap.get(token) ?? 0) + 1);
      this.corpusFrequency.set(token, (this.corpusFrequency.get(token) ?? 0) + 1);

      let posting = this.invertedIndex.get(token);
      if (!posting) {
        posting = new Set<string>();
        this.invertedIndex.set(token, posting);
      }
      posting.add(doc.id);
    }

    this.docTermCounts.set(doc.id, termMap);
    this.docLengths.set(doc.id, Math.max(1, tokens.length));
  }

  private correctToken(token: string): { token: string; changed: boolean } {
    if (this.corpusFrequency.has(token) || token.length < 3) {
      return { token, changed: false };
    }

    // Prefix match before edit-1 so typing "coff" resolves directly to "coffee".
    let bestPrefix: string | null = null;
    let bestPrefixFreq = -1;
    for (const [known, freq] of this.corpusFrequency.entries()) {
      if (known.startsWith(token) && freq > bestPrefixFreq) {
        bestPrefix = known;
        bestPrefixFreq = freq;
      }
    }
    if (bestPrefix) {
      return { token: bestPrefix, changed: false };
    }

    let bestCandidate: string | null = null;
    let bestFreq = -1;
    for (const candidate of edits1(token)) {
      const freq = this.corpusFrequency.get(candidate);
      if (freq !== undefined && freq > bestFreq) {
        bestFreq = freq;
        bestCandidate = candidate;
      }
    }

    if (bestCandidate) {
      return { token: bestCandidate, changed: true };
    }
    return { token, changed: false };
  }

  search(rawQuery: string): SearchResponse {
    const rawTokens = tokenize(rawQuery);
    if (rawTokens.length === 0) {
      return { hits: [], correctedQuery: null };
    }

    let anyCorrected = false;
    const resolvedTokens = rawTokens.map((t) => {
      const resolved = this.correctToken(t);
      if (resolved.changed) anyCorrected = true;
      return resolved.token;
    });

    const candidateDocIds = new Set<string>();
    for (const token of resolvedTokens) {
      const posting = this.invertedIndex.get(token);
      if (posting) {
        for (const id of posting) candidateDocIds.add(id);
      }
    }

    const totalDocs = this.docIds.size;
    const hits: SearchHit[] = [];

    for (const id of candidateDocIds) {
      const termMap = this.docTermCounts.get(id)!;
      const docLen = this.docLengths.get(id) ?? 1;
      let score = 0;

      for (const token of resolvedTokens) {
        const count = termMap.get(token) ?? 0;
        if (count === 0) continue;
        const tf = count / docLen;
        const df = this.invertedIndex.get(token)?.size ?? 0;
        const idf = Math.log(1 + totalDocs / (1 + df));
        score += tf * idf;
      }

      if (score > 0) {
        hits.push({ id, score: Number(score.toFixed(6)) });
      }
    }

    hits.sort((a, b) => b.score - a.score);

    return {
      hits,
      correctedQuery: anyCorrected ? resolvedTokens.join(' ') : null,
    };
  }
}
