import {TOTAL,shotAt,ease} from '../../engine/core/clock';
import type {RobloxP} from '../../engine/chars/roblox';
import type {Stage} from '../03_roblox_10s/stage';
export {TOTAL,shotAt}; export type {Stage};
export function stage(f:number):Stage{return {people:[],cars:[],carts:[],meters:[],things:{},clock:10,extra:[],nStoryCars:0}}
export const beat=(t:number,s:number,d:number)=>ease((t-s)/d);
export const bite=(t:number)=>beat(t,.23,.5)-beat(t,1.03,.45)+beat(t,2.06,.62)-beat(t,3.05,.36);
export function ROBLOX(f:number):RobloxP[]{
 const t=f/30,b=bite(t),alert=beat(t,4.46,.3),panic=beat(t,6.32,.5),chew=(beat(t,.95,.1)-beat(t,1.8,.2)+beat(t,2.9,.12)-beat(t,4,.35));
 return [{who:'dad',p:[0,0,0],ry:0,t,blink:true,expr:t<4.46?(b>.85?'wow':'smile'):t<5.59?'worried':'scared',
 talk:.38*b+.22*chew*(1+Math.sin(t*19)),nod:.19*b+.045*chew*Math.sin(t*19)-.31*alert+.68*beat(t,6.15,.4)-.58*beat(t,6.83,.34),
 look:.12*Math.sin(t*3)-.34*beat(t,4.76,.18)+.65*beat(t,5.06,.26)-.31*beat(t,5.45,.16),
 tilt:.12*chew+.24*alert-.23*beat(t,5.56,.12)+panic*Math.sin(t*13)*.15,
 hands:{l:[.27,1.08,.39],r:[-.29+.11*b,1.19+.192*b,.42],k:1-panic},
 arms:{flex:.32+.4*Math.sin(t*13),abd:2.15+.5*Math.cos(t*16),elbow:.48+.4*Math.sin(t*18),k:panic},stride:beat(t,7,.4),walk:(t-7)*5,run:1}];
}

