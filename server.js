const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;

// API Configuration
const API_CONFIG = {
    apiKey: '5ae16b112a603a310b205157259648de',
    baseUrl: 'https://api.grizzlysms.com/stubs/handler_api.php'
};

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// API Proxy Endpoints

// Get Balance
app.get('/api/balance', async (req, res) => {
    try {
        const url = `${API_CONFIG.baseUrl}?api_key=${API_CONFIG.apiKey}&action=getBalance`;
        console.log('Fetching balance...');
        const response = await axios.get(url);
        console.log('Balance response:', response.data);
        res.send(response.data);
    } catch (error) {
        console.error('Balance error:', error.message);
        res.status(500).send('Error fetching balance');
    }
});

// Get Prices
app.get('/api/prices', async (req, res) => {
    try {
        const { service, country } = req.query;
        const url = `${API_CONFIG.baseUrl}?api_key=${API_CONFIG.apiKey}&action=getPrices&service=${service || ''}&country=${country || '0'}`;
        console.log('Fetching prices:', url);
        const response = await axios.get(url);
        console.log('Prices response:', typeof response.data === 'string' ? response.data.substring(0, 200) : 'JSON');
        res.json(response.data);
    } catch (error) {
        console.error('Prices error:', error.message);
        res.status(500).send('Error fetching prices');
    }
});

// Get Number
app.post('/api/get-number', async (req, res) => {
    try {
        const { service, country, maxPrice, providerIds, exceptProviderIds } = req.body;
        
        console.log('Getting number for:', { service, country, maxPrice });
        
        let url = `${API_CONFIG.baseUrl}?api_key=${API_CONFIG.apiKey}&action=getNumber&service=${service}&country=${country}`;
        
        if (maxPrice) url += `&maxPrice=${maxPrice}`;
        if (providerIds) url += `&providerIds=${providerIds}`;
        if (exceptProviderIds) url += `&exceptProviderIds=${exceptProviderIds}`;
        
        console.log('Request URL:', url);
        
        const response = await axios.get(url);
        console.log('API Response:', response.data);
        res.send(response.data);
    } catch (error) {
        console.error('Get number error:', error.message);
        if (error.response) {
            console.error('API Error Response:', error.response.data);
            res.status(error.response.status).send(error.response.data);
        } else {
            res.status(500).send('Error getting number');
        }
    }
});

// Get Status
app.get('/api/status/:activationId', async (req, res) => {
    try {
        const { activationId } = req.params;
        const url = `${API_CONFIG.baseUrl}?api_key=${API_CONFIG.apiKey}&action=getStatus&id=${activationId}`;
        const response = await axios.get(url);
        res.send(response.data);
    } catch (error) {
        console.error('Status error:', error.message);
        res.status(500).send('Error fetching status');
    }
});

// Set Status
app.post('/api/set-status', async (req, res) => {
    try {
        const { activationId, status } = req.body;
        const url = `${API_CONFIG.baseUrl}?api_key=${API_CONFIG.apiKey}&action=setStatus&id=${activationId}&status=${status}`;
        const response = await axios.get(url);
        res.send(response.data);
    } catch (error) {
        console.error('Set status error:', error.message);
        res.status(500).send('Error setting status');
    }
});

// Get Services List
app.get('/api/services', (req, res) => {
    res.json({
        telegram: { code: 'tg', name: 'Telegram', icon: '📱' },
        whatsapp: { code: 'wa', name: 'WhatsApp', icon: '💬' },
        google: { code: 'go', name: 'Google', icon: '🔍' },
        facebook: { code: 'fb', name: 'Facebook', icon: '👤' },
        instagram: { code: 'ig', name: 'Instagram', icon: '📸' },
        twitter: { code: 'tw', name: 'Twitter/X', icon: '🐦' },
        viber: { code: 'vi', name: 'Viber', icon: '💜' },
        wechat: { code: 'we', name: 'WeChat', icon: '💚' },
        line: { code: 'li', name: 'Line', icon: '💚' },
        snapchat: { code: 'sn', name: 'Snapchat', icon: '👻' }
    });
});

// Get Countries List
app.get('/api/countries', (req, res) => {
    res.json([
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
    ]);
});

// Test API Connection
app.get('/api/test', async (req, res) => {
    try {
        const url = `${API_CONFIG.baseUrl}?api_key=${API_CONFIG.apiKey}&action=getBalance`;
        const response = await axios.get(url);
        res.json({
            status: 'success',
            message: 'API connection successful',
            balance: response.data
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📱 YourGoTo Number service is ready!`);
    console.log(`🔑 API Key: ${API_CONFIG.apiKey.substring(0, 8)}...`);
    console.log(`\n📋 Available endpoints:`);
    console.log(`   GET  /api/balance`);
    console.log(`   GET  /api/prices?service=tg&country=0`);
    console.log(`   POST /api/get-number`);
    console.log(`   GET  /api/status/:activationId`);
    console.log(`   POST /api/set-status`);
    console.log(`   GET  /api/test - Test API connection`);
});
