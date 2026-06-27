import { Router, Request, Response } from 'express';
import {
    createRestaurant,
    updateRestaurant,
    deleteRestaurant,
    getRestaurantById,
    getAllRestaurants,
    semanticSearch,
    filterRestaurants,
    CreateRestaurantInput,
    UpdateRestaurantInput,
} from '../services/restaurant.service';

const router = Router();

/**
 * @swagger
 * /api/restaurant-bot/search:
 *   post:
 *     summary: Semantic search for restaurants
 *     description: Search restaurants using natural language queries (semantic search based on embeddings)
 *     tags:
 *       - Restaurant Bot
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - query
 *             properties:
 *               query:
 *                 type: string
 *                 example: "vegetarian restaurants with good ratings"
 *               limit:
 *                 type: number
 *                 example: 10
 *     responses:
 *       200:
 *         description: Search results with similarity scores
 *       500:
 *         description: Search error
 */
router.post('/search', async (req: Request, res: Response) => {
    try {
        const { query, limit = 10 } = req.body;

        if (!query || typeof query !== 'string') {
            res.status(400).json({
                success: false,
                error: 'Query is required and must be a string',
            });
            return;
        }

        const results = await semanticSearch(query, limit);

        res.json({
            success: true,
            data: {
                query,
                results_count: results.length,
                results,
            },
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Search failed',
        });
    }
});

/**
 * @swagger
 * /api/restaurant-bot/filter:
 *   post:
 *     summary: Filter restaurants by criteria
 *     description: Search restaurants by specific filters (cuisine, location, price, rating, tags)
 *     tags:
 *       - Restaurant Bot
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cuisine:
 *                 type: string
 *               location:
 *                 type: string
 *               price_range:
 *                 type: string
 *                 enum: [budget, moderate, expensive, luxury]
 *               min_rating:
 *                 type: number
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Filtered restaurants
 */
router.post('/filter', async (req: Request, res: Response) => {
    try {
        const filters = req.body;
        const results = await filterRestaurants(filters);

        res.json({
            success: true,
            data: {
                filters,
                results_count: results.length,
                results,
            },
        });
    } catch (error) {
        console.error('Filter error:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Filter failed',
        });
    }
});

/**
 * @swagger
 * /api/restaurant-bot/restaurants:
 *   get:
 *     summary: Get all restaurants
 *     tags:
 *       - Restaurant Bot
 *     responses:
 *       200:
 *         description: List of all restaurants
 */
router.get('/restaurants', async (_req: Request, res: Response) => {
    try {
        const restaurants = await getAllRestaurants();

        res.json({
            success: true,
            data: {
                count: restaurants.length,
                restaurants,
            },
        });
    } catch (error) {
        console.error('Error fetching restaurants:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to fetch restaurants',
        });
    }
});

/**
 * @swagger
 * /api/restaurant-bot/restaurants:
 *   post:
 *     summary: Create a new restaurant
 *     tags:
 *       - Restaurant Bot
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - cuisine
 *               - description
 *               - location
 *               - address
 *               - phone
 *               - price_range
 *             properties:
 *               name:
 *                 type: string
 *               cuisine:
 *                 type: array
 *                 items:
 *                   type: string
 *               description:
 *                 type: string
 *               location:
 *                 type: string
 *               address:
 *                 type: string
 *               phone:
 *                 type: string
 *               price_range:
 *                 type: string
 *                 enum: [budget, moderate, expensive, luxury]
 *               rating:
 *                 type: number
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               working_hours:
 *                 type: object
 *     responses:
 *       201:
 *         description: Restaurant created successfully
 */
router.post('/restaurants', async (req: Request<{}, {}, CreateRestaurantInput>, res: Response) => {
    try {
        const input = req.body;

        // Validation
        if (!input.name || !input.cuisine || !input.description || !input.location || !input.address || !input.phone || !input.price_range) {
            res.status(400).json({
                success: false,
                error: 'Missing required fields: name, cuisine, description, location, address, phone, price_range',
            });
            return;
        }

        const restaurant = await createRestaurant(input);

        res.status(201).json({
            success: true,
            data: restaurant,
        });
    } catch (error) {
        console.error('Error creating restaurant:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to create restaurant',
        });
    }
});

