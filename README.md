# Generative AI Restaurant Bot API

A TypeScript-based REST API for semantic search and RAG (Retrieval-Augmented Generation) with restaurant management. Combines Groq LLM, MongoDB, and Sentence Transformers for intelligent search.

## Features

- **LLM Query API** - Query Groq LLM directly
- **RAG API** - Retrieval-Augmented Generation with knowledge base
- **Restaurant Bot** - Semantic search for restaurants with vector embeddings
- **Semantic Search** - Find restaurants using natural language (e.g., "vegetarian restaurants")
- **Menu Management** - Store and manage restaurant menus with prices, descriptions, and preferences
- **CRUD Operations** - Create, read, update, delete restaurants and menus
- **Bulk Insert** - Insert single or multiple restaurants with menus at once
- **Swagger UI** - Interactive API documentation

## Data Model

### Restaurant Fields
- `name` - Restaurant name
- `cuisine` - Array of cuisine types
- `description` - Restaurant description
- `location` - City/Area
- `address` - Full address
- `phone` - Contact number
- `price_range` - budget | moderate | expensive | luxury
- `rating` - 0-5 stars
- `tags` - Array of tags
- `menus` - Array of menu items
- `working_hours` - Business hours for each day
- `vector_embedding` - Auto-generated semantic embedding

### Menu Item Fields
- `name` - Dish name
- `description` - Dish description
- `price` - Price in local currency
- `category` - Starters | Main Course | Curries | Breads | Rice | Desserts | Beverages | etc.
- `vegetarian` - true/false
- `spicy_level` - mild | medium | spicy | very_spicy

## Setup

### Prerequisites
- Node.js 16+
- MongoDB (local or Atlas)
- Groq API key

### Installation

```bash
# Clone repository
git clone https://github.com/Ranjeet983575/generative-ai.git
cd generative-ai

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Add your Groq API key to .env
GROQ_API_KEY=your_key_here
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/generative-ai
```

### Run Development Server

```bash
npm run dev
```

Server runs at `http://localhost:3000`
Swagger UI at `http://localhost:3000/api-docs`

## Sample Data - Indian Restaurants in Hyderabad

A complete sample dataset is available in `sample-data-hyderabad.json` with 6 authentic Indian restaurants:

1. **Hyderabadi Delights** - Heritage Hyderabadi cuisine with 21 menu items
2. **Spice Garden Hyderabad** - Authentic Andhra cuisine with 20 menu items
3. **Royal Nizami** - Royal Nizami heritage dishes with 20 menu items
4. **Masala Magic** - North Indian cuisine with 20 menu items
5. **Tandoor Express** - Specialized tandoori restaurant with 20 menu items
6. **Vegetarian Paradise** - 100% vegetarian with 20 menu items

**Total: 6 restaurants with 121 menu items ready to insert into MongoDB**

## API Endpoints

### Restaurant Bot - Insert Data

#### Insert Single Restaurant with Menus
```bash
curl -X POST http://localhost:3000/api/restaurant-bot/restaurants \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Hyderabadi Delights",
    "cuisine": ["Indian", "Hyderabadi"],
    "description": "Authentic Hyderabadi cuisine since 1985",
    "location": "Secunderabad",
    "address": "123 AP Road, Secunderabad, Hyderabad 500003",
    "phone": "+91-40-27656789",
    "price_range": "moderate",
    "rating": 4.7,
    "tags": ["authentic", "biryani", "heritage"],
    "menus": [
      {
        "name": "Chicken Biryani",
        "description": "Fragrant basmati rice cooked with tender chicken",
        "price": 250,
        "category": "Main Course",
        "vegetarian": false,
        "spicy_level": "medium"
      },
      {
        "name": "Paneer Tikka",
        "description": "Cottage cheese cubes grilled in tandoor",
        "price": 180,
        "category": "Starters",
        "vegetarian": true,
        "spicy_level": "medium"
      }
    ]
  }'
```

#### Insert Multiple Restaurants (Bulk) - From Sample Data
```bash
# First, copy the sample data from sample-data-hyderabad.json
# Then use bulk-insert endpoint:

curl -X POST http://localhost:3000/api/restaurant-bot/bulk-insert \
  -H "Content-Type: application/json" \
  -d @sample-data-hyderabad.json
```

