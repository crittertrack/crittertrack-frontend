/**
 * Test script for /api/public/animals/public-all endpoint
 * Usage: node scripts/test-public-api.js
 */
const axios = require('axios');
const API_URL = 'https://www.crittertrack.net/api/public/animals/public-all';
const REQUIRED = ['id_public', 'creatorId_public', 'name', 'gender', 'species', 'status'];

async function test() {
  try {
    console.log('Testing', API_URL);
    const { data } = await axios.get(API_URL);
    const animals = Array.isArray(data) ? data : data?.data || data?.animals || [];
    console.log(`✓ Found ${animals.length} animals`);
    if (animals.length > 0) {
      const sample = animals[0];
      console.log('Sample:', sample.id_public, sample.name, sample.species);
      const missing = REQUIRED.filter(f => !sample.hasOwnProperty(f));
      if (missing.length) console.log('✗ Missing:', missing.join(', '));
      else console.log('✓ All required fields present');
      
      const males = animals.filter(a => a.creatorId_public === 'CTU2' && a.status === 'Breeder' && (a.gender === 'Male' || a.sex === 'Male'));
      console.log(`Breeding Males: ${males.length}`);
    }
  } catch (err) {
    console.error('✗ Error:', err.message);
  }
}
test();

