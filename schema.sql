CREATE DATABASE IF NOT EXISTS finance_db;
USE finance_db;

CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  UNIQUE NOT NULL,
  password    VARCHAR(255)  NOT NULL,
  role        ENUM('viewer','analyst','admin') NOT NULL DEFAULT 'viewer',
  status      ENUM('active','inactive')        NOT NULL DEFAULT 'active',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS financial_records (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  amount      DECIMAL(12,2)              NOT NULL,
  type        ENUM('income','expense')   NOT NULL,
  category    VARCHAR(100)               NOT NULL,
  date        DATE                       NOT NULL,
  notes       TEXT,
  created_by  INT,
  is_deleted  TINYINT(1)  DEFAULT 0,
  created_at  TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP   DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

INSERT IGNORE INTO users (name, email, password, role)
VALUES (
  'Admin User',
  'admin@finance.com',
  'admin123',
  'admin'
);
