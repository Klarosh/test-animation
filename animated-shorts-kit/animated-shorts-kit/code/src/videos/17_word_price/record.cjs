const fs = require('node:fs');
const path = require('node:path');
const {MsEdgeTTS, OUTPUT_FORMAT} = require('../06_biringan/voice-tools/node_modules/msedge-tts');
const lines = require('./lines.json');
const vo = path.join(__dirname, 'vo');

async function record(cue) {
  const folder = path.join(vo, cue.id);
  const file = path.join(vo, cue.id + '.mp3');
  if (fs.existsSync(file)) return;
  fs.mkdirSync(folder, {recursive: true});
  for (let attempt = 1; attempt <= 3; attempt++) {
    const client = new MsEdgeTTS({synthesisTimeoutMs: 18000});
    try {
      await client.setMetadata('fil-PH-' + cue.voice + 'Neural',
        OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const result = await client.toFile(folder, cue.text, {
        rate: cue.rate + '%',
        pitch: (cue.pitch >= 0 ? '+' : '') + cue.pitch + 'Hz',
      });
      if (!fs.statSync(result.audioFilePath).size) throw new Error('Empty voice take');
      fs.renameSync(result.audioFilePath, file);
      console.log(cue.id);
      return;
    } catch (error) {
      console.error(cue.id, attempt, error.message);
      if (attempt === 3) throw error;
    } finally {
      client.close();
    }
  }
}

(async () => {
  for (let i = 0; i < lines.length; i += 3) {
    await Promise.all(lines.slice(i, i + 3).map(record));
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
