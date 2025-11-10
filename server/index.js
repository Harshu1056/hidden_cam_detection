const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const wifiRoutes = require('./routes/wifi');
const bluetoothRoutes = require('./routes/bluetooth');
const thermalRoutes = require('./routes/thermal');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/auth', authRoutes);
app.use('/api/wifi', wifiRoutes);
app.use('/api/bluetooth', bluetoothRoutes);
app.use('/api/thermal', thermalRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Make sure Python thermal detection service is running on port 5000');
});
