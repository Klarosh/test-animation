$b=(Get-Content base.txt -Raw).Split('function portrait(', [System.StringSplitOptions]::None)[0]
$b=$b.Replace('S(t*10)','S(t*9.3)').Replace('-Math.abs(walk)*6','-6*walk*walk').Replace('let arm=i*57+walk*6','let arm=i*57+walk*10').Replace('u=i*(20+walk*5)','u=i*20+walk*9')
$b=$b.Substring(0,$b.IndexOf(' oval(0,-244'))+@"
 at(0,-248,.35,.04*walk)
 c.beginPath();c.ellipse(0,0,255,268,0,0,pi*2);c.clip()
 c.translate(-270,-410);portrait(4,false,0,false,0,1,true);end()
 path('M-64 -195 Q0 -168 64 -195 Q78 -150 0 -124 Q-75 -146 -64 -195Z',grad(-68,-170,68,-140,'#424464','#24233a','#101020'),4)
 }
 end();end()
}
"@ + $b.Substring($b.IndexOf('const cam='))
$b=$b.Remove($b.IndexOf("function person("),$b.IndexOf("const cam=")-$b.IndexOf("function person("))
$a=(Get-Content action.txt -Raw).Replace('cues.json','cues5.json').Replace('let cue=cues.find','time=t;let cue=cues.find').Replace('t<16.8?','t<16.82?').Replace('t>46?.04*S(t*24)','t>46?.018*S(t*14)').Replace('264+7*S(t*48)','264+3*S(t*14)').Replace('t>=35.88&&t<37.45?.6+.38*S(t*19):0','(t>=35.88&&t<37.45||t>=16.95&&t<18.62)?.57+.41*S(t*18):0').Replace('1.79,267+122*S((t-29)*2.1)','1.59,270+84*S((t-29)*1.96)').Replace('1.54+.21*(t-33.18)','1.36+.14*(t-33.18)').Replace('1.42,t,false','1.37+.04*(t-11),t,false').Replace('1.58,t*1.9','1.56,t*1.48')
$a=$a.Remove($a.IndexOf(' if(t>24.78'),$a.IndexOf('}else if(t<31.76') - $a.IndexOf(' if(t>24.78'))
@($b,(Get-Content heads5.txt -Raw),(Get-Content street5.txt -Raw),(Get-Content apartment5.txt -Raw),$a) | Set-Content story5.ts
$r=(Get-Content render4.cjs -Raw).Replace('story.ts','story5.ts').Replace('story.pcm','story5.pcm').Replace('Kuchi-story-v4','Kuchi-story-v5').Replace("'--use-gl=angle'","'--use-gl=angle','--enable-unsafe-swiftshader'").Replace("'16',out","'19',out")
$r | Set-Content render5.cjs
$draw=Get-Content draw.ts -Raw
($draw.Substring(0,$draw.IndexOf('function portrait('))+(Get-Content heads5.txt -Raw)+$draw.Substring($draw.IndexOf('function spin('))).Replace('function scene(t,check){','function scene(t,check){time=t;').Replace("label('M I D N I G H T'","if(t<4.32)label('M I D N I G H T'").Replace("label('SPIRIT DRAW'","if(t<4.32)label('SPIRIT DRAW'").Replace('label(hit?', 'if(t<4.32)label(hit?').Replace('label(names[index]','if(t<4.32)label(names[index]') | Set-Content draw5.ts
(Get-Content render3.cjs -Raw).Replace('draw.ts','draw5.ts').Replace('Spirit-Draw-v3','Spirit-Draw-v5').Replace("'--use-gl=angle'","'--use-gl=angle','--enable-unsafe-swiftshader'") | Set-Content wheel5.cjs


$w=Get-Content draw5.ts -Raw
$w.Remove($w.IndexOf("function person("),$w.IndexOf("const grain=")-$w.IndexOf("function person(")) | Set-Content draw5.ts
