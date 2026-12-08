const { Pool, types } = require('pg');
// return DATE columns as plain 'YYYY-MM-DD' strings (avoids timezone shifts)
types.setTypeParser(1082, (v) => v);

// every connection looks in the "training" schema first, so the route code needs no changes
module.exports = new Pool({
  connectionString: process.env.DATABASE_URL,
  options: '-c search_path=training,public',
});