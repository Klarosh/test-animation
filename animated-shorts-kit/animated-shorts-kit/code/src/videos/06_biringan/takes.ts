import {K,type Take,type Props,type Kick,type Whip,type Flash} from '../../engine/camera/takes_api';
export const PROPS:Props={}, KICKS:Kick[]=[{t:5.62,a:3,z:.075},{t:7.82,a:4,z:.045}], WHIPS:Whip[]=[], FLASHES:Flash[]=[];
export const TAKES:Take[]=[
{name:'store',why:'Sweep in from the awning as Jun lifts a bite',keys:[K(0,['pos:0,1.23,0,1.02'],'FS',-24,12,44,{push:1.34,arc:21,crane:-9,ease:'out'})]},
{name:'credit',why:'Track the fork toward his mouth',keys:[K(1.9,['pos:0,1.46,0,0.58'],'FS',24,8,34,{push:1.1,arc:-19,crane:-6})]},
{name:'zero',why:'Snap closer as Jun spots the last point',keys:[K(4.5,['pos:0,1.59,0,0.45'],'FS',-12,0,34,{push:1.24,arc:12,roll:-2,roll1:1})]},
{name:'fall',why:'Pull up from his feet into a spinning overhead view',keys:[
 K(6.34,['pos:0,1,0,1.03'],'FS',-17,13,46,{arc:17,crane:13,push:1.09}),
 K(8.58,['pos:0,.12,0,1.05'],'FS',33,69,43,{move:'arc',dur:1.27,lead:.12,push:1.22,arc:14})]}];
