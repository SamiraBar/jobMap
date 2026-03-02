// server/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Vacancy = require('./models/Vacancy');
const Application = require('./models/Application');
const ChatThread = require('./models/ChatThread');
const Message = require('./models/Message');

const usersData = require('./fixtures/users.json');
const vacanciesData = require('./fixtures/vacancies.json');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear
  await User.deleteMany({});
  await Vacancy.deleteMany({});
  await Application.deleteMany({});
  await ChatThread.deleteMany({});
  await Message.deleteMany({});
  console.log('Cleared collections');

  // Users
  const users = [];
  for (const u of usersData) {
    const hash = await bcrypt.hash(u.password, 10);
    const user = await User.create({ ...u, password: hash });
    users.push(user);
  }
  console.log(`Created ${users.length} users`);

  const employers = users.filter(u => u.role === 'employer');
  const candidates = users.filter(u => u.role === 'candidate');

  // Vacancies
  const vacancies = [];
  for (const v of vacanciesData) {
    const { employerIndex, ...rest } = v;
    const vacancy = await Vacancy.create({ ...rest, employer: employers[employerIndex]._id });
    vacancies.push(vacancy);
  }
  console.log(`Created ${vacancies.length} vacancies`);

  // Applications (8)
  const appPairs = [
    { c: 0, v: 0 }, { c: 0, v: 1 }, { c: 0, v: 2 },
    { c: 1, v: 0 }, { c: 1, v: 3 }, { c: 1, v: 5 },
    { c: 2, v: 2 }, { c: 2, v: 8 },
  ];

  const applications = [];
  for (const pair of appPairs) {
    const vacancy = vacancies[pair.v];
    const app = await Application.create({
      vacancy: vacancy._id,
      candidate: candidates[pair.c]._id,
      employer: vacancy.employer,
      coverLetter: `Здравствуйте! Очень заинтересован в данной позиции. Буду рад обсудить подробности.`,
    });
    applications.push(app);
  }
  console.log(`Created ${applications.length} applications`);

  // 4 chat threads (first 4 applications)
  const threads = [];
  for (let i = 0; i < 4; i++) {
    const app = applications[i];
    const vacancy = vacancies[appPairs[i].v];
    const thread = await ChatThread.create({
      application: app._id,
      candidate: candidates[appPairs[i].c]._id,
      employer: vacancy.employer,
      vacancy: vacancy._id,
    });
    threads.push(thread);
  }
  console.log(`Created ${threads.length} chat threads`);

  // 12 messages (3 per thread)
  const msgTemplates = [
    ['Здравствуйте! Очень заинтересован в вашей вакансии.', 'Добрый день! Расскажите подробнее о вашем опыте.', 'Опыт 3 года в React, участвовал в крупных проектах. Готов к интервью!'],
    ['Добрый день! Хочу откликнуться на вакансию.', 'Хорошо, пришлите ваше резюме.', 'Уже отправил на email. Когда можно ждать ответа?'],
    ['Привет! Видел вашу вакансию, очень интересно!', 'Здравствуйте! Когда вы можете начать?', 'Готов приступить уже на следующей неделе!'],
    ['Хочу обсудить условия работы.', 'Конечно, задавайте вопросы.', 'Возможна ли удалённая работа? Я из Оша.'],
  ];

  for (let i = 0; i < threads.length; i++) {
    const thread = threads[i];
    const candidateId = candidates[appPairs[i].c]._id;
    const vacancyIndex = appPairs[i].v;
    const employerId = vacancies[vacancyIndex].employer;
    const senders = [candidateId, employerId, candidateId];
    for (let j = 0; j < 3; j++) {
      await Message.create({ thread: thread._id, sender: senders[j], text: msgTemplates[i][j] });
    }
  }
  console.log(`Created 12 messages`);

  console.log('\n=== SEED COMPLETE ===');
  console.log('Test credentials:');
  users.forEach(u => console.log(`  ${u.role}: ${u.email} / pass1234`));
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
