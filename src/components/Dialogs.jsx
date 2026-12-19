import React,{Suspense,lazy,useRef,useState} from 'react';
import {Camera,MapPin,Clock,Sun,Upload,Plus,Trash2,Check} from 'lucide-react';
import {useApp,readPhoto} from '../context/AppContext';
import {locations,poses,ideas,interests,categories,image} from '../data/demo';
import {avatars,avatarCategories} from '../data/avatars';
import {states,citiesByState} from '../data/locations';
const IndiaMap=lazy(()=>import('./IndiaMap').then(m=>({default:m.IndiaMap})));
import {Modal,Photo,ProfileAvatar,HeartButton,formatDate} from './UI';

function ProfileForm({draft}){
 const {data,update,setModal,notify}=useApp(); const [form,setForm]=useState(()=>({...data.profile,...draft})),[error,setError]=useState('');
 const field=(key,value)=>setForm(f=>({...f,[key]:value}));
 async function upload(e){const file=e.target.files?.[0];if(!file)return;try{const src=await readPhoto(file);field('avatar',src);field('avatarId','');setError('');notify('Save profile to apply your photo');}catch(err){setError(err.message||'Could not read image.');}finally{e.target.value='';}}
 const hasImage=Boolean((typeof form.avatar==='string'&&form.avatar.trim())||form.avatarId);
 return <Modal title="Edit profile"><form onSubmit={e=>{e.preventDefault();if(!form.name.trim()||!form.location.trim())return setError('Name and location are required.');update({profile:form});setModal(null);notify('Profile updated');}} className="form">
  <div className="profile-picture-row"><ProfileAvatar src={form.avatar} avatarId={form.avatarId} name={form.name}/><div className="profile-picture-actions">
   <label className="secondary profile-picture-upload"><Upload size={16}/>{hasImage?'Change Photo':'Upload Photo'}<input type="file" accept="image/*" onChange={upload}/></label>
   <button type="button" className="secondary profile-picture-action" onClick={()=>setModal({type:'avatar-picker',draft:form})}>Choose Avatar</button>
   {hasImage&&<button type="button" className="danger profile-picture-remove" onClick={()=>setModal({type:'remove-profile-picture-confirm',draft:form})}><Trash2 size={16}/> Remove Photo</button>}
  </div></div>
  <label>Full name<input required value={form.name} onChange={e=>field('name',e.target.value)}/></label>
  <label>Username<input required value={form.username} onChange={e=>field('username',e.target.value)}/></label>
  <label>Photography title<input required value={form.title} onChange={e=>field('title',e.target.value)}/></label>
  <label>Location<input required value={form.location} onChange={e=>field('location',e.target.value)}/></label>
  <label>Bio<textarea value={form.bio} onChange={e=>field('bio',e.target.value)}/></label>
  {error&&<p className="error">{error}</p>}<button className="primary">Save profile</button>
 </form></Modal>;
}
function AvatarPicker({draft}){
 const {data,update,setModal,notify}=useApp();
 const [category,setCategory]=useState('All');
 const [selected,setSelected]=useState(data.profile.avatarId||'');
 const filtered=category==='All'?avatars:avatars.filter(avatar=>avatar.category===category);
 const preview=avatars.find(avatar=>avatar.id===selected);
 return <Modal title="Choose an avatar" wide><div className="avatar-picker">
  <div className="avatar-preview"><ProfileAvatar src={selected?'':(draft?.avatar||data.profile.avatar)} avatarId={selected||draft?.avatarId||data.profile.avatarId} name={draft?.name||data.profile.name}/><div><strong>{preview?.name||'Preview'}</strong><span>{preview?.category||'Select an avatar to preview'}</span></div></div>
  <div className="avatar-categories" aria-label="Avatar categories">{avatarCategories.map(name=><button type="button" key={name} className={category===name?'selected':''} onClick={()=>setCategory(name)}>{name}</button>)}</div>
  <div className="avatar-grid">{filtered.map(avatar=><button type="button" key={avatar.id} className={'avatar-option '+(selected===avatar.id?'selected':'')} aria-pressed={selected===avatar.id} aria-label={`Select ${avatar.name}, ${avatar.category}`} onClick={()=>setSelected(avatar.id)}><ProfileAvatar avatarId={avatar.id} name={avatar.name}/><span>{avatar.name}</span></button>)}</div>
  <div className="avatar-picker-actions"><button type="button" className="secondary" onClick={()=>setModal({type:'profile',draft})}>Cancel</button><button type="button" className="primary" disabled={!selected} onClick={()=>{update(d=>({...d,profile:{...d.profile,avatar:'',avatarId:selected}}));setModal({type:'profile',draft:{...draft,avatar:'',avatarId:selected}});notify('Avatar updated');}}>Apply Avatar</button></div>
 </div></Modal>;
}
function InterestsForm(){
 const {data,update,setModal,notify}=useApp();const [selected,setSelected]=useState(data.profile.interests);
 return <Modal title="Edit interests"><div className="form"><p>Choose the photography topics you enjoy.</p><div className="filters wrap">{interests.map(x=><button key={x} className={selected.includes(x)?'selected':''} onClick={()=>setSelected(s=>s.includes(x)?s.filter(i=>i!==x):[...s,x])}>{x}</button>)}</div><button className="primary" onClick={()=>{update({profile:{...data.profile,interests:selected}});setModal(null);notify('Interests updated');}}>Save interests</button></div></Modal>;
}
function PlanForm({item}){
 const {data,update,setModal,notify,log}=useApp();
 const editing=Boolean(item?.id);
 const initialDestination=locations.find(l=>l.id===item?.destinationId||l.name===item?.destination);
 const inferredCategory=loc=>loc?.type?.includes('Beach')?'Travel':loc?.type?.includes('Forest')?'Nature':loc?.type?.includes('Historic')||loc?.type?.includes('Temple')||loc?.type?.includes('palace')?'Architecture':loc?.type?.includes('City')?'Street':loc?.type?.includes('Tourist')?'Travel':'Landscape';
 const [form,setForm]=useState(item?{...item,category:categories.includes(item.category)?item.category:inferredCategory(initialDestination),destinationId:initialDestination?.id||'',state:item.state||initialDestination?.state||'',city:item.city||initialDestination?.city||''}:{name:'',destination:'',destinationId:'',state:'All India',city:'',date:'',category:'Landscape',notes:'',checklist:[],complete:false});
 const mapRef=useRef(null),markerRef=useRef(new Map()),selectedDestination=locations.find(l=>l.id===form.destinationId);
 const [task,setTask]=useState(''); const field=(key,value)=>setForm(f=>({...f,[key]:value}));
 function addTask(){if(task.trim()){field('checklist',[...form.checklist,{text:task.trim(),done:false}]);setTask('');}}
 function save(e){e.preventDefault(); const loc=locations.find(l=>l.id===form.destinationId);if(!loc)return;const plan={...form,name:form.name.trim(),destination:loc.name,destinationId:loc.id,city:loc.city,state:loc.state,country:'India',category:form.category,id:item?.id||crypto.randomUUID(),photo:loc.photo,checklist:task.trim()?[...form.checklist,{text:task.trim(),done:false}]:form.checklist};
  update(d=>({...d,plans:editing?d.plans.map(p=>p.id===item.id?plan:p):[plan,...d.plans]}));if(!editing)log('Created a shoot plan',plan.name,plan.photo);setModal(null);notify(editing?'Plan updated':'Shoot plan created');}
 return <Modal title={editing?'Edit shoot plan':'Plan a shoot'}><form className="form" onSubmit={save}>
  <label>Shoot title<input required value={form.name} onChange={e=>field('name',e.target.value)} placeholder="e.g. Jaipur sunrise"/></label>
  <div className="form-row"><label>State<select value={form.state||'All India'} onChange={e=>{field('state',e.target.value);field('city','');field('destinationId','');field('destination','');}}><option>All India</option>{states.map(s=><option key={s}>{s}</option>)}</select></label><label>City<select value={form.city||''} onChange={e=>{field('city',e.target.value);field('destinationId','');field('destination','');}}><option value="">All cities</option>{citiesByState(form.state||'All India').map(c=><option key={c}>{c}</option>)}</select></label></div>
  <label>Destination<select required value={form.destinationId||''} onChange={e=>{const loc=locations.find(l=>l.id===e.target.value);field('destinationId',e.target.value);field('destination',loc?.name||'');field('city',loc?.city||'');field('state',loc?.state||'');}}><option value="">Select an Indian destination</option>{locations.filter(l=>(!form.state||form.state==='All India'||l.state===form.state)&&(!form.city||l.city===form.city)).map(l=><option key={l.id} value={l.id}>{l.name} · {l.city}, {l.state}</option>)}</select></label>
  {selectedDestination&&<div className="planner-map-wrap"><strong>Map position · {selectedDestination.name}</strong><div className="planner-map"><Suspense fallback={<div className="map-loading">Loading map…</div>}><IndiaMap items={[selectedDestination]} selectedId={selectedDestination.id} onSelect={()=>{}} onOpenDetails={()=>{}} mapRef={mapRef} markerRef={markerRef}/></Suspense></div></div>}
  <div className="form-row"><label>Date<input required type="date" value={form.date} onChange={e=>field('date',e.target.value)}/></label><label>Category<select value={form.category} onChange={e=>field('category',e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>
  <label>Notes<textarea value={form.notes} onChange={e=>field('notes',e.target.value)} placeholder="Add shoot notes"/></label>
  <label>Checklist</label><div className="inline-form"><input value={task} onChange={e=>setTask(e.target.value)} placeholder="Add a checklist item" onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addTask();}}}/><button type="button" className="secondary" onClick={addTask}><Plus size={16}/> Add</button></div>
  {form.checklist.map((t,i)=><div className="task-edit" key={i}><span>{t.text}</span><button type="button" className="icon-btn" aria-label="Remove task" onClick={()=>field('checklist',form.checklist.filter((_,j)=>i!==j))}><Trash2 size={16}/></button></div>)}
  <button className="primary">{editing?'Save changes':'Create plan'}</button>
 </form></Modal>;
}
function LocationDetail({item}){
 const {data,toggle,setModal}=useApp();
 return <Modal title={item.name} wide><Photo photo={item.photo} className="detail-image"/><div className="detail-body"><div className="eyebrow"><MapPin size={15}/> {item.city}, {item.state}, India · {item.type}</div><p>{item.description}</p><div className="detail-facts"><span><Sun size={17}/> Best light: {item.bestPhotographyTime}</span><span><Camera size={17}/> {item.category}</span><span>Recommended poses: {item.recommendedPoses?.join(', ')}</span></div><div className="button-row"><button className="primary" onClick={()=>toggle('savedLocations',item.id,item.name,item.photo)}>{data.savedLocations.includes(item.id)?'Remove saved location':'Save location'}</button><button className="secondary" onClick={()=>setModal({type:'plan',item:{name:'',destination:item.name,destinationId:item.id,city:item.city,state:item.state,country:'India',photo:item.photo,date:'',category:item.category,notes:'',checklist:[],complete:false}})}>Plan a shoot</button></div></div></Modal>;
}
function PoseDetail({item}){
 const {data,toggle,log}=useApp();
 React.useEffect(()=>{log('Viewed pose guide',item.name,item.photo);},[]);
 const guide=poseInstructions(item);
 return <Modal title={item.name} wide><Photo photo={item.photo} className="detail-image"/><div className="detail-body"><div className="eyebrow">{item.category} · {item.level}</div><p>{item.description}</p>
 <h3>How to pose</h3><ol>{guide.steps.map(s=><li key={s}>{s}</li>)}</ol>
 <div className="detail-facts"><span>Body: {guide.body}</span><span>Hands: {guide.hands}</span><span>Face: {guide.face}</span><span>Camera: {guide.angle}</span><span>Distance: {guide.distance}</span><span>Location: {guide.location}</span><span>Light: {guide.light}</span></div><p>Tip: {guide.tip}</p>
 <button className="primary" onClick={()=>toggle('favoritePoses',item.id,item.name,item.photo)}>{data.favoritePoses.includes(item.id)?'Remove favourite':'Save favourite'}</button></div></Modal>;
}
function poseInstructions(item){
 if(/silhouette/i.test(item.name))return {steps:['Place the subject between the camera and a bright sunset.','Turn the body sideways and separate the arms from the torso.','Look toward the horizon and expose for the sky.'],body:'sideways, with a clear outline',hands:'hold a camera or rest on the knee',face:'toward the horizon',angle:'slightly below the subject',distance:'4–8 metres',location:'an open ridge',light:'sunset or sunrise',tip:'Keep the outline clear of distracting objects.'};
 if(item.category==='Couple')return {steps:['Stand close together with shoulders relaxed.','Link hands or turn gently toward each other.','Look at one another and pause before changing position.'],body:'angled toward each other',hands:'linked or resting lightly on an arm',face:'toward your partner',angle:'eye level',distance:'2–4 metres',location:'a quiet path or open beach',light:'soft golden hour',tip:'Ask the pair to walk slowly for candid frames.'};
 if(item.category==='Group')return {steps:['Arrange the group in a loose cluster at different heights.','Turn the outer people slightly toward the centre.','Invite everyone to talk or laugh, then take several frames.'],body:'close together in a loose arrangement',hands:'relaxed at sides or lightly linked',face:'toward the centre or camera',angle:'eye level',distance:'4–8 metres',location:'an open space with a simple background',light:'open shade',tip:'Check that every face is visible and in focus.'};
 const moving=/walk|wander|explor|journey|stroll|travel|fashion/i.test(item.name);
 const glance=/shoulder|glance|look back|looking away/i.test(item.name);
 return {steps:[moving?'Take a slow step along a clear path.':'Turn the body slightly away from the camera and relax the shoulders.',glance?'Look back over the near shoulder without twisting the neck.':'Shift weight onto one leg and keep the posture natural.','Let the hands relax and turn the face toward the light.','Take several frames while making small changes to the expression.'],body:moving?'upright, mid step':'slightly angled to the camera',hands:'relaxed or lightly holding a prop',face:glance?'over the shoulder':'toward the light',angle:'eye level or slightly below',distance:'2–4 metres',location:item.category==='Travel'?'a landmark or scenic trail':'a simple outdoor setting or window',light:'soft window light or golden hour',tip:'Keep the background uncluttered and focus on the nearest eye.'};
}
function IdeaDetail({item}){
 const {data,toggle}=useApp();return <Modal title={item.name} wide><Photo photo={item.photo} className="detail-image"/><div className="detail-body"><div className="eyebrow">{item.category} inspiration</div><p>{item.description} Try a clean foreground and allow the light to guide the composition.</p><button className="primary" onClick={()=>toggle('savedIdeas',item.id,item.name,item.photo)}>{data.savedIdeas.includes(item.id)?'Remove from saved inspiration':'Save inspiration'}</button></div></Modal>;
}
function PhotoDetail({item}){
 const {data,update,setModal,notify}=useApp(); const [collection,setCollection]=useState(item.collection);
 const src=item.src||image(item.photo);
 return <Modal title={item.name} wide><Photo src={src} className="detail-image"/><div className="detail-body"><label className="form">Collection<input value={collection} onChange={e=>setCollection(e.target.value)} placeholder="Collection name"/></label><div className="button-row">
 <button className="secondary" onClick={()=>{update(d=>({...d,gallery:d.gallery.map(p=>p.id===item.id?{...p,collection:collection.trim(),favorite:!p.favorite}:p)}));notify(item.favorite?'Removed favourite':'Saved favourite');setModal(null);}}>{item.favorite?'Remove favourite':'Favourite photo'}</button>
 <button className="secondary" onClick={()=>{update(d=>({...d,gallery:d.gallery.map(p=>p.id===item.id?{...p,collection:collection.trim()}:p)}));setModal(null);notify('Collection updated');}}>Save collection</button>
 <button className="danger" onClick={()=>setModal({type:'confirm',title:'Delete photograph?',message:'This photo will be removed from your gallery.',action:()=>{update(d=>({...d,gallery:d.gallery.filter(p=>p.id!==item.id)}));notify('Photo deleted');}})}><Trash2 size={16}/> Delete</button></div></div></Modal>;
}
function UploadForm(){
 const {update,setModal,notify,log}=useApp();const [name,setName]=useState(''),[collection,setCollection]=useState('Photography'),[src,setSrc]=useState(''),[error,setError]=useState('');
 return <Modal title="Upload a photograph"><form className="form" onSubmit={e=>{e.preventDefault();if(!src)return setError('Choose a photo first.');if(!name.trim())return setError('Enter a photo name.');const photo={id:crypto.randomUUID(),name:name.trim(),collection:collection.trim()||'Photography',src,favorite:false};update(d=>({...d,gallery:[photo,...d.gallery]}));log('Uploaded a photograph',photo.name,photo.id);setModal(null);notify('Photo uploaded');}}>
 <label>Photo<input type="file" accept="image/*" onChange={async e=>{try{setSrc(await readPhoto(e.target.files[0]));setError('');}catch(err){setError(err.message);}}}/></label>{src&&<Photo src={src} className="upload-preview"/>}
 <label>Photo name<input required value={name} onChange={e=>setName(e.target.value)}/></label><label>Collection<input value={collection} onChange={e=>setCollection(e.target.value)}/></label>{error&&<p className="error">{error}</p>}<button className="primary">Upload photo</button></form></Modal>;
}
function CollectionForm({name}){
 const {data,update,setModal,notify}=useApp();const [value,setValue]=useState(name),[error,setError]=useState('');
 return <Modal title={name?'Rename collection':'New collection'}><form className="form" onSubmit={e=>{e.preventDefault();const next=value.trim();if(!next)return setError('Enter a collection name.');if(next==='All'||next!==name&&(data.collections.includes(next)||data.gallery.some(p=>p.collection===next)))return setError('That collection already exists.');update(d=>({...d,collections:[...d.collections.filter(c=>c!==name),next],gallery:d.gallery.map(p=>name&&p.collection===name?{...p,collection:next}:p)}));setModal(null);notify('Collection saved');}}>
 <label>Collection name<input required value={value} onChange={e=>setValue(e.target.value)}/></label>{error&&<p className="error">{error}</p>}<button className="primary">Save name</button></form></Modal>;
}
export function Dialogs(){
 const {modal,setModal,update,notify}=useApp();if(!modal)return null;
 const {type,item}=modal;
 if(type==='profile')return <ProfileForm draft={modal.draft}/>;
 if(type==='avatar-picker')return <AvatarPicker draft={modal.draft}/>;
 if(type==='remove-profile-picture-confirm')return <Modal title="Remove profile picture?"><div className="detail-body"><p>Are you sure you want to remove your current profile picture or avatar?</p><div className="button-row"><button className="secondary" onClick={()=>setModal({type:'profile',draft:modal.draft})}>Cancel</button><button className="danger" onClick={()=>{update(d=>({...d,profile:{...d.profile,avatar:'',avatarId:''}}));setModal({type:'profile',draft:{...modal.draft,avatar:'',avatarId:''}});notify('Profile picture removed');}}><Trash2 size={16}/> Remove</button></div></div></Modal>;
 if(type==='interests')return <InterestsForm/>;
 if(type==='plan')return <PlanForm key={item?.id||item?.destination||'new'} item={item}/>;
 if(type==='location')return <LocationDetail item={item}/>;
 if(type==='pose')return <PoseDetail item={item}/>;
 if(type==='idea')return <IdeaDetail item={item}/>;
 if(type==='photo')return <PhotoDetail item={item}/>;
 if(type==='upload')return <UploadForm/>;
 if(type==='collection')return <CollectionForm name={modal.name}/>;
 if(type==='angle')return <Modal title={item.name} wide><Photo photo={item.photo} className="detail-image"/><div className="detail-body"><p>{item.description}</p><div className="detail-facts"><span>Best for: {item.type}</span><span>Position: {item.position}</span><span>Use when you want to emphasize the perspective of your subject.</span></div></div></Modal>;
 if(type==='confirm')return <Modal title={modal.title}><div className="detail-body"><p>{modal.message}</p><div className="button-row"><button className="danger" onClick={()=>{modal.action();setModal(null);}}>Confirm</button><button className="secondary" onClick={()=>setModal(null)}>Cancel</button></div></div></Modal>;
 return null;
}
