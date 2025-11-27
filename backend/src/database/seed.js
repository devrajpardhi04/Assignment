require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('../config/database');

const paymentMethods = ['card', 'upi', 'netbanking', 'wallet'];
const grades = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
const statuses = ['success', 'failed', 'pending'];

async function seed() {
  try {
    console.log('Starting database seeding...');

    // Create users first
    const adminPassword = await bcrypt.hash('admin123', 10);
    const developerPassword = await bcrypt.hash('dev123', 10);
    const schoolAdminPassword = await bcrypt.hash('school123', 10);

    await pool.query(`
      INSERT INTO users (email, password_hash, role) VALUES
      ('admin@example.com', $1, 'admin'),
      ('developer@example.com', $2, 'developer'),
      ('school@example.com', $3, 'school_admin')
      ON CONFLICT (email) DO NOTHING
    `, [adminPassword, developerPassword, schoolAdminPassword]);

    console.log('Users seeded');

    // Create ~1000 schools (insert in batches of 100)
    const batchSize = 100;
    for (let batch = 0; batch < 10; batch++) {
      const schools = [];
      for (let i = batch * batchSize + 1; i <= (batch + 1) * batchSize && i <= 1000; i++) {
        schools.push([`School ${i}`, `Address ${i}`]);
      }
      
      if (schools.length > 0) {
        const placeholders = schools.map((_, idx) => 
          `($${idx * 2 + 1}, $${idx * 2 + 2})`
        ).join(', ');
        const values = schools.flat();
        
        await pool.query(`
          INSERT INTO schools (name, address) VALUES ${placeholders}
          ON CONFLICT DO NOTHING
        `, values);
      }
    }
    console.log('Schools seeded');

    // Get all school IDs
    const schoolResult = await pool.query('SELECT id FROM schools ORDER BY id');
    const schoolIds = schoolResult.rows.map(row => row.id);

    // Create students (about 10-50 per school)
    let studentCount = 0;
    for (const schoolId of schoolIds) {
      const studentsPerSchool = Math.floor(Math.random() * 40) + 10;
      const students = [];
      
      for (let i = 0; i < studentsPerSchool; i++) {
        const grade = grades[Math.floor(Math.random() * grades.length)];
        const classSection = String.fromCharCode(65 + Math.floor(Math.random() * 5)); // A-E
        students.push([
          schoolId,
          `Student ${studentCount + 1}`,
          `student${studentCount + 1}@example.com`,
          `9876543${studentCount.toString().padStart(3, '0')}`,
          grade,
          classSection
        ]);
        studentCount++;
      }
      
      if (students.length > 0) {
        const placeholders = students.map((_, idx) => 
          `($${idx * 6 + 1}, $${idx * 6 + 2}, $${idx * 6 + 3}, $${idx * 6 + 4}, $${idx * 6 + 5}, $${idx * 6 + 6})`
        ).join(', ');
        const values = students.flat();
        
        await pool.query(`
          INSERT INTO students (school_id, name, email, phone, grade, class_section) 
          VALUES ${placeholders}
        `, values);
      }
    }
    console.log(`Students seeded: ${studentCount}`);

    // Get all student IDs
    const studentResult = await pool.query('SELECT id, school_id FROM students ORDER BY id');
    const students = studentResult.rows;

    // Create fee bills (2-4 per student)
    let billCount = 0;
    for (const student of students) {
      const billsPerStudent = Math.floor(Math.random() * 3) + 2;
      
      for (let i = 0; i < billsPerStudent; i++) {
        const amount = Math.floor(Math.random() * 50000) + 10000; // 10k to 60k
        const daysAgo = Math.floor(Math.random() * 365);
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() - daysAgo + Math.floor(Math.random() * 30));
        
        const status = statuses[Math.floor(Math.random() * 3)];
        
        await pool.query(`
          INSERT INTO fee_bills (student_id, school_id, amount, due_date, status, description)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [student.id, student.school_id, amount, dueDate.toISOString().split('T')[0], status, `Fee bill ${i + 1} for student ${student.id}`]);
        
        billCount++;
      }
    }
    console.log(`Fee bills seeded: ${billCount}`);

    // Get fee bills
    const billResult = await pool.query(`
      SELECT fb.id, fb.student_id, fb.school_id, fb.amount, s.grade
      FROM fee_bills fb
      JOIN students s ON fb.student_id = s.id
    `);
    const bills = billResult.rows;

    // Create transactions (about 60% success, 30% failed, 10% pending)
    let transactionCount = 0;
    let successCount = 0;
    let failedCount = 0;

    for (const bill of bills) {
      // Skip some bills to create pending status
      if (Math.random() < 0.1) continue;

      const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      const status = Math.random() < 0.7 ? 'success' : 'failed';
      
      if (status === 'success') successCount++;
      else failedCount++;

      const daysAgo = Math.floor(Math.random() * 365);
      const transactionDate = new Date();
      transactionDate.setDate(transactionDate.getDate() - daysAgo);

      let failureReason = null;
      let debugInfo = null;
      let gatewayRef = null;

      if (status === 'success') {
        gatewayRef = `PGW-${Math.random().toString(36).substring(2, 15).toUpperCase()}`;
      } else {
        const failureReasons = [
          'Insufficient funds',
          'Card declined',
          'Network timeout',
          'Invalid card details',
          'Payment gateway error',
          'Bank server error'
        ];
        failureReason = failureReasons[Math.floor(Math.random() * failureReasons.length)];
        debugInfo = {
          error_code: `ERR-${Math.floor(Math.random() * 10000)}`,
          gateway_response: 'Failed',
          retry_count: Math.floor(Math.random() * 3),
          timestamp: transactionDate.toISOString()
        };
      }

      await pool.query(`
        INSERT INTO transaction_status (
          fee_bill_id, student_id, school_id, amount, payment_method,
          status, transaction_date, payment_gateway_ref, failure_reason, debug_info
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `, [
        bill.id,
        bill.student_id,
        bill.school_id,
        bill.amount,
        paymentMethod,
        status,
        transactionDate,
        gatewayRef,
        failureReason,
        debugInfo ? JSON.stringify(debugInfo) : null
      ]);

      transactionCount++;
      
      // Update bill status based on transaction
      if (status === 'success') {
        await pool.query('UPDATE fee_bills SET status = $1 WHERE id = $2', ['paid', bill.id]);
      }
    }

    console.log(`Transactions seeded: ${transactionCount}`);
    console.log(`Success: ${successCount}, Failed: ${failedCount}`);
    console.log('Database seeding completed!');
    
    // Print login credentials
    console.log('\n=== Login Credentials ===');
    console.log('Admin: admin@example.com / admin123');
    console.log('Developer: developer@example.com / dev123');
    console.log('School Admin: school@example.com / school123');

  } catch (error) {
    console.error('Seeding error:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run seed if called directly
if (require.main === module) {
  seed()
    .then(() => {
      console.log('Seed completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seed failed:', error);
      process.exit(1);
    });
}

module.exports = { seed };

