const API_URL = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let currentMode = null;
let currentImageData = null;

function showLogin() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    document.querySelectorAll('.tab')[0].classList.add('active');
    document.querySelectorAll('.tab')[1].classList.remove('active');
}

function showRegister() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    document.querySelectorAll('.tab')[0].classList.remove('active');
    document.querySelectorAll('.tab')[1].classList.add('active');
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            token = data.token;
            localStorage.setItem('token', token);
            localStorage.setItem('username', data.user.username);
            showDashboard();
        } else {
            document.getElementById('loginError').textContent = data.error;
        }
    } catch (error) {
        document.getElementById('loginError').textContent = 'Login failed. Please try again.';
    }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Registration successful! Please login.');
            showLogin();
        } else {
            document.getElementById('registerError').textContent = data.error;
        }
    } catch (error) {
        document.getElementById('registerError').textContent = 'Registration failed. Please try again.';
    }
});

function showDashboard() {
    document.getElementById('authContainer').style.display = 'none';
    document.getElementById('dashboardContainer').style.display = 'block';
    document.getElementById('username').textContent = localStorage.getItem('username');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    location.reload();
}

function selectMode(mode) {
    currentMode = mode;
    document.querySelector('.detection-modes').style.display = 'none';
    document.getElementById('scanSection').style.display = 'block';
    
    if (mode === 'thermal') {
        document.getElementById('thermalUpload').style.display = 'block';
        document.getElementById('scanBtn').style.display = 'none';
    } else {
        document.getElementById('thermalUpload').style.display = 'none';
        document.getElementById('scanBtn').style.display = 'inline-block';
    }
}

function backToModes() {
    document.querySelector('.detection-modes').style.display = 'grid';
    document.getElementById('scanSection').style.display = 'none';
    document.getElementById('results').style.display = 'none';
    document.getElementById('results').innerHTML = '';
    currentMode = null;
    currentImageData = null;
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        currentImageData = e.target.result;
        const canvas = document.getElementById('imagePreview');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            canvas.style.display = 'block';
            document.getElementById('scanBtn').style.display = 'inline-block';
        };
        
        img.src = e.target.result;
    };
    
    reader.readAsDataURL(file);
}

async function startScan() {
    document.getElementById('loading').style.display = 'block';
    document.getElementById('results').style.display = 'none';
    
    try {
        let response;
        
        if (currentMode === 'wifi') {
            response = await fetch(`${API_URL}/wifi/scan`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
        } else if (currentMode === 'bluetooth') {
            response = await fetch(`${API_URL}/bluetooth/scan`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
        } else if (currentMode === 'thermal') {
            if (!currentImageData) {
                alert('Please upload an image first');
                document.getElementById('loading').style.display = 'none';
                return;
            }
            
            response = await fetch(`${API_URL}/thermal/analyze`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ imageData: currentImageData })
            });
        }
        
        const data = await response.json();
        
        document.getElementById('loading').style.display = 'none';
        displayResults(data);
        
    } catch (error) {
        document.getElementById('loading').style.display = 'none';
        alert('Scan failed: ' + error.message);
    }
}

function displayResults(data) {
    const resultsDiv = document.getElementById('results');
    resultsDiv.style.display = 'block';
    
    let html = `
        <div class="result-header">
            <h2>Scan Results</h2>
            <span class="accuracy-badge">Accuracy: ${data.accuracy}</span>
        </div>
    `;
    
    if (currentMode === 'thermal') {
        html += `
            <div class="stats">
                <div class="stat-card">
                    <div class="stat-value">${data.detections}</div>
                    <div class="stat-label">Detections</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${data.overallConfidence}%</div>
                    <div class="stat-label">Confidence</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${data.analysis.highConfidenceDetections}</div>
                    <div class="stat-label">High Confidence</div>
                </div>
            </div>
        `;
        
        if (data.detections > 0) {
            html += `<div class="alert-box">
                <h3>⚠️ Warning: Possible Hidden Camera Detected</h3>
                <p>${data.analysis.recommendation}</p>
            </div>`;
            
            html += '<div class="device-list">';
            data.suspiciousObjects.forEach(obj => {
                html += `
                    <div class="device-item suspicious">
                        <div class="device-header">
                            <span class="device-name">Thermal Signature #${obj.id}</span>
                            <span class="threat-level threat-high">HIGH THREAT</span>
                        </div>
                        <div class="device-details">
                            <div>Confidence: ${obj.confidence}%</div>
                            <div>Heat Intensity: ${obj.heatIntensity}</div>
                            <div>Position: (${obj.position[0]}, ${obj.position[1]})</div>
                            <div>Area: ${obj.area}px²</div>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
        } else {
            html += '<p style="text-align: center; color: #10b981; font-size: 18px;">✅ No hidden cameras detected</p>';
        }
    } else {
        html += `
            <div class="stats">
                <div class="stat-card">
                    <div class="stat-value">${data.totalDevices}</div>
                    <div class="stat-label">Total Devices</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${data.suspiciousDevices}</div>
                    <div class="stat-label">Suspicious</div>
                </div>
            </div>
        `;
        
        if (data.suspiciousDevices > 0) {
            html += `<div class="alert-box">
                <h3>⚠️ Suspicious Devices Found</h3>
                <p>Found ${data.suspiciousDevices} device(s) that may be hidden cameras</p>
            </div>`;
        }
        
        html += '<div class="device-list">';
        data.devices.forEach(device => {
            const threatClass = device.suspicionScore > 75 ? 'threat-high' : 
                               device.suspicionScore > 50 ? 'threat-medium' : 'threat-low';
            const threatLabel = device.suspicionScore > 75 ? 'HIGH' : 
                               device.suspicionScore > 50 ? 'MEDIUM' : 'LOW';
            
            html += `
                <div class="device-item ${device.isSuspicious ? 'suspicious' : ''}">
                    <div class="device-header">
                        <span class="device-name">${device.ssid || device.name}</span>
                        <span class="threat-level ${threatClass}">${threatLabel} - ${device.suspicionScore}%</span>
                    </div>
                    <div class="device-details">
                        ${device.mac ? `<div>MAC: ${device.mac}</div>` : ''}
                        ${device.address ? `<div>Address: ${device.address}</div>` : ''}
                        ${device.signal !== undefined ? `<div>Signal: ${device.signal} dBm</div>` : ''}
                        ${device.rssi !== undefined ? `<div>RSSI: ${device.rssi} dBm</div>` : ''}
                        ${device.security ? `<div>Security: ${device.security}</div>` : ''}
                    </div>
                    ${device.reasons && device.reasons.length > 0 ? `
                        <div style="margin-top: 10px; font-size: 13px; color: #c53030;">
                            Reasons: ${device.reasons.join(', ')}
                        </div>
                    ` : ''}
                </div>
            `;
        });
        html += '</div>';
    }
    
    resultsDiv.innerHTML = html;
}

if (token) {
    showDashboard();
}
