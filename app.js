// app.js - Hostinger Passenger Entry Point
// This file is REQUIRED by Passenger on Hostinger
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Load environment variables
require('dotenv').config();

// Import database
let testConnection;
try {
    const dbModule = require('./config/database');
    testConnection = dbModule.testConnection;
} catch (err) {
    console.error('DB module failed:', err.message);
    testConnection = async () => false;
}

// Import routes
let authRoutes, masterRoutes, productionRoutes, approvalRoutes, reportRoutes;
let dashboardRoutes, uploadRoutes, schemeRoutes, analyticsRoutes, debugRoutes;

try { authRoutes = require('./routes/auth.routes'); } catch (e) { authRoutes = null; }
try { masterRoutes = require('./routes/master.routes'); } catch (e) { masterRoutes = null; }
try { productionRoutes = require('./routes/production.routes'); } catch (e) { productionRoutes = null; }
try { approvalRoutes = require('./routes/approval.routes'); } catch (e) { approvalRoutes = null; }
try { reportRoutes = require('./routes/report.routes'); } catch (e) { reportRoutes = null; }
try { dashboardRoutes = require('./routes/dashboard.routes'); } catch (e) { dashboardRoutes = null; }
try { uploadRoutes = require('./routes/upload.routes'); } catch (e) { uploadRoutes = null; }
try { schemeRoutes = require('./routes/scheme.routes'); } catch (e) { schemeRoutes = null; }
try { analyticsRoutes = require('./routes/analytics.routes'); } catch (e) { analyticsRoutes = null; }
try { debugRoutes = require('./routes/debug.routes'); } catch (e) { debugRoutes = null; }

const app = express();

// Middleware
app.use(cors({
    origin: (process.env.CORS_ORIGIN || '*').split(','),
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
if (authRoutes) app.use('/api/auth', authRoutes);
if (masterRoutes) app.use('/api/master', masterRoutes);
if (productionRoutes) app.use('/api/production', productionRoutes);
if (approvalRoutes) app.use('/api/approvals', approvalRoutes);
if (reportRoutes) app.use('/api/reports', reportRoutes);
if (dashboardRoutes) app.use('/api/dashboard', dashboardRoutes);
if (uploadRoutes) app.use('/api/upload', uploadRoutes);
if (schemeRoutes) app.use('/api/schemes', schemeRoutes);
if (analyticsRoutes) app.use('/api/analytics', analyticsRoutes);
if (debugRoutes) app.use('/api/debug', debugRoutes);

// Serve Frontend
const publicPath = path.join(__dirname, 'public');
if (fs.existsSync(publicPath)) {
    app.use(express.static(publicPath));
    app.get('*', (req, res) => {
        res.sendFile(path.join(publicPath, 'index.html'));
    });
}

// Error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: err.message });
});

// Test DB on startup
testConnection().catch(() => { });

// CRITICAL: Export app for Passenger
module.exports = app;
