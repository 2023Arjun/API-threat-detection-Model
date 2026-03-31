import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createObjectCsvWriter } from 'csv-writer';
import axios from 'axios';

// --- 1. ESM ENVIRONMENT SETUP ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// --- 2. DATA DIRECTORY SETUP ---
const logDir = path.join(__dirname, 'api_logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

// --- 3. MULTI-CHANNEL CSV LOGGING CONFIG ---
const csvHeader = [
    { id: 'payload_length', title: 'payload_length' },
    { id: 'url_length', title: 'url_length' },
    { id: 'special_char_count', title: 'special_char_count' },
    { id: 'http_method_encoded', title: 'http_method_encoded' },
    { id: 'response_time', title: 'response_time' },
    { id: 'response_size', title: 'response_size' },
    { id: 'status_code', title: 'status_code' }
];

const getCsvWriter = (filename) => {
    const filePath = path.join(logDir, filename);
    return createObjectCsvWriter({
        path: filePath,
        header: csvHeader,
        append: fs.existsSync(filePath)
    });
};

// Map loggers to specific research datasets
const loggers = {
    normal: getCsvWriter('normal_traffic.csv'),
    attack: getCsvWriter('attack_traffic.csv'),
    live: getCsvWriter('live_owasp_traffic.csv'),
    default: getCsvWriter('traffic_logs.csv')
};

// --- 4. BEHAVIORAL FEATURE EXTRACTION (MIDDLEWARE) ---
const mlFeatureExtractor = (req, res, next) => {
    const startHighResTime = process.hrtime();

    res.on('finish', () => {
        const diff = process.hrtime(startHighResTime);
        const responseTimeMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);
        
        // Identify Traffic Source from Custom Research Header
        const trafficType = req.headers['x-traffic-type'] || 'default';
        const logger = loggers[trafficType] || loggers.default;

        // Extract 7 Key Mathematical Features
        const bodyStr = JSON.stringify(req.body) || "";
        const methodMap = { 'GET': 1, 'POST': 2, 'PUT': 3, 'DELETE': 4 };

        const logEntry = {
            payload_length: bodyStr.length,
            url_length: req.originalUrl.length,
            special_char_count: (bodyStr.match(/[^a-zA-Z0-9]/g) || []).length,
            http_method_encoded: methodMap[req.method] || 0,
            response_time: responseTimeMs,
            response_size: res.get('Content-Length') || 0,
            status_code: res.statusCode
        };

        if (!req.url.includes('favicon')) {
            logger.writeRecords([logEntry]).then(() => {
                console.log(`✓ [${trafficType.toUpperCase()}] Feature Logged to ${trafficType}_traffic.csv`);
            });
        }
    });
    next();
};

app.use(mlFeatureExtractor);

// --- 5. EXTERNAL API PROXY (FOR DATA DIVERSITY) ---
app.get('/api/proxy', async (req, res) => {
    const { target } = req.query;
    
    const apiMap = {
        'store': "https://fakestoreapi.com/products",
        'social': "https://jsonplaceholder.typicode.com/posts/1",
        'dictionary': "https://api.dictionaryapi.dev/api/v2/entries/en/anomaly",
        'weather': "https://api.open-meteo.com/v1/forecast?latitude=51.5&longitude=-0.1&current_weather=true",
        'placeholder': "https://jsonplaceholder.typicode.com/todos/1"
    };

    const targetUrl = apiMap[target];
    if (!targetUrl) return res.status(400).json({ error: "Invalid target API profile" });

    try {
        const externalRes = await axios.get(targetUrl, { timeout: 5000 });
        res.json(externalRes.data);
    } catch (error) {
        res.status(502).json({ error: "External API Unreachable", details: error.message });
    }
});

// --- 6. LOCAL LIBRARY SYSTEM ROUTES ---
let books = [
    { id: 1, title: "K-Means Anomaly Detection", author: "Arjun Gurung" },
    { id: 2, title: "REST Security Baseline", author: "Research Portfolio" }
];

app.get('/api/books', (req, res) => res.json(books));

app.post('/api/books', (req, res) => {
    books.push(req.body);
    res.status(201).json({ message: "Book Added", data: req.body });
});

app.get('/api/status', (req, res) => {
    res.json({ status: "System Online", engine: "Node.js Automated Router" });
});

// --- 7. START RESEARCH SERVER ---
const PORT = 5001; 
app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`🚀 RESEARCH SERVER ACTIVE ON PORT ${PORT}`);
    console.log(`📁 LOGS DIRECTORY: ${logDir}`);
    console.log(`✅ ROUTING: Normal | Attack | Live (via Headers)`);
    console.log(`=================================================`);
});