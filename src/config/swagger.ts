import swaggerJsdoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Generative AI API',
            version: '1.0.0',
            description: 'API for querying Groq LLM with Express and TypeScript',
            contact: {
                name: 'API Support',
            },
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Development server',
            },
            {
                url: 'https://api.example.com',
                description: 'Production server',
            },
        ],
        components: {
            schemas: {
                LLMQueryRequest: {
                    type: 'object',
                    required: ['message'],
                    properties: {
                        message: {
                            type: 'string',
                            description: 'The message to send to the LLM',
                            example: 'What is TypeScript?',
                        },
                        systemPrompt: {
                            type: 'string',
                            description: 'Optional system prompt to guide the LLM behavior',
                            example: 'You are a helpful coding assistant.',
                        },
                    },
                },
                LLMQueryResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: true,
                        },
                        data: {
                            type: 'object',
                            properties: {
                                content: {
                                    type: 'string',
                                    description: 'The response from the LLM',
                                },
                                model: {
                                    type: 'string',
                                    description: 'The model used',
                                    example: 'llama-3.1-8b-instant',
                                },
                                tokens_used: {
                                    type: 'object',
                                    properties: {
                                        prompt_tokens: {
                                            type: 'number',
                                        },
                                        completion_tokens: {
                                            type: 'number',
                                        },
                                        total_tokens: {
                                            type: 'number',
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: false,
                        },
                        error: {
                            type: 'string',
                            description: 'Error message',
                        },
                    },
                },
            },
        },
    },
    apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
