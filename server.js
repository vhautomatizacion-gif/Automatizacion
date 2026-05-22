const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json({ limit: '20mb' }));

const SHEET_URL = 'https://script.google.com/macros/s/AKfycbwTrIPIpBTqpAP4PApArI1H1WTnxRr14nqMSv5B-kHVVGHhTRrOSL8e0CgHWfRH5GgVGQ/exec';

// Proxy para Anthropic API
app.post('/analyze', async (req, res) => {
  try {
    const { apiKey, body } = req.body;
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(body)
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Proxy para guardar correcciones en Google Sheet
app.post('/save', async (req, res) => {
  try {
    const response = await fetch(SHEET_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'save', ...req.body })
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Proxy para leer correcciones
app.get('/corrections', async (req, res) => {
  try {
    const response = await fetch(SHEET_URL);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json([]);
  }
});

app.get('/', (req, res) => res.send('Analizador de Etiquetas API OK'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
