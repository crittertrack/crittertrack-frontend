/**
 * One-time migration script that updates stale/missing info on public animals.
 * Required fields: id_public, creatorId_public, name, gender, species, status
 * 
 * Runs against local MongoDB (wonderbreed-backend) to find and update animals.
 */

const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://localhost:27017/wonderbreed_world';
const REQUIRED = ['id_public', 'creatorId_public', 'name', 'gender', 'species', 'status'];

// Connect to MongoDB
mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => { console.error('MongoDB connection error:', err.message); process.exit(1); });

const Animal = mongoose.model('Animal', new mongoose.Schema({
  player: { type: ObjectId, ref: 'Player', required: true },
  facility: { type: ObjectId, ref: 'Facility', required: true },
  species: { type: ObjectId, ref: 'Species', required: true },
  name: { type: String, required: true, trim: true, maxlength: 40 },
  sex: { type: String, enum: ['male', 'female'], required: true },
  personality: { type: String },
  notes: { type: String, maxlength: 500, default: '' },
  birthDay: { type: Number, required: true },
  deathDay: { type: Number, required: true },
  deceasedDay: { type: Number },
  status: { type: String, enum: ['active', 'deceased', 'rehomed'], default: 'active' },
  listed: { type: Boolean, default: false },
  genotype: { type: mongoose.Schema.Types.Mixed, required: true },
  knownLoci: { type: [String], default: [] },
  sStrength: { type: mongoose.Schema.Types.Mixed, default: null },
  appearance: { type: mongoose.Schema.Types.Mixed, default: null },
  sire: { type: ObjectId, ref: 'Animal' },
  dam: { type: ObjectId, ref: 'Animal' },
  litter: { type: ObjectId, ref: 'Litter' },
  generation: { type: Number, default: 0 },
  coi: { type: Number, default: 0 },
  source: { type: String, enum: ['starter', 'npc', 'born', 'market'], default: 'born' },
}, { timestamps: true }));

// Check and update animals missing required public fields
async function migrate() {
  try {
    const animals = await Animal.find({ status: 'active' });
    console.log('Found ' + animals.length + ' active animals');

    let updated = 0;
    let skipped = 0;

    for (const animal of animals) {
      let needsUpdate = false;
      const updates = {};

      if (!animal.hasOwnProperty('id_public') || !animal.id_public) {
        updates.id_public = animal._id.toString();
        needsUpdate = true;
      }
      if (!animal.hasOwnProperty('creatorId_public') || !animal.creatorId_public) {
        updates.creatorId_public = 'CTU2';
        needsUpdate = true;
      }
      if (!animal.hasOwnProperty('name') || !animal.name) {
        updates.name = animal.species || 'Unnamed Animal';
        needsUpdate = true;
      }
      if ((!animal.hasOwnProperty('gender') || !animal.gender) && (!animal.hasOwnProperty('sex') || !animal.sex)) {
        updates.gender = 'Male';
        needsUpdate = true;
      } else if ((!animal.hasOwnProperty('gender') || !animal.gender) && animal.hasOwnProperty('sex') && animal.sex) {
        updates.gender = animal.sex;
        needsUpdate = true;
      }
      if (!animal.hasOwnProperty('species') || !animal.species) {
        updates.species = 'unknown';
        needsUpdate = true;
      }
      if (!animal.hasOwnProperty('status') || !animal.status) {
        updates.status = 'active';
        needsUpdate = true;
      }

      if (needsUpdate) {
        await Animal.updateOne({ _id: animal._id }, { $set: updates });
        updated++;
        console.log('Updated animal ' + animal._id + ': set ' + Object.keys(updates).join(', '));
      } else {
        skipped++;
      }
    }

    console.log('\nMigration complete: Updated=' + updated + ', Skipped=' + skipped);
  } catch (err) {
    console.error('Migration error:', err);
  } finally {
    mongoose.disconnect();
  }
}

migrate();