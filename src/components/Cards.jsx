import React from 'react';
import {useNavigate} from 'react-router-dom';
import {MapPin,CalendarDays,Check,Camera,Image as ImageIcon,UsersRound,GraduationCap,ArrowRight,Trash2,Pencil} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {Photo,HeartButton,formatDate} from './UI';
export function GalleryGrid({items,compact=false}){
 const {setModal}=useApp();
 return <div className={'gallery-grid '+(compact?'compact':'')}>{items.map(p=><button className="gallery-photo" key={p.id} onClick={()=>setModal({type:'photo',item:p})} aria-label={'Preview '+p.name}><Photo src={p.src} photo={p.photo} alt={p.name}/>{!compact&&<span>{p.name}</span>}</button>)}</div>;
}
export function PlanCard({plan,compact=false}){
 const {update,setModal,notify}=useApp();
 function toggleTask(i){update(d=>({...d,plans:d.plans.map(p=>p.id===plan.id?{...p,checklist:p.checklist.map((t,j)=>i===j?{...t,done:!t.done}:t)}:p)}));}
 function complete(){update(d=>({...d,plans:d.plans.map(p=>p.id===plan.id?{...p,complete:!p.complete}:p)}));notify(plan.complete?'Plan reopened':'Shoot completed');}
 function remove(){setModal({type:'confirm',title:'Delete shoot plan?',message:'This plan and its checklist will be removed.',action:()=>{update(d=>({...d,plans:d.plans.filter(p=>p.id!==plan.id)}));notify('Plan deleted');}});}
 return <article className={'plan-card '+(compact?'compact':'')}>
  <div className="plan-intro"><Photo photo={plan.photo} alt=""/><div><div className="plan-heading"><h3>{plan.name}</h3><span className={'status '+(plan.complete?'done':'')}>{plan.complete?'Complete':'Upcoming'}</span></div><p><CalendarDays size={14}/> {formatDate(plan.date)}</p><p><MapPin size={14}/> {plan.destination}</p><p className="location-country">{plan.city&&plan.city!==plan.destination?plan.city+', ':''}{plan.state?plan.state+', ':''}{plan.country||'India'}</p>{!compact&&<p>{plan.category}</p>}</div></div>
  {!compact&&<p className="sample-weather">Sample forecast · {plan.category==='Night'?'19°C, clear':'24°C, partly cloudy'}</p>}
  <div className="checklist">{plan.checklist.map((t,i)=><label key={i}><input type="checkbox" checked={t.done} onChange={()=>toggleTask(i)}/><span>{t.text}</span></label>)}</div>
  {!compact&&<div className="button-row"><button className="secondary" onClick={()=>setModal({type:'plan',item:plan})}><Pencil size={15}/> Edit</button><button className="secondary" onClick={complete}><Check size={15}/> {plan.complete?'Reopen':'Complete'}</button><button className="danger" onClick={remove}><Trash2 size={15}/> Delete</button></div>}
 </article>;
}
export function LocationCard({item}){
 const {data,toggle,exploreLocation}=useApp();const navigate=useNavigate();
 const open=()=>{exploreLocation(item.id);navigate('/locations/'+item.id);};
 return <article className="media-card location-card"><button className="media-image" onClick={open}><Photo photo={item.photo} alt={item.name}/></button><div className="media-body"><div className="card-line"><h3>{item.name}</h3><HeartButton active={data.savedLocations.includes(item.id)} onClick={()=>toggle('savedLocations',item.id,item.name,item.photo)}/></div><p><MapPin size={14}/> {item.city} · {item.state}</p><p className="location-country">{item.country}</p><span className="tag">{item.category}</span><p>{item.description}</p><p className="location-time">Best light: {item.bestPhotographyTime}</p><button className="text-action" onClick={open}>View Details <ArrowRight size={15}/></button></div></article>;
}
export function PoseCard({item}){
 const {data,toggle,setModal}=useApp();return <article className="media-card"><button className="media-image portrait" onClick={()=>setModal({type:'pose',item})}><Photo photo={item.photo} alt={item.name}/></button><div className="media-body"><div className="card-line"><h3>{item.name}</h3><HeartButton active={data.favoritePoses.includes(item.id)} onClick={()=>toggle('favoritePoses',item.id,item.name,item.photo)}/></div><span className="tag">{item.category} · {item.level}</span><p>{item.description}</p><button className="text-action" onClick={()=>setModal({type:'pose',item})}>View details <ArrowRight size={15}/></button></div></article>;
}
export function IdeaCard({item}){
 const {data,toggle,setModal}=useApp();return <article className="media-card"><button className="media-image" onClick={()=>setModal({type:'idea',item})}><Photo photo={item.photo} alt={item.name}/></button><div className="media-body"><div className="card-line"><h3>{item.name}</h3><HeartButton active={data.savedIdeas.includes(item.id)} onClick={()=>toggle('savedIdeas',item.id,item.name,item.photo)}/></div><span className="tag">{item.category}</span><button className="text-action" onClick={()=>setModal({type:'idea',item})}>View inspiration <ArrowRight size={15}/></button></div></article>;
}
