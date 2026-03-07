const express = require('express');
const path = require('path');

const studentsRoutes = require('./routes/students');
const hostelersRoutes = require('./routes/hostelers');
const complaintsRoutes = require('./routes/complaints');
const leavesRoutes = require('./routes/leaves');
const paymentsRoutes = require('./routes/payments');
const accommodationsRoutes = require('./routes/accommodations');
const messMenuRoutes = require('./routes/messMenu');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '1mb' }));

app.use('/api/students', studentsRoutes);
app.use('/api/hostelers', hostelersRoutes);
app.use('/api/complaints', complaintsRoutes);
app.use('/api/leaves', leavesRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/accommodations', accommodationsRoutes);
app.use('/api/mess-menu', messMenuRoutes);

app.use(express.static(path.join(__dirname, '..')));

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${PORT}`);
});
