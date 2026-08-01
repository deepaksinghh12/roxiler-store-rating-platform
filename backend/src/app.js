import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';

// Load environment variables
dotenv.config();

const app = express();

// Parse json request body
app.use(express.json());

// Parse urlencoded request body
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(cors());

// API routes
app.use('/api', routes);

// Send back a 404 error for any unknown api request
app.use(notFoundHandler);

// Handle errors
app.use(errorHandler);

export default app;
