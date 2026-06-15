const mongoose = require('mongoose');

const SystemLogSchema = new mongoose.Schema({
  log_level: {
    type: String,
    enum: ['INFO', 'WARN', 'ERROR', 'DEBUG'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  service_name: {
    type: String
  },
  host: {
    type: String
  }
});

module.exports = mongoose.model('SystemLog', SystemLogSchema, 'system_logs');