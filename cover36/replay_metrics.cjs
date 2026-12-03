'use strict';
// Summed process CPU, including worker threads, for each live Node process.
const fs = require('node:fs');
process.once('exit', () => {
  const cpu = process.cpuUsage();
  fs.appendFileSync(process.env.K19_CPU_FILE, JSON.stringify(cpu)+'\n');
});
