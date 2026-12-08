const fs = require('fs');
const path = require('path');
const dbPath = path.resolve(__dirname, 'app.json');

if (!fs.existsSync(dbPath)) fs.writeFileSync(dbPath, JSON.stringify([]));

module.exports = {
  read: () => JSON.parse(fs.readFileSync(dbPath, 'utf8')),
  write: (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2)),
  add: (invoice) => {
    const data = module.exports.read();
    invoice.id = Date.now().toString();
    invoice.created_at = new Date().toISOString();
    invoice.status = 'PENDING';
    data.push(invoice);
    module.exports.write(data);
  }
};
