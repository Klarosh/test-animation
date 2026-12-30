import React from 'react';
import '@fontsource/archivo-black/400.css';
import {registerRoot,Composition,useCurrentFrame,AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {applyCam,camAt} from '../../engine/camera/camera';
import {SetBefore,SetAfter} from './set';
import {WORDS} from './timeline';
function Lens({t}:{t:number}){const c=useThree().camera;applyCam(c as any,camAt(t));return null}
function Short(){
 const f=useCurrentFrame(),t=f/30,score=Math.round(1000*Math.min(1,Math.max(0,(5.65-t)/1.05)));
 const cue=WORDS.find(w=>w[1]<=t&&w[2]>t),word=cue?.[0];
 return <AbsoluteFill style={{fontFamily:'Archivo Black',color:'white',textAlign:'center'}}>
 <ThreeCanvas shadows="percentage" width={1080} height={1920} gl={{antialias:true,preserveDrawingBuffer:true}}>
 <color attach="background" args={['#68c6fa']}/><Lens t={t}/>
 <hemisphereLight args={['#fffaff','#f5d4cf',1.25]}/>
 <directionalLight castShadow shadow-mapSize={[2048,2048]} shadow-normalBias={.012} shadow-camera-near={.1} shadow-camera-far={20} position={[-4,5,4]} intensity={2.65}/><directionalLight position={[3,3,-2]} intensity={2.4} color="#fff0d4"/>
 <pointLight position={[1.2,2.2,1.7]} intensity={4.1} color="#ffe1c5"/><SetBefore/><SetAfter f={f}/>
 </ThreeCanvas>
 <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse,transparent 38%,rgba(34,8,44,.27))"}}/><div style={{position:"absolute",width:540,height:960,transformOrigin:"top left",transform:"scale(2)"}}>{t<6.36&&<div style={{position:'absolute',top:58,left:0,right:0,transform:'scale('+(1+.13*Math.exp(-Math.abs(t-5.65)*8))+')'}}>
 <div style={{display:'inline-block',padding:'6px 33px 10px',background:'#111933',border:'5px solid '+(t<4.6?'#4fffa7':'#ff4956'),borderRadius:27,boxShadow:'0 7px 0 #10101777',lineHeight:1}}>
 <div style={{fontSize:18,letterSpacing:2,margin:'6px 0'}}>SOCIAL CREDIT</div>
 <div style={{fontSize:64,color:t<4.6?'#4fffa7':'#ff4956'}}>{score===1000?'1,000':score}</div></div></div>}
 {word&&<div style={{position:'absolute',left:0,right:0,transform:"scale("+(1-.16*Math.exp(-32*(t-(cue?.[1]??0))))+")",top:t>6.5?130:735,fontSize:t>7.8?76:47,WebkitTextStroke:'9px #151021',paintOrder:'stroke fill',textShadow:'0 7px #151021',color:t>=5.56||word==="1,000"?'#ffe63e':'white'}}>{t>7.8?word.toUpperCase():word}</div>}
 </div></AbsoluteFill>
}
registerRoot(()=> <Composition id="Biringan" width={1080} height={1920} durationInFrames={300} fps={30} component={Short}/>);



