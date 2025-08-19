document.getElementById("login-form").addEventListener("submit", async (event) => {
    event.preventDefault(); // Impede o envio padrão do formulário

    const nome_usuario = document.getElementById("nome_usuario").value;
    const senha = document.getElementById("senha").value;

    try {
        // Enviar requisição para o backend para verificar o login
        const response = await fetch('http://localhost:3000/api/quiz/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nome_usuario, senha })
        });

        const data = await response.json();

        if (response.ok) {
            // Se o login for bem-sucedido, redireciona para a página do quiz
            localStorage.setItem('userId', data.userId);  // Salva o userId no localStorage
            window.location.href = 'quiz.html';  // Redireciona para a página do quiz
        } else {
            alert(data.message || 'Erro ao fazer login');
        }
    } catch (error) {
        console.error('Erro ao fazer login:', error);
        alert('Erro ao fazer login. Tente novamente.');
    }
});
