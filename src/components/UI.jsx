import React,{useEffect,useRef,useState} from 'react';
import {X,ArrowRight,Heart,ImageOff,Search,UserRound} from 'lucide-react';
import {image} from '../data/demo';
import {avatarImage} from '../data/avatars';
import {useApp} from '../context/AppContext';
export function Photo({photo,src,alt='',className='',...props}){
 const url=src||image(photo||'mountains');
 return <img src={url} alt={alt} className={className} onError={e=>{if(!e.currentTarget.dataset.failed){e.currentTarget.dataset.failed='1';e.currentTarget.src=image('mountains');}}} {...props}/>;
}
export function ProfileAvatar({src,avatarId,name='',className='',...props}){
 const [failed,setFailed]=useState(false);
 const uploaded=typeof src==='string'?src.trim():'';
 const valid=uploaded&&(uploaded.startsWith('data:image/')||uploaded.startsWith('/')||/^https?:\/\//i.test(uploaded));
 const selectedAvatar=avatarImage(avatarId);
 const imageSrc=valid?uploaded:selectedAvatar;
 useEffect(()=>setFailed(false),[imageSrc]);
 const initials=typeof name==='string'?name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(part=>Array.from(part)[0]?.toLocaleUpperCase()).join(''):'';
 return <span className={'profile-avatar '+className} role="img" aria-label={name?`${name} profile picture`:'Default profile avatar'} {...props}>
  {imageSrc&&!failed?<img src={imageSrc} alt="" onError={()=>setFailed(true)}/>:initials?<span aria-hidden="true">{initials}</span>:<UserRound size="42%" strokeWidth={1.8} aria-hidden="true"/>}
 </span>;
}
export function Modal({title,children,wide=false}){
 const {setModal}=useApp(); const ref=useRef(null);
 useEffect(()=>{
  const prev=document.activeElement; const handler=e=>{if(e.key==='Escape')setModal(null); if(e.key==='Tab'&&ref.current){const els=[...ref.current.querySelectorAll('button,input,select,textarea,a[href]')].filter(el=>!el.disabled);if(!els.length)return; if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0].focus();}}};
  document.addEventListener('keydown',handler); ref.current?.focus(); const old=document.body.style.overflow; document.body.style.overflow='hidden';
  return ()=>{document.removeEventListener('keydown',handler);document.body.style.overflow=old;prev?.focus?.();};
 },[]);
 return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null);}}><section ref={ref} tabIndex={-1} className={'modal '+(wide?'wide':'')} role="dialog" aria-modal="true" aria-label={title}><header className="modal-head"><h2>{title}</h2><button className="icon-btn" aria-label="Close dialog" onClick={()=>setModal(null)}><X size={20}/></button></header>{children}</section></div>;
}
export function SectionTitle({icon:Icon,title,action,actionLabel='View All'}){
 return <div className="section-title"><h2>{Icon&&<Icon size={20}/>} {title}</h2>{action&&<button className="text-action" onClick={action}>{actionLabel} <ArrowRight size={15}/></button>}</div>;
}
export function HeartButton({active,onClick,label='Favourite'}){
 return <button className={'heart-btn '+(active?'active':'')} aria-label={active?'Remove '+label:'Save '+label} onClick={e=>{e.stopPropagation();onClick();}}><Heart size={19} fill={active?'currentColor':'none'}/></button>;
}
export function Empty({title='Nothing here yet',children}){return <div className="empty"><ImageOff size={28}/><h3>{title}</h3>{children}</div>;}
export function Filters({values,value,onChange}){return <div className="filters">{values.map(v=><button key={v} className={v===value?'selected':''} onClick={()=>onChange(v)}>{v}</button>)}</div>;}
export function SearchField({value,onChange,placeholder='Search...'}){return <label className="search-field"><Search size={18}/><input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>;}
export function formatDate(date){return new Date(date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
export function relative(time){const h=Math.floor((Date.now()-time)/3600000);return h<1?'Just now':h<24?h+' hour'+(h===1?'':'s')+' ago':Math.floor(h/24)+' day'+(h<48?'':'s')+' ago';}
