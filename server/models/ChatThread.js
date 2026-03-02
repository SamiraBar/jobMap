// server/models/ChatThread.js
const mongoose = require('mongoose');

const chatThreadSchema = new mongoose.Schema({
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vacancy: { type: mongoose.Schema.Types.ObjectId, ref: 'Vacancy', required: true },
}, { timestamps: true });

module.exports = mongoose.model('ChatThread', chatThreadSchema);
