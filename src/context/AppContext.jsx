import React,{useEffect,useRef,useState} from 'react';
import {initialState} from '../data/demo';
import {AppContext as Context} from './store';
export {useApp} from './store';
const KEY='picpath-demo-india-v1';
export function AppProvider({children}){
 const [data,setData]=useState(()=>{
  try { const stored=JSON.parse(localStorage.getItem(KEY)); return stored ? {...initialState(),...stored} : initialState(); } catch {return initialState();}
 });
 const [modal,setModal]=useState(null);
 const [toast,setToast]=useState('');
 const timer=useRef();
 const notify=message=>{setToast(message); clearTimeout(timer.current); timer.current=setTimeout(()=>setToast(''),3000);};
 useEffect(()=>{
  document.documentElement.dataset.theme=data.theme;
  try {localStorage.setItem(KEY,JSON.stringify(data));} catch {setToast('Storage is full. Recent changes may not persist.');}
 },[data]);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const update=fn=>setData(old=>typeof fn==='function'?fn(old):{...old,...fn});
 const log=(text,detail,photo)=>update(d=>({...d,activity:[{id:crypto.randomUUID(),text,detail,photo,time:Date.now()},...d.activity].slice(0,40)}));
 const exploreLocation=id=>update(d=>({...d,recentLocations:[id,...(d.recentLocations||[]).filter(x=>x!==id)].slice(0,8)}));
 const toggle=(key,id,label,photo)=>{
  const adding=!data[key].includes(id);
  update(d=>({...d,[key]:adding?[...d[key],id]:d[key].filter(x=>x!==id)}));
  if(adding&&label) log('Added to favourites',label,photo);
  notify(adding?'Saved to favourites':'Removed from favourites');
 };
 const reset=()=>{setData(initialState());setModal(null);notify('Demo data reset');};
 return <Context.Provider value={{data,update,modal,setModal,notify,log,toggle,reset,exploreLocation}}>{children}{toast&&<div className="toast" role="status">{toast}</div>}</Context.Provider>;
}
export function readPhoto(file){
 return new Promise((resolve,reject)=>{
  if(!file||!file.type.startsWith('image/')) return reject(new Error('Choose an image file.'));
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error('Could not read image.'));
  reader.onload=()=>{
   const img=new Image();
   img.onerror=()=>reject(new Error('Could not open image.'));
   img.onload=()=>{
    const scale=Math.min(1,1200/Math.max(img.width,img.height));
    const canvas=document.createElement('canvas'); canvas.width=img.width*scale; canvas.height=img.height*scale;
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    resolve(canvas.toDataURL('image/jpeg',0.75));
   }; img.src=reader.result;
  }; reader.readAsDataURL(file);
 });
}