Or with curl and jq:
```bash
curl -X POST http://localhost:3000/api/restaurant-bot/bulk-insert \
  -H "Content-Type: application/json" \
  -d "$(cat sample-data-hyderabad.json)"
```

### Restaurant Bot - Search

#### Semantic Search
```bash
# Find restaurants using natural language
curl -X POST http://localhost:3000/api/restaurant-bot/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "authentic Indian spicy food in Hyderabad",
    "limit": 5
  }'

# Example queries:
# "vegetarian restaurants"
# "luxury fine dining"
# "budget biryani"
# "authentic Hyderabadi cuisine"
# "tandoori chicken"
```

#### Filter Search
```bash
curl -X POST http://localhost:3000/api/restaurant-bot/filter \
  -H "Content-Type: application/json" \
  -d '{
    "cuisine": "Indian",
    "location": "Secunderabad",
    "price_range": "moderate",
    "min_rating": 4.0,
    "tags": ["authentic"]
  }'
```

### Restaurant Bot - CRUD

#### Get All Restaurants
```bash
curl http://localhost:3000/api/restaurant-bot/restaurants
```

#### Get Restaurant by ID
```bash
curl http://localhost:3000/api/restaurant-bot/restaurants/{id}
```

#### Update Restaurant
```bash
curl -X PUT http://localhost:3000/api/restaurant-bot/restaurants/{id} \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 4.8,
    "tags": ["highly-recommended"]
  }'
```

#### Delete Restaurant
```bash
curl -X DELETE http://localhost:3000/api/restaurant-bot/restaurants/{id}
```

## Quick Start Guide

### 1. Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**MongoDB Atlas:**
- Update MONGODB_URI in .env with your connection string

### 2. Start Development Server
```bash
npm run dev
```

### 3. Insert Sample Data

**Option A: Using bulk-insert endpoint**
```bash
# Copy all sample data from sample-data-hyderabad.json
curl -X POST http://localhost:3000/api/restaurant-bot/bulk-insert \
  -H "Content-Type: application/json" \
  -d "$(cat sample-data-hyderabad.json)"
```

**Option B: Using Swagger UI**
1. Open http://localhost:3000/api-docs
2. Navigate to POST /api/restaurant-bot/bulk-insert
3. Copy data from sample-data-hyderabad.json into the request body
4. Click Execute

### 4. Test Semantic Search

```bash
# Search for Hyderabadi biryani
curl -X POST http://localhost:3000/api/restaurant-bot/search \
  -H "Content-Type: application/json" \
  -d '{"query": "biryani", "limit": 5}'

# Search for vegetarian restaurants
curl -X POST http://localhost:3000/api/restaurant-bot/search \
  -H "Content-Type: application/json" \
  -d '{"query": "vegetarian", "limit": 5}'

# Search for tandoori
curl -X POST http://localhost:3000/api/restaurant-bot/search \
  -H "Content-Type: application/json" \
  -d '{"query": "tandoori", "limit": 5}'
```

### 5. Test Filter Search

```bash
# Find budget restaurants
curl -X POST http://localhost:3000/api/restaurant-bot/filter \
  -H "Content-Type: application/json" \
  -d '{"price_range": "budget"}'

# Find luxury restaurants with high rating
curl -X POST http://localhost:3000/api/restaurant-bot/filter \
  -H "Content-Type: application/json" \
  -d '{"price_range": "luxury", "min_rating": 4.5}'
```

## Project Structure

