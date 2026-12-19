import React,{useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Plus,Pencil,Upload,Camera,MapPin,Heart,Lightbulb,CalendarDays} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {locations,poses,ideas} from '../data/demo';
import {Photo,ProfileAvatar,Filters,Empty,SectionTitle} from '../components/UI';
import {GalleryGrid,PlanCard,LocationCard,PoseCard,IdeaCard} from '../components/Cards';
import {PageHeading} from './Discovery';
export function Planner(){
 const {data,setModal}=useApp();const [filter,setFilter]=useState('All');
 const plans=data.plans.filter(p=>filter==='All'||(filter==='Complete'?p.complete:!p.complete)).sort((a,b)=>a.date.localeCompare(b.date));
 return <div className="page"><PageHeading eyebrow="Shoot workspace" title="Photo Planner" description="Organize your next session, from destination to final checklist." action={<button className="primary" onClick={()=>setModal({type:'plan'})}><Plus size={18}/> Plan a shoot</button>}/>
 <Filters values={['All','Upcoming','Complete']} value={filter} onChange={setFilter}/>{plans.length?<div className="plans-grid">{plans.map(plan=><PlanCard key={plan.id} plan={plan}/>)}</div>:<Empty title="No shoot plans"><button className="primary" onClick={()=>setModal({type:'plan'})}>Create a plan</button></Empty>}</div>;
}
const tabs=['Overview','My Gallery','Saved Locations','Favourite Poses','My Shoot Plans','Saved Inspiration'];
export function Profile(){
 const {data,setModal,update}=useApp();const [params,setParams]=useSearchParams();const tab=tabs.includes(params.get('tab'))?params.get('tab'):'Overview';
 const [collection,setCollection]=useState('All');
 const collections=[...new Set([...data.collections,...data.gallery.map(p=>p.collection).filter(Boolean)])];
 const stats=[['Photos',data.gallery.length,Camera],['Saved Locations',data.savedLocations.length,MapPin],['Favourite Poses',data.favoritePoses.length,Heart],['Photo Ideas',data.savedIdeas.length,Lightbulb],['Shoot Plans',data.plans.length,CalendarDays]];
 return <div className="page"><div className="profile-header"><button type="button" className="profile-avatar-trigger" aria-label="Manage profile picture" onClick={()=>setModal({type:'profile'})}><ProfileAvatar src={data.profile.avatar} avatarId={data.profile.avatarId} name={data.profile.name}/></button><div><div className="eyebrow">@{data.profile.username}</div><h1>{data.profile.name}</h1><p>{data.profile.title} · {data.profile.location}</p><p>{data.profile.bio}</p></div><button className="secondary profile-edit-button" onClick={()=>setModal({type:'profile'})}><Pencil size={16}/> Edit profile</button></div>
 <div className="profile-stats">{stats.map(([label,n,Icon])=><div key={label}><Icon size={21}/><strong>{n}</strong><span>{label}</span></div>)}</div>
 <Filters values={tabs} value={tab} onChange={v=>{setParams({tab:v});setCollection('All');}}/>
 {tab==='Overview'&&<><section className="panel"><SectionTitle title="Photography interests" action={()=>setModal({type:'interests'})} actionLabel="Edit"/><div className="interest-chips">{data.profile.interests.map(i=><span key={i}>{i}</span>)}</div></section>
 <section className="panel"><SectionTitle title="Photo collections"/><button className="secondary" onClick={()=>setModal({type:'collection',name:''})}>New collection</button>{collections.length?collections.map(name=><div className="collection-line" key={name}><button className="text-action" onClick={()=>{setCollection(name);setParams({tab:'My Gallery'});}}>{name} · {data.gallery.filter(p=>p.collection===name).length} photos</button><button className="secondary" onClick={()=>setModal({type:'collection',name})}><Pencil size={14}/> Rename</button><button className="danger" onClick={()=>setModal({type:'confirm',title:'Delete collection?',message:'Photos stay in your gallery.',action:()=>update(d=>({...d,collections:d.collections.filter(c=>c!==name),gallery:d.gallery.map(p=>p.collection===name?{...p,collection:''}:p)}))})}>Delete</button></div>):<Empty title="No collections yet"/>}</section>
 <section className="panel"><SectionTitle title="Photography history"/><div className="history-list">{data.activity.map(a=><p key={a.id}><strong>{a.text}</strong> · {a.detail}</p>)}</div></section></>}
 {tab==='My Gallery'&&<><div className="page-tools"><Filters values={['All',...new Set([...data.collections,...data.gallery.map(p=>p.collection).filter(Boolean)])]} value={collection} onChange={setCollection}/><button className="primary" onClick={()=>setModal({type:'upload'})}><Upload size={16}/> Upload photo</button></div>{data.gallery.length?<GalleryGrid items={data.gallery.filter(p=>collection==='All'||p.collection===collection)}/>:<Empty title="Your gallery is empty"><p>Upload a photo to begin.</p></Empty>}</>}
 {tab==='Saved Locations'&&<div className="media-grid">{locations.filter(l=>data.savedLocations.includes(l.id)).map(item=><LocationCard key={item.id} item={item}/>)}{!data.savedLocations.length&&<Empty title="No saved locations"/>}</div>}
 {tab==='Favourite Poses'&&<div className="media-grid">{poses.filter(l=>data.favoritePoses.includes(l.id)).map(item=><PoseCard key={item.id} item={item}/>)}{!data.favoritePoses.length&&<Empty title="No favourite poses"/>}</div>}
 {tab==='My Shoot Plans'&&<><button className="primary" onClick={()=>setModal({type:'plan'})}><Plus size={16}/> Plan a shoot</button><div className="plans-grid">{data.plans.map(plan=><PlanCard key={plan.id} plan={plan}/>)}</div>{!data.plans.length&&<Empty title="No shoot plans"/>}</>}
 {tab==='Saved Inspiration'&&<div className="media-grid">{ideas.filter(l=>data.savedIdeas.includes(l.id)).map(item=><IdeaCard key={item.id} item={item}/>)}{!data.savedIdeas.length&&<Empty title="No saved inspiration"/>}</div>}
 </div>;
}
