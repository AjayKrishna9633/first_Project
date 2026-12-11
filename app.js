import dotenv from 'dotenv';
dotenv.config({ override: true, quiet: true });
import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { preventCrossAccess } from './middlewares/authMiddleware.js';
import { noCache, notFoundHandler, globalErrorHandler } from './middlewares/commonMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT);

// Import passport AFTER env vars are loaded
const passportModule = await import('./config/passport.js');
const passport = passportModule.default;

// Connect to database
db();

// Health check for Docker and uptime monitors: 200 only while the DB is connected
app.get('/healthz', (req, res) => {
    const dbUp = mongoose.connection.readyState === 1;
    res.status(dbUp ? 200 : 503).json({ status: dbUp ? 'ok' : 'db-unavailable' });
});

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('trust proxy', 1)

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    // Don't create a session (and a DB record) for every anonymous visitor
    saveUninitialized: false,
    // Keep sessions in Mongo so logins survive restarts and redeploys
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        ttl: 72 * 60 * 60 // seconds; matches cookie maxAge
    }),
    cookie: {
        secure: 'auto', // secure over HTTPS, still works over plain HTTP
        httpOnly: true,
        maxAge: 72 * 60 * 60 * 1000
    }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());


app.use(noCache);

// View engine configuration
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');


app.use('/public', express.static(path.join(__dirname, 'public')));


app.use(preventCrossAccess);

// Routes
app.use('/', userRoutes);
app.use('/admin', adminRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

app.listen(PORT, () => {
    console.log(`Server has started: http://localhost:${PORT}`);
});
