export const FPS=30, OLD_TOTAL=300, END_REAL=10, VOICE_END=10;
export const SHOT_REAL:Record<string,number>={store:0,credit:1.9,zero:4.5,fall:6.34};
export const SHOT_START=Object.fromEntries(Object.entries(SHOT_REAL).map(([k,t])=>[k,t*30]));
export const WORDS:[string,number,number][]=[['Sa Pilipinas,',0,.91],['lahat ng tao',.91,1.85],['pinanganak',1.85,2.43],['na may',2.43,2.72],['1,000',2.72,3.28],['social credit',3.28,3.87],['points.',3.87,4.37],['Kapag umabot',4.57,5.2],['ka sa',5.2,5.57],['zero…',5.57,6.25],['Ipapatapon',6.93,7.55],['ka sa',7.55,7.83],['Biringan!',7.83,9.16]];
export const WORDS_REAL=WORDS, CAPS:[number,number][]=[];
export const WARP:[number,number][]=[[0,0],[10,10]];
export const warp=(t:number)=>t;
