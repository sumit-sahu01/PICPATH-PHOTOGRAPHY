import React,{useMemo,useState,useEffect} from 'react';
import {NavLink,Outlet,useNavigate,useLocation} from 'react-router-dom';
import {House,Sparkles,MapPin,CalendarDays,ScanFace,Camera,Images,Bookmark,UserRound,Settings,Search,Sun,Moon,Bell,Menu,PanelLeftClose,ChevronDown,LogOut,Check,Map,ArrowRight} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {ProfileAvatar,relative} from '../components/UI';
import {locations,poses,ideas} from '../data/demo';
import {motion} from 'framer-motion';
export const navigation=[
 ['Dashboard','/',House],['AI Assistant','/assistant',Sparkles],['Explore Locations','/explore',MapPin],['Photo Planner','/planner',CalendarDays],['Pose Studio','/poses',ScanFace],['Camera Guide','/guide',Camera],['Inspiration Gallery','/inspiration',Images],['Saved Locations','/saved',Bookmark],['My Profile','/profile',UserRound],['Settings','/settings',Settings]
];
export function BrandMark(){return <svg className="brand-mark" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#FFB547"/><g fill="none" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M13 4l13 12M35 4L22 16M46 22L31 19M38 43L30 27M16 46l9-15M3 30l17-3"/><path d="M20 16h9l5 8-5 8H19l-5-8z" fill="#111827"/></g></svg>;}
export function AppLayout(){
 const {registered,authenticate,data,update,setModal,log,exploreLocation}=useApp(); const navigate=useNavigate(); const route=useLocation();
 const [drawer,setDrawer]=useState(false),[collapsed,setCollapsed]=useState(false),[popup,setPopup]=useState(''),[query,setQuery]=useState('');
 useEffect(()=>{setDrawer(false);setPopup('');setQuery('');window.scrollTo(0,0);},[route.pathname]);
 useEffect(()=>{const close=e=>{if(!e.target.closest('.popup-wrap')){setPopup('');setQuery('');}};document.addEventListener('click',close);return()=>document.removeEventListener('click',close);},[]);
 const results=useMemo(()=>{
  if(!query.trim())return [];
  const all=[...navigation.map(([name,path])=>({name,path,kind:'Page'})),...locations.map(x=>({name:x.name,path:'/explore',kind:'Location',item:x})),...poses.map(x=>({name:x.name,path:'/poses',kind:'Pose',item:x})),...ideas.map(x=>({name:x.name,path:'/inspiration',kind:'Inspiration',item:x}))];
  return all.filter(x=>x.name.toLowerCase().includes(query.toLowerCase().trim())).slice(0,8);
 },[query]);
 function selectResult(r){setQuery('');if(r.kind==='Location'){exploreLocation(r.item.id);navigate('/locations/'+r.item.id);}else if(r.item){setModal({type:r.kind==='Pose'?'pose':'idea',item:r.item});}else navigate(r.path);}
 return <div className={'app-shell '+(collapsed?'collapsed':'')}>
  {drawer&&<div className="drawer-shade" onClick={()=>setDrawer(false)}/>}
  <aside className={'sidebar '+(drawer?'open':'')}>
   <div className="brand"><BrandMark/><div className="brand-copy"><strong>PicPath</strong><span>Find Your Spot.<br/>Frame Your Shot.</span></div></div>
   <nav aria-label="Main navigation">{navigation.map(([name,path,Icon])=><NavLink key={path} to={path} onClick={()=>setDrawer(false)} end={path==='/'} title={name} className={({isActive})=>'nav-item '+(isActive?'active':'')}><Icon size={20} strokeWidth={2.1}/><span>{name}</span></NavLink>)}</nav>
   <div className="sidebar-art"><div className="sidebar-quote">Explore · Capture · Remember<br/>Your Photography Journey<br/>with PicPath <span>❤️</span></div></div>
   <button className="collapse-btn" onClick={()=>setCollapsed(!collapsed)} aria-label={collapsed?'Expand sidebar':'Collapse sidebar'}><PanelLeftClose size={19}/><span>Collapse sidebar</span></button>
  </aside>
  <div className="workspace">
   <header className="topbar">
    <button className="menu-btn icon-btn" onClick={()=>setDrawer(true)} aria-label="Open menu"><Menu size={22}/></button>
    <div className="global-search popup-wrap"><Search size={22}/><input aria-label="Global search" placeholder="Search locations, ideas, or anything..." value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')setQuery('');if(e.key==='Enter'&&results[0])selectResult(results[0]);}}/>
     {query.trim()&&<div className="dropdown search-results">{results.length?results.map((r,i)=><button key={i} onClick={()=>selectResult(r)}><span>{r.name}</span><small>{r.kind}</small></button>):<p>No matching results.</p>}</div>}
    </div>
    <div className="top-actions">{!registered&&<div className="guest-links"><NavLink to="/login">Login</NavLink> · <NavLink to="/signup">Signup</NavLink></div>}
     <button className={'theme-switch '+(data.theme==='dark'?'is-dark':'')} onClick={()=>update({theme:data.theme==='dark'?'light':'dark'})} aria-label="Toggle theme"><span>{data.theme==='dark'?<Moon size={16}/>:<Sun size={17}/>}</span><i/></button>
     <div className="popup-wrap"><button className="icon-btn notification" aria-label="Notifications" onClick={()=>setPopup(popup==='notifications'?'':'notifications')}><Bell size={22}/>{data.settings.notifications&&data.plans.some(p=>!p.complete)&&<b>{data.plans.filter(p=>!p.complete).length}</b>}</button>
      {popup==='notifications'&&<div className="dropdown pop-menu"><strong>Notifications</strong><p>{data.settings.notifications?'Your next shoot is ready to plan.':'Notifications are turned off.'}</p><button onClick={()=>{navigate('/planner');setPopup('');}}>Open shoot planner <ArrowRight size={15}/></button><button onClick={()=>{navigate('/settings');setPopup('');}}>Notification settings</button></div>}
     </div>
     <div className="popup-wrap"><button className="avatar-btn" aria-label="Open profile menu" onClick={()=>setPopup(popup==='profile'?'':'profile')}><ProfileAvatar src={data.profile.avatar} avatarId={data.profile.avatarId} name={data.profile.name}/></button>
      {popup==='profile'&&<div className="dropdown pop-menu"><strong>{data.profile.name}</strong><button onClick={()=>{navigate('/profile');setPopup('');}}><UserRound size={16}/> My Profile</button><button onClick={()=>{setModal({type:'profile'});setPopup('');}}>Edit profile · Manage photo</button><button onClick={()=>{setModal({type:'profile'});setPopup('');}}>Choose Avatar</button>{registered&&<button onClick={()=>{authenticate('logout');setPopup('');}}><LogOut size={16}/> Sign out</button>}</div>}
     </div>
    </div>
   </header>
   <main className="main-content"><motion.div key={route.pathname} initial={{opacity:0,y:4}} animate={{opacity:1,y:0}} transition={{duration:.18}}><Outlet/></motion.div></main>
  </div>
 </div>;
}
