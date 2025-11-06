// API Configuration - Now using backend proxy
const API_CONFIG = {
    baseUrl: 'http://localhost:3000/api'
};

// State Management
let appState = {
    balance: 0,
    selectedService: null,
    selectedServiceName: null,
    selectedCountry: null,
    selectedCountryName: null,
    activeNumbers: [],
    prices: {},
    countries: []
};

// Popular Countries
const POPULAR_COUNTRIES = [
    { code: '0', name: 'Russia', flag: '🇷🇺' },
    { code: '1', name: 'Ukraine', flag: '🇺🇦' },
    { code: '2', name: 'Kazakhstan', flag: '🇰🇿' },
    { code: '3', name: 'China', flag: '🇨🇳' },
    { code: '6', name: 'Indonesia', flag: '🇮🇩' },
    { code: '10', name: 'Poland', flag: '🇵🇱' },
    { code: '12', name: 'United Kingdom', flag: '🇬🇧' },
    { code: '16', name: 'USA', flag: '🇺🇸' },
    { code: '22', name: 'India', flag: '🇮🇳' },
    { code: '36', name: 'Canada', flag: '🇨🇦' },
    { code: '43', name: 'Germany', flag: '🇩🇪' },
    { code: '44', name: 'France', flag: '🇫🇷' },
    { code: '45', name: 'Italy', flag: '🇮🇹' },
    { code: '46', name: 'Spain', flag: '🇪🇸' },
    { code: '56', name: 'Brazil', flag: '🇧🇷' },
    { code: '60', name: 'Australia', flag: '🇦🇺' },
    { code: '62', name: 'Turkey', flag: '🇹🇷' },
    { code: '66', name: 'Thailand', flag: '🇹🇭' },
    { code: '77', name: 'Mexico', flag: '🇲🇽' },
    { code: '90', name: 'Philippines', flag: '🇵🇭' }
];

// Service Codes - Complete mapping
const SERVICE_CODES = {
    'telegram': 'tg',
    'whatsapp': 'wa',
    'google': 'go',
    'facebook': 'fb',
    'instagram': 'ig',
    'twitter': 'tw',
    'viber': 'vi',
    'wechat': 'we',
    'line': 'li',
    'snapchat': 'sn'
};

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 App initialized');
    testAPIConnection();
    loadBalance();
    loadActiveNumbers();
    startPolling();
});

// Test API Connection
async function testAPIConnection() {
    try {
        const response = await fetch(`${API_CONFIG.baseUrl}/test`);
        const data = await response.json();
        console.log('✅ API Connection Test:', data);
    } catch (error) {
        console.error('❌ API Connection Failed:', error);
        alert('Warning: Unable to connect to API server. Make sure the server is running on port 3000.');
    }
}

// Utility Functions
function scrollToSection(sectionId) {
    document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
}

