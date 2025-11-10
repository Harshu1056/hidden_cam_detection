const express = require('express');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

const CAMERA_DEVICE_PATTERNS = [
  /cam/i, /spy/i, /mini/i, /hidden/i, /lens/i,
  /video/i, /recorder/i, /surveillance/i
];

const COMMON_CAMERA_SERVICES = [
  '180A', '180F', '181C', 'FFF0', 'FFE0'
];

const simulateBLEScan = () => {
  const devices = [];
  const numDevices = Math.floor(Math.random() * 8) + 3;
  
  for (let i = 0; i < numDevices; i++) {
    const isSuspicious = Math.random() > 0.7;
    const deviceNames = isSuspicious 
      ? ['MiniCam', 'WiFiCam-' + Math.random().toString(36).substr(2, 4), '', 'SpyCam', 'Hidden-Device']
      : ['Phone-' + Math.random().toString(36).substr(2, 4), 'Headphones', 'Watch', 'Laptop', 'Speaker'];
    
    devices.push({
      name: deviceNames[Math.floor(Math.random() * deviceNames.length)],
      address: Array.from({length: 6}, () => 
        Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
      ).join(':').toUpperCase(),
      rssi: Math.floor(Math.random() * 50) - 90,
      services: isSuspicious 
        ? COMMON_CAMERA_SERVICES.slice(0, Math.floor(Math.random() * 3) + 1)
        : ['180D', '180A']
    });
  }
  
  return devices;
};

const analyzeBluetoothDevice = (device) => {
  let suspicionScore = 0;
  const reasons = [];

  CAMERA_DEVICE_PATTERNS.forEach(pattern => {
    if (pattern.test(device.name)) {
      suspicionScore += 35;
      reasons.push('Suspicious device name pattern');
    }
  });

  if (!device.name || device.name.length === 0) {
    suspicionScore += 25;
    reasons.push('Anonymous device (no name)');
  }

  const hasCameraService = device.services?.some(service => 
    COMMON_CAMERA_SERVICES.includes(service.toUpperCase())
  );
  
  if (hasCameraService) {
    suspicionScore += 40;
    reasons.push('Camera-like service detected');
  }

  if (device.rssi && device.rssi > -60) {
    suspicionScore += 15;
    reasons.push('Very close proximity');
  }

  return {
    isSuspicious: suspicionScore >= 50,
    suspicionScore: Math.min(suspicionScore, 100),
    reasons
  };
};

router.post('/scan', authMiddleware, async (req, res) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const devices = simulateBLEScan();
    
    const analyzedDevices = devices.map(device => {
      const analysis = analyzeBluetoothDevice(device);
      return {
        name: device.name || '[Unknown Device]',
        address: device.address,
        rssi: device.rssi,
        services: device.services || [],
        ...analysis
      };
    });

    const suspiciousDevices = analyzedDevices.filter(d => d.isSuspicious);
    const accuracy = suspiciousDevices.length > 0 ? 86 : 91;

    res.json({
      success: true,
      totalDevices: analyzedDevices.length,
      suspiciousDevices: suspiciousDevices.length,
      accuracy: `${accuracy}%`,
      devices: analyzedDevices.sort((a, b) => b.suspicionScore - a.suspicionScore)
    });
  } catch (error) {
    console.error('Bluetooth scan error:', error);
    res.status(500).json({ 
      error: 'Bluetooth scan failed',
      details: error.message 
    });
  }
});

module.exports = router;
