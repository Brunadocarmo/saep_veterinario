// ============================================================
// public/js/tutores.js
// ============================================================
// ESTE ARQUIVO É COM VOCÊ (ALUNO DESENVOLVE).
//
// A estrutura abaixo (elementos, eventos já conectados, nomes de
// função) já está pronta para vocês seguirem o mesmo padrão usado
// em outros projetos do curso (inicializar() no topo, funções
// carregarX() e renderizarX() separadas). O que falta é o conteúdo
// de cada função marcada com TODO.
//
// EXEMPLOS DE APOIO (pasta exemplos/):
//   - exemplo-montar-tela.js : desenhar a tabela, botões Editar e
//                              Excluir, levar os dados para o formulário
//   - exemplo-fetch.js       : todos os tipos de fetch (GET, busca,
//                              POST, PUT e DELETE)
//
// Requisitos envolvidos neste arquivo: RF-12, RF-13, RF-14, RF-15, RF-17
// ============================================================

const corpoTabela = document.getElementById('corpo-tabela-tutores');
const tabela = document.getElementById('tabela-tutores');
const mensagemTutores = document.getElementById('mensagem-tutores');

const inputBusca = document.getElementById('input-busca');
const btnBuscar = document.getElementById('btn-buscar');

const formTutor = document.getElementById('form-tutor');
const tutorIdInput = document.getElementById('tutor-id');
const tutorNomeInput = document.getElementById('tutor-nome');
const tutorCpfInput = document.getElementById('tutor-cpf');
const tutorTelefoneInput = document.getElementById('tutor-telefone');
const btnCancelarEdicao = document.getElementById('btn-cancelar-edicao');

inicializar();

async function inicializar() {
    await carregarTutores();
}

// ------------------------------------------------------------
// RF-12: listar tutores
// RF-14: também é usada para a busca (aceita um termo opcional)
// ------------------------------------------------------------
async function carregarTutores(termoBusca = '') {
    try {
        const url = termoBusca ? '/api/tutores?busca=' + encodeURIComponent(termoBusca) : '/api/tutores';
        const resposta = await fetch(url);
        if (resposta.status === 401) { window.location.href = '/login.html'; return; }
        const tutores = await resposta.json();
        if (!resposta.ok) throw new Error(tutores.erro);
        renderizarTutores(tutores);
    } catch (erro) {
        mensagemTutores.textContent = 'Erro ao carregar tutores.';
        console.error(erro);
    }
}

// ------------------------------------------------------------
// Desenha a tabela de tutores na tela
// ------------------------------------------------------------
function renderizarTutores(tutores) {
    corpoTabela.replaceChildren();
    mensagemTutores.textContent = 'Nenhum tutor encontrado.';
    mensagemTutores.classList.toggle('d-none', tutores.length > 0);
    tabela.classList.toggle('d-none', tutores.length === 0);

    for (const tutor of tutores) {
        const linha = document.createElement('tr');
        for (const valor of [tutor.nome, tutor.cpf, tutor.telefone]) {
            const celula = document.createElement('td');
            celula.textContent = valor ?? '';
            linha.appendChild(celula);
        }
        const acoes = document.createElement('td');
        const editar = document.createElement('button');
        editar.textContent = 'Editar';
        editar.className = 'btn btn-sm btn-primary me-2';
        editar.dataset.id = tutor.id;
        editar.addEventListener('click', () => preencherFormularioParaEdicao(tutor));
        const excluir = document.createElement('button');
        excluir.textContent = 'Excluir';
        excluir.className = 'btn btn-sm btn-danger';
        excluir.dataset.id = tutor.id;
        excluir.addEventListener('click', () => excluirTutor(tutor.id));
        acoes.append(editar, excluir);
        linha.appendChild(acoes);
        corpoTabela.appendChild(linha);
    }
}

// ------------------------------------------------------------
// RF-14: busca
// ------------------------------------------------------------
btnBuscar.addEventListener('click', () => {
    carregarTutores(inputBusca.value.trim());
});

// ------------------------------------------------------------
// RF-15 / RF-17: salvar (inserir novo ou editar existente)
// ------------------------------------------------------------
formTutor.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const tutor = {
        nome: tutorNomeInput.value.trim(),
        cpf: tutorCpfInput.value.trim(),
        telefone: tutorTelefoneInput.value.trim()
    };

    const id = tutorIdInput.value;

    try {
        const resposta = await fetch(id ? '/api/tutores/' + id : '/api/tutores', {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tutor)
        });
        if (resposta.status === 401) { window.location.href = '/login.html'; return; }
        const dados = await resposta.json();
        if (!resposta.ok) throw new Error(dados.erro);
        formTutor.reset();
        tutorIdInput.value = '';
        btnCancelarEdicao.classList.add('d-none');
        await carregarTutores(inputBusca.value.trim());
    } catch (erro) {
        alert('Erro ao salvar tutor.');
        console.error(erro);
    }
});

btnCancelarEdicao.addEventListener('click', () => {
    formTutor.reset();
    tutorIdInput.value = '';
    btnCancelarEdicao.classList.add('d-none');
});

// ------------------------------------------------------------
// Chamada pelos botões "Editar" criados em renderizarTutores()
// ------------------------------------------------------------
function preencherFormularioParaEdicao(tutor) {
    tutorIdInput.value = tutor.id;
    tutorNomeInput.value = tutor.nome;
    tutorCpfInput.value = tutor.cpf;
    tutorTelefoneInput.value = tutor.telefone ?? '';
    btnCancelarEdicao.classList.remove('d-none'); 
}

// ------------------------------------------------------------
// RF-13: excluir tutor
// Chamada pelos botões "Excluir" criados em renderizarTutores()
// ------------------------------------------------------------
async function excluirTutor(id) {
    if (!confirm('Deseja realmente excluir este tutor?')) return;

    try {
        const resposta = await fetch('/api/tutores/' + id, { method: 'DELETE' });
        if (resposta.status === 401) { window.location.href = '/login.html'; return; }
        const dados = await resposta.json();
        if (!resposta.ok) throw new Error(dados.erro);
        if (tutorIdInput.value === String(id)) {
            formTutor.reset();
            tutorIdInput.value = '';
            btnCancelarEdicao.classList.add('d-none');
        }
        await carregarTutores(inputBusca.value.trim());
    } catch (erro) {
        alert('Erro ao excluir tutor.');
        console.error(erro);
    }
}
