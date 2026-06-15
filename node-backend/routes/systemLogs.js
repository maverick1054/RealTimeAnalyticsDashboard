const express = require('express');
const router = express.Router();
const SystemLog = require('../models/SystemLog');

// GET all system logs
router.get('/', async (req, res) => {
  try {
    const logs = await SystemLog.find().sort({ timestamp: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET logs by level (INFO, WARN, ERROR)
router.get('/level/:level', async (req, res) => {
  try {
    const logs = await SystemLog.find({ 
      log_level: req.params.level.toUpperCase() 
    }).sort({ timestamp: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET logs by service name
router.get('/service/:serviceName', async (req, res) => {
  try {
    const logs = await SystemLog.find({ 
      service_name: req.params.serviceName 
    }).sort({ timestamp: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create system log
router.post('/', async (req, res) => {
  try {
    const log = new SystemLog(req.body);
    const saved = await log.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE system log
router.delete('/:id', async (req, res) => {
  try {
    await SystemLog.findByIdAndDelete(req.params.id);
    res.json({ message: 'System log deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;