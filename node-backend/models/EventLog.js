const mongoose = require('mongoose');

const EventLogSchema = new mongoose.Schema({
  event_type: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    enum: ['info', 'warning', 'critical'],
    default: 'info'
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  source: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
});

module.exports = mongoose.model('EventLog', EventLogSchema, 'event_logs');