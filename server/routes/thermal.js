const express = require('express');
const axios = require('axios');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:5000';

router.post('/analyze', authMiddleware, async (req, res) => {
  try {
    const { imageData } = req.body;

    if (!imageData) {
      return res.status(400).json({ error: 'Image data is required' });
    }

    const response = await axios.post(`${PYTHON_SERVICE_URL}/detect`, {
      image: imageData
    }, {
      timeout: 30000
    });

    res.json(response.data);
  } catch (error) {
    console.error('Thermal detection error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ 
        error: 'Thermal detection service is not running',
        details: 'Please start the Python service: npm run python-service'
      });
    }

    res.status(500).json({ 
      error: 'Thermal analysis failed',
      details: error.message 
    });
  }
});

module.exports = router;
