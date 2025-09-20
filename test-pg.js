/**
 * Simple PostgreSQL Connection Test
 * Test the pg library directly
 */

const { Pool } = require('pg');

async function testConnection() {
  console.log('🔍 Creating pool...');
  
  const pool = new Pool({
    connectionString: 'postgresql://pharmaflow_user:secure_password_change_me@localhost:5432/pharmaflow_db'
  });

  console.log('🔍 Pool created:', typeof pool);
  console.log('🔍 Pool properties:', Object.keys(pool));

  try {
    console.log('🔍 Testing pool.query...');
    const result = await pool.query('SELECT NOW() as current_time');
    console.log('✅ Pool query result:', result);
    console.log('✅ Result rows:', result?.rows);
    
    console.log('🔍 Testing pool.connect...');
    const client = await pool.connect();
    console.log('✅ Client:', typeof client);
    
    if (client) {
      const clientResult = await client.query('SELECT NOW() as client_time');
      console.log('✅ Client query result:', clientResult);
      client.release();
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

testConnection();