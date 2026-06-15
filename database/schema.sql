-- USERS TABLE
CREATE TABLE users (
    user_id     SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);

-- METRICS SUMMARY TABLE
CREATE TABLE metrics_summary (
    summary_id      SERIAL PRIMARY KEY,
    user_id         INT REFERENCES users(user_id) ON DELETE SET NULL,
    metric_name     VARCHAR(100) NOT NULL,
    metric_value    DECIMAL(15, 4) NOT NULL,
    unit            VARCHAR(30),
    source_host     VARCHAR(150),
    recorded_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_metrics_recorded_at ON metrics_summary(recorded_at);
CREATE INDEX idx_metrics_name ON metrics_summary(metric_name);

-- ALERTS TABLE
CREATE TABLE alerts (
    alert_id        SERIAL PRIMARY KEY,
    user_id         INT REFERENCES users(user_id) ON DELETE CASCADE,
    metric_name     VARCHAR(100) NOT NULL,
    threshold_value DECIMAL(15, 4) NOT NULL,
    condition       VARCHAR(10) NOT NULL CHECK (condition IN ('>', '<', '>=', '<=', '=')),
    alert_message   TEXT,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PLANS TABLE
CREATE TABLE plans (
    plan_id       SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    description   TEXT,
    price         DECIMAL(10, 2) NOT NULL DEFAULT 0,
    duration      VARCHAR(50),
    features      TEXT,
    is_active     BOOLEAN DEFAULT TRUE,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_plans_active ON plans(is_active);

-- SAMPLE DATA
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@dashboard.com', 'admin123', 'admin'),
('Arpit Shah', 'arpit@dashboard.com', 'user123', 'user'),
('John Doe', 'john@dashboard.com', 'john123', 'user'),
('Jane Smith', 'jane@dashboard.com', 'jane123', 'user');

INSERT INTO metrics_summary (user_id, metric_name, metric_value, unit, source_host) VALUES
(1, 'CPU Usage', 78.5, '%', 'server-01'),
(1, 'Memory Usage', 62.3, '%', 'server-01'),
(1, 'Disk Usage', 45.0, '%', 'server-01'),
(1, 'Request Count', 1520, 'req/min', 'server-01'),
(1, 'Error Rate', 2.4, '%', 'server-01'),
(1, 'CPU Usage', 91.2, '%', 'server-02'),
(1, 'Memory Usage', 55.8, '%', 'server-02'),
(1, 'Request Count', 980, 'req/min', 'server-02'),
(2, 'CPU Usage', 34.1, '%', 'server-01'),
(2, 'Memory Usage', 48.7, '%', 'server-01');

INSERT INTO alerts (user_id, metric_name, threshold_value, condition, alert_message) VALUES
(1, 'CPU Usage', 90.0, '>', 'Critical: CPU usage exceeded 90%'),
(1, 'Memory Usage', 80.0, '>', 'Warning: Memory usage exceeded 80%'),
(1, 'Error Rate', 5.0, '>', 'Critical: Error rate exceeded 5%'),
(2, 'CPU Usage', 85.0, '>', 'Warning: CPU usage exceeded 85%');

INSERT INTO plans (name, description, price, duration, features) VALUES
('Free Tier', 'Basic monitoring for small projects with limited metrics and log retention.', 0.00, 'Monthly', 'Up to 3 hosts,7-day log retention,Basic metrics,Email alerts'),
('Pro Plan', 'Advanced analytics with extended retention, semantic search, and priority alerts.', 29.99, 'Monthly', 'Up to 20 hosts,30-day log retention,All metrics,Semantic search,Priority alerts,Custom dashboards'),
('Enterprise', 'Full-featured analytics platform with unlimited hosts, dedicated support, and SLA.', 99.99, 'Monthly', 'Unlimited hosts,90-day log retention,All metrics,Semantic search,Priority alerts,Custom dashboards,Dedicated support,99.9% SLA');
