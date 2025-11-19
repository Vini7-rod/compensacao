const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Conecta/cria banco SQLite
const db = new sqlite3.Database('./tarefas.db', (err) => {
    if (err) console.error('Erro ao conectar ao banco', err);
    else console.log('Conectado ao banco SQLite');
});

// Cria tabela se não existir
db.run(`
    CREATE TABLE IF NOT EXISTS tarefas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        data TEXT NOT NULL,
        tipo TEXT NOT NULL,
        status TEXT DEFAULT 'Pendente'
    )
`);

// Listar tarefas
app.get('/tarefas', (req, res) => {
    db.all('SELECT * FROM tarefas', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Criar tarefa
app.post('/tarefas', (req, res) => {
    const { titulo, data, tipo } = req.body;
    const sql = 'INSERT INTO tarefas (titulo, data, tipo) VALUES (?, ?, ?)';
    db.run(sql, [titulo, data, tipo], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        // Retorna a tarefa criada com o ID gerado
        res.status(201).json({ id: this.lastID, titulo, data, tipo, status: 'Pendente' });
    });
});

// Atualizar tarefa
app.put('/tarefas/:id', (req, res) => {
    const { id } = req.params;
    const { titulo, data, tipo, status } = req.body;
    const sql = 'UPDATE tarefas SET titulo = ?, data = ?, tipo = ?, status = ? WHERE id = ?';
    db.run(sql, [titulo, data, tipo, status || 'Pendente', id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Tarefa não encontrada' });
        res.json({ id: parseInt(id), titulo, data, tipo, status: status || 'Pendente' });
    });
});

// Deletar tarefa
app.delete('/tarefas/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM tarefas WHERE id = ?';
    db.run(sql, [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Tarefa não encontrada' });
        res.json({ message: 'Tarefa deletada' });
    });
});

app.listen(3000, () => console.log('Servidor rodando na porta 3000'));

