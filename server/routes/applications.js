// server/routes/applications.js
const router = require('express').Router();
const Application = require('../models/Application');
const Vacancy = require('../models/Vacancy');
const ChatThread = require('../models/ChatThread');
const auth = require('../middleware/auth');

// Candidate: apply to vacancy
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'candidate') return res.status(403).json({ error: 'Only candidates' });
    const { vacancyId, coverLetter } = req.body;
    const vacancy = await Vacancy.findById(vacancyId);
    if (!vacancy) return res.status(404).json({ error: 'Vacancy not found' });
    // prevent duplicate
    const exists = await Application.findOne({ vacancy: vacancyId, candidate: req.user.id });
    if (exists) return res.status(400).json({ error: 'Already applied' });
    const app = await Application.create({
      vacancy: vacancyId,
      candidate: req.user.id,
      employer: vacancy.employer,
      coverLetter,
    });
    // create chat thread automatically
    await ChatThread.create({
      application: app._id,
      candidate: req.user.id,
      employer: vacancy.employer,
      vacancy: vacancyId,
    });
    res.status(201).json(app);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Candidate: my applications
router.get('/my', auth, async (req, res) => {
  try {
    if (req.user.role !== 'candidate') return res.status(403).json({ error: 'Only candidates' });
    const apps = await Application.find({ candidate: req.user.id })
      .populate('vacancy', 'title company city salary')
      .sort('-createdAt');
    res.json(apps);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Employer: applications on my vacancies
router.get('/employer', auth, async (req, res) => {
  try {
    if (req.user.role !== 'employer') return res.status(403).json({ error: 'Only employers' });
    const apps = await Application.find({ employer: req.user.id })
      .populate('vacancy', 'title company')
      .populate('candidate', 'name email')
      .sort('-createdAt');
    res.json(apps);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Employer: reject application
router.patch('/:id/reject', auth, async (req, res) => {
  try {
    const app = await Application.findOne({ _id: req.params.id, employer: req.user.id });
    if (!app) return res.status(404).json({ error: 'Not found' });
    app.status = 'REJECTED';
    await app.save();
    res.json(app);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
