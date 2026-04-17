const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, 'data', 'database.json');

app.use(cors());
app.use(express.json());

const readDB = () => {
  const data = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(data);
};

const writeDB = (data) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
};

const calculateLevel = (totalXp) => {
  let level = 1;
  let xpRequired = 100;
  let xpSum = 0;
  
  while (xpSum + xpRequired <= totalXp) {
    xpSum += xpRequired;
    level++;
    xpRequired = Math.floor(xpRequired * 1.2);
  }
  
  return { level, xpForNextLevel: xpRequired, currentLevelXp: totalXp - xpSum };
};

app.get('/api/todos', (req, res) => {
  const db = readDB();
  res.json(db.todos);
});

app.post('/api/todos', (req, res) => {
  const db = readDB();
  const newTodo = {
    id: uuidv4(),
    text: req.body.text,
    completed: false,
    priority: req.body.priority || 'medium',
    dueDate: req.body.dueDate || null,
    createdAt: new Date().toISOString(),
    xp: 10
  };
  db.todos.push(newTodo);
  writeDB(db);
  res.json(newTodo);
});

app.put('/api/todos/:id', (req, res) => {
  const db = readDB();
  const index = db.todos.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Not found' });
  
  const wasCompleted = db.todos[index].completed;
  db.todos[index] = { ...db.todos[index], ...req.body };
  
  let xpGained = 0;
  if (!wasCompleted && db.todos[index].completed) {
    xpGained = db.todos[index].xp;
    db.xp.xp += xpGained;
    db.xp.totalXpEarned += xpGained;
    const newLevelInfo = calculateLevel(db.xp.totalXpEarned);
    if (newLevelInfo.level > db.xp.level) {
      db.xp.level = newLevelInfo.level;
      db.levelUp = true;
    }
  }
  
  writeDB(db);
  res.json({ todo: db.todos[index], xpGained, levelUp: db.levelUp || false, level: db.xp.level });
});

app.delete('/api/todos/:id', (req, res) => {
  const db = readDB();
  db.todos = db.todos.filter(t => t.id !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

app.get('/api/habits', (req, res) => {
  const db = readDB();
  res.json(db.habits);
});

app.post('/api/habits', (req, res) => {
  const db = readDB();
  const newHabit = {
    id: uuidv4(),
    name: req.body.name,
    frequency: req.body.frequency || 'daily',
    targetDays: req.body.targetDays || [0, 1, 2, 3, 4, 5, 6],
    history: [],
    currentStreak: 0,
    bestStreak: 0,
    xpPerCompletion: 15
  };
  db.habits.push(newHabit);
  writeDB(db);
  res.json(newHabit);
});

app.put('/api/habits/:id', (req, res) => {
  const db = readDB();
  const index = db.habits.findIndex(h => h.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Not found' });
  
  const today = new Date().toISOString().split('T')[0];
  let xpGained = 0;
  let levelUp = false;
  
  if (req.body.toggleDate) {
    const dateToToggle = req.body.toggleDate;
    const historyIndex = db.habits[index].history.findIndex(h => h.date === dateToToggle);
    
    if (historyIndex === -1) {
      db.habits[index].history.push({ date: dateToToggle, completed: true });
      xpGained = db.habits[index].xpPerCompletion;
      db.xp.xp += xpGained;
      db.xp.totalXpEarned += xpGained;
    } else {
      const wasCompleted = db.habits[index].history[historyIndex].completed;
      if (wasCompleted) {
        db.habits[index].history[historyIndex].completed = false;
        xpGained = -db.habits[index].xpPerCompletion;
        db.xp.xp -= db.habits[index].xpPerCompletion;
        db.xp.totalXpEarned -= db.habits[index].xpPerCompletion;
      } else {
        db.habits[index].history[historyIndex].completed = true;
        xpGained = db.habits[index].xpPerCompletion;
        db.xp.xp += xpGained;
        db.xp.totalXpEarned += xpGained;
      }
    }
    
    const newLevelInfo = calculateLevel(db.xp.totalXpEarned);
    if (newLevelInfo.level > db.xp.level) {
      db.xp.level = newLevelInfo.level;
      levelUp = true;
    }
  }
  
  db.habits[index] = { ...db.habits[index], ...req.body, xpPerCompletion: db.habits[index].xpPerCompletion };
  writeDB(db);
  res.json({ habit: db.habits[index], xpGained, levelUp, level: db.xp.level });
});

app.delete('/api/habits/:id', (req, res) => {
  const db = readDB();
  db.habits = db.habits.filter(h => h.id !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

app.get('/api/xp', (req, res) => {
  const db = readDB();
  const levelInfo = calculateLevel(db.xp.totalXpEarned);
  res.json({
    xp: db.xp.xp,
    level: db.xp.level,
    totalXpEarned: db.xp.totalXpEarned,
    xpForNextLevel: levelInfo.xpForNextLevel,
    currentLevelXp: levelInfo.currentLevelXp
  });
});

app.post('/api/xp', (req, res) => {
  const db = readDB();
  const { amount } = req.body;
  
  db.xp.xp += amount;
  db.xp.totalXpEarned += amount;
  
  const newLevelInfo = calculateLevel(db.xp.totalXpEarned);
  let leveledUp = false;
  
  if (newLevelInfo.level > db.xp.level) {
    db.xp.level = newLevelInfo.level;
    leveledUp = true;
  }
  
  writeDB(db);
  res.json({
    xp: db.xp.xp,
    level: db.xp.level,
    totalXpEarned: db.xp.totalXpEarned,
    xpForNextLevel: newLevelInfo.xpForNextLevel,
    currentLevelXp: newLevelInfo.currentLevelXp,
    leveledUp
  });
});

app.listen(PORT, () => {
  console.log(`Pixel Journal API running on http://localhost:${PORT}`);
});
