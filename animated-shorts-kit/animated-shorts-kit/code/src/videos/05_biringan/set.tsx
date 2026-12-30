import React,{useMemo} from 'react';
import * as T from 'three';
import {Roblox} from '../../engine/chars/roblox';
import {ROBLOX,bite} from './stage';
import {ease} from '../../engine/core/clock';
const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
const colors=['#ff433a','#ffd333','#00b990','#2083ed'];
function box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,key?:number){
 return <mesh key={key} position={[x,y,z]} receiveShadow><boxGeometry args={[w,h,d]}/><meshStandardMaterial color={c}/></mesh>
}
function Sign({label,y,w,h,x=0}:{label:string;y:number;w:number;h:number;x?:number}){
 const map=useMemo(()=>{const a=document.createElement('canvas');a.width=1024;a.height=192;
 const ctx=a.getContext('2d')!;ctx.fillStyle='#bd1d26';ctx.fillRect(0,0,1024,192);ctx.strokeStyle='#ffcf41';ctx.lineWidth=9;ctx.strokeRect(8,8,1008,176);
 ctx.font='900 126px Arial';ctx.textAlign='center';ctx.fillStyle='#fff3bb';ctx.fillText(label,512,141,970);
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;return tex},[label]);
 return <mesh position={[x,y,-1.65]}><planeGeometry args={[w,h]}/><meshBasicMaterial map={map}/></mesh>
}
export const SetBefore=React.memo(()=> <>
{box(0,-.065,0,40,.12,40,'#e1b993')}
{box(0,2,-2.3,10,4,.5,'#1db2ac')}
{box(0,1.7,-2,4.2,1.6,.12,'#45212a')}
{box(0,.51,-1.92,4.6,1,.24,'#19a69e')}
{box(0,1,-1.77,4.7,.12,.45,'#ffd260')}
{[1.42,1.91,2.38].map((y,j)=><group key={j}>
{box(0,y-.21,-1.88,4.25,.045,.22,'#e5984b')}
{seq(21).map(i=><group key={i} position={[(i-10)*.194,0,0]}>
{box(0,y-.035,-1.87,.145,.31,.11,['#b84431','#d29735','#19866d','#2164a0'][(i+j*3)%4])}
{box(0,y,-1.81,.145,.09,.018,'#decba0')}
</group>)}</group>)}
{seq(16).map(i=>box((i-7.5)*.28,1.76,-1.735,.019,1.45,.025,'#523740',i))}
<Sign label="ALING NENA • STORE" w={3.8} h={.63} y={2.88}/>
{seq(18).map(i=>box((i-8.5)*.34,3.36,-1.67,.34,.25,1.5,i%2?'#e73738':'#fff0c6',i))}
{seq(15).map(i=><mesh key={i} position={[(i-7)*.36,2.47+.012*(i-7)**2,-1.32]} rotation={[0,0,Math.PI]}><coneGeometry args={[.168,.3,4]}/><meshBasicMaterial color={colors[i%4]}/></mesh>)}
</>);
export const SetAfter=({f}:{f:number})=>{
 const t=f/30,b=bite(t),open=ease((t-6.45)/.63)*(1-ease((t-9.1)/.58)),drop=Math.min(1,Math.max(0,(t-7.48)/1.02)),fall=drop**2;
 const toss=Math.max(0,t-6.74),by=1.09+Math.max(-4,2.2*toss-2.5*toss*toss);
 return <>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,.001,0]} scale={[.68,.34,1]}><circleGeometry args={[1,48]}/><meshBasicMaterial transparent opacity={.26*(1-open)*(1-drop)} color="#492837"/></mesh>
 {open>0&&<group position={[0,.014,0]} scale={open}>
 <pointLight color="#e337ff" intensity={2.8} position={[0,.36,.25]}/>
 <mesh rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.02,72]}/><meshBasicMaterial color="#18012f"/></mesh>
 {seq(7).map(i=><mesh key={i} position={[0,.005+i*.003,0]} rotation={[-Math.PI/2,0,t*5+i]}><ringGeometry args={[.94-i*.12,.99-i*.12,70,1,0,i===0?6.284:4.7]}/><meshBasicMaterial color={['#fff3ff','#f04aff','#9208ed','#560eab'][Math.min(3,i)]}/></mesh>)}
 {seq(32).map(i=><mesh key={i} position={[Math.sin(i*5+t*3)*.95,(i*.71+t*1.45)%1.4,Math.cos(i*5+t*3)*.95]} rotation={[t,i,t]}><boxGeometry args={[.035,.09,.035]}/><meshBasicMaterial color={i%2?'#ff54fb':'#fff'}/></mesh>)}
 </group>}
 {drop<1&&<group position={[0,-fall*2.35,0]} rotation={[0,fall*4,.08*Math.sin(18*t)*open]}><Roblox c={ROBLOX(f)[0]}/></group>}
 {by>0&&<group position={[.09+Math.min(.75,toss*1.65),by,.41]} rotation={[toss*6,0,.08]}>
 <mesh><cylinderGeometry args={[.226,.125,.17,32]}/><meshStandardMaterial color="#dd1826"/></mesh>
 <mesh position={[0,.08,0]}><cylinderGeometry args={[.235,.224,.04,32]}/><meshStandardMaterial color="#fffbeb"/></mesh>
 {seq(12).map(i=><mesh key={i} position={[.1*Math.sin(i*4),.112+.01*Math.sin(i),.09*Math.cos(i*4)]} rotation={[1.55,.2,i]}><torusGeometry args={[.07,.016,6,18]}/><meshStandardMaterial color={i%2?'#ffbb27':'#e37a0b'}/></mesh>)}
 </group>}
 {t<6.8&&<group position={[-.19+.105*b,1.22+.28*b,.408-.08*b]} rotation={[0,0,-.98]}>{box(0,0,0,.023,.39,.028,'#eee')}{box(0,.19,0,.084,.09,.03,'#ccc')}</group>}
 </>};
export const AUDIO={voice:null,bed:null};
export const useSetData=()=>({});

