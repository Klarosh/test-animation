export const FPS=30, OLD_TOTAL=300, END_REAL=10, VOICE_END=10;
export const SHOT_REAL:Record<string,number>={store:0,credit:2,zero:4.5,fall:6.5};
export const SHOT_START=Object.fromEntries(Object.entries(SHOT_REAL).map(([k,t])=>[k,t*30]));
export const WORDS:[string,number,number][]=[['Sa Pilipinas,',0,1],['lahat ng tao',1,2],['pinanganak',2,2.7],['na may 1,000',2.7,3.4],['social credit',3.4,4],['points.',4,4.5],['Kapag umabot',4.5,5.2],['ka sa',5.2,5.65],['zero…',5.65,6.35],['Ipapatapon',6.65,7.35],['ka sa',7.35,7.85],['Biringan!',7.85,8.9]];
export const WORDS_REAL=WORDS, CAPS:[number,number][]=[];
export const WARP:[number,number][]=[[0,0],[10,10]];
export const warp=(t:number)=>t;
