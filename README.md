# Hidden Camera Detection System

A comprehensive security application that detects hidden cameras using three methods:
- **WiFi Scanning**: Detects suspicious wireless devices
- **Bluetooth Scanning**: Identifies Bluetooth-enabled cameras
- **Thermal Detection**: Uses AI/ML to analyze thermal images for camera signatures

## Features

- User authentication (login/register)
- Three detection modes with 85-90% accuracy target
- Real-time scanning and threat detection
- Modern web interface
- REST API backend

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js, Express
- **ML Service**: Python, Flask, TensorFlow/PyTorch
- **Authentication**: JWT

## Installation

### 1. Install Node.js dependencies
```bash
npm install
```

### 2. Install Python dependencies
```bash
pip install -r python-service/requirements.txt
```

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env with your configuration
```

## Usage

### Start the Node.js backend
```bash
npm start
# or for development
npm run dev
```

### Start the Python thermal detection service
```bash
npm run python-service
# or
python python-service/thermal_detector.py
```

### Access the application
Open your browser and navigate to: `http://localhost:3000`

## Detection Methods

### WiFi Scanning
Scans for suspicious wireless devices that might be hidden cameras transmitting over WiFi.

### Bluetooth Scanning
Detects Bluetooth Low Energy (BLE) devices commonly used in spy cameras.

### Thermal Detection
Uses machine learning to analyze thermal camera images and identify heat signatures typical of hidden cameras.

## Project Structure

```
hidden-cam-detection/
├── server/              # Node.js backend
├── public/              # Frontend files
├── python-service/      # Python thermal detection service
├── package.json
└── README.md
```

## Security Notes

- Change the JWT_SECRET in production
- Use HTTPS in production
- Keep dependencies updated
- Thermal detection requires camera access permissions

## License

MIT
