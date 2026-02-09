const fs = require('fs');

// Read the transformed areas data
const transformedData = JSON.parse(fs.readFileSync('area_structured.json', 'utf8'));

// Function to escape single quotes in SQL strings
function escapeSqlString(str) {
    return str.replace(/'/g, "''");
}

// Function to generate INSERT statements
function generateInsertStatements(data) {
    const tableName = 'area';
    const columns = ['Code', 'Level', 'Name', 'ParentCode'];
    
    let sqlStatements = [];
    
    // Add a comment header
    sqlStatements.push('-- MySQL INSERT statements for area table');
    sqlStatements.push('-- Generated from transformed_areas.json');
    sqlStatements.push('-- Total records: ' + data.length);
    sqlStatements.push('');
    
    // Optional: Add TRUNCATE statement to clear existing data
    sqlStatements.push('-- Uncomment the line below to clear existing data first');
    sqlStatements.push('-- TRUNCATE TABLE ' + tableName + ';');
    sqlStatements.push('');
    
    // Generate batch INSERT statements (more efficient than individual INSERTs)
    const batchSize = 100; // Insert 100 records at a time
    
    for (let i = 0; i < data.length; i += batchSize) {
        const batch = data.slice(i, i + batchSize);
        
        let insertStatement = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES\n`;
        
        const values = batch.map(item => {
            const code = `'${escapeSqlString(item.code)}'`;
            const level = item.level;
            const name = `'${escapeSqlString(item.name)}'`;
            const parentCode = item.parentCode ? `'${escapeSqlString(item.parentCode)}'` : 'NULL';
            
            return `  (${code}, ${level}, ${name}, ${parentCode})`;
        });
        
        insertStatement += values.join(',\n') + ';';
        sqlStatements.push(insertStatement);
        sqlStatements.push(''); // Add empty line between batches
    }
    
    return sqlStatements.join('\n');
}

// Generate the SQL statements
const sqlContent = generateInsertStatements(transformedData);

// Write to SQL file
fs.writeFileSync('insert_areas.sql', sqlContent);

console.log('MySQL INSERT statements generated successfully!');
console.log('File saved as: insert_areas.sql');
console.log(`Total records: ${transformedData.length}`);
console.log('');
console.log('To execute in MySQL:');
console.log('1. Connect to your MySQL database');
console.log('2. Run: source insert_areas.sql');
console.log('   OR copy and paste the content into your MySQL client');
console.log('');
console.log('Sample of generated SQL:');
console.log('----------------------------------------');

// Show first few lines as sample
const lines = sqlContent.split('\n');
for (let i = 0; i < Math.min(15, lines.length); i++) {
    console.log(lines[i]);
}
if (lines.length > 15) {
    console.log('...');
    console.log(`(${lines.length - 15} more lines)`);
}