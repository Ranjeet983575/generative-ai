import { Restaurant, IRestaurant } from '../models/restaurant.model';
import { generateRestaurantEmbedding, cosineSimilarity } from './embedding.service';

export interface CreateRestaurantInput {
    name: string;
    cuisine: string[];
    description: string;
    location: string;
    address: string;
    phone: string;
    price_range: 'budget' | 'moderate' | 'expensive' | 'luxury';
    rating?: number;
    working_hours?: {
        monday_to_friday?: string;
        saturday?: string;
        sunday?: string;
    };
    tags?: string[];
}

export interface UpdateRestaurantInput extends Partial<CreateRestaurantInput> { }

export interface SearchResult {
    restaurant: IRestaurant;
    similarity_score: number;
}

/**
 * Create a new restaurant with generated embedding
 */
export async function createRestaurant(input: CreateRestaurantInput): Promise<IRestaurant> {
    try {
        // Generate embedding for restaurant
        const embedding = await generateRestaurantEmbedding({
            name: input.name,
            cuisine: input.cuisine,
            description: input.description,
            location: input.location,
            tags: input.tags || [],
        });

        // Create restaurant document
        const restaurant = new Restaurant({
            ...input,
            vector_embedding: embedding,
        });

        await restaurant.save();
        return restaurant;
    } catch (error) {
        throw new Error(`Failed to create restaurant: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Update an existing restaurant and regenerate embedding
 */
export async function updateRestaurant(
    id: string,
    input: UpdateRestaurantInput
): Promise<IRestaurant | null> {
    try {
        const restaurant = await Restaurant.findById(id);
        if (!restaurant) {
            return null;
        }

        // Update fields
        Object.assign(restaurant, input);

        // Regenerate embedding if relevant fields changed
        if (input.name || input.cuisine || input.description || input.location || input.tags) {
            const embedding = await generateRestaurantEmbedding({
                name: restaurant.name,
                cuisine: restaurant.cuisine,
                description: restaurant.description,
                location: restaurant.location,
                tags: restaurant.tags,
            });
            restaurant.vector_embedding = embedding;
        }

        await restaurant.save();
        return restaurant;
    } catch (error) {
        throw new Error(`Failed to update restaurant: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Delete a restaurant
 */
export async function deleteRestaurant(id: string): Promise<boolean> {
    try {
        const result = await Restaurant.findByIdAndDelete(id);
        return result !== null;
    } catch (error) {
        throw new Error(`Failed to delete restaurant: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Get restaurant by ID
 */
export async function getRestaurantById(id: string): Promise<IRestaurant | null> {
    try {
        return await Restaurant.findById(id);
    } catch (error) {
        throw new Error(`Failed to fetch restaurant: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Get all restaurants
 */
export async function getAllRestaurants(): Promise<IRestaurant[]> {
    try {
        return await Restaurant.find().sort({ createdAt: -1 });
    } catch (error) {
        throw new Error(`Failed to fetch restaurants: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Semantic search - find restaurants similar to query
 */
export async function semanticSearch(
    query: string,
    limit: number = 10
): Promise<SearchResult[]> {
    try {
        // Generate embedding for query
        const queryEmbedding = await generateRestaurantEmbedding({
            name: query,
            cuisine: [],
            description: query,
            location: '',
            tags: [],
        });

        // Get all restaurants
        const allRestaurants = await Restaurant.find();

        // Calculate similarity scores
        const results = allRestaurants
            .map((restaurant: IRestaurant) => ({
                restaurant,
                similarity_score: cosineSimilarity(queryEmbedding, restaurant.vector_embedding),
            }))
            .sort((a: any, b: any) => b.similarity_score - a.similarity_score)
            .slice(0, limit)
            .filter((result: any) => result.similarity_score > 0.3); // Filter by minimum relevance

        return results;
    } catch (error) {
        throw new Error(`Search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Search by multiple filters
 */
export async function filterRestaurants(filters: {
    cuisine?: string;
    location?: string;
    price_range?: string;
    min_rating?: number;
    tags?: string[];
}): Promise<IRestaurant[]> {
    try {
        const query: any = {};

        if (filters.cuisine) {
            query.cuisine = filters.cuisine;
        }
        if (filters.location) {
            query.location = new RegExp(filters.location, 'i');
        }
        if (filters.price_range) {
            query.price_range = filters.price_range;
        }
        if (filters.min_rating) {
            query.rating = { $gte: filters.min_rating };
        }
        if (filters.tags && filters.tags.length > 0) {
            query.tags = { $in: filters.tags };
        }

        return await Restaurant.find(query);
    } catch (error) {
        throw new Error(`Filter failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
