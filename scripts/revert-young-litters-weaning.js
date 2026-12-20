/**
 * Migration script to revert `weaningConfirmed` back to `false` on litters
 * that are NOT older than 90 days (still within their 90-day nursing window).
 *
 * Criteria:
 * 1. Has `birthDate` recorded.
 * 2. `pregnancyLost` is not true.
 * 3. `weaningConfirmed` is currently true.
 * 4. `daysSinceBirth < 90` (born less than 90 days ago).
 *
 * Usage:
 *   node scripts/revert-young-litters-weaning.js [--dry-run] [--cutoff=90] [--uri="mongodb://..."]
 */

const mongoose = require('mongoose');

// Command line arguments parsing
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');

const cutoffArg = args.find(a => a.startsWith('--cutoff='));
const CUTOFF_DAYS = cutoffArg ? parseInt(cutoffArg.split('=')[1], 10) : 90;

const uriArg = args.find(a => a.startsWith('--uri='));
const MONGODB_URI = uriArg
  ? uriArg.split('=')[1]
  : (process.env.MONGODB_URI || 'mongodb+srv://crittertrack_app_user_v2:xSmRuas3OVAZGUZD@crittertrack.artyose.mongodb.net/crittertrackdb');

// Helper to format date as YYYY-MM-DD
function formatDate(d) {
  if (!d) return '';
  const dateObj = new Date(d);
  if (isNaN(dateObj.getTime())) return '';
  return dateObj.toISOString().split('T')[0];
}

// Calculate days between target date and now
function getDaysSince(dateString) {
  if (!dateString) return null;
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return null;
  const now = new Date();
  return Math.floor((now - d) / (1000 * 60 * 60 * 24));
}

// Minimal Litter Schema definition for Mongoose
const litterSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.Mixed,
  litter_id_public: String,
  species: String,
  birthDate: String,
  weaningDate: String,
  weaningConfirmed: Boolean,
  pregnancyLost: Boolean,
}, { strict: false });

const Litter = mongoose.models.Litter || mongoose.model('Litter', litterSchema);

async function runRevertMigration() {
  console.log('==================================================');
  console.log('  Revert Weaning Confirmation for Young Litters   ');
  console.log('==================================================');
  console.log(`Target MongoDB URI : ${MONGODB_URI}`);
  console.log(`Nursing Cutoff Days: ${CUTOFF_DAYS} days`);
  console.log(`Mode               : ${isDryRun ? 'DRY RUN (No database changes will be saved)' : 'LIVE EXECUTION'}`);
  console.log('--------------------------------------------------\n');

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB successfully.\n');

    // Fetch litters with weaningConfirmed: true
    const confirmedLitters = await Litter.find({
      birthDate: { $ne: null, $exists: true, $ne: '' },
      pregnancyLost: { $ne: true },
      weaningConfirmed: true
    }).lean();

    console.log(`Found ${confirmedLitters.length} litters with weaningConfirmed === true.`);

    let eligibleCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (const litter of confirmedLitters) {
      const daysSinceBirth = getDaysSince(litter.birthDate);

      // Revert if litter is born within the last CUTOFF_DAYS (less than CUTOFF_DAYS old)
      if (daysSinceBirth !== null && daysSinceBirth < CUTOFF_DAYS && daysSinceBirth >= 0) {
        eligibleCount++;

        console.log(
          `[${isDryRun ? 'WOULD REVERT' : 'REVERTING'}] Litter ID: ${litter._id} (${litter.litter_id_public || 'No Public ID'}) | ` +
          `Birth: ${litter.birthDate} (${daysSinceBirth} days ago) | ` +
          `weaningConfirmed: true -> false`
        );

        if (!isDryRun) {
          await Litter.updateOne({ _id: litter._id }, { $set: { weaningConfirmed: false } });
          updatedCount++;
        }
      } else {
        skippedCount++;
      }
    }

    console.log('\n--------------------------------------------------');
    console.log('Migration Summary:');
    console.log(`  Total Confirmed Litters Scanned : ${confirmedLitters.length}`);
    console.log(`  Young Litters (< ${CUTOFF_DAYS} days) Eligible: ${eligibleCount}`);
    if (isDryRun) {
      console.log(`  Litters Would Be Reverted      : ${eligibleCount}`);
      console.log('\nTo apply changes, run the script without --dry-run:');
      console.log('  node scripts/revert-young-litters-weaning.js');
    } else {
      console.log(`  Litters Reverted in Database   : ${updatedCount}`);
    }
    console.log('--------------------------------------------------\n');

  } catch (err) {
    console.error('Migration failed with error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

runRevertMigration();