```
src/
├── config/
│   ├── mongodb.ts       - MongoDB connection
│   ├── groq.ts          - Groq LLM configuration
│   └── swagger.ts       - Swagger/OpenAPI documentation
├── models/
│   └── restaurant.model.ts - Restaurant & Menu schemas
├── services/
│   ├── embedding.service.ts      - Sentence Transformer embeddings
│   ├── restaurant.service.ts     - Restaurant CRUD & semantic search
│   ├── llm.service.ts            - Groq LLM queries
│   └── rag.service.ts            - RAG implementation
├── routes/
│   ├── llm.routes.ts             - LLM endpoints
│   ├── rag.routes.ts             - RAG endpoints
│   └── restaurant_bot.routes.ts  - Restaurant endpoints
├── index.ts             - Main server file
├── .env                 - Environment variables (keep secret)
├── .env.example         - Environment template
├── package.json         - Dependencies
├── tsconfig.json        - TypeScript configuration
└── sample-data-hyderabad.json - Sample restaurants with menus

## Technologies Used

- **Express.js** (v4.19.2) - REST API framework
- **TypeScript** (v5.7.3) - Type-safe JavaScript
- **MongoDB & Mongoose** (v8.0.0) - Database and ODM
- **@xenova/transformers** (v2.6.4) - Sentence embeddings
- **Groq SDK** (v1.3.0) - LLM integration
- **Swagger/OpenAPI** - API documentation
- **tsx** - TypeScript execution

## Environment Variables

```
# Groq API Configuration
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant

# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database_name

# Server Configuration
PORT=3000
```

## API Response Examples

### Successful Bulk Insert
```json
{
  "success": true,
  "data": {
    "total_requested": 6,
    "created_count": 6,
    "error_count": 0,
    "restaurants": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Hyderabadi Delights",
        "cuisine": ["Indian", "Hyderabadi"],
        "menus": [
          {
            "name": "Chicken Biryani",
            "description": "...",
            "price": 250,
            "category": "Main Course",
            "vegetarian": false,
            "spicy_level": "medium"
          }
        ],
        "rating": 4.7
      }
    ]
  }
}
```

### Successful Search
```json
{
  "success": true,
  "data": {
    "query": "biryani",
    "results_count": 5,
    "results": [
      {
        "restaurant": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "Hyderabadi Delights",
          "cuisine": ["Indian", "Hyderabadi"],
          "menus": [...],
          "rating": 4.7
        },
        "similarity_score": 0.85
      }
    ]
  }
}
```

## Testing with Swagger UI

1. Navigate to `http://localhost:3000/api-docs`
2. Click on any endpoint to expand it
3. Click "Try it out" button
4. Modify the request body as needed
5. Click "Execute" to test

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env
- For Atlas, whitelist your IP address

### Embedding Model Not Loading
- First request takes 30-50 seconds to download the model
- Wait for "✓ Model loaded" message in console
- Model is cached globally after first load

### Groq API Key Error
- Verify API key in .env
- Check if API key has sufficient credits
- Ensure GROQ_API_KEY is set correctly

## License

MIT

## Sample Restaurant Data for Testing

Here's test data you can insert into the database:

### Single Restaurant Insert
```json
{
  "name": "Green Garden Cafe",
  "cuisine": ["vegetarian", "vegan"],
  "description": "Healthy organic vegetarian restaurant with fresh ingredients and sustainable practices",
  "location": "Downtown",
  "address": "123 Main St",
  "phone": "555-1234",
  "price_range": "moderate",
  "rating": 4.5,
  "tags": ["organic", "healthy", "eco-friendly", "vegetarian"],
  "working_hours": {
    "monday_to_friday": "9:00 AM - 9:00 PM",
    "saturday": "10:00 AM - 10:00 PM",
    "sunday": "11:00 AM - 8:00 PM"
  }
}
```

### Complete Bulk Insert (6 Restaurants)

