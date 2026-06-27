import { knowledgeBase, Document } from '../config/knowledgebase';

/**
 * Calculate similarity between two strings using simple algorithm
 * Returns a score between 0 and 1
 */
function calculateSimilarity(str1: string, str2: string): number {
    const s1 = str1.toLowerCase().split(/\s+/);
    const s2 = str2.toLowerCase().split(/\s+/);

    const intersection = s1.filter(word => s2.includes(word)).length;
    const union = new Set([...s1, ...s2]).size;

    return union === 0 ? 0 : intersection / union;
}

/**
 * Retrieve documents relevant to a query
 */
export function retrieveDocuments(query: string, topK: number = 3): Document[] {
    const scores = knowledgeBase.documents.map(doc => ({
        doc,
        score: calculateSimilarity(query, doc.content),
    }));

    // Sort by score descending and return top K
    return scores
        .sort((a, b) => b.score - a.score)
        .slice(0, topK)
        .filter(item => item.score > 0) // Only return if there's some relevance
        .map(item => item.doc);
}

/**
 * Add a document to the knowledge base
 */
export function addDocument(content: string, metadata?: Record<string, any>): Document {
    const id = String(knowledgeBase.documents.length + 1);
    const doc: Document = {
        id,
        content,
        metadata,
        createdAt: new Date(),
    };

    knowledgeBase.documents.push(doc);
    return doc;
}

/**
 * Delete a document from the knowledge base
 */
export function deleteDocument(documentId: string): boolean {
    const index = knowledgeBase.documents.findIndex(doc => doc.id === documentId);
    if (index !== -1) {
        knowledgeBase.documents.splice(index, 1);
        return true;
    }
    return false;
}

/**
 * Get all documents
 */
export function getAllDocuments(): Document[] {
    return knowledgeBase.documents;
}

/**
 * Get document by ID
 */
export function getDocumentById(id: string): Document | undefined {
    return knowledgeBase.documents.find(doc => doc.id === id);
}
