import {Link} from 'react-router-dom';
import React,{useState,useRef,useEffect} from 'react';
import {Send,Sparkles,Camera,Sun,SlidersHorizontal,RotateCcw,Shield,UserRound,Moon,SunMedium,Bell,LogIn} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {locations} from '../data/locations';
import {PageHeading} from './Discovery';
import {Filters} from '../components/UI';
import {BrandMark} from '../layouts/AppLayout';
const prompts=['Best sunset photography spots in Rajasthan?','Best mountain photography destinations in India?','Suggest beautiful couple photography locations in India','Recommend photography spots in Himachal Pradesh','Find photography locations near my selected city','Suggest a photography spot near Jaipur'];
function reply(input,preferredCity='Jaipur'){
 const q=input.toLowerCase();
 if(/\b(abroad|foreign|international|outside india|outside the country|overseas|paris|london|new york|tokyo|italy|maldives|switzerland|europe|japan|usa|united states|nepal|bhutan|thailand|singapore|australia|canada|france|germany|spain|dubai|indonesia|bali)\b/.test(q))return 'PicPath currently focuses exclusively on photography destinations across India. Let me help you discover beautiful photography spots within India instead.';
 if(/near|nearby|selected city/.test(q)){
  const nearby=q.match(/near(?:by)?\s+([a-z\s]+)/)?.[1]?.trim();const city=/selected city|near me|near my city/.test(q)||!nearby||/^(me|my|my selected city)$/.test(nearby)?preferredCity:nearby;
  const found=locations.filter(x=>(x.city+' '+x.name+' '+x.state).toLowerCase().includes(city)).slice(0,3);
  return found.length?'Photography spots in India near '+city+': '+found.map(x=>x.name+' ('+x.state+')').join(', ')+'. Visit around '+found[0].bestPhotographyTime.toLowerCase()+'.':'I could not match that to the current India destination list. Try a city such as Jaipur, Manali, Kochi or Leh.';
 }
 const state=locations.find(x=>x.state.toLowerCase()===q.match(/(?:in|near)\s+([a-z\s&]+)/)?.[1]?.trim())?.state;
 if(state){const found=locations.filter(x=>x.state===state).slice(0,4);return 'In '+state+', explore '+found.map(x=>x.name).join(', ')+'. For soft light, plan around '+found[0].bestPhotographyTime.toLowerCase()+'.';}
 if(/rajasthan/.test(q))return 'For sunset photography in Rajasthan, explore Jaisalmer’s dunes, Udaipur’s lakefront and Jodhpur’s blue city viewpoints. Arrive early to choose a safe, public viewpoint.';
 if(/himachal|mountain/.test(q))return 'For mountain photography in India, try Manali, Spiti Valley, Dharamshala or Dalhousie in Himachal Pradesh. Mornings often offer the clearest ridge views.';
 if(/couple/.test(q))return 'For couple photography in India, consider Udaipur’s lakeside ghats, Goa’s beaches, Varkala’s coast or the old lanes of Jaipur. Soft morning or golden-hour light works well.';
 if(/night|dark|star/.test(q))return 'For night photography, start with a tripod, f/2.8, ISO 1600 and a 10 second exposure. Review highlights and adjust the shutter time for the scene.';
 if(/pose|portrait|face/.test(q))return 'Try an over the shoulder portrait. Turn your body slightly away, bring your face toward the light and relax your hands. Shoot at eye level with a soft background.';
 if(/location|landscape|where|mountain/.test(q))return 'Try Manali for mountain layers, Udaipur for lake reflections, or Jaipur for heritage architecture. Visit near sunrise for soft directional light.';
 if(/sunset|setting|golden|exposure/.test(q))return 'For a sunset, start at ISO 100, f/8 and 1/250 sec. Meter for the bright sky, check the histogram and adjust the shutter speed as the light changes.';
 return 'I can help with camera settings, pose ideas and locations. Tell me what you want to photograph and what the light is like.';
}
export function Assistant(){
 const {data}=useApp();const [messages,setMessages]=useState([]),[input,setInput]=useState('');const bottom=useRef(null);
 useEffect(()=>{bottom.current?.scrollIntoView({block:'nearest'});},[messages]);
 function send(text){if(!text.trim())return;setMessages(m=>[...m,{role:'you',text:text.trim()},{role:'assistant',text:reply(text,data.profile.location)}]);setInput('');}
 return <div className="page"><PageHeading eyebrow="Photography companion" title="AI Assistant" description="Explore photography questions with a simulated guidance assistant."/>
 <section className="chat-panel"><div className="chat-messages">{!messages.length&&<div className="chat-welcome"><div className="feature-icon"><Sparkles size={26}/></div><h2>What would you like to photograph?</h2><p>Ask about settings, locations or poses.</p><div className="prompt-grid">{prompts.map(p=><button className="secondary" key={p} onClick={()=>send(p)}>{p}</button>)}</div></div>}
 {messages.map((m,i)=><div key={i} className={'chat-message '+m.role}><strong>{m.role==='you'?'You':'PicPath Assistant'}</strong><p>{m.text}</p></div>)}<div ref={bottom}/></div>
 <form className="chat-input" onSubmit={e=>{e.preventDefault();send(input);}}><input placeholder="Ask a photography question..." value={input} onChange={e=>setInput(e.target.value)}/><button className="primary" aria-label="Send message"><Send size={18}/></button></form><small className="chat-note">Demo responses · No external AI service</small></section></div>;
}
const shutters=['1/2000','1/1000','1/500','1/250','1/125','1/60','1/30','1/15','1/8','1/4','1/2','1s','2s','4s','8s'];
const apertures=[1.4,2,2.8,4,5.6,8,11,16,22];
const isos=[100,200,400,800,1600,3200,6400];
export function Guide(){
 const [iso,setIso]=useState(0),[shutter,setShutter]=useState(3),[aperture,setAperture]=useState(5),[preset,setPreset]=useState('Landscape');
 function apply(p){setPreset(p);const vals=p==='Portrait'?[1,3,2]:p==='Night'?[4,12,2]:[0,3,5];setIso(vals[0]);setShutter(vals[1]);setAperture(vals[2]);}
 return <div className="page"><PageHeading eyebrow="Learning hub" title="Camera Guide" description="Understand exposure and try settings for different scenes."/>
 <section className="panel guide-panel"><h2><SlidersHorizontal size={20}/> Exposure playground</h2><p>Choose a starting point, then adjust the settings to explore the tradeoffs.</p>
 <Filters values={['Landscape','Portrait','Night']} value={preset} onChange={apply}/>
 <div className="exposure-grid">{[['ISO',isos[iso],iso,setIso,isos.length-1,'Higher ISO brightens the image and adds noise.'],['Shutter speed',shutters[shutter],shutter,setShutter,shutters.length-1,'Longer exposures capture motion and need stability.'],['Aperture','f/'+apertures[aperture],aperture,setAperture,apertures.length-1,'A smaller f number creates a shallower depth of field.']].map(([name,val,n,set,max,desc])=><div className="slider-card" key={name}><span>{name}</span><strong>{val}</strong><input aria-label={name} type="range" min="0" max={max} value={n} onChange={e=>set(Number(e.target.value))}/><p>{desc}</p></div>)}</div>
 <button className="secondary" onClick={()=>apply('Landscape')}><RotateCcw size={16}/> Reset settings</button></section>
 <div className="lesson-grid">{[['ISO','Controls the camera’s sensitivity to light. Start low in bright scenes and raise it when needed.'],['Shutter Speed','Controls how long light reaches the sensor. Fast speeds freeze movement; slow speeds blur it.'],['Aperture','Controls the opening of the lens. Wide apertures isolate subjects; narrow apertures keep more of the scene sharp.'],['Exposure Triangle','ISO, shutter speed and aperture work together. Change one setting and balance it with the others.']].map(([t,d])=><section className="panel" key={t}><h3>{t}</h3><p>{d}</p></section>)}</div></div>;
}
export function SettingsPage(){
 const {data,update,setModal,registered,change,notify}=useApp();
 return <div className="page"><PageHeading eyebrow="Preferences" title="Settings" description="Manage your profile, appearance and preferences."/>
 <div className="settings-list"><section className="panel"><h2><UserRound size={20}/> Profile</h2><p>Update your personal details and photography interests.</p><div className="button-row"><button className="secondary" onClick={()=>setModal({type:'profile'})}>Edit profile</button><button className="secondary" onClick={()=>setModal({type:'interests'})}>Edit interests</button></div></section>
 <section className="panel"><h2>{data.theme==='dark'?<Moon size={20}/>:<SunMedium size={20}/>} Appearance</h2><Filters values={['light','dark']} value={data.theme} onChange={theme=>update({theme})}/></section>
 <section className="panel"><h2><Bell size={20}/> Notifications</h2><label className="setting-toggle"><span>Show planner notifications</span><input type="checkbox" checked={data.settings.notifications} onChange={e=>update({settings:{...data.settings,notifications:e.target.checked}})}/></label></section>
 <section className="panel"><h2><Shield size={20}/> Privacy</h2><p>{registered?"Only you can access this profile.":"Guest data stays in this browser and is visible to anyone using this browser profile."}</p></section>
 {registered&&<section className="panel"><form className="form" onSubmit={e=>{e.preventDefault();change(Object.fromEntries(new FormData(e.currentTarget)))}}><h2>Change password</h2><label>Current password<input required type="password" name="currentPassword"/></label><label>New password<input type="password" required minLength={10} name="password"/></label><button className="primary">Change password</button></form></section>}</div></div>;
}
export function Auth({signup}){
const {authenticate,busy}=useApp(),[confirmPassword,setConfirm]=useState('')
 const [mode,setMode]=useState(signup?'Sign up':'Login'),[name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState('');
 function submit(e){e.preventDefault();authenticate(mode==='Login'?'login':'signup',{name,email,password,confirmPassword})}
 return <div className="auth-screen"><div className="auth-card"><div className="auth-brand"><BrandMark/><strong>PicPath</strong></div><h1>{mode==='Login'?'Welcome back':'Create your profile'}</h1><p>Sync your photography workspace across devices.</p><Filters values={['Login','Sign up']} value={mode} onChange={setMode}/><form className="form" onSubmit={submit}>
 {mode==='Sign up'&&<label>Full name<input required value={name} onChange={e=>setName(e.target.value)}/></label>}
 <label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" required minLength={10} value={password} onChange={e=>setPassword(e.target.value)}/></label>{mode==='Sign up'&&<label>Confirm password<input type="password" required value={confirmPassword} onChange={e=>setConfirm(e.target.value)}/></label>}<button disabled={busy} className="primary"><LogIn size={17}/> {mode}</button><small>Use 10 or more characters, up to 72 bytes.</small><Link to="/">Continue as Guest</Link><small></small></form></div></div>;
}
