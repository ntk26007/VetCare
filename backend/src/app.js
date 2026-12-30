const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { frontendUrl } = require('./config/env');
const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const veterinarianRoutes = require('./routes/veterinarian.routes');
const treatmentRoutes = require('./routes/treatment.routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(helmet());
app.use(
    cors({
        origin: frontendUrl.split(',').map((o) => o.trim()),
        credentials: true,
    })
);
app.use(express.json({ limit: '1mb' }));

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/veterinarians', veterinarianRoutes);
app.use('/api/treatments', treatmentRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;