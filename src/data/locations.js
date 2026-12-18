import {destinationRows} from './location-rows';
import {locationPhotos} from './location-photos';

export const photographyCategories = [
  'Mountains & Hills','Beaches','Lakes & Waterfalls','Historical Places',
  'Forts & Palaces','Temples & Heritage','Gardens & Parks','Desert Photography',
  'Hill Stations','Urban Photography','Forests & Wildlife','Famous Tourist Attractions'
];
const typeByCategory={
 'Mountains & Hills':'Mountain viewpoint','Beaches':'Beach','Lakes & Waterfalls':'Lake or waterfall',
 'Historical Places':'Historic site','Forts & Palaces':'Fort or palace','Temples & Heritage':'Temple or heritage site',
 'Gardens & Parks':'Garden or park','Desert Photography':'Desert','Hill Stations':'Hill station',
 'Urban Photography':'City','Forests & Wildlife':'Forest or wildlife area',
 'Famous Tourist Attractions':'Tourist attraction'
};
const cameraSettingsByCategory={
 'Mountains & Hills':'Start at ISO 100, f/8 and 1/125 sec; use a tripod for low light and adjust shutter speed for wind or moving clouds.',
 'Beaches':'Start at ISO 100, f/8 and 1/500 sec to hold wave detail; use a slower shutter on a tripod for smooth water.',
 'Lakes & Waterfalls':'Use ISO 100, f/8 and a tripod; choose a fast shutter to freeze falls or a slower exposure for silky water.',
 'Historical Places':'Try ISO 100, f/8 and a wide lens; bracket exposures in bright courtyards and keep vertical lines straight.',
 'Forts & Palaces':'Use ISO 100, f/8 and a wide lens; expose for bright stone and bracket high contrast interiors.',
 'Temples & Heritage':'Start at ISO 400, f/5.6 and 1/125 sec in dim interiors; follow site rules and avoid flash where prohibited.',
 'Gardens & Parks':'Try ISO 100, f/4 for flower details or f/8 for layered garden scenes; use a faster shutter in wind.',
 'Desert Photography':'Use ISO 100, f/8 and 1/500 sec in bright sand; protect highlights and shield gear from dust.',
 'Hill Stations':'Start at ISO 100, f/8 and 1/125 sec; use a tripod in mist and check focus on distant ridges.',
 'Urban Photography':'Try ISO 400, f/5.6 and 1/250 sec for street scenes; raise shutter speed for traffic and moving people.',
 'Forests & Wildlife':'Use a telephoto lens and at least 1/1000 sec for wildlife; allow Auto ISO and keep a safe distance.',
 'Famous Tourist Attractions':'Start at ISO 100, f/8 and a wide lens; check access rules and bracket bright sky against shaded details.'
};
const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

export const locations=destinationRows.map((row,i)=>{
 // Most generated destination rows omit the image column; attach their curated image by index.
 // Jaipur includes an explicit image key, which is retained for backward compatibility.
 const hasExplicitImage=row.length===14&&locationPhotos.includes(row[6]);
 const [name,city,state,latitude,longitude,category]=row;
 const description=row[hasExplicitImage?7:6],bestPhotographyTime=row[hasExplicitImage?8:7];
 const bestSpots=row[hasExplicitImage?9:8],cameraAngles=row[hasExplicitImage?10:9];
 const recommendedPoses=row[hasExplicitImage?11:10],photographyTips=row[hasExplicitImage?12:11];
 const geoNamesId=row[hasExplicitImage?13:12];
 return {
  id:slug(name)+'-'+slug(state),name,city,state,country:'India',category,
  type:typeByCategory[category],description,image:'/images/'+(hasExplicitImage?row[6]:locationPhotos[i])+'.jpg',photo:hasExplicitImage?row[6]:locationPhotos[i],
  latitude,longitude,coordinates:[latitude,longitude],
  bestPhotographyTime,bestTimeFilter:/sunrise|dawn|early morning/i.test(bestPhotographyTime)?'Sunrise':/sunset|golden hour|late afternoon/i.test(bestPhotographyTime)?'Golden hour':/blue hour/i.test(bestPhotographyTime)?'Blue hour':'Morning',
  sunriseGuidance:'Arrive 30–45 minutes before sunrise to find a clear composition and photograph the changing light.',
  sunsetGuidance:'Plan a safe viewpoint before sunset and stay briefly after the sun drops for softer color.',
  goldenHourGuidance:'Use warm side light to reveal landscape and architectural texture; check the sun direction on site.',
  bestSpots:bestSpots.split(', '),cameraAngles,recommendedPoses:recommendedPoses.split(', '),
  photographyTips,cameraSettings:cameraSettingsByCategory[category]||'Start at ISO 100, f/8 and 1/125 sec, then adjust exposure for the available light and subject movement.',imageUrl:'/images/'+locationPhotos[i]+'.jpg',
  coordinateSource:geoNamesId?'GeoNames gazetteer · ID '+geoNamesId:'Representative destination center · GeoNames gazetteer reference',
  isRepresentative:!geoNamesId
 };
});

export const states=[...new Set(locations.map(x=>x.state))].sort((a,b)=>a.localeCompare(b,'en'));
export const citiesByState=state=>[...new Set(locations.filter(x=>state==='All India'||x.state===state).map(x=>x.city))].sort((a,b)=>a.localeCompare(b,'en'));
export const findLocation=id=>locations.find(x=>x.id===id);
export const relatedLocations=item=>locations.filter(x=>x.id!==item.id&&(x.state===item.state||x.category===item.category)).slice(0,6);

export function verifyLocationData(){
 const ids=new Set();
 return locations.flatMap(x=>{
  const errors=[];
  if(ids.has(x.id))errors.push('Duplicate ID: '+x.id);ids.add(x.id);
  if(x.country!=='India')errors.push('Non-India destination: '+x.name);
  if(!Number.isFinite(x.latitude)||!Number.isFinite(x.longitude)||x.latitude<6||x.latitude>38||x.longitude<68||x.longitude>98)errors.push('Invalid India coordinate: '+x.name);
  if(!photographyCategories.includes(x.category))errors.push('Unknown category: '+x.name);
  if(!x.city||!x.state||!x.bestPhotographyTime||!x.bestSpots.length||!x.cameraAngles||!x.recommendedPoses.length||!x.photographyTips)errors.push('Missing destination detail: '+x.name);
  return errors;
 });
}
