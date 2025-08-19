// Exemplo básico de modelo para abstrair a interação com o banco
const db = require('../config/db');

// Função para buscar todas as perguntas
const getAllQuestions = () => {
    return new Promise((resolve, reject) => {
        db.query('SELECT * FROM perguntas', (err, results) => {
            if (err) {
                reject('Erro ao buscar perguntas');
            }
            resolve(results);
        });
    });
};

// Função para buscar as respostas de uma pergunta específica
const getAnswersByQuestionId = (questionId) => {
    return new Promise((resolve, reject) => {
        db.query('SELECT * FROM respostas WHERE id_pergunta = ?', [questionId], (err, results) => {
            if (err) {
                reject('Erro ao buscar respostas');
            }
            resolve(results);
        });
    });
};

module.exports = { getAllQuestions, getAnswersByQuestionId };
