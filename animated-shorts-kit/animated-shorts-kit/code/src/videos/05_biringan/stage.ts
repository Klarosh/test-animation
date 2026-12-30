import {TOTAL,shotAt,ease} from '../../engine/core/clock';
import type {RobloxP} from '../../engine/chars/roblox';
import type {Stage} from '../03_roblox_10s/stage';
export {TOTAL,shotAt}; export type {Stage};
export function stage(f:number):Stage{return {people:[],cars:[],carts:[],meters:[],things:{},extra:[],clock:10,nStoryCars:0}}
export const bite=(t:number)=>t<4.5?Math.pow(Math.sin(t*2.3),4):0;
export function ROBLOX(f:number):RobloxP[]{
 const t=f/30,u=ease((t-5.42)/.34),a=ease((t-6.6)/.6),b=bite(t);
 return [{who:'dad',p:[0,0,0],ry:0,expr:t<4.5?'smile':t<5.65?'worried':'scared',talk:b*.55,
 nod:.17*b-.3*u+.75*ease((t-6.3)/.5),look:.2*Math.sin(t*4)*(1-u),tilt:a*Math.sin(t*14)*.22,
 hands:{l:[.27,1.08,.39],r:[-.29+.11*b,1.19+.28*b,.42],k:1-a},arms:{flex:.4,abd:2.4,elbow:.38,k:a},t}];
}
