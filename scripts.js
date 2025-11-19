// script.js
const form = document.getElementById('form-tarefa');
const listaTarefas = document.getElementById('lista-tarefas');

const tituloInput = document.getElementById('titulo');
const dataInput = document.getElementById('data');
const tipoInput = document.getElementById('tipo');

let tarefaEditandoId = null;
const API_URL = 'http://localhost:3000/tarefas';

// Buscar todas as tarefas
async function fetchTarefas() {
    const res = await fetch(API_URL);
    const tarefas = await res.json();
    listaTarefas.innerHTML = '';

    tarefas.forEach(tarefa => {
        const li = document.createElement('li');
        li.textContent = `${tarefa.titulo} | ${tarefa.data} | ${tarefa.tipo}`;

        const editBtn = document.createElement('button');
        editBtn.textContent = 'Editar';
        editBtn.onclick = () => editarTarefa(tarefa);

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Deletar';
        deleteBtn.onclick = () => deletarTarefa(tarefa.id);

        li.appendChild(editBtn);
        li.appendChild(deleteBtn);
        listaTarefas.appendChild(li);
    });
}

// Adicionar ou atualizar tarefa
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const tarefa = {
        titulo: tituloInput.value,
        data: dataInput.value,
        tipo: tipoInput.value
    };

    if (tarefaEditandoId) {
        await fetch(`${API_URL}/${tarefaEditandoId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tarefa)
        });
        tarefaEditandoId = null;
    } else {
        await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tarefa)
        });
    }

    form.reset();
    fetchTarefas();
});

// Deletar tarefa
async function deletarTarefa(id) {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    fetchTarefas();
}

// Editar tarefa
function editarTarefa(tarefa) {
    tarefaEditandoId = tarefa.id;
    tituloInput.value = tarefa.titulo;
    dataInput.value = tarefa.data;
    tipoInput.value = tarefa.tipo;
}

// Inicializar
fetchTarefas();