/**
 * @swagger
 * /api/restaurant-bot/bulk-insert:
 *   post:
 *     summary: Bulk insert multiple restaurants
 *     description: Insert multiple restaurants at once (accepts array of restaurant objects)
 *     tags:
 *       - Restaurant Bot
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - restaurants
 *             properties:
 *               restaurants:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - name
 *                     - cuisine
 *                     - description
 *                     - location
 *                     - address
 *                     - phone
 *                     - price_range
 *     responses:
 *       201:
 *         description: Restaurants created successfully
 *       400:
 *         description: Invalid request or missing required fields
 */
router.post('/bulk-insert', async (req: Request, res: Response) => {
    try {
        const { restaurants } = req.body;

        if (!Array.isArray(restaurants) || restaurants.length === 0) {
            res.status(400).json({
                success: false,
                error: 'Request must contain a "restaurants" array with at least one restaurant',
            });
            return;
        }

        // Validate all restaurants
        const invalidRestaurants = restaurants.filter(
            (r: CreateRestaurantInput) =>
                !r.name || !r.cuisine || !r.description || !r.location || !r.address || !r.phone || !r.price_range
        );

        if (invalidRestaurants.length > 0) {
            res.status(400).json({
                success: false,
                error: 'Some restaurants have missing required fields: name, cuisine, description, location, address, phone, price_range',
                invalid_count: invalidRestaurants.length,
            });
            return;
        }

        // Insert all restaurants
        const createdRestaurants = [];
        const errors: any[] = [];

        for (let i = 0; i < restaurants.length; i++) {
            try {
                const restaurant = await createRestaurant(restaurants[i]);
                createdRestaurants.push(restaurant);
            } catch (error) {
                errors.push({
                    index: i,
                    name: restaurants[i].name,
                    error: error instanceof Error ? error.message : 'Unknown error',
                });
            }
        }

        res.status(201).json({
            success: true,
            data: {
                total_requested: restaurants.length,
                created_count: createdRestaurants.length,
                error_count: errors.length,
                restaurants: createdRestaurants,
                errors: errors.length > 0 ? errors : undefined,
            },
        });
    } catch (error) {
        console.error('Bulk insert error:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Bulk insert failed',
        });
    }
});

/**
 * @swagger
 * /api/restaurant-bot/restaurants/{id}:
 *   get:
 *     summary: Get restaurant by ID
 *     tags:
 *       - Restaurant Bot
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Restaurant details
 *       404:
 *         description: Restaurant not found
 */
router.get('/restaurants/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const restaurant = await getRestaurantById(id as string);

        if (!restaurant) {
            res.status(404).json({
                success: false,
                error: 'Restaurant not found',
            });
            return;
        }

        res.json({
            success: true,
            data: restaurant,
        });
    } catch (error) {
        console.error('Error fetching restaurant:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to fetch restaurant',
        });
    }
});

/**
 * @swagger
 * /api/restaurant-bot/restaurants/{id}:
 *   put:
 *     summary: Update restaurant
 *     description: Update restaurant details and regenerate embeddings
 *     tags:
 *       - Restaurant Bot
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Restaurant updated successfully
 *       404:
 *         description: Restaurant not found
 */
router.put('/restaurants/:id', async (req: Request<{ id: string }, {}, UpdateRestaurantInput>, res: Response) => {
    try {
        const { id } = req.params;
        const input = req.body;

        const restaurant = await updateRestaurant(id, input);

        if (!restaurant) {
            res.status(404).json({
                success: false,
                error: 'Restaurant not found',
            });
            return;
        }

        res.json({
            success: true,
            data: restaurant,
        });
    } catch (error) {
        console.error('Error updating restaurant:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to update restaurant',
        });
    }
});

/**
 * @swagger
 * /api/restaurant-bot/restaurants/{id}:
 *   delete:
 *     summary: Delete restaurant
 *     tags:
 *       - Restaurant Bot
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Restaurant deleted successfully
 *       404:
 *         description: Restaurant not found
 */
router.delete('/restaurants/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const deleted = await deleteRestaurant(id as string);

        if (!deleted) {
            res.status(404).json({
                success: false,
                error: 'Restaurant not found',
            });
            return;
        }

        res.json({
            success: true,
            message: 'Restaurant deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting restaurant:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to delete restaurant',
        });
    }
});

export default router;
