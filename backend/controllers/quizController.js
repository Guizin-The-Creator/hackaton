const db = require('../config/db');
const axios = require('axios');
const bcrypt = require('bcryptjs');

// Função para registrar um novo usuário
const registerUser = (req, res) => {
    const { nome_usuario, senha } = req.body;

    if (!nome_usuario || !senha) {
        return res.status(400).json({ message: 'Nome de usuário e senha são obrigatórios.' });
    }

    bcrypt.hash(senha, 10, (err, hashedPassword) => {
        if (err) {
            return res.status(500).json({ message: 'Erro ao criptografar senha.', error: err });
        }

        db.query('INSERT INTO usuarios (nome_usuario, senha) VALUES (?, ?)', [nome_usuario, hashedPassword], (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Erro ao cadastrar usuário', error: err });
            }

            res.status(201).json({ message: 'Usuário cadastrado com sucesso!', userId: result.insertId });
        });
    });
};

// Função para login de usuário
const loginUser = (req, res) => {
    const { nome_usuario, senha } = req.body;

    db.query('SELECT * FROM usuarios WHERE nome_usuario = ?', [nome_usuario], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Erro ao consultar usuário.', error: err });
        }

        if (results.length === 0) {
            return res.status(400).json({ message: 'Usuário não encontrado.' });
        }

        const user = results[0];

        bcrypt.compare(senha, user.senha, (err, isMatch) => {
            if (err) {
                return res.status(500).json({ message: 'Erro ao comparar senhas.', error: err });
            }

            if (!isMatch) {
                return res.status(400).json({ message: 'Senha incorreta.' });
            }

            res.status(200).json({ message: 'Login bem-sucedido!', userId: user.id });
        });
    });
};

// Função para obter perguntas do banco de dados
const getQuestions = (req, res) => {
    // A consulta agora seleciona a coluna 'categoria' também
    db.query('SELECT id, texto_pergunta, categoria FROM perguntas', (err, questions) => {
        if (err) {
            console.error('Erro ao buscar perguntas:', err);
            return res.status(500).json({ message: 'Erro interno do servidor ao buscar perguntas.' });
        }
        res.status(200).json(questions);
    });
};

// Função para obter as alternativas de uma pergunta
const getAnswers = (req, res) => {
    const { id } = req.params;
    db.query('SELECT texto_resposta, correta FROM respostas WHERE id_pergunta = ?', [id], (err, answers) => {
        if (err) {
            console.error('Erro ao buscar alternativas:', err);
            return res.status(500).json({ message: 'Erro interno do servidor ao buscar alternativas.' });
        }
        if (answers.length === 0) {
            return res.status(404).json({ message: 'Nenhuma alternativa encontrada para esta pergunta.' });
        }
        res.status(200).json(answers);
    });
};

// Função para criar perguntas manualmente
const createQuestion = (req, res) => {
    const { texto_pergunta, categoria, alternativas } = req.body;

    if (!texto_pergunta || !categoria || !alternativas || alternativas.length < 4) {
        return res.status(400).json({ message: 'Pergunta, categoria e alternativas são obrigatórias.' });
    }

    db.query('INSERT INTO perguntas (texto_pergunta, categoria) VALUES (?, ?)', [texto_pergunta, categoria], (err, result) => {
        if (err) {
            console.error('Erro ao inserir pergunta:', err);
            return res.status(500).json({ message: 'Erro ao salvar a pergunta.' });
        }

        const questionId = result.insertId;  // ID da pergunta inserida

        alternativas.forEach((alt) => {
            db.query('INSERT INTO respostas (id_pergunta, texto_resposta, correta) VALUES (?, ?, ?)',
                [questionId, alt.texto_resposta, alt.correta], (err) => {
                    if (err) {
                        console.error('Erro ao inserir alternativa:', err);
                    }
                });
        });

        res.status(201).json({ message: 'Pergunta criada com sucesso!' });
    });
};

// Função para criar perguntas a partir de artigos da Wikipedia
const createMultipleQuestionsFromWikipedia = async (req, res) => {
    // Definindo a ordem das perguntas com base nas categorias, excluindo "Cachoeira" e "Tecnologia"
    const topics = ['Oceano', 'Clima', 'Sustentabilidade'];

    try {
        const questions = [];
        for (const topic of topics) {
            const questionText = await getWikipediaData(topic);
            if (questionText) {
                questions.push({
                    texto_pergunta: `O que você sabe sobre ${topic}?`,
                    categoria: topic,
                    alternativas: [
                        { texto_resposta: "Uma resposta correta sobre o tópico", correta: true },
                        { texto_resposta: "Uma resposta incorreta", correta: false },
                        { texto_resposta: "Outra resposta incorreta", correta: false },
                        { texto_resposta: "Mais uma resposta incorreta", correta: false }
                    ]
                });
            }
        }
        res.status(200).json({ message: "Perguntas geradas com sucesso!", questions });
    } catch (error) {
        console.error('Erro ao criar perguntas da Wikipedia:', error);
        res.status(500).json({ message: 'Erro ao criar perguntas da Wikipedia.' });
    }
};

// Função para buscar o ranking
const getRanking = (req, res) => {
    db.query('SELECT nome_usuario, pontuacao FROM usuarios ORDER BY pontuacao DESC LIMIT 10', (err, results) => {
        if (err) {
            console.error('Erro ao buscar ranking:', err);
            return res.status(500).json({ message: 'Erro ao buscar ranking.' });
        }
        res.status(200).json(results);
    });
};

// Função para atualizar a pontuação do usuário
const updateUserScore = (req, res) => {
    const { userId } = req.params;
    const { newScore } = req.body;

    if (!newScore && newScore !== 0) {
        return res.status(400).json({ message: 'Nova pontuação não fornecida.' });
    }

    db.query('UPDATE usuarios SET pontuacao = ? WHERE id = ?', [newScore, userId], (err, result) => {
        if (err) {
            console.error('Erro ao atualizar a pontuação:', err);
            return res.status(500).json({ message: 'Erro ao atualizar a pontuação.' });
        }
        res.status(200).json({ message: 'Pontuação atualizada com sucesso!' });
    });
};

// Função para buscar dados na Wikipedia
const getWikipediaData = async (title) => {
    try {
        const response = await axios.get('https://pt.wikipedia.org/w/api.php', {
            params: {
                action: 'query',
                format: 'json',
                prop: 'extracts',
                exintro: true,
                explaintext: true,
                titles: title,
            },
        });

        const pages = response.data.query.pages;
        const pageId = Object.keys(pages)[0];

        if (pages[pageId].missing) {
            console.error(`Página "${title}" não encontrada na Wikipedia.`);
            return null;
        }

        const extract = pages[pageId].extract;
        return extract;
    } catch (error) {
        console.error('Erro ao acessar a Wikipedia:', error.message);
        return null;
    }
};

// Função para buscar o texto introdutório da Wikipedia com base no título
const getQuestionIntroText = async (req, res) => {
    const { title } = req.query; 
    
    const decodedTitle = decodeURIComponent(title);
    
    const introText = await getWikipediaData(decodedTitle);

    if (introText) {
        res.status(200).json({ introText });
    } else {
        res.status(500).json({ message: `Erro ao obter texto introdutório para o título "${decodedTitle}" da Wikipedia.` });
    }
};

module.exports = {
    getQuestions,
    getAnswers,
    createMultipleQuestionsFromWikipedia,
    createQuestion,
    getRanking,
    registerUser,
    loginUser,
    getWikipediaData,
    updateUserScore,
    getQuestionIntroText,
};