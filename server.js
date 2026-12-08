// Standalone server (Render, Railway, any Node host, or local dev).
const path = require('path');
const express = require('express');
const api = require('./lib/app');

const app = express();
app.use(api);
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Bach trip site running on http://localhost:${port}`));
