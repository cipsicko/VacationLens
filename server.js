require('dotenv').config();
const path = require('path');
const express = require('express');
const db = require('./firebaseConfig');
const companyConfigRoutes = require('./routes/companyConfig');
const balancesRoutes = require('./routes/balances');
const availabilityRoutes = require('./routes/availability');

const app = express();
const PORT = 3000;

app.use(express.json());

// Admin dashboard
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

app.get('/', (req, res) => {
  res.json({ message: 'VacationLens API is running' });
});

app.use('/api/admin/company-config', companyConfigRoutes);
app.use('/api/user/balances', balancesRoutes);
app.use('/api/user/availability', availabilityRoutes);

app.listen(PORT, () => {
  console.log(`VacationLens server listening on port ${PORT}`);
});
