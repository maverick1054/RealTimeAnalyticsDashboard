const mongoose = require('mongoose');

const AnalyticsEmbeddingSchema = new mongoose.Schema({
  log_id: {
    type: String,
    required: true
  },
  log_text: {
    type: String,
    required: true
  },
  embedding_vector: {
    type: [Number],
    required: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AnalyticsEmbedding', AnalyticsEmbeddingSchema, 'analytics_embeddings');