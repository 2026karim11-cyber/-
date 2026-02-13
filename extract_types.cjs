const fs = require('fs');
const inputPath = 'C:/Users/User/.gemini/antigravity/brain/785a4606-5f29-4491-bd8d-88f8f612cde2/.system_generated/steps/478/output.txt';
const outputPath = 'c:/Users/User/OneDrive/Desktop/zhori3/src/core/database.types.ts';

try {
    const content = fs.readFileSync(inputPath, 'utf8');
    const json = JSON.parse(content);
    if (json.types) {
        fs.writeFileSync(outputPath, json.types);
        console.log('Successfully wrote types to ' + outputPath);
    } else {
        console.error('No "types" property found in input file');
        process.exit(1);
    }
} catch (error) {
    console.error('Error processing types:', error);
    process.exit(1);
}
