const express = require('express');
const router = express.Router();
const AnalyticsEmbedding = require('../models/AnalyticsEmbedding');

// Cosine similarity function
function cosineSimilarity(vecA, vecB) {
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}

// Simple keyword-to-vector function (TF-IDF style simulation)
function textToVector(text, vocabulary) {
  const words = text.toLowerCase().split(/\s+/);
  return vocabulary.map(word => 
    words.filter(w => w.includes(word)).length
  );
}

// POST semantic search
router.post('/semantic', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ message: 'Query is required' });
    }

    // Get all embeddings
    const embeddings = await AnalyticsEmbedding.find();

    if (embeddings.length === 0) {
      return res.json({ 
        message: 'No embeddings found. Please seed embeddings first.',
        results: [] 
      });
    }

    // Vocabulary for vector space
    const vocabulary = [
      'cpu', 'memory', 'error', 'warning', 'critical',
      'high', 'usage', 'system', 'service', 'restart',
      'timeout', 'database', 'connection', 'health', 'check',
      'disk', 'network', 'performance', 'alert', 'spike'
    ];

    // Convert query to vector
    const queryVector = textToVector(query, vocabulary);

    // Calculate similarity for each embedding
    const results = embeddings.map(doc => ({
      log_id: doc.log_id,
      log_text: doc.log_text,
      similarity: cosineSimilarity(queryVector, doc.embedding_vector)
    }));

    // Sort by similarity and return top 5
    const topResults = results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5)
      .filter(r => r.similarity > 0);

    res.json({ query, results: topResults });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST seed embeddings from existing logs
router.post('/seed', async (req, res) => {
  try {
    const vocabulary = [
      'cpu', 'memory', 'error', 'warning', 'critical',
      'high', 'usage', 'system', 'service', 'restart',
      'timeout', 'database', 'connection', 'health', 'check',
      'disk', 'network', 'performance', 'alert', 'spike'
    ];

    const logTexts = [
      { id: 'evt001', text: 'CPU usage spiked to 91% on server-02 high cpu alert critical' },
      { id: 'evt002', text: 'Memory usage reached 82% on server-01 high memory warning' },
      { id: 'evt003', text: 'Analytics service restart due to unresponsive state system service' },
      { id: 'sys001', text: 'Database connection timeout error after 30 seconds' },
      { id: 'sys002', text: 'High CPU usage detected consider scaling up warning performance' },
      { id: 'sys003', text: 'System health check passed successfully info' },
      { id: 'sys004', text: 'Out of memory error in analytics processing pipeline critical' }
    ];

    // Delete old embeddings
    await AnalyticsEmbedding.deleteMany({});

    // Create new embeddings
    const embeddings = logTexts.map(log => ({
      log_id: log.id,
      log_text: log.text,
      embedding_vector: textToVector(log.text, vocabulary)
    }));

    await AnalyticsEmbedding.insertMany(embeddings);

    res.json({ 
      message: `Successfully seeded ${embeddings.length} embeddings`,
      count: embeddings.length 
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;