/**
 * Migration script to update all litters in the database that apply/applied for auto-weaning
 * so that they get `weaningConfirmed: true` (and `weaningDate` set if missing).
 *
 * Criteria for auto-weaning litters:
 * 1. Has a `birthDate` recorded.
 * 2. `pregnancyLost` is not true.
 * 3. `weaningConfirmed` is currently false / null / undefined.
 * 4. EITHER:
 *    - Litter birth date was > 90 days ago (past max nursing cutoff), OR
 *    - `weaningDate` is already recorded on the litter.
 *
 * Usage:
 *   node scripts/update-auto-weaned-litters.js [--dry-run] [--cutoff=90] [--uri="mongodb://..."]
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
  : (process.env.MONGODB_URI || 'mongodb://localhost:27017/wonderbreed_world');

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
  outcome: String,
}, { strict: false });

const Litter = mongoose.models.Litter || mongoose.model('Litter', litterSchema);

async function runAutoWeanMigration() {
  console.log('==================================================');
  console.log('  CritterTrack Auto-Weaning Database Migration    ');
  console.log('==================================================');
  console.log(`Target MongoDB URI : ${MONGODB_URI}`);
  console.log(`Nursing Cutoff Days: ${CUTOFF_DAYS} days`);
  console.log(`Mode               : ${isDryRun ? 'DRY RUN (No database changes will be saved)' : 'LIVE EXECUTION'}`);
  console.log('--------------------------------------------------\n');

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB successfully.\n');

    // Fetch all active/born litters that have a birth date and are not confirmed weaned
    const candidateLitters = await Litter.find({
      birthDate: { $ne: null, $exists: true, $ne: '' },
      pregnancyLost: { $ne: true },
      weaningConfirmed: { $ne: true }
    }).lean();

    console.log(`Found ${candidateLitters.length} candidate litters with birth date set and weaningConfirmed !== true.`);

    const todayStr = formatDate(new Date());
    let eligibleCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (const litter of candidateLitters) {
      const daysSinceBirth = getDaysSince(litter.birthDate);
      const isPastCutoff = daysSinceBirth !== null && daysSinceBirth >= CUTOFF_DAYS;
      const hasWeaningDate = !!litter.weaningDate;

      // Litter applies for auto-weaning if it's past the cutoff OR already has a weaning date specified
      if (isPastCutoff || hasWeaningDate) {
        eligibleCount++;

        // Calculate weaningDate if missing: birthDate + CUTOFF_DAYS, capped at today
        let targetWeaningDate = litter.weaningDate;
        if (!targetWeaningDate && litter.birthDate) {
          const birthDateObj = new Date(litter.birthDate);
          if (!isNaN(birthDateObj.getTime())) {
            const calculatedWean = new Date(birthDateObj);
            calculatedWean.setDate(calculatedWean.getDate() + CUTOFF_DAYS);
            const calculatedStr = formatDate(calculatedWean);
            // Don't set weaning date in the future beyond today
            targetWeaningDate = calculatedStr > todayStr ? todayStr : calculatedStr;
          } else {
            targetWeaningDate = todayStr;
          }
        }

        const updates = {
          weaningConfirmed: true,
          weaningDate: targetWeaningDate
        };

        console.log(
          `[${isDryRun ? 'WOULD UPDATE' : 'UPDATING'}] Litter ID: ${litter._id} (${litter.litter_id_public || 'No Public ID'}) | ` +
          `Birth: ${litter.birthDate} (${daysSinceBirth} days ago) | ` +
          `Old weaningConfirmed: ${litter.weaningConfirmed} -> New: true | ` +
          `Weaning Date: ${litter.weaningDate || 'None'} -> ${targetWeaningDate}`
        );

        if (!isDryRun) {
          await Litter.updateOne({ _id: litter._id }, { $set: updates });
          updatedCount++;
        }
      } else {
        skippedCount++;
      }
    }

    console.log('\n--------------------------------------------------');
    console.log('Migration Summary:');
    console.log(`  Total Candidate Litters Scanned : ${candidateLitters.length}`);
    console.log(`  Litters Eligible for Auto-Wean : ${eligibleCount}`);
    if (isDryRun) {
      console.log(`  Litters Would Be Updated        : ${eligibleCount}`);
      console.log('\nTo apply changes, run the script without --dry-run:');
      console.log('  node scripts/update-auto-weaned-litters.js');
    } else {
      console.log(`  Litters Updated in Database     : ${updatedCount}`);
    }
    console.log('------------------------------------------------==\n');

  } catch (err) {
    console.error('Migration failed with error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

runAutoWeanMigration();
