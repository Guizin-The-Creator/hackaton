const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

// Importando as rotas
const quizRoutes = require('./routes/quizRoutes');

// Middleware
app.use(cors());
app.use(express.json());

// Usando as rotas
app.use('/api/quiz', quizRoutes);

// Iniciando o servidor
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});
