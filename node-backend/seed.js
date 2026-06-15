const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const EventLog = require('./models/EventLog');
const SystemLog = require('./models/SystemLog');
const AnalyticsEmbedding = require('./models/AnalyticsEmbedding');

// ─── SAMPLE EVENT LOGS ───
const eventLogs = [
  { event_type: 'CPU_SPIKE', message: 'CPU usage spiked to 91.2% on server-02', severity: 'critical', source: 'monitoring-agent', metadata: { host: 'server-02', value: 91.2 } },
  { event_type: 'MEMORY_WARNING', message: 'Memory usage reached 82% on server-01', severity: 'warning', source: 'monitoring-agent', metadata: { host: 'server-01', value: 82.0 } },
  { event_type: 'SERVICE_RESTART', message: 'Analytics service restarted due to unresponsive state', severity: 'critical', source: 'orchestrator', metadata: { service: 'analytics-api', reason: 'health_check_failed' } },
  { event_type: 'DISK_ALERT', message: 'Disk usage exceeded 85% on server-03', severity: 'warning', source: 'monitoring-agent', metadata: { host: 'server-03', value: 85.7 } },
  { event_type: 'DEPLOY', message: 'New version v2.4.1 deployed to production', severity: 'info', source: 'ci-cd-pipeline', metadata: { version: '2.4.1', env: 'production' } },
  { event_type: 'LOGIN_FAILED', message: 'Multiple failed login attempts detected from IP 192.168.1.45', severity: 'warning', source: 'auth-service', metadata: { ip: '192.168.1.45', attempts: 5 } },
  { event_type: 'DB_CONNECTION', message: 'Database connection pool exhausted on primary node', severity: 'critical', source: 'db-monitor', metadata: { pool_size: 50, active: 50 } },
  { event_type: 'SCALING', message: 'Auto-scaling triggered: 2 new instances added', severity: 'info', source: 'orchestrator', metadata: { previous: 3, current: 5 } },
  { event_type: 'ERROR_RATE', message: 'Error rate exceeded 5% threshold on /api/metrics endpoint', severity: 'critical', source: 'monitoring-agent', metadata: { endpoint: '/api/metrics', error_rate: 6.2 } },
  { event_type: 'BACKUP', message: 'Daily database backup completed successfully', severity: 'info', source: 'backup-service', metadata: { size_mb: 2340, duration_sec: 45 } },
  { event_type: 'NETWORK', message: 'Network latency spike detected between us-east and eu-west regions', severity: 'warning', source: 'network-monitor', metadata: { latency_ms: 340, normal_ms: 45 } },
  { event_type: 'CERT_EXPIRY', message: 'SSL certificate expires in 7 days for dashboard.analytics.com', severity: 'warning', source: 'cert-monitor', metadata: { domain: 'dashboard.analytics.com', days_remaining: 7 } },
];

// ─── SAMPLE SYSTEM LOGS ───
const systemLogs = [
  { log_level: 'ERROR', message: 'Database connection timeout after 30 seconds', service_name: 'analytics-api', host: 'server-01' },
  { log_level: 'WARN', message: 'High CPU usage detected — consider scaling up', service_name: 'monitoring-agent', host: 'server-02' },
  { log_level: 'INFO', message: 'System health check passed successfully', service_name: 'health-checker', host: 'server-01' },
  { log_level: 'ERROR', message: 'Out of memory error in analytics processing pipeline', service_name: 'analytics-processor', host: 'server-03' },
  { log_level: 'INFO', message: 'Scheduled metrics aggregation job completed in 2.3s', service_name: 'cron-scheduler', host: 'server-01' },
  { log_level: 'DEBUG', message: 'Cache hit ratio: 94.2% for metrics endpoint', service_name: 'cache-service', host: 'server-01' },
  { log_level: 'WARN', message: 'Slow query detected: SELECT on metrics_summary took 4.5s', service_name: 'query-analyzer', host: 'server-01' },
  { log_level: 'INFO', message: 'User admin@dashboard.com logged in successfully', service_name: 'auth-service', host: 'server-01' },
  { log_level: 'ERROR', message: 'Failed to send alert notification email — SMTP timeout', service_name: 'notification-service', host: 'server-02' },
  { log_level: 'INFO', message: 'MongoDB connection pool: 8/50 connections active', service_name: 'db-monitor', host: 'server-01' },
  { log_level: 'WARN', message: 'Request queue depth exceeded threshold: 150 pending requests', service_name: 'load-balancer', host: 'server-02' },
  { log_level: 'DEBUG', message: 'JWT token verified for userId=1, role=admin', service_name: 'auth-service', host: 'server-01' },
  { log_level: 'INFO', message: 'Nightly log rotation completed — archived 3 files', service_name: 'log-manager', host: 'server-01' },
  { log_level: 'ERROR', message: 'Disk write failed on /var/log/analytics — permission denied', service_name: 'analytics-api', host: 'server-03' },
];

// ─── SAMPLE EMBEDDINGS FOR SEMANTIC SEARCH ───
const vocabulary = [
  'cpu', 'memory', 'error', 'warning', 'critical',
  'high', 'usage', 'system', 'service', 'restart',
  'timeout', 'database', 'connection', 'health', 'check',
  'disk', 'network', 'performance', 'alert', 'spike'
];

function textToVector(text) {
  const words = text.toLowerCase().split(/\s+/);
  return vocabulary.map(word => words.filter(w => w.includes(word)).length);
}

const embeddingTexts = [
  { id: 'evt001', text: 'CPU usage spiked to 91% on server-02 high cpu alert critical' },
  { id: 'evt002', text: 'Memory usage reached 82% on server-01 high memory warning' },
  { id: 'evt003', text: 'Analytics service restart due to unresponsive state system service' },
  { id: 'sys001', text: 'Database connection timeout error after 30 seconds' },
  { id: 'sys002', text: 'High CPU usage detected consider scaling up warning performance' },
  { id: 'sys003', text: 'System health check passed successfully info' },
  { id: 'sys004', text: 'Out of memory error in analytics processing pipeline critical' },
  { id: 'evt004', text: 'Disk usage exceeded 85% on server-03 disk alert warning' },
  { id: 'sys005', text: 'Network latency spike detected between regions high network performance' },
  { id: 'sys006', text: 'Database connection pool exhausted critical error database connection' },
];

// ─── SEED FUNCTION ───
async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await EventLog.deleteMany({});
    await SystemLog.deleteMany({});
    await AnalyticsEmbedding.deleteMany({});
    console.log('🗑️  Cleared old data');

    // Insert event logs
    await EventLog.insertMany(eventLogs);
    console.log(`📋 Inserted ${eventLogs.length} event logs`);

    // Insert system logs
    await SystemLog.insertMany(systemLogs);
    console.log(`🖥️  Inserted ${systemLogs.length} system logs`);

    // Insert embeddings
    const embeddings = embeddingTexts.map(e => ({
      log_id: e.id,
      log_text: e.text,
      embedding_vector: textToVector(e.text),
    }));
    await AnalyticsEmbedding.insertMany(embeddings);
    console.log(`🔍 Inserted ${embeddings.length} search embeddings`);

    console.log('\n🎉 MongoDB seeded successfully!');
    console.log('   - event_logs collection: ' + eventLogs.length + ' documents');
    console.log('   - system_logs collection: ' + systemLogs.length + ' documents');
    console.log('   - analytics_embeddings collection: ' + embeddings.length + ' documents');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
