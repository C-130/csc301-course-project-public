const fs = require('fs');
const { spawn } = require('child_process');
const tmp = require('tmp');

export async function pandocPdf(readStream, pandocArgs = []) {
  return new Promise((resolve, reject) => {
    // Create a temporary input file
    const tmpInput = tmp.fileSync({ postfix: '.html' }); // or .html, etc.
    const inputPath = tmpInput.name;

    // Create a temporary output file path
    const tmpOutput = tmp.tmpNameSync({ postfix: '.pdf' });

    // Write the incoming stream to the temporary input file
    const writeStream = fs.createWriteStream(inputPath);
    readStream.pipe(writeStream);

    writeStream.on('finish', () => {
      // Once input is fully written, run pandoc
      const args = [inputPath, '-o', tmpOutput, ...pandocArgs];
      const pandoc = spawn('pandoc', args);

      pandoc.stderr.on('data', (data) => {
        console.error(`Pandoc error: ${data}`);
      });

      pandoc.on('close', (code) => {
        if (code !== 0) {
          return reject(new Error(`Pandoc exited with code ${code}`));
        }

        // Create a readable stream from the output file
        const outputStream = fs.createReadStream(tmpOutput);

        // Clean up input file immediately
        tmpInput.removeCallback();

        // Optionally: clean up output file after streaming completes
        outputStream.on('close', () => {
          fs.unlink(tmpOutput, () => {});
        });

        resolve(outputStream);
      });
    });

    writeStream.on('error', reject);
  });
}