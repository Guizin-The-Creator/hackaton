let currentQuestionIndex = 0; // Controle da pergunta atual
let questions = [];  // Lista de perguntas
let answers = [];    // Lista de respostas
let score = 0;       // Pontuação do usuário
let isAnswerSelected = false; // Flag para verificar se uma resposta foi selecionada
let isNextQuestionBlocked = false; // Impede a troca de pergunta antes dos 10 segundos

// Quando o usuário faz login, armazene o userId no localStorage ou em uma variável global
const userId = localStorage.getItem('userId');  // Supondo que você armazene o userId no localStorage após o login
if (!userId) {
    alert('Por favor, faça o login primeiro!');
    window.location.href = 'login.html';  // Redireciona para a página de login, se não houver userId
}

// A função de atualizar a pontuação no servidor já usa o userId
async function updateScoreOnServer(newScore) {
    try {
        await fetch(`http://localhost:3000/api/quiz/usuarios/${userId}/pontuacao`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ newScore: newScore }),
        });
    } catch (error) {
        console.error('Erro ao atualizar a pontuação no servidor:', error);
    }
}

// Função para carregar o texto introdutório e as perguntas
async function loadQuiz() {
    try {
        // Carregar as perguntas
        const response = await fetch('http://localhost:3000/api/quiz/perguntas');
        const data = await response.json();
        questions = data; // Armazena as perguntas

        // Exibir a primeira pergunta
        displayQuestion(questions[currentQuestionIndex]);
        
        // Usar a categoria da primeira pergunta para buscar o texto introdutório
        const topic = questions[currentQuestionIndex].categoria;
        const introResponse = await fetch(`http://localhost:3000/api/quiz/intro?title=${topic}`);
        const introData = await introResponse.json();
        document.getElementById('intro-text').innerText = introData.introText;

        // Carregar alternativas para a pergunta
        const questionId = questions[currentQuestionIndex].id;
        const answersResponse = await fetch(`http://localhost:3000/api/quiz/respostas/${questionId}`);
        const answersData = await answersResponse.json();
        answers = answersData; // Armazena as alternativas
        displayAnswers(answers);
    } catch (error) {
        console.error('Erro ao carregar o quiz:', error);
    }
}

// Função para exibir a pergunta
function displayQuestion(question) {
    const questionContainer = document.getElementById('question-container');
    questionContainer.innerHTML = `<p>${question.texto_pergunta}</p>`;
}

// Função para exibir as alternativas
function displayAnswers(answers) {
    const answersContainer = document.getElementById('answers-container');
    answersContainer.innerHTML = answers.map((answer, index) =>
        `<button class="answer-btn" onclick="selectAnswer('${answer.texto_resposta}', this)">
            ${answer.texto_resposta}
        </button>`
    ).join('');
}

// Função chamada quando o usuário escolhe uma alternativa
async function selectAnswer(answer, buttonElement) {
    if (isAnswerSelected) return; // Impede que o usuário clique em mais de uma resposta

    isAnswerSelected = true;  // Marca que uma resposta foi selecionada

    // Verificar se a resposta está correta
    const correctAnswer = answers.find(ans => ans.correta).texto_resposta;
    const statusMessage = document.getElementById('status-message');

    if (answer === correctAnswer) {
        score++;  // Incrementa a pontuação para respostas corretas
        buttonElement.style.backgroundColor = 'blue';  // Botão azul para resposta correta
        statusMessage.innerText = 'Correto!';
        statusMessage.style.color = 'blue';
    } else {
        buttonElement.style.backgroundColor = 'red';  // Botão vermelho para resposta errada
        statusMessage.innerText = 'Incorreto!';
        statusMessage.style.color = 'red';
    }

    // Desabilita os botões de resposta para que o usuário não mude a resposta
    disableButtons();

    // Atualiza a pontuação no servidor
    await updateScoreOnServer(score);
}

// Função para desabilitar todos os botões de resposta
function disableButtons() {
    const buttons = document.querySelectorAll('.answer-btn');
    buttons.forEach(button => {
        button.disabled = true;
    });
}

// Função para passar para a próxima pergunta
async function nextQuestion() {
    if (isNextQuestionBlocked) return;  // Impede a troca de pergunta enquanto o tempo não passa

    isNextQuestionBlocked = true;  // Bloqueia o botão de próxima pergunta até o delay de 10 segundos

    // Aguardar 10 segundos antes de trocar para a próxima pergunta
    setTimeout(async () => {
        currentQuestionIndex++;  // Aumenta o índice para a próxima pergunta

        if (currentQuestionIndex < questions.length) {
            // Usar a categoria da próxima pergunta para carregar o texto introdutório
            const topic = questions[currentQuestionIndex].categoria;
            const introResponse = await fetch(`http://localhost:3000/api/quiz/intro?title=${topic}`);
            const introData = await introResponse.json();
            document.getElementById('intro-text').innerText = introData.introText;
            
            // Exibir a próxima pergunta e suas alternativas
            displayQuestion(questions[currentQuestionIndex]);

            answers = await getAnswersForQuestion(questions[currentQuestionIndex].id);
            displayAnswers(answers);

            isAnswerSelected = false; // Reseta a variável para permitir nova seleção
        } else {
            showFinalScore();  // Chama a função para exibir a pontuação final
            await getRanking(); // Exibe o ranking após o fim do jogo
        }

        isNextQuestionBlocked = false;
    }, 10000); // 10 segundos
}

// Função para exibir a pontuação final
function showFinalScore() {
    const popup = document.getElementById('score-popup');
    const scoreText = document.getElementById('final-score');
    scoreText.innerText = `Sua pontuação final é: ${score} de ${questions.length}`;
    popup.style.display = 'block';  // Exibe o popup
}

// Função para fechar o popup
function closePopup() {
    const popup = document.getElementById('score-popup');
    popup.style.display = 'none';  // Fecha o popup
}

// Função para atualizar a pontuação no servidor
async function updateScoreOnServer(newScore) {
    try {
        await fetch(`http://localhost:3000/api/quiz/usuarios/${userId}/pontuacao`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ newScore: newScore }),
        });
    } catch (error) {
        console.error('Erro ao atualizar a pontuação no servidor:', error);
    }
}

// Função para buscar alternativas de uma pergunta
async function getAnswersForQuestion(questionId) {
    const response = await fetch(`http://localhost:3000/api/quiz/respostas/${questionId}`);
    const data = await response.json();
    return data;
}

// Função para obter e exibir o ranking
async function getRanking() {
    try {
        const response = await fetch('http://localhost:3000/api/quiz/ranking');
        const ranking = await response.json();

        const rankingContainer = document.getElementById('ranking-container');
        rankingContainer.innerHTML = ranking.map((user, index) =>
            `<p>${index + 1}. ${user.nome_usuario} - ${user.pontuacao} pontos</p>`
        ).join('');
    } catch (error) {
        console.error('Erro ao carregar o ranking:', error);
    }
}

// Carregar o quiz assim que a página for carregada
window.onload = function () {
    loadQuiz(); // Carrega o texto introdutório e as perguntas
};