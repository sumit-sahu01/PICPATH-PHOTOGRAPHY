import React from 'react';
import {useNavigate} from 'react-router-dom';
import {MapPin,ChevronDown,Image as ImageIcon,Lightbulb,CalendarDays,Heart,ArrowRight,Bookmark,UsersRound,GraduationCap,Camera,Star,Mountain,UserRound,Plane,Trees,Building2,Signpost,Flame,ScanFace,History,Pencil,Images,LocateFixed,CloudMoon,PawPrint} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {locations,poses,ideas} from '../data/demo';
import {Photo,ProfileAvatar,SectionTitle,HeartButton,relative} from '../components/UI';
import {GalleryGrid,PlanCard} from '../components/Cards';
const interestIcons={'Landscape':Mountain,'Portrait':UserRound,'Travel':Plane,'Nature':Trees,'Architecture':Building2,'Street Photography':Signpost,'Wildlife':PawPrint,'Night Photography':CloudMoon};
export function Dashboard(){
 const {data,update,setModal,toggle}=useApp();const navigate=useNavigate();
 const stats=[['Saved Locations',data.savedLocations.length,ImageIcon,'lavender','/saved'],['Photo Ideas',data.savedIdeas.length,Lightbulb,'peach','/inspiration'],['Shoot Plans',data.plans.length,CalendarDays,'blue','/planner'],['Favourite Poses',data.favoritePoses.length,Heart,'pink','/poses']];
 const collections=[['Manali','Locations','mountains',MapPin,'locations','/saved'],['Silhouette Pose','Poses','sunset-hiker',UsersRound,'poses','/poses'],['Heritage Vibes','Inspiration','heritage',ImageIcon,'inspiration','/inspiration'],['Camera Settings','Guides','field-camera',GraduationCap,'guides','/guide']];
 const collectionCounts={locations:data.savedLocations.length,poses:data.favoritePoses.length,inspiration:data.savedIdeas.length,guides:12};
 const next=data.plans.filter(p=>!p.complete).sort((a,b)=>a.date.localeCompare(b.date))[0];
 return <div className="dashboard">
  <div className="welcome-row">
   <section className="welcome-banner"><div className="welcome-content"><h1>Good evening, {data.profile.name.split(' ')[0]}! <span>👋</span></h1><p>Continue your photography journey and<br className="desktop-break"/> discover something new today.</p>
    <label className="location-select"><MapPin size={20} fill="#F59E0B" color="#F59E0B"/><span>Your Location:</span><select aria-label="Your location" value={data.profile.location} onChange={e=>update({profile:{...data.profile,location:e.target.value}})}>{[...new Set([data.profile.location,'Jaipur','Manali','Mumbai','Delhi','Udaipur','Goa'])].map(l=><option key={l}>{l}</option>)}</select><ChevronDown size={15}/></label>
   </div></section>
   <section className="profile-summary"><div className="profile-top"><button type="button" className="profile-avatar-trigger" aria-label="Manage profile picture" onClick={()=>setModal({type:'profile'})}><ProfileAvatar src={data.profile.avatar} avatarId={data.profile.avatarId} name={data.profile.name}/></button><div><h2>{data.profile.name}</h2><p>{data.profile.title}</p></div><button className="icon-btn edit-profile" aria-label="Edit profile" onClick={()=>setModal({type:'profile'})}><Pencil size={17}/></button></div>
   <div className="profile-numbers"><button onClick={()=>navigate('/profile?tab=My%20Gallery')}><Camera size={21}/><strong>{data.gallery.length}</strong><small>Photos</small></button><button onClick={()=>navigate('/saved')}><MapPin size={21} color="#F59E0B"/><strong>{data.savedLocations.length}</strong><small>Saved Spots</small></button><button onClick={()=>navigate('/inspiration')}><Star size={21} color="#F59E0B" fill="#F59E0B"/><strong>{data.savedIdeas.length}</strong><small>Ideas</small></button></div><p className="bio">{data.profile.bio}</p></section>
  </div>
  <div className="stats-row">{stats.map(([label,count,Icon,color,path])=><button key={label} className={'stat-card '+color} onClick={()=>navigate(path)}><Icon className="stat-icon" size={29} fill={label==='Favourite Poses'?'currentColor':'none'}/><span><strong>{count}</strong><small>{label}</small></span><ArrowRight size={17}/></button>)}</div>
  <div className="dashboard-columns"><div className="dashboard-primary">
   <section className="panel collections-panel"><SectionTitle icon={Bookmark} title="My Saved Collections" action={()=>navigate('/profile')}/><div className="collections-grid">{collections.map(([name,type,photo,Icon,id,path])=><article className="collection-card" key={id}><button className="collection-cover" onClick={()=>navigate(path)}><Photo photo={photo} alt=""/><span><Icon size={17}/> {type}</span><small>{collectionCounts[id]} items</small></button><div className="collection-footer"><button onClick={()=>navigate(path)}>{name}</button><HeartButton active={data.favorites.includes(id)} onClick={()=>toggle('favorites',id,name,photo)} label="collection"/></div></article>)}</div></section>
   <div className="dashboard-lower"><section className="panel gallery-panel"><SectionTitle icon={ImageIcon} title="My Photography Gallery" action={()=>navigate('/profile?tab=My%20Gallery')}/><GalleryGrid items={data.gallery.slice(0,8)} compact/></section>
   <section className="panel upcoming-panel"><SectionTitle icon={CalendarDays} title="Upcoming Shoot Plans" action={()=>navigate('/planner')}/>{next?<PlanCard plan={next} compact/>:<button className="primary" onClick={()=>setModal({type:'plan'})}>Plan a shoot</button>}</section></div>
  </div><aside className="dashboard-aside">
   <section className="panel interests-panel"><SectionTitle icon={Star} title="My Interests" action={()=>setModal({type:'interests'})} actionLabel="Edit"/><div className="interest-chips">{!data.profile.interests.length&&<p>Choose your photography interests.</p>}{data.profile.interests.map(i=>{const Icon=interestIcons[i]||Star;return <span key={i}><Icon size={16}/> {i==='Street Photography'?'Street':i}</span>;})}</div></section>
   <section className="panel quick-panel"><SectionTitle icon={Flame} title="Quick Access"/><div className="quick-grid">{[['Plan a Shoot',CalendarDays,()=>setModal({type:'plan'})],['Get Pose Ideas',ScanFace,()=>navigate('/poses')],['Camera Tips',Camera,()=>navigate('/guide')],['Explore Nearby',MapPin,()=>navigate('/explore?nearby=1')]].map(([name,Icon,fn])=><button key={name} onClick={fn}><Icon size={19}/> {name}</button>)}</div></section>
   <section className="panel activity-panel"><SectionTitle icon={History} title="Recent Activity"/><div className="activity-list">{!data.activity.length&&<p>Save a favourite or plan a shoot to see it here.</p>}{data.activity.slice(0,4).map(a=><div className="activity" key={a.id}><Photo src={data.gallery.find(p=>p.id===a.photo)?.src} photo={a.text==='Uploaded a photograph'?'mountains':a.photo}/><div><strong>{a.text}</strong><span>{a.detail}</span></div><small>{relative(a.time)}</small></div>)}</div></section>
  </aside></div>
 </div>;
}