function filterServices() {
    const searchTerm = document.getElementById('service-search').value.toLowerCase();
    const serviceCards = document.querySelectorAll('.service-card');
    
    serviceCards.forEach(card => {
        const serviceName = card.querySelector('h3').textContent.toLowerCase();
        if (serviceName.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function filterCountries() {
    const searchTerm = document.getElementById('country-search').value.toLowerCase();
    const countryCards = document.querySelectorAll('.country-card');
    
    countryCards.forEach(card => {
        const countryName = card.querySelector('h4').textContent.toLowerCase();
        if (countryName.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Service Selection
function selectService(serviceCode, serviceName) {
    appState.selectedService = SERVICE_CODES[serviceCode] || serviceCode;
    appState.selectedServiceName = serviceName;
    
    // Update UI
    document.querySelectorAll('.service-card').forEach(card => {
        card.classList.remove('selected');
    });
    event.target.closest('.service-card').classList.add('selected');
    
    // Open country modal
    openCountryModal();
}

// Country Modal
function openCountryModal() {
    const modal = document.getElementById('country-modal');
    const serviceName = document.getElementById('selected-service-name');
    
    serviceName.textContent = appState.selectedServiceName;
    modal.classList.add('active');
    
    loadCountries();
    loadPricing();
}

function closeCountryModal() {
    const modal = document.getElementById('country-modal');
    modal.classList.remove('active');
    appState.selectedCountry = null;
    appState.selectedCountryName = null;
}

// Load Countries
function loadCountries() {
    const grid = document.getElementById('countries-grid');
    grid.innerHTML = '';
    
    POPULAR_COUNTRIES.forEach(country => {
        const card = document.createElement('div');
        card.className = 'country-card';
        card.onclick = () => selectCountry(country.code, country.name);
        card.innerHTML = `
            <div class="country-flag">${country.flag}</div>
            <h4>${country.name}</h4>
            <p id="price-${country.code}">Loading...</p>
        `;
        grid.appendChild(card);
    });
}

// Select Country
function selectCountry(countryCode, countryName) {
    appState.selectedCountry = countryCode;
    appState.selectedCountryName = countryName;
    
    // Update UI
    document.querySelectorAll('.country-card').forEach(card => {
        card.classList.remove('selected');
    });
    event.target.closest('.country-card').classList.add('selected');
    
    // Enable get number button
    document.getElementById('get-number-btn').disabled = false;
    
    // Show pricing info
    updatePricingInfo();
}

// Load Pricing
async function loadPricing() {
    const pricingInfo = document.getElementById('pricing-info');
    pricingInfo.innerHTML = '<p>Loading prices...</p>';
    
    try {
        const url = `${API_CONFIG.baseUrl}/prices?service=${appState.selectedService}&country=0`;
        console.log('Fetching prices from:', url);
        const response = await fetch(url);
        const data = await response.json();
        
        console.log('Pricing data received:', data);
        appState.prices = data;
        updateCountryPrices();
        
        if (Object.keys(data).length === 0) {
            pricingInfo.innerHTML = '<p style="color: orange;">⚠️ No pricing data available. Service may not be available.</p>';
        }
    } catch (error) {
        console.error('Error loading prices:', error);
        pricingInfo.innerHTML = '<p style="color: red;">❌ Failed to load pricing.</p>';
    }
}

function updateCountryPrices() {
    POPULAR_COUNTRIES.forEach(country => {
        const priceElement = document.getElementById(`price-${country.code}`);
        if (priceElement) {
            const price = getPriceForCountry(country.code);
            priceElement.textContent = price ? `$${price}` : 'N/A';
        }
    });
}

function getPriceForCountry(countryCode) {
    if (appState.prices && appState.prices[countryCode]) {
        const serviceData = appState.prices[countryCode][appState.selectedService];
        if (serviceData && serviceData.cost) {
            return serviceData.cost;
        }
    }
    return null;
}

function updatePricingInfo() {
    const pricingInfo = document.getElementById('pricing-info');
    const price = getPriceForCountry(appState.selectedCountry);
    
    if (price) {
        pricingInfo.innerHTML = `
            <h4>Pricing Information</h4>
            <p>Country: <strong>${appState.selectedCountryName}</strong></p>
            <p>Service: <strong>${appState.selectedServiceName}</strong></p>
            <p>Price: <strong>$${price}</strong></p>
        `;
    } else {
        pricingInfo.innerHTML = `
            <h4>Pricing Information</h4>
            <p>Pricing information not available for this combination.</p>
        `;
    }
}

// Request Number
async function requestNumber() {
    const btn = document.getElementById('get-number-btn');
    const statusDiv = document.getElementById('request-status');
    const maxPrice = document.getElementById('max-price').value;
    
    btn.disabled = true;
    btn.innerHTML = 'Requesting... <span class="spinner"></span>';
    
    try {
        const requestData = {
            service: appState.selectedService,
            country: appState.selectedCountry
        };
        
        if (maxPrice) {
            requestData.maxPrice = maxPrice;
        }
        
        const response = await fetch(`${API_CONFIG.baseUrl}/get-number`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });
        
        const text = await response.text();
        console.log('API Response:', text);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${text}`);
        }
        
        if (text.startsWith('ACCESS_NUMBER')) {
            const parts = text.split(':');
            const activationId = parts[1];
            const phoneNumber = parts[2];
            
            // Add to active numbers
            const numberData = {
                activationId: activationId,
                phoneNumber: phoneNumber,
                service: appState.selectedServiceName,
                serviceCode: appState.selectedService,
                country: appState.selectedCountryName,
                countryCode: appState.selectedCountry,
                status: 'waiting',
                smsCode: null,
                timestamp: new Date().toISOString()
            };
            
            appState.activeNumbers.unshift(numberData); // Add to beginning of array
            saveActiveNumbers();
            updateActiveNumbersUI();
            
            // Reload balance
            loadBalance();
            
            statusDiv.className = 'status-message success';
            statusDiv.innerHTML = `
                <h3>✅ Success!</h3>
                <p><strong>Phone Number:</strong> ${phoneNumber}</p>
                <p><strong>Activation ID:</strong> ${activationId}</p>
                <p>Use this number for verification. The SMS code will appear below automatically.</p>
            `;
            
            // Scroll to active numbers
            setTimeout(() => {
                document.getElementById('active-numbers').scrollIntoView({ behavior: 'smooth' });
            }, 1000);
            
            setTimeout(() => {
                closeCountryModal();
            }, 3000);
        } else {
            // Handle errors
            let errorMessage = 'Failed to get number. ';
            console.error('Error response:', text);
            
            if (text.includes('BAD_KEY')) {
                errorMessage += 'Invalid API key.';
            } else if (text.includes('NO_NUMBERS')) {
                errorMessage += 'No numbers available for this service/country combination. Please try another country or service.';
            } else if (text.includes('SERVICE_UNAVAILABLE_REGION')) {
                errorMessage += 'Service unavailable in your region. Please use a VPN or try another IP.';
            } else if (text.includes('NO_BALANCE')) {
                errorMessage += 'Insufficient balance. Please add funds to your account.';
            } else if (text.includes('prohibited')) {
                errorMessage += 'This service is prohibited for sale. Please select another service.';
            } else {
                errorMessage += text;
            }
            
            statusDiv.className = 'status-message error';
            statusDiv.textContent = errorMessage;
            
            alert(errorMessage);
        }
    } catch (error) {
        statusDiv.className = 'status-message error';
        const errorMsg = `Network error: ${error.message}. Make sure the server is running on port 3000.`;
        statusDiv.textContent = errorMsg;
        console.error('Request error:', error);
        alert(errorMsg);
    } finally {
        btn.disabled = false;
        btn.innerHTML = 'Get Number Now';
    }
}

// Check Activation Status
async function checkStatus(activationId) {
    try {
        const url = `${API_CONFIG.baseUrl}/status/${activationId}`;
        const response = await fetch(url);
        const text = await response.text();
        
        return text;
    } catch (error) {
        console.error('Error checking status:', error);
        return null;
    }
}

// Set Activation Status
async function setStatus(activationId, status) {
    try {
        const response = await fetch(`${API_CONFIG.baseUrl}/set-status`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ activationId, status })
        });
        const text = await response.text();
        
        return text;
    } catch (error) {
        console.error('Error setting status:', error);
        return null;
    }
}

// Cancel Activation
async function cancelActivation(activationId) {
    const result = await setStatus(activationId, 8);
    
    if (result && result.includes('ACCESS_CANCEL')) {
        // Remove from active numbers
        appState.activeNumbers = appState.activeNumbers.filter(num => num.activationId !== activationId);
        saveActiveNumbers();
        updateActiveNumbersUI();
    }
}

// Complete Activation
async function completeActivation(activationId) {
    const result = await setStatus(activationId, 6);
    
    if (result && result.includes('ACCESS_ACTIVATION')) {
        // Update status
        const number = appState.activeNumbers.find(num => num.activationId === activationId);
        if (number) {
            number.status = 'completed';
            saveActiveNumbers();
            updateActiveNumbersUI();
        }
    }
}

// Load Balance
async function loadBalance() {
    try {
        const response = await fetch(`${API_CONFIG.baseUrl}/balance`);
        const text = await response.text();
        
        if (text.startsWith('ACCESS_BALANCE')) {
            const balance = parseFloat(text.split(':')[1]);
            appState.balance = balance;
            const balanceEl = document.getElementById('balance-display');
            balanceEl.textContent = `Balance: $${balance.toFixed(2)}`;
            
            // Add visual feedback
            balanceEl.style.animation = 'highlight 0.5s';
            setTimeout(() => {
                balanceEl.style.animation = '';
            }, 500);
        }
    } catch (error) {
        console.error('Error loading balance:', error);
        document.getElementById('balance-display').textContent = 'Balance: Error';
    }
}

// Show notification helper
function showNotification(message, type = 'info') {
    const toast = document.getElementById('notification-toast');
    toast.textContent = message;
    toast.className = `notification-toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// Refresh all numbers
async function refreshAllNumbers() {
    showNotification('Checking all numbers for SMS codes...', 'info');
    
    for (const number of appState.activeNumbers) {
        if (number.status === 'waiting' || number.status === 'active') {
            await checkNumberStatus(number.activationId);
            await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between checks
        }
    }
    
    showNotification('All numbers checked!', 'success');
}

// Active Numbers Management
function loadActiveNumbers() {
    const saved = localStorage.getItem('activeNumbers');
    if (saved) {
        appState.activeNumbers = JSON.parse(saved);
        updateActiveNumbersUI();
    }
}

function saveActiveNumbers() {
    localStorage.setItem('activeNumbers', JSON.stringify(appState.activeNumbers));
}

function updateActiveNumbersUI() {
    const list = document.getElementById('active-numbers-list');
    
    if (appState.activeNumbers.length === 0) {
        list.innerHTML = '<p class="empty-state">No active numbers yet. Get started by selecting a service above!</p>';
        return;
    }
    
    list.innerHTML = '';
    
    appState.activeNumbers.forEach(number => {
        const item = document.createElement('div');
        item.className = 'number-item';
        item.id = `number-${number.activationId}`;
        
        const statusClass = number.status === 'completed' ? 'completed' : 
                           number.status === 'active' ? 'active' : 'waiting';
        
        const statusText = number.status === 'completed' ? 'COMPLETED' :
                          number.status === 'active' ? 'CODE RECEIVED' : 'WAITING FOR SMS';
        
        const timeAgo = getTimeAgo(number.timestamp);
        
        item.innerHTML = `
            <div class="number-header">
                <div class="number-info">
                    <h3>📱 ${number.phoneNumber}</h3>
                    <div class="number-meta">
                        <span>🌍 ${number.country}</span>
                        <span>📲 ${number.service}</span>
                        <span>🕒 ${timeAgo}</span>
                    </div>
                </div>
                <div class="status-badge ${statusClass}">
                    ${statusText}
                </div>
            </div>
            <div class="number-body">
                <p><strong>Activation ID:</strong> ${number.activationId}</p>
                ${number.smsCode ? `
                    <div class="sms-code">
                        <h4>✅ SMS CODE RECEIVED:</h4>
                        <div class="code-display">${number.smsCode}</div>
                        <button class="btn-copy" onclick="copyCode('${number.smsCode}')">📋 Copy Code</button>
                    </div>
                ` : `
                    <div class="waiting-message">
                        <p>⏳ Waiting for SMS code... Checking automatically every 10 seconds.</p>
                        <div class="loading-dots">
                            <span>.</span><span>.</span><span>.</span>
                        </div>
                    </div>
                `}
            </div>
            <div class="number-actions">
                <button class="btn-success" onclick="checkNumberStatus('${number.activationId}')">
                    🔄 Check Now
                </button>
                ${number.status !== 'completed' ? `
                    <button class="btn-primary" onclick="completeActivation('${number.activationId}')">
                        ✓ Mark Complete
                    </button>
                    <button class="btn-danger" onclick="cancelActivation('${number.activationId}')">
                        ✕ Cancel & Refund
                    </button>
                ` : `
                    <button class="btn-secondary" onclick="removeNumber('${number.activationId}')">
                        🗑️ Remove
                    </button>
                `}
            </div>
        `;
        
        list.appendChild(item);
    });
}

// Helper function to get time ago
function getTimeAgo(timestamp) {
    const now = new Date();
    const then = new Date(timestamp);
    const seconds = Math.floor((now - then) / 1000);
    
    if (seconds < 60) return `${seconds} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
}

// Copy code to clipboard
function copyCode(code) {
    navigator.clipboard.writeText(code).then(() => {
        alert(`✅ Code "${code}" copied to clipboard!`);
    }).catch(() => {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = code;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert(`✅ Code "${code}" copied to clipboard!`);
    });
}

// Remove completed number
function removeNumber(activationId) {
    if (confirm('Remove this number from the list?')) {
        appState.activeNumbers = appState.activeNumbers.filter(num => num.activationId !== activationId);
        saveActiveNumbers();
        updateActiveNumbersUI();
    }
}

// Check individual number status
async function checkNumberStatus(activationId) {
    console.log('Checking status for:', activationId);
    const status = await checkStatus(activationId);
    
    console.log('Status response:', status);
    
    if (status && status.startsWith('STATUS_OK')) {
        const code = status.split(':')[1];
        
        const number = appState.activeNumbers.find(num => num.activationId === activationId);
        if (number) {
            number.smsCode = code;
            number.status = 'active';
            saveActiveNumbers();
            updateActiveNumbersUI();
            
            // Show notification
            alert(`✅ SMS Code Received: ${code}`);
            
            // Highlight the number
            const element = document.getElementById(`number-${activationId}`);
            if (element) {
                element.style.animation = 'highlight 1s';
                setTimeout(() => {
                    element.style.animation = '';
                }, 1000);
            }
        }
    } else if (status && status === 'STATUS_WAIT_CODE') {
        alert('⏳ Still waiting for SMS code. Please wait...');
    } else if (status && status === 'STATUS_CANCEL') {
        alert('❌ This activation has been cancelled.');
        const number = appState.activeNumbers.find(num => num.activationId === activationId);
        if (number) {
            number.status = 'completed';
            saveActiveNumbers();
            updateActiveNumbersUI();
        }
    } else if (status && status.includes('NO_ACTIVATION')) {
        alert('⚠️ Activation not found. It may have expired.');
    } else {
        alert(`Status: ${status}`);
    }
}

// Polling for status updates
function startPolling() {
    setInterval(async () => {
        for (const number of appState.activeNumbers) {
            if (number.status === 'waiting') {
                const status = await checkStatus(number.activationId);
                
                if (status && status.startsWith('STATUS_OK')) {
                    const code = status.split(':')[1];
                    number.smsCode = code;
                    number.status = 'active';
                    saveActiveNumbers();
                    updateActiveNumbersUI();
                    
                    // Show notification
                    showNotification(`✅ SMS Code received for ${number.phoneNumber}: ${code}`, 'success');
                    
                    // Play sound or visual alert
                    const element = document.getElementById(`number-${number.activationId}`);
                    if (element) {
                        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        element.style.animation = 'highlight 2s';
                        setTimeout(() => {
                            element.style.animation = '';
                        }, 2000);
                    }
                }
            }
        }
    }, 10000); // Check every 10 seconds
}

// Add Funds (placeholder)
function showAddFunds() {
    alert('Add Funds feature coming soon! This would integrate with payment providers like Stripe or PayPal.');
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('country-modal');
    if (event.target === modal) {
        closeCountryModal();
    }
}
