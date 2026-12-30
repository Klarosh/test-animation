import {K,type Take,type Props,type Kick,type Whip,type Flash} from '../../engine/camera/takes_api';
export const PROPS:Props={}, KICKS:Kick[]=[], WHIPS:Whip[]=[], FLASHES:Flash[]=[];
export const TAKES:Take[]=[
{name:'store',why:'show the sari-sari store and customer',keys:[K(0,['pos:0,1.25,0,1.08'],'FS',-5,5,38,{push:1.12})]},
{name:'credit',why:'read the score as Jun eats',keys:[K(2,['pos:0,1.48,0,0.66'],'FS',13,6,38,{push:1.08})]},
{name:'zero',why:'catch his eyes dropping',keys:[K(4.5,['pos:0,1.55,0,0.51'],'FS',-7,3,38,{push:1.12})]},
{name:'fall',why:'reveal the hole under his feet',keys:[K(6.5,['pos:0,0.95,0,1.08'],'FS',9,29,43,{push:1.12})]}];
