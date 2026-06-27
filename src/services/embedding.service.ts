import { pipeline, env } from '@xenova/transformers';

// Set environment for local model usage
env.allowLocalModels = true;
env.allowRemoteModels = true;

// Global pipeline instance
let embeddingPipeline: any = null;

/**
 * Initialize the sentence transformer pipeline
 */
async function getEmbeddingPipeline() {
    if (!embeddingPipeline) {
        console.log('Loading Sentence Transformer model...');
        embeddingPipeline = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
            quantized: true,
        });
        console.log('✓ Sentence Transformer model loaded');
    }
    return embeddingPipeline;
}

/**
 * Normalize vector to unit length (L2 normalization)
 */
function normalizeVector(vec: number[]): number[] {
    const norm = Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0));
    if (norm === 0) return vec;
    return vec.map(val => val / norm);
}

/**
 * Generate embedding vector for text using Sentence Transformer
 * Returns a 384-dimensional vector
 */
export async function generateEmbedding(text: string): Promise<number[]> {
    try {
        const extractor = await getEmbeddingPipeline();

        // Generate embeddings
        const result = await extractor(text, {
            pooling: 'mean',
            normalize: true,
        });

        // Convert to array and ensure it's numbers
        const embedding = Array.from(result.data as any) as number[];

        // Additional normalization for consistency
        return normalizeVector(embedding);
    } catch (error) {
        throw new Error(`Failed to generate embedding: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Generate combined embedding from restaurant data
 * Combines name, cuisine, description, location, tags with weights
 */
export async function generateRestaurantEmbedding(restaurantData: {
    name: string;
    cuisine: string[];
    description: string;
    location: string;
    tags: string[];
}): Promise<number[]> {
    try {
        // Combine all text fields with emphasis on important ones
        const combinedText = `
            restaurant name: ${restaurantData.name}
            cuisine types: ${restaurantData.cuisine.join(', ')}
            description: ${restaurantData.description}
            location: ${restaurantData.location}
            tags: ${restaurantData.tags.join(', ')}
        `.trim();

        const embedding = await generateEmbedding(combinedText);
        return embedding;
    } catch (error) {
        throw new Error(`Failed to generate restaurant embedding: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Calculate cosine similarity between two vectors
 * Returns score between -1 and 1 (higher = more similar)
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
        throw new Error('Vectors must have same dimensions');
    }

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        magnitudeA += vecA[i] * vecA[i];
        magnitudeB += vecB[i] * vecB[i];
    }

    const magnitude = Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);
    if (magnitude === 0) return 0;

    return dotProduct / magnitude;
}
