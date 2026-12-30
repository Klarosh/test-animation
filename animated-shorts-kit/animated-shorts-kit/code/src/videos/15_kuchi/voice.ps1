Add-Type -AssemblyName System.Speech
$v=New-Object System.Speech.Synthesis.SpeechSynthesizer
$v.SelectVoice('Microsoft David Desktop')
$v.Rate=1
$i=0
foreach($s in @('If you hear the sound of scissors behind you at night','Snip. Snip. Snip.',"It's already too late.",'In Japan, there is an urban legend about a woman who hides her face behind a surgical mask.')){
$v.SetOutputToWaveFile("$PWD/$i.wav")
$v.Speak($s)
$v.SetOutputToNull()
$i++
}
$v.Dispose()
