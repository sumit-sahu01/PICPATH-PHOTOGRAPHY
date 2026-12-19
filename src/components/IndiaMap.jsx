import React,{useEffect} from 'react';
import {MapContainer,useMap} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.markercluster';
import {locations} from '../data/locations';

const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function MapRuntime({items,selectedId,onSelect,mapRef,markerRef,onOpenDetails}){
 const map=useMap();
 const clusterRef=React.useRef(null);
 useEffect(()=>{
  mapRef.current=map;
  map.setView([22.7,81.2],5);
  return ()=>{mapRef.current=null;};
 },[map]);
 useEffect(()=>{
  const group=L.markerClusterGroup({
   showCoverageOnHover:false,spiderfyOnMaxZoom:true,removeOutsideVisibleBounds:true,
   maxClusterRadius:38,disableClusteringAtZoom:9,
   iconCreateFunction(cluster){
    const count=cluster.getChildCount();
    return L.divIcon({className:'picpath-cluster-wrap',html:'<span class="picpath-cluster">'+count+'</span>',iconSize:[42,42]});
   }
  });
  markerRef.current=new Map();
  for(const item of items){
   const icon=L.divIcon({className:'picpath-marker-wrap',html:'<span class="picpath-marker"></span>',iconSize:[25,34],iconAnchor:[12,32],popupAnchor:[0,-29]});
   const marker=L.marker(item.coordinates,{icon,title:item.name,keyboard:true,alt:item.name});
   const popup='<article class="map-popup"><img src="'+escapeHtml(item.image)+'" alt=""><div><strong>'+escapeHtml(item.name)+'</strong><span>'+escapeHtml(item.city)+' · '+escapeHtml(item.state)+'</span><span>India · '+escapeHtml(item.category)+'</span><small>'+escapeHtml(item.description)+'</small><small>Best light: '+escapeHtml(item.bestPhotographyTime)+'</small><button type="button" data-location-id="'+escapeHtml(item.id)+'">View details</button></div></article>';
   marker.bindPopup(popup,{maxWidth:320,minWidth:260,autoPanPadding:[30,30]});
   marker.on('click',()=>onSelect(item.id));
   group.addLayer(marker);
   markerRef.current.set(item.id,marker);
  }
  map.addLayer(group);
  clusterRef.current=group;
  const container=map.getContainer();
  const openDetails=e=>{const button=e.target.closest('[data-location-id]');if(button)onOpenDetails(button.dataset.locationId);};
  container.addEventListener('click',openDetails);
  return ()=>{container.removeEventListener('click',openDetails);map.removeLayer(group);markerRef.current?.clear();clusterRef.current=null;};
 },[map,items,onSelect,onOpenDetails,markerRef]);
 useEffect(()=>{
  if(!selectedId)return;
  const marker=markerRef.current?.get(selectedId);
  if(marker){
   let active=true;
   const open=()=>{if(active&&map.hasLayer(marker))marker.openPopup()};
   const reveal=()=>{if(!active)return;map.once('moveend',open);map.flyTo(marker.getLatLng(),Math.max(map.getZoom(),9),{duration:.55});};
   if(items.length===1){map.setView(marker.getLatLng(),9,{animate:false});return;}
   if(clusterRef.current)clusterRef.current.zoomToShowLayer(marker,reveal);else reveal();
   return ()=>{active=false;map.off('moveend',open);map.stop()};
  }
 },[selectedId,map,markerRef,items.length]);
 return null;
}
export function IndiaMap({items=locations,selectedId,onSelect,onOpenDetails,mapRef,markerRef}){
 const stableSelect=React.useCallback(id=>onSelect(id),[onSelect]);
 const stableDetails=React.useCallback(id=>onOpenDetails(id),[onOpenDetails]);
 return <div className="india-map" aria-label="Interactive map of India and Indian photography destinations">
  <MapContainer center={[22.7,81.2]} zoom={5} zoomAnimation={false} minZoom={4} maxZoom={17} scrollWheelZoom zoomControl preferCanvas
   maxBounds={[[4,65],[39,101]]} maxBoundsViscosity={.7} attributionControl>
   <MapRuntime items={items} selectedId={selectedId} onSelect={stableSelect} onOpenDetails={stableDetails} mapRef={mapRef} markerRef={markerRef}/>
   <TileLayerWithAttribution/>
  </MapContainer>
  <div className="map-attribution-extra"><span>Photo destinations across India</span><a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">Report a map issue</a></div>
 </div>;
}
function TileLayerWithAttribution(){
 const map=useMap();
 useEffect(()=>{
  const layer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',maxZoom:19,updateWhenIdle:true,keepBuffer:3});
  layer.addTo(map);
  return ()=>{map.removeLayer(layer);};
 },[map]);
 return null;
}
