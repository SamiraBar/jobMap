// server/routes/vacancies.js
const router = require('express').Router();
const Vacancy = require('../models/Vacancy');
const auth = require('../middleware/auth');

// Public: list with filters
router.get('/', async (req, res) => {
  try {
    const { city, tag, salaryFrom } = req.query;
    const filter = { isActive: true };
    if (city) filter.city = new RegExp(city, 'i');
    if (tag) filter.tags = tag;
    if (salaryFrom) filter.salary = { $gte: Number(salaryFrom) };
    const vacancies = await Vacancy.find(filter).populate('employer', 'name').sort('-createdAt');
    res.json(vacancies);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Public: single vacancy
router.get('/:id', async (req, res) => {
  try {
    const v = await Vacancy.findById(req.params.id).populate('employer', 'name email');
    if (!v) return res.status(404).json({ error: 'Not found' });
    res.json(v);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Employer: create vacancy
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'employer') return res.status(403).json({ error: 'Only employers' });
    const { title, company, description, city, salary, tags, coordinates } = req.body;
    const v = await Vacancy.create({ title, company, description, city, salary, tags, coordinates, employer: req.user.id });
    res.status(201).json(v);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Employer: delete vacancy
router.delete('/:id', auth, async (req, res) => {
  try {
    const v = await Vacancy.findOne({ _id: req.params.id, employer: req.user.id });
    if (!v) return res.status(404).json({ error: 'Not found' });
    await v.deleteOne();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
