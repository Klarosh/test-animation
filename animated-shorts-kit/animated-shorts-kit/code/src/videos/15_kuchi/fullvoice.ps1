Add-Type -AssemblyName System.Speech
$v=New-Object System.Speech.Synthesis.SpeechSynthesizer
$i=0
foreach($row in Get-Content script.txt){
$v=New-Object System.Speech.Synthesis.SpeechSynthesizer
$s=$row.Split('|')[2]
if($i -in 5,14,27){$v.SelectVoice('Microsoft Zira');$v.Rate=-2}else{$v.SelectVoice('Microsoft David Desktop');$v.Rate=1}
$v.SetOutputToWaveFile("$PWD/line$i.wav")
$v.Speak($s)
$v.SetOutputToNull()
Write-Output "$i $($v.Voice.Name)"
$v.Dispose()
$i++
}
$v.Dispose()

