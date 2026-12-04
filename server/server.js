import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDB, isDBConnected } from './config/db.js';
import paperRoutes from './routes/paperRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import experimentRoutes from './routes/experimentRoutes.js';
import authRoutes from './routes/authRoutes.js';
import arxivRoutes from './routes/arxivRoutes.js';
import { ensureDefaultUser } from './controllers/authController.js';
import { mockStore } from './data/mockStore.js';
import { frontierPapers } from './data/frontierPapers.js';
import Paper from './models/Paper.js';
import Note from './models/Note.js';
import Project from './models/Project.js';
import Experiment from './models/Experiment.js';
import seedData from './data/seedData.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

// Attempt DB connection (handles standalone/in-memory mode safely)
await connectDB();
await ensureDefaultUser();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/api/health', async (req, res, next) => {
  try {
    const counts = isDBConnected()
      ? Object.fromEntries(await Promise.all([
          Paper.countDocuments().then((count) => ['papers', count]),
          Note.countDocuments().then((count) => ['notes', count]),
          Project.countDocuments().then((count) => ['projects', count]),
          Experiment.countDocuments().then((count) => ['experiments', count]),
        ]))
      : {
          papers: mockStore.getPapers().length,
          notes: mockStore.getNotes().length,
          projects: mockStore.getProjects().length,
          experiments: mockStore.getExperiments().length,
        };

  res.status(200).json({
    status: 'online',
    appName: 'MARGIN Research & Thesis Workspace API',
    mode: isDBConnected() ? 'MongoDB Connected' : 'Standalone Dual-Mode (In-Memory Active)',
    database: {
      connected: isDBConnected(),
      configuredUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/margin_db',
    },
    counts,
    timestamp: new Date().toISOString(),
  });
  } catch (error) {
    next(error);
  }
});

// Reset endpoint
app.post('/api/reset', async (req, res, next) => {
  try {
    if (!isDBConnected()) {
      return res.status(200).json(mockStore.resetStore());
    }

    await Promise.all([
      Paper.deleteMany({}),
      Note.deleteMany({}),
      Project.deleteMany({}),
      Experiment.deleteMany({}),
    ]);
    await Promise.all([
      Paper.insertMany([...frontierPapers, ...seedData.papers]),
      Note.insertMany(seedData.notes),
      Project.insertMany(seedData.projects),
      Experiment.insertMany(seedData.experiments),
    ]);

    return res.status(200).json(seedData);
  } catch (error) {
    next(error);
  }
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/arxiv', arxivRoutes);
app.use('/api/papers', paperRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/experiments', experimentRoutes);

// Welcome Root route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to MARGIN API — MERN Stack Backend',
    endpoints: [
      '/api/auth/register',
      '/api/auth/login',
      '/api/auth/me',
      '/api/health',
      '/api/arxiv/search',
      '/api/arxiv/import',
      '/api/papers',
      '/api/notes',
      '/api/projects',
      '/api/experiments',
      '/api/reset',
    ],
    mode: isDBConnected() ? 'MongoDB Active' : 'Standalone In-Memory Store (Instructor Safe Mode)',
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Unhandled Error]:', err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
  });
});

app.listen(PORT, () => {
  console.log(`[MARGIN Server]: Running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`);
});

