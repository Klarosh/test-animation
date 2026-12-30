const fs=require('fs')
let v=fs.readFileSync('v4.ts','utf8').replace('shade,.8*ease','shade,.52*ease').replace('crawl(454,235,.74,t,.4);','crawl(461,195,.62,t,.4);').replace('if(t>29.36&&t<31.38)','if(t>29.36&&t<31.38)').replace('dread(t);if(t<29)','if(t<29.2||t>31.6)dread(t);if(t<29)').replace('if(t<31.56){at','dread(t);if(t<31.56){at').replace('1.75+t*.7,20.83','1.75+t*.7,20.83')
fs.writeFileSync('v4.ts',v)
