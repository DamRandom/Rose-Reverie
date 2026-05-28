const fs = require('fs');
const path = require('path');

const replacements = {
    "201,149,108": "166,101,101",
    "201, 149, 108": "166, 101, 101",
    "12,9,7": "24,37,38",
    "12, 9, 7": "24, 37, 38",
    "245,239,232": "240,235,235",
    "245, 239, 232": "240, 235, 235"
};

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filepath = path.join(dir, file);
    const stats = fs.statSync(filepath);
    if (stats.isDirectory()) {
      walk(filepath);
    } else if (stats.isFile() && (filepath.endsWith('.tsx') || filepath.endsWith('.ts'))) {
      const content = fs.readFileSync(filepath, 'utf8');
      let newContent = content;
      for (const [oldStr, newStr] of Object.entries(replacements)) {
        newContent = newContent.split(oldStr).join(newStr);
      }
      if (newContent !== content) {
        fs.writeFileSync(filepath, newContent, 'utf8');
        console.log(`Updated ${filepath}`);
      }
    }
  }
}

walk('d:/Dev/rose-reverie/src/components');
