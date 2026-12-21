const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// دالة مساعدة للحصول على تاريخ اليوم بصيغة YYYY-MM-DD مع إمكانية إضافة أو طرح أيام
function getDateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

// التحقق من صحة صيغة التاريخ YYYY-MM-DD
function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const date = new Date(dateStr + 'T00:00:00Z');
  if (Number.isNaN(date.getTime())) return false;
  return date.toISOString().split('T')[0] === dateStr;
}

const VALID_PRIORITIES = ['basse', 'moyenne', 'haute'];

// تخزين في الذاكرة: 8 مهام أولية (3 مكتملة، 5 قيد الإنجاز، من بينها مهمة متأخرة)
let nextId = 9;
let tasks = [
  {
    id: '1',
    title: 'Rapport DevOps',
    category: 'DevOps',
    dueDate: getDateOffset(-2), // متأخرة
    priority: 'haute',
    completed: false,
  },
  {
    id: '2',
    title: 'Réviser React Native',
    category: 'Développement mobile',
    dueDate: getDateOffset(2),
    priority: 'moyenne',
    completed: false,
  },
  {
    id: '3',
    title: 'TD JavaScript',
    category: 'Développement mobile',
    dueDate: getDateOffset(-1),
    priority: 'basse',
    completed: true,
  },
  {
    id: '4',
    title: 'Projet API REST',
    category: 'Backend',
    dueDate: getDateOffset(4),
    priority: 'haute',
    completed: false,
  },
  {
    id: '5',
    title: 'Schéma UML',
    category: 'Conception logicielle',
    dueDate: getDateOffset(1),
    priority: 'moyenne',
    completed: true,
  },
  {
    id: '6',
    title: 'Exercices TypeScript',
    category: 'Développement mobile',
    dueDate: getDateOffset(6),
    priority: 'basse',
    completed: false,
  },
  {
    id: '7',
    title: 'Présentation Git & PR',
    category: 'DevOps',
    dueDate: getDateOffset(-3),
    priority: 'haute',
    completed: true,
  },
  {
    id: '8',
    title: 'Révision examen final',
    category: 'Algorithmique',
    dueDate: getDateOffset(10),
    priority: 'haute',
    completed: false,
  },
];

// التحقق من بيانات المهمة
function validateTaskInput(body, isPartial = false) {
  const errors = {};

  if (!isPartial || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.title = 'Le titre est obligatoire.';
    }
  }

  if (!isPartial || body.category !== undefined) {
    if (typeof body.category !== 'string' || body.category.trim().length === 0) {
      errors.category = 'Le module ou la catégorie est obligatoire.';
    }
  }

  if (!isPartial || body.dueDate !== undefined) {
    if (!isValidDateString(body.dueDate)) {
      errors.dueDate = 'La date limite est invalide (format attendu : AAAA-MM-JJ).';
    }
  }

  if (!isPartial || body.priority !== undefined) {
    if (!VALID_PRIORITIES.includes(body.priority)) {
      errors.priority = 'La priorité doit être basse, moyenne ou haute.';
    }
  }

  return errors;
}

// 1. GET /api/tasks : جلب جميع المهام مع إمكانية البحث والفلترة
app.get('/api/tasks', (req, res) => {
  const { search, status, priority } = req.query;
  let result = [...tasks];

  if (search && typeof search === 'string') {
    const q = search.trim().toLowerCase();
    result = result.filter((t) => t.title.toLowerCase().includes(q));
  }

  if (status === 'todo') {
    result = result.filter((t) => !t.completed);
  } else if (status === 'done') {
    result = result.filter((t) => t.completed);
  }

  if (priority && VALID_PRIORITIES.includes(priority)) {
    result = result.filter((t) => t.priority === priority);
  }

  res.json(result);
});

// 2. GET /api/tasks/:id : جلب مهمة واحدة
app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === req.params.id);
  if (!task) {
    return res.status(404).json({ message: 'Tâche introuvable.' });
  }
  res.json(task);
});

// 3. POST /api/tasks : إنشاء مهمة جديدة
app.post('/api/tasks', (req, res) => {
  const errors = validateTaskInput(req.body, false);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Données invalides.', errors });
  }

  const newTask = {
    id: String(nextId++),
    title: req.body.title.trim(),
    category: req.body.category.trim(),
    dueDate: req.body.dueDate,
    priority: req.body.priority,
    completed: Boolean(req.body.completed),
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

// 4. PATCH /api/tasks/:id : تعديل مهمة أو تغيير حالتها
app.patch('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Tâche introuvable.' });
  }

  const errors = validateTaskInput(req.body, true);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Données invalides.', errors });
  }

  const current = tasks[index];
  const updated = {
    ...current,
    ...(req.body.title !== undefined && { title: req.body.title.trim() }),
    ...(req.body.category !== undefined && { category: req.body.category.trim() }),
    ...(req.body.dueDate !== undefined && { dueDate: req.body.dueDate }),
    ...(req.body.priority !== undefined && { priority: req.body.priority }),
    ...(req.body.completed !== undefined && { completed: Boolean(req.body.completed) }),
  };

  tasks[index] = updated;
  res.json(updated);
});

// 5. DELETE /api/tasks/:id : حذف مهمة
app.delete('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Tâche introuvable.' });
  }

  tasks.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`CampusPlanner API démarrée sur http://localhost:${PORT}`);
});