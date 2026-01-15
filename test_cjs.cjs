const fs = require('fs');
try {
    fs.writeFileSync('node_works_cjs.txt', 'working');
    console.log('CJS worked');
} catch (e) {
    console.error(e);
}
