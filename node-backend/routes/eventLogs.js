const express = require('express');
const router = express.Router();
const EventLog = require('../models/EventLog');

// GET all event logs
router.get('/', async (req, res) => {
  try {
    const logs = await EventLog.find().sort({ timestamp: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET logs by severity
router.get('/severity/:level', async (req, res) => {
  try {
    const logs = await EventLog.find({ 
      severity: req.params.level 
    }).sort({ timestamp: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET logs by event type
router.get('/type/:eventType', async (req, res) => {
  try {
    const logs = await EventLog.find({ 
      event_type: req.params.eventType 
    }).sort({ timestamp: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create event log
router.post('/', async (req, res) => {
  try {
    const log = new EventLog(req.body);
    const saved = await log.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE event log
router.delete('/:id', async (req, res) => {
  try {
    await EventLog.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event log deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;