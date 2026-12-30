const { mkdir, readFile, rename, writeFile } = require("node:fs/promises");
const { join } = require("node:path");
const { MsEdgeTTS, OUTPUT_FORMAT } = require(
  "../animated-shorts-kit/animated-shorts-kit/code/src/videos/06_biringan/voice-tools/node_modules/msedge-tts"
);

async function record(directory) {
  const text = await readFile(join(directory, "lines.txt"), "utf8");
  const lines = text.trim().split(/\r?\n/);
  const narration = new MsEdgeTTS();

  const timeout = setTimeout(() => {
    console.error("The neural voice service timed out.");
    process.exit(1);
  }, 45_000);

  try {
    await narration.setMetadata(
      "en-US-GuyNeural",
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,
      { wordBoundaryEnabled: true }
    );

    for (const [index, line] of lines.entries()) {
      const folder = join(directory, "take-" + index);
      await mkdir(folder);
      const take = await narration.toFile(folder, line, {
        rate: index === lines.length - 1 ? "-4%" : "+10%",
      });
      const rawMarks = await readFile(take.metadataFilePath, "utf8");
      const marks = [];
      let cursor = 0;
      const searchable = line.toLowerCase();
      const events = [...rawMarks.matchAll(/"Data"\s*:\s*{\s*"Offset"\s*:\s*(\d+),\s*"Duration"\s*:\s*\d+,\s*"text"\s*:\s*{\s*"Text"\s*:\s*("(?:\\.|[^"\\])*")/g)];
      for (const event of events) {
        const token = JSON.parse(event[2]).toLowerCase();
        const position = searchable.indexOf(token, cursor);
        if (position >= 0) {
          marks.push([position, Number(event[1]) / 10_000_000].join(","));
          cursor = position + token.length;
        }
      }
      if (!marks.length) throw new Error("Missing speech marks for line " + (index + 1));
      await rename(take.audioFilePath, join(directory, "voice-" + index + ".mp3"));
      await writeFile(join(directory, "voice-" + index + ".csv"), marks.join("\n"));
    }
  } finally {
    clearTimeout(timeout);
    narration.close();
  }
}

record(process.argv[2]).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

