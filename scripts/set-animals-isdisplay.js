/**
 * Node.js script to set `isDisplay: true` on specific animal records by public ID.
 * Target animals: CTC2664, CTC7309, CTC8411, CTC9276
 *
 * Usage:
 *   node scripts/set-animals-isdisplay.js [--dry-run] [--uri="mongodb://..."]
 */

const mongoose = require('mongoose');

// Command line arguments parsing
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');

const DEFAULT_TARGET_IDS = ['CTC2664', 'CTC7309', 'CTC8411', 'CTC9276'];

// Support passing custom IDs via --ids=CTC1,CTC2
const idsArg = args.find(a => a.startsWith('--ids='));
const TARGET_IDS = idsArg ? idsArg.split('=')[1].split(',').map(s => s.trim()) : DEFAULT_TARGET_IDS;

const uriArg = args.find(a => a.startsWith('--uri='));
const MONGODB_URI = uriArg
  ? uriArg.split('=')[1]
  : (process.env.MONGODB_URI || 'mongodb+srv://crittertrack_app_user_v2:xSmRuas3OVAZGUZD@crittertrack.artyose.mongodb.net/crittertrackdb');

// Minimal Animal Schema definition for Mongoose
const animalSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.Mixed,
  id_public: String,
  name: String,
  species: String,
  isDisplay: Boolean,
  status: String,
}, { strict: false });

const Animal = mongoose.models.Animal || mongoose.model('Animal', animalSchema);

async function runSetIsDisplay() {
  console.log('==================================================');
  console.log('  Set isDisplay: true for Specific Animals       ');
  console.log('==================================================');
  console.log(`Target MongoDB URI : ${MONGODB_URI}`);
  console.log(`Target Animal IDs  : ${TARGET_IDS.join(', ')}`);
  console.log(`Mode               : ${isDryRun ? 'DRY RUN (No database changes will be saved)' : 'LIVE EXECUTION'}`);
  console.log('--------------------------------------------------\n');

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB successfully.\n');

    // Query by id_public or _id
    const targetAnimals = await Animal.find({
      $or: [
        { id_public: { $in: TARGET_IDS } },
        { _id: { $in: TARGET_IDS } }
      ]
    }).lean();

    console.log(`Found ${targetAnimals.length} out of ${TARGET_IDS.length} target animals in database.`);

    const foundPublicIds = new Set(targetAnimals.map(a => a.id_public || String(a._id)));
    const missingIds = TARGET_IDS.filter(id => !foundPublicIds.has(id));

    if (missingIds.length > 0) {
      console.warn(`\nWarning: The following animal IDs were not found in the database: ${missingIds.join(', ')}`);
    }

    let updatedCount = 0;

    console.log('\nProcessing Target Animals:');
    console.log('--------------------------------------------------');

    for (const animal of targetAnimals) {
      const publicId = animal.id_public || String(animal._id);
      const nameStr = animal.name || 'Unnamed';
      const speciesStr = animal.species || 'Unknown species';
      const oldVal = animal.isDisplay;

      console.log(
        `[${isDryRun ? 'WOULD UPDATE' : 'UPDATING'}] Animal ID: ${publicId} | ` +
        `Name: "${nameStr}" (${speciesStr}) | ` +
        `isDisplay: ${oldVal} -> true`
      );

      if (!isDryRun) {
        await Animal.updateOne(
          { _id: animal._id },
          { $set: { isDisplay: true } }
        );
        updatedCount++;
      }
    }

    console.log('\n--------------------------------------------------');
    console.log('Execution Summary:');
    console.log(`  Total Target IDs Requested : ${TARGET_IDS.length}`);
    console.log(`  Animals Found in Database  : ${targetAnimals.length}`);
    if (isDryRun) {
      console.log(`  Animals Would Be Updated   : ${targetAnimals.length}`);
      console.log('\nTo apply changes, run the script without --dry-run:');
      console.log('  node scripts/set-animals-isdisplay.js');
    } else {
      console.log(`  Animals Updated in DB      : ${updatedCount}`);
    }
    console.log('--------------------------------------------------\n');

  } catch (err) {
    console.error('Execution failed with error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

runSetIsDisplay();
