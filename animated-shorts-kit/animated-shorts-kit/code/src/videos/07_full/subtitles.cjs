const {story}=require('./timing.json');
const time=s=>new Date(Math.round(s*1000)).toISOString().slice(11,23).replace('.',',');
const silent={ban:'[−2 points • Paninira sa magandang imahe ng bayan]',reward:'[+1 point]',drop:'[−999 points]',screen:'[Accountability: OFF]'};
const lines=[];
for (const [j,q] of story.entries()){
 let text=(silent[q.id]||q.text).replaceAll('Biring-an','Biringan').replace('H M','HM').replace('isang libong','1,000').replace('nine hundred ninety-nine million','999 million');
 const pieces=text.length>48?text.split(' '):[text];let a=0;
 if(q.id==='hook')a=5;
 if(q.id==='plate')a=5;
 if(q.id==='price')a=6;
 if(q.id==='sing')a=5;
 const segments=a?[pieces.slice(0,a).join(' '),pieces.slice(a).join(' ')]:[text];
 let start=q.start;
 segments.forEach((part,i)=>{
 const end=a&&!i?q.start+q.words[a][1]:Math.min((story[j+1]?.start??108.2)-.01,q.start+(q.dur||5)+.25);
 if(!part||end<=start)throw Error(q.id);
 lines.push([lines.length+1,time(start)+' --> '+time(end),part].join('\n'));start=end;
 });
}
require('fs').writeFileSync('out/Biringan-Tagalog.srt',lines.join('\n\n')+'\n');console.log(lines.length);
