import 'dotenv/config';
import express, { Request, Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import { connectDB } from './config/mongodb';
import llmRoutes from './routes/llm.routes';
import ragRoutes from './routes/rag.routes';
import restaurantBotRoutes from './routes/restaurant_bot.routes';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (_req: Request, res: Response) => {
    res.json({
        message: 'Express + TypeScript server is running.',
        readyForGenAI: true,
        endpoints: {
            llm: '/api/llm',
            rag: '/api/rag',
            restaurant_bot: '/api/restaurant-bot',
            docs: '/api-docs',
        },
    });
});

app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
});

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// LLM Routes
app.use('/api/llm', llmRoutes);

// RAG Routes
app.use('/api/rag', ragRoutes);

// Restaurant Bot Routes
app.use('/api/restaurant-bot', restaurantBotRoutes);

// Connect to MongoDB and start server
connectDB().then(() => {
    app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
        console.log(`Swagger UI available at http://localhost:${port}/api-docs`);
    });
});
