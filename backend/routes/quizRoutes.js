const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');

// Rota para registrar um novo usuário
router.post('/cadastro', quizController.registerUser);

// Rota para fazer login
router.post('/login', quizController.loginUser);

// Rota para obter todas as perguntas
router.get('/perguntas', quizController.getQuestions);

// Rota para criar 5 perguntas a partir de artigos da Wikipedia
router.get('/perguntas-aleatorias', quizController.createMultipleQuestionsFromWikipedia);

// Rota para obter as alternativas de uma pergunta
router.get('/respostas/:id', quizController.getAnswers);

// Rota para buscar o ranking
router.get('/ranking', quizController.getRanking);

// Rota para criar perguntas manualmente
router.post('/perguntas', quizController.createQuestion);

// NOVA ROTA para atualizar a pontuação do usuário
router.put('/usuarios/:userId/pontuacao', quizController.updateUserScore);

// NOVA ROTA para obter o texto introdutório da Wikipedia
router.get('/intro', quizController.getQuestionIntroText);

module.exports = router;