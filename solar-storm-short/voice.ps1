param([Parameter(Mandatory=$true)][string]$Build)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$assembly = [System.Speech.Synthesis.SpeechSynthesizer].Assembly.Location
Add-Type -ReferencedAssemblies $assembly -TypeDefinition @'
using System;
using System.Globalization;
using System.IO;
using System.Speech.Synthesis;

public static class ShortNarration {
    public static void Record(string directory) {
        string[] lines = File.ReadAllLines(Path.Combine(directory, "lines.txt"));
        using (var voice = new SpeechSynthesizer()) {

            voice.Rate = 1;
            for (int i = 0; i < lines.Length; i++) {
                string name = Path.Combine(directory, "voice-" + i);
                using (var timing = new StreamWriter(name + ".csv")) {
                    EventHandler<SpeakProgressEventArgs> mark = (sender, e) => timing.WriteLine(
                        e.CharacterPosition + "," + e.AudioPosition.TotalSeconds.ToString("F6", CultureInfo.InvariantCulture));
                    voice.SpeakProgress += mark;
                    voice.SetOutputToWaveFile(name + ".wav");
                    voice.Speak(lines[i]);
                    voice.SetOutputToNull();
                    voice.SpeakProgress -= mark;
                }
            }
        }
    }
}
'@
[ShortNarration]::Record($Build)
