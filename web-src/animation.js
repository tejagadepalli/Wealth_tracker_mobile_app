// Native, framework-independent animation runtime. Values may be scalars or vectors.
(function(root){
 'use strict';
 const config=Object.freeze({
  duration:Object.freeze({fast:160,normal:280,slow:510,chart:620,count:800,theme:1100,page:900}),
  easing:Object.freeze({standard:t=>t*t*(3-2*t),out:t=>1-(1-t)**3,linear:t=>t}),
  cssEasing:Object.freeze({reveal:'cubic-bezier(.22,.72,.18,1)',page:'cubic-bezier(.19,.75,.22,1)'}),
  spring:Object.freeze({mass:1,stiffness:260,damping:28}),
  gentle:Object.freeze({mass:1,stiffness:180,damping:27})
 });
 const vector=v=>Array.isArray(v)?v.slice():[v];
 const unwrap=(v,scalar)=>scalar?v[0]:v.slice();
 // Exact damped oscillator solution over dt seconds, including critical and overdamped cases.
 function springStep(x,v,target,dt,{mass=1,stiffness=260,damping=28}={}){
  const w=Math.sqrt(stiffness/mass),z=damping/(2*Math.sqrt(stiffness*mass)),y=x-target;
  let next,vel;
  if(Math.abs(z-1)<1e-5){
   const b=v+w*y,e=Math.exp(-w*dt);
   next=(y+b*dt)*e;vel=(b-w*(y+b*dt))*e;
  }else if(z<1){
   const a=z*w,f=w*Math.sqrt(1-z*z),b=(v+a*y)/f,c=Math.cos(f*dt),s=Math.sin(f*dt),e=Math.exp(-a*dt);
   next=e*(y*c+b*s);vel=e*((-a*y+b*f)*c+(-a*b-y*f)*s);
  }else{
   const r1=-w*(z-Math.sqrt(z*z-1)),r2=-w*(z+Math.sqrt(z*z-1));
   const a=(v-r2*y)/(r1-r2),b=y-a,e1=Math.exp(r1*dt),e2=Math.exp(r2*dt);
   next=a*e1+b*e2;vel=a*r1*e1+b*r2*e2;
  }
  return [target+next,vel];
 }
 function createRuntime(env={}){
  const now=env.now||(()=>performance.now()),request=env.request||((fn)=>requestAnimationFrame(fn));
  const cancel=env.cancel||((id)=>cancelAnimationFrame(id));
  const media=env.media||(typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null);
  let active=new Set(),frame=0,disabled=false;
  const reduced=()=>disabled||!!media?.matches;
  function schedule(){if(!frame&&active.size)frame=request(t=>{frame=0;for(const c of [...active])c.advance(t);schedule()})}
  function remove(c){active.delete(c);if(!active.size&&frame){cancel(frame);frame=0}}
  function controller(initial,options={},kind='spring'){
   const scalar=!Array.isArray(initial);let x=vector(initial),v=options.velocity===undefined?x.map(()=>0):vector(options.velocity),target=x.slice();
   if(v.length!==x.length)throw Error('Animation velocity length mismatch');
   let update=options.update||(()=>{}),finish=options.finish||(()=>{}),last=now(),start=last,origin=x.slice(),velocity=v.slice(),running=false;
   const duration=options.duration??config.duration.normal,ease=options.easing||config.easing.out;
   const physics={...config.spring,...options.physics};
   const emit=()=>update(unwrap(x,scalar),unwrap(v,scalar));
   const done=()=>{running=false;remove(c);x=target.slice();v=x.map(()=>0);emit();finish(unwrap(x,scalar))};
   const c={
    advance(t){
     if(!running)return;
     if(reduced()){done();return}
     const dt=Math.max(0,Math.min(.064,(t-last)/1000));last=t;
     if(kind==='spring'){
      x=x.map((n,i)=>{const [p,s]=springStep(n,v[i],target[i],dt,physics);v[i]=s;return p});
      if(x.every((n,i)=>Math.abs(n-target[i])<(options.restDelta??.001)&&Math.abs(v[i])<(options.restSpeed??.01))){done();return}
     }else{
      const seconds=Math.max(.001,duration/1000),u=Math.min(1,Math.max(0,(t-start)/Math.max(1,duration)));
      if(u===1){done();return}
      const d=(ease(Math.min(1,u+.0001))-ease(Math.max(0,u-.0001)))/(Math.min(1,u+.0001)-Math.max(0,u-.0001));
      const d0=(ease(.0001)-ease(0))/.0001,h=u*(1-u)**2,dh=(1-u)*(1-3*u);
      x=origin.map((n,i)=>{let delta=target[i]-n,correction=velocity[i]*seconds-delta*d0;
       v[i]=(delta*d+correction*dh)/seconds;return n+delta*ease(u)+correction*h});
     }
     emit();
    },
    retarget(value,opts={}){
     const next=vector(value);if(next.length!==x.length)throw Error('Animation vector length mismatch');
     if(running)c.advance(now());
     if(opts.update)update=opts.update;if(opts.finish)finish=opts.finish;
     target=next;origin=x.slice();velocity=v.slice();start=last=now();
     if(reduced()||duration===0&&kind==='tween'){done();return c}
     running=true;active.add(c);schedule();return c;
    },
    jump(value){target=vector(value);done();return c},
    stop(){running=false;remove(c);return c},
    get value(){return unwrap(x,scalar)},get velocity(){return unwrap(v,scalar)},get running(){return running}
   };
   return c;
  }
  function settle(){if(reduced())for(const c of [...active])c.advance(now())}
  media?.addEventListener?.('change',settle);
  return {spring:(v,o)=>controller(v,o,'spring'),tween:(v,o)=>controller(v,o,'tween'),
   setReduced(value){disabled=!!value;settle()},get reduced(){return reduced()},
   dispose(){for(const c of [...active])c.stop();media?.removeEventListener?.('change',settle)},config};
 }
 const runtime=createRuntime();
 if(typeof document!=='undefined'){
  const style=document.documentElement.style;
  for(const [name,ms] of Object.entries(config.duration))style.setProperty('--motion-'+name,ms+'ms');
 }
 // Reusable show/hide component. A reversal retains position and velocity.
 function presence(el,options={}){
  let visible=false;
  const paint=(p)=>{
   const opacity=Math.max(0,Math.min(1,p));
   el.style.opacity=String(opacity);
   el.style.transform='translateY('+((1-p)*(options.distance??8))+'px) scale('+(1-(1-p)*(options.scale??.06))+')';
  };
  const motion=runtime.spring(0,{physics:config.gentle,update:paint,finish:()=>{
   if(!visible){el.hidden=true;options.onHidden?.()}
  }});
  return {
   show(){visible=true;el.hidden=false;el.inert=false;paint(motion.value);motion.retarget(1)},
   hide(){visible=false;el.inert=true;motion.retarget(0)},
   destroy(){motion.stop()}
  };
 }
 const api={...runtime,get reduced(){return runtime.reduced},createRuntime,springStep,presence,config};
 if(typeof module==='object'&&module.exports)module.exports=api;
 root.WealthMotion=api;
})(globalThis);
