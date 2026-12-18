import React,{useEffect,useRef,useState} from 'react';
import {initialState} from '../data/demo';
import {AppContext as Context} from './store';
export {useApp} from './store';
const KEY='picpath-demo-india-v1';
function loadState(){
 const seed=initialState();
 try{
  const stored=JSON.parse(localStorage.getItem(KEY));
  return stored?{...seed,...stored,profile:{...seed.profile,...(stored.profile||{})}}:seed;
 }catch{return seed;}
}
export function AppProvider({children}){
 const [data,setData]=useState(loadState);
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
  if(!file||typeof file.type!=='string'||!file.type.startsWith('image/')) return reject(new Error('Choose a valid image file.'));
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error('Could not read image.'));
  reader.onload=()=>{
   const img=new Image();
   img.onerror=()=>reject(new Error('Could not open image.'));
   img.onload=()=>{
    if(!img.naturalWidth||!img.naturalHeight)return reject(new Error('Could not open image.'));
    const scale=Math.min(1,1200/Math.max(img.width,img.height));
    const canvas=document.createElement('canvas'); canvas.width=Math.max(1,Math.round(img.width*scale)); canvas.height=Math.max(1,Math.round(img.height*scale));
    const context=canvas.getContext('2d');if(!context)return reject(new Error('Could not process this image.'));
    context.drawImage(img,0,0,canvas.width,canvas.height);
    resolve(canvas.toDataURL('image/jpeg',0.75));
   }; if(typeof reader.result!=='string')return reject(new Error('Could not read image.'));img.src=reader.result;
  }; reader.readAsDataURL(file);
 });
}
