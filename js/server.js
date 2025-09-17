const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

const LOGS_DIR = path.join(__dirname, 'logs');
if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR);
}

function getLogFileName() {
  const now = new Date();
  return `server_${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}_${now.getHours()}-${now.getMinutes()}-${now.getSeconds()}.log`;
}

const currentLogFile = path.join(LOGS_DIR, getLogFileName());

function writeToLog(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  
  fs.appendFile(currentLogFile, logMessage, (err) => {
    if (err) console.error('Ошибка записи в лог:', err);
  });
}

// Middleware
app.use(cors()); 
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use((req, res, next) => {
  const clientIp = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  writeToLog(`Request: ${req.method} ${req.originalUrl} - IP: ${clientIp}`);
  next();
});

function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

async function getMessages() {
    try {
        const data = await fs.promises.readFile(MESSAGES_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        if (err.code === 'ENOENT') {
            await fs.promises.writeFile(MESSAGES_FILE, '[]');
            return [];
        }
        throw err;
    }
}

async function saveMessage(message) {
    const messages = await getMessages();
    const newMessage = {
        id: generateId(),
        ...message,
        date: new Date().toISOString(),
        status: 'new'
    };
    messages.push(newMessage);
    await fs.promises.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2));
    return newMessage;
}

function generateRecommendationsFromClientCatalog(text, clientCatalog) {
    if (!clientCatalog || clientCatalog.length === 0) {
        console.log("No catalog!!!!")
        return []; 
    }
    console.log(`Сообщение: ${text}`)
    const keywords = [
        { term: 'кольцо', fields: ['name', 'description'] },
        { term: 'серьги', fields: ['name', 'description'] },
        { term: 'браслет', fields: ['name', 'description'] },
        { term: 'золото', fields: ['material'] },
        { term: 'серебро', fields: ['material'] }
    ];

    const foundKeywords = keywords.filter(k => 
        text.toLowerCase().includes(k.term)
    );

    if (foundKeywords.length === 0) {
        return clientCatalog
            .sort(() => 0.5 - Math.random())
            .slice(0, 3);
    }

    const recommendations = clientCatalog.filter(item => {
        return foundKeywords.some(k => {
            return k.fields.some(field => {
                const fieldValue = item[field]?.toLowerCase() || '';
                return fieldValue.includes(k.term);
            });
        });
    });

    const uniqueRecommendations = [...new Map(
        recommendations.map(item => [item.id, item])
    ).values()];

    return uniqueRecommendations.slice(0, 4);
}

app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

app.post('/submit-form', async (req, res) => {
    try {
        const { name, email, interest = 'other', message, clientCatalog } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ 
                success: false,
                error: 'Заполните обязательные поля: имя, email и сообщение'
            });
        }

        const savedMessage = await saveMessage({ 
            name, 
            email, 
            interest, 
            message 
        });

        let parsedCatalog = [];
        try {
        parsedCatalog = typeof clientCatalog === 'string' 
            ? JSON.parse(clientCatalog) 
            : Array.isArray(clientCatalog) 
            ? clientCatalog 
            : [];
        } catch (e) {
        console.error('Ошибка обработки каталога:', e);
        parsedCatalog = [];
        }

        const recommendations = generateRecommendationsFromClientCatalog(message, parsedCatalog);
        
        res.json({
            success: true,
            message: 'Сообщение успешно отправлено',
            data: savedMessage,
            recommendations: recommendations
        });

    } catch (err) {
        console.error('Ошибка обработки формы:', err);
        res.status(500).json({ 
            success: false,
            error: 'Внутренняя ошибка сервера'
        });
    }
});

app.get('/api/messages', async (req, res) => {
    try {
        const messages = await getMessages();
        res.json({
            success: true,
            data: messages
        });
    } catch (err) {
        res.status(500).json({ 
            success: false,
            error: 'Ошибка при получении сообщений'
        });
    }
});

app.listen(PORT,'0.0.0.0', () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
    console.log('Доступные роуты:');
    console.log(`- POST /submit-form - Отправка формы (FormData)`);
    console.log(`- GET /api/messages - Получение сообщений`);
    console.log(`Путь к файлу сообщений: ${MESSAGES_FILE}`);
});

process.on('unhandledRejection', (err) => {
    console.error('Необработанное исключение:', err);
});