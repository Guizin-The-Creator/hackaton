const mysql = require('mysql2');

// Configuração de conexão com o banco de dados
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',         // Substitua pelo seu usuário do MySQL
    password: '',         // Substitua pela sua senha do MySQL
    database: 'EcoQuiz'   // Nome do banco de dados
});

// Conectar ao banco
connection.connect((err) => {
    if (err) {
        console.error('Erro de conexão ao banco de dados: ' + err.stack);
        return;
    }
    console.log('Conectado ao banco de dados com ID ' + connection.threadId);
});

module.exports = connection;
