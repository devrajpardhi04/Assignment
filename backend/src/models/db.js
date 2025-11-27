const pool = require('../config/database');

// Database schema SQL (to be run separately)
const SCHEMA_SQL = `
-- Schools table
CREATE TABLE IF NOT EXISTS schools (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  school_id INTEGER NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  grade VARCHAR(50),
  class_section VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fee Bills table
CREATE TABLE IF NOT EXISTS fee_bills (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  school_id INTEGER NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transaction Status table
CREATE TABLE IF NOT EXISTS transaction_status (
  id SERIAL PRIMARY KEY,
  fee_bill_id INTEGER NOT NULL REFERENCES fee_bills(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  school_id INTEGER NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(50),
  status VARCHAR(50) NOT NULL,
  transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  payment_gateway_ref VARCHAR(255),
  failure_reason TEXT,
  debug_info JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'school_admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_students_school_id ON students(school_id);
CREATE INDEX IF NOT EXISTS idx_fee_bills_student_id ON fee_bills(student_id);
CREATE INDEX IF NOT EXISTS idx_fee_bills_school_id ON fee_bills(school_id);
CREATE INDEX IF NOT EXISTS idx_fee_bills_status ON fee_bills(status);
CREATE INDEX IF NOT EXISTS idx_transaction_status_fee_bill_id ON transaction_status(fee_bill_id);
CREATE INDEX IF NOT EXISTS idx_transaction_status_student_id ON transaction_status(student_id);
CREATE INDEX IF NOT EXISTS idx_transaction_status_school_id ON transaction_status(school_id);
CREATE INDEX IF NOT EXISTS idx_transaction_status_status ON transaction_status(status);
CREATE INDEX IF NOT EXISTS idx_transaction_status_date ON transaction_status(transaction_date);
CREATE INDEX IF NOT EXISTS idx_transaction_status_payment_method ON transaction_status(payment_method);
`;

module.exports = {
  pool,
  SCHEMA_SQL
};

