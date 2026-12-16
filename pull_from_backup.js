// Pull all field names from backup JSON file and map to markdown
// Run: node pull_from_backup.js "c:\\Projects\\crittertrack-frontend\\backups_auto-backup-2026-12-07T03-00-00_animals.json"
// Output: fields.md

const fs = require('fs');

const filePath = process.argv[2] || 'c:\\Projects\\crittertrack-frontend\\backups_auto-backup-2026-12-07T03-00-00_animals.json';
const outputFile = process.argv[3] || 'fields.md';

try {
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  // Handle both single object and array of objects
  let objects;
  if (Array.isArray(data)) {
    objects = data;
  } else {
    objects = [data];
  }
  
  if (objects.length === 0) {
    console.error('No data found in file');
    process.exit(1);
  }
  
  // Get all unique field names from the first object, sorted
  const firstObject = objects[0];
  const allKeys = Object.keys(firstObject).sort();
  
  // Generate markdown
  let md = '# Field Names from Backup File\n\n';
  md += `Source file: ${filePath}\n\n`;
  md += `Total unique fields: ${allKeys.length}\n\n`;
  md += '| Field | Type |\n';
  md += '|-------|-------|\n';
  
  allKeys.forEach(key => {
    const value = firstObject[key];
    let type;
    if (value === null) {
      type = 'null';
    } else if (Array.isArray(value)) {
      type = `array (${value.length} items)`;
    } else if (typeof value === 'object') {
      type = `object`;
    } else {
      type = typeof value;
    }
    const escapedKey = key.replace(/\|/g, '&#124;');
    md += `| ${escapedKey} | ${type} |\n`;
  });
  
  md += '\n---\n';
  md += '\n## All Field Names (sorted alphabetically)\n\n';
  allKeys.forEach((key, index) => {
    md += `${index + 1}. ${key}\n`;
  });
  
  // Also show value types summary
  const typeCounts = {};
  allKeys.forEach(key => {
    const value = firstObject[key];
    let type;
    if (value === null) {
      type = 'null';
    } else if (Array.isArray(value)) {
      type = `array`;
    } else if (typeof value === 'object') {
      type = 'object';
    } else {
      type = typeof value;
    }
    typeCounts[type] = (typeCounts[type] || 0) + 1;
  });
  
  md += '\n## Field Type Summary\n\n';
  md += '| Type | Count |\n';
  md += '|------|-------|\n';
  Object.entries(typeCounts).sort((a, b) => a[1] - b[1]).forEach(([type, count]) => {
    md += `| ${type} | ${count} |\n`;
  });
  
  md += '\n---\n';
  md += '\n## Sample Values\n\n';
  allKeys.slice(0, 20).forEach(key => {
    const value = firstObject[key];
    md += `- **${key}**: `;
    if (value === null) {
      md += 'null';
    } else if (Array.isArray(value)) {
      md += `${value.length} items`;
    } else if (typeof value === 'object') {
      md += '{object}';
    } else {
      md += `${typeof value}: ${JSON.stringify(value).substring(0, 100)}${value.toString().length > 100 ? '...' : ''}`;
    }
    md += '\n';
  });
  
  if (allKeys.length > 20) {
    md += `\n... and ${allKeys.length - 20} more fields\n`;
  }
  
  fs.writeFileSync(outputFile, md, 'utf8');
  console.log(`Markdown written to ${outputFile}`);
  console.log(`Total unique fields: ${allKeys.length}`);
  
} catch (err) {
  console.error('Error processing file:', err.message);
  process.exit(1);
}