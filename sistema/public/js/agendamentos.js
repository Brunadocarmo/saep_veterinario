// ============================================================
// public/js/agendamentos.js
// ============================================================
// ESTE ARQUIVO É COM VOCÊ (ALUNO DESENVOLVE).
//
// Requisitos envolvidos: RF-19 (listar ordenado, com dados de
// tutor e pet) e RF-20 (atualizar data de um agendamento).
//
// Sugestão de estrutura por linha da tabela: cada linha mostra
// os dados do agendamento, e na coluna "Ações" um campo de data
// (input type="date", já preenchido com a data atual do
// agendamento) mais um botão "Salvar" - ao clicar, atualiza
// aquele agendamento. Isso evita precisar de modal/popup.
//
// EXEMPLOS DE APOIO (pasta exemplos/):
//   - exemplo-montar-tela.js : desenhar a tabela e formatar datas
//   - exemplo-fetch.js       : GET, PUT e os demais tipos de fetch
// ============================================================

const corpoTabela = document.getElementById('corpo-tabela-agendamentos');
const tabela = document.getElementById('tabela-agendamentos');
const mensagemAgendamentos = document.getElementById('mensagem-agendamentos');

inicializar();

async function inicializar() {
    await carregarAgendamentos();
}

// ------------------------------------------------------------
// RF-19: listar agendamentos ordenados por data, com dados de
// pet e tutor (join)
// ------------------------------------------------------------
async function carregarAgendamentos() {
    try {
        const resposta = await fetch('/api/agendamentos');
        if (resposta.status === 401) { window.location.href = '/login.html'; return; }
        const agendamentos = await resposta.json();
        if (!resposta.ok) throw new Error(agendamentos.erro);
        renderizarAgendamentos(agendamentos);
    } catch (erro) {
        mensagemAgendamentos.textContent = 'Erro ao carregar agendamentos.';
        mensagemAgendamentos.classList.remove('d-none');
        tabela.classList.add('d-none');
        console.error(erro);
    }
}

function renderizarAgendamentos(agendamentos) {
    corpoTabela.replaceChildren();
    mensagemAgendamentos.textContent = 'Nenhum agendamento encontrado.';
    mensagemAgendamentos.classList.toggle('d-none', agendamentos.length > 0);
    tabela.classList.toggle('d-none', agendamentos.length === 0);
    for (const agendamento of agendamentos) {
        const linha = document.createElement('tr');
        const data = agendamento.data_agendamento.slice(0, 10);
        const valores = [data.split('-').reverse().join('/'), agendamento.pet_nome,
            agendamento.pet_especie, agendamento.tutor_nome, agendamento.tutor_telefone,
            agendamento.observacao];
        for (const valor of valores) {
            const celula = document.createElement('td');
            celula.textContent = valor ?? '';
            linha.appendChild(celula);
        }
        const acoes = document.createElement('td');
        const input = document.createElement('input');
        input.type = 'date';
        input.value = data;
        input.dataset.id = agendamento.id;
        input.className = 'form-control form-control-sm mb-2';
        const salvar = document.createElement('button');
        salvar.textContent = 'Salvar';
        salvar.className = 'btn btn-sm btn-primary';
        salvar.dataset.id = agendamento.id;
        salvar.addEventListener('click', () => atualizarDataAgendamento(agendamento.id, input.value));
        acoes.append(input, salvar);
        linha.appendChild(acoes);
        corpoTabela.appendChild(linha);
    }
}

// ------------------------------------------------------------
// RF-20: atualizar a data de um agendamento
// Chamada pelos botões "Salvar" criados em renderizarAgendamentos()
// ------------------------------------------------------------
async function atualizarDataAgendamento(id, novaData) {
    try {
        if (!novaData) { alert('Informe uma data.'); return; }
        const resposta = await fetch('/api/agendamentos/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data_agendamento: novaData })
        });
        if (resposta.status === 401) { window.location.href = '/login.html'; return; }
        const dados = await resposta.json();
        if (!resposta.ok) throw new Error(dados.erro);
        alert('Data atualizada com sucesso.');
        await carregarAgendamentos();
    } catch (erro) {
        alert(erro.message || 'Erro ao atualizar data do agendamento.');
        console.error(erro);
    }
}
