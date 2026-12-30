const fs=require('fs')
fs.writeFileSync('film.ts',['base','acts','footer'].map(n=>fs.readFileSync(n+'.txt','utf8')).join('\n'))
