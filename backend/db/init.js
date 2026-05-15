require('dotenv').config();
const { Client } = require('pg');

async function initDatabase() {
  // First connect without a database to create it
  const adminClient = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: 'postgres',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
  });

  try {
    await adminClient.connect();
    const dbName = process.env.DB_NAME || 'prepark_db';

    const res = await adminClient.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]
    );
    if (res.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE ${dbName}`);
      console.log(`Database "${dbName}" created.`);
    } else {
      console.log(`Database "${dbName}" already exists.`);
    }
  } finally {
    await adminClient.end();
  }

  // Now connect to the app database
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'prepark_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
  });

  try {
    await client.connect();

    await client.query(`
      CREATE TABLE IF NOT EXISTS parkings (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        name_fr VARCHAR(100) NOT NULL,
        address VARCHAR(200),
        price_per_hour DECIMAL(10,2) NOT NULL,
        total_spots INTEGER NOT NULL,
        available_spots INTEGER NOT NULL,
        gradient_start VARCHAR(20) DEFAULT '#3B82F6',
        gradient_end VARCHAR(20) DEFAULT '#2563EB',
        whatsapp_number VARCHAR(20),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        full_name VARCHAR(100) NOT NULL,
        matricule VARCHAR(20) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        parking_id INTEGER REFERENCES parkings(id) ON DELETE CASCADE,
        start_datetime TIMESTAMP NOT NULL,
        duration_hours DECIMAL(10,2) DEFAULT NULL,
        status VARCHAR(20) DEFAULT 'reserved'
          CHECK (status IN ('reserved','active','pending_payment','completed','cancelled')),
        entry_token VARCHAR(128) NOT NULL,
        exit_token VARCHAR(128) DEFAULT NULL,
        entry_time TIMESTAMP DEFAULT NULL,
        exit_time TIMESTAMP DEFAULT NULL,
        total_amount DECIMAL(10,2) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
        amount DECIMAL(10,2) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending'
          CHECK (status IN ('pending','paid','failed')),
        method VARCHAR(20) DEFAULT 'cash'
          CHECK (method IN ('cash','card','online')),
        paid_at TIMESTAMP DEFAULT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Seed parkings
    await client.query(`
      INSERT INTO parkings (name, name_fr, address, price_per_hour, total_spots, available_spots, gradient_start, gradient_end, whatsapp_number)
      VALUES
        ('City Center Parking', 'Parking Centre Ville', 'Boulevard Hassan II, Agadir', 6.00, 30, 30, '#3B82F6', '#2563EB', '+212600000001'),
        ('Marina Parking', 'Parking Marina', 'Marina d''Agadir, Agadir', 10.00, 20, 20, '#0EA5E9', '#0D9488', '+212600000002')
      ON CONFLICT DO NOTHING
    `);

    console.log('Tables created and seeded successfully.');
  } finally {
    await client.end();
  }
}

initDatabase()
  .then(() => {
    console.log('Database initialization complete.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Database initialization failed:', err);
    process.exit(1);
  });