```json
{
  "restaurants": [
    {
      "name": "Green Garden Cafe",
      "cuisine": ["vegetarian", "vegan"],
      "description": "Healthy organic vegetarian restaurant with fresh ingredients and sustainable practices",
      "location": "Downtown",
      "address": "123 Main St",
      "phone": "555-1234",
      "price_range": "moderate",
      "rating": 4.5,
      "tags": ["organic", "healthy", "eco-friendly"]
    },
    {
      "name": "Spice Palace",
      "cuisine": ["Indian", "Asian"],
      "description": "Authentic Indian cuisine with traditional recipes and spices imported from India",
      "location": "East Side",
      "address": "456 Oak Ave",
      "phone": "555-5678",
      "price_range": "budget",
      "rating": 4.2,
      "tags": ["spicy", "authentic", "family-friendly", "traditional"]
    },
    {
      "name": "Bella Italia",
      "cuisine": ["Italian"],
      "description": "Fine dining Italian restaurant with handmade pasta, imported wines, and romantic ambiance",
      "location": "Midtown",
      "address": "789 Pine Rd",
      "phone": "555-9012",
      "price_range": "expensive",
      "rating": 4.8,
      "tags": ["elegant", "romantic", "fine-dining", "upscale"]
    },
    {
      "name": "Taco Fiesta",
      "cuisine": ["Mexican"],
      "description": "Casual Mexican restaurant with fresh tacos, burritos, and homemade salsas",
      "location": "West End",
      "address": "321 Elm St",
      "phone": "555-3456",
      "price_range": "budget",
      "rating": 4.0,
      "tags": ["casual", "fast-food", "fresh", "colorful"]
    },
    {
      "name": "Sushi Supreme",
      "cuisine": ["Japanese", "Sushi"],
      "description": "Premium sushi and Japanese cuisine prepared by master chefs with premium ingredients",
      "location": "Harbor",
      "address": "654 Beach Blvd",
      "phone": "555-7890",
      "price_range": "luxury",
      "rating": 4.9,
      "tags": ["premium", "sushi", "authentic", "masterchef"]
    },
    {
      "name": "Buddha Bowl",
      "cuisine": ["vegetarian", "asian-fusion"],
      "description": "Healthy bowls with organic vegetables, tofu, and nutrient-packed grains",
      "location": "North District",
      "address": "987 Maple Lane",
      "phone": "555-2345",
      "price_range": "moderate",
      "rating": 4.3,
      "tags": ["healthy", "vegan", "bowls", "nutritious"]
    }
  ]
}
```

## Testing Queries

### Semantic Search Examples

Try these natural language queries to test semantic search:

```bash
# Search 1: Vegetarian restaurants
curl -X POST http://localhost:3000/api/restaurant-bot/search \
  -H "Content-Type: application/json" \
  -d '{"query": "vegetarian restaurants with healthy food", "limit": 5}'

# Search 2: Premium dining
curl -X POST http://localhost:3000/api/restaurant-bot/search \
  -H "Content-Type: application/json" \
  -d '{"query": "expensive luxury fine dining experience", "limit": 5}'

# Search 3: Casual cheap food
curl -X POST http://localhost:3000/api/restaurant-bot/search \
  -H "Content-Type: application/json" \
  -d '{"query": "budget casual fast food tacos", "limit": 5}'

# Search 4: Asian cuisine
curl -X POST http://localhost:3000/api/restaurant-bot/search \
  -H "Content-Type: application/json" \
  -d '{"query": "authentic asian spicy indian sushi", "limit": 5}'
```

## Project Structure

```
src/
├── config/
│   ├── groq.ts              # Groq LLM configuration
│   ├── mongodb.ts           # MongoDB connection
│   └── swagger.ts           # Swagger/OpenAPI config
├── models/
│   └── restaurant.model.ts  # MongoDB Restaurant schema
├── services/
│   ├── embedding.service.ts     # Sentence Transformer embeddings
│   ├── llm.service.ts           # Groq LLM queries
│   ├── rag.service.ts           # RAG functionality
│   └── restaurant.service.ts    # Restaurant CRUD & search
├── routes/
│   ├── llm.routes.ts
│   ├── rag.routes.ts
│   └── restaurant_bot.routes.ts # Restaurant endpoints
└── index.ts                 # Main server
```

## Technologies Used

- **Express.js** - REST API framework
- **TypeScript** - Type safety
- **MongoDB** - Database with Mongoose ODM
- **Sentence Transformers** - Vector embeddings for semantic search
- **Groq SDK** - LLM API integration
- **Swagger** - API documentation

## Environment Variables

```
# .env file
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.1-8b-instant
MONGODB_URI=mongodb://localhost:27017/generative-ai
PORT=3000
```

## Quick Start Guide

1. **Start MongoDB**
   ```bash
   mongod
   ```

2. **Install & Run**
   ```bash
   npm install
   npm run dev
   ```

3. **Insert Sample Data**
   - Use Swagger UI at http://localhost:3000/api-docs
   - Or use bulk insert curl command above

4. **Test Semantic Search**
   - Use search endpoint with natural language queries
   - Try "vegetarian restaurants", "expensive fine dining", etc.

## License

MIT
