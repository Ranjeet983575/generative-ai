import { queryLLM, LLMQueryRequest } from './llm.service';
import { retrieveDocuments } from './retrieval.service';

export interface RAGQueryRequest {
    query: string;
    systemPrompt?: string;
    topK?: number;
}

export interface RAGQueryResponse {
    query: string;
    answer: string;
    context: {
        documentCount: number;
        documents: Array<{
            id: string;
            content: string;
            metadata?: Record<string, any>;
        }>;
    };
    model: string;
    tokens_used?: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
    };
}

/**
 * Query the LLM with RAG - retrieves relevant documents and includes them as context
 */
export async function queryWithRAG(request: RAGQueryRequest): Promise<RAGQueryResponse> {
    try {
        const topK = request.topK || 3;

        // Retrieve relevant documents
        const relevantDocs = retrieveDocuments(request.query, topK);

        // Build context from retrieved documents
        const contextText = relevantDocs
            .map((doc, index) => `Document ${index + 1}:\n${doc.content}`)
            .join('\n\n');

        // Create an enhanced system prompt with context
        const enhancedSystemPrompt =
            (request.systemPrompt || 'You are a helpful assistant.') +
            '\n\nHere is relevant context information:\n' +
            (contextText || 'No relevant documents found.');

        // Query the LLM with context
        const llmRequest: LLMQueryRequest = {
            message: request.query,
            systemPrompt: enhancedSystemPrompt,
        };

        const llmResponse = await queryLLM(llmRequest);

        return {
            query: request.query,
            answer: llmResponse.content,
            context: {
                documentCount: relevantDocs.length,
                documents: relevantDocs.map(doc => ({
                    id: doc.id,
                    content: doc.content,
                    metadata: doc.metadata,
                })),
            },
            model: llmResponse.model,
            tokens_used: llmResponse.tokens_used,
        };
    } catch (error) {
        throw new Error(`RAG Query failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
