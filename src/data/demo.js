export const image = name => '/images/' + name + '.jpg';
export const interests = ['Landscape','Portrait','Travel','Nature','Architecture','Street Photography','Wildlife','Night Photography'];
export const categories = ['Landscape','Portrait','Travel','Nature','Architecture','Street','Night'];
export {locations} from './locations';
import {locations} from './locations';
const poseNames = [
 ['Silhouette Pose','Solo','Male','hiker'],['Over the Shoulder','Solo','Female','woman'],
 ['Walking Portrait','Solo','Female','fashion'],['Classic Headshot','Solo','Male','man'],
 ['Soft Smile','Solo','Female','smile'],['Editorial Portrait','Solo','Female','studio'],
 ['Together at Sunset','Couple','All','couple'],['Close Connection','Couple','All','together'],
 ['Friends in Frame','Group','All','friends'],['Mountain Wanderer','Travel','Male','hero'],
 ['Street Style','Travel','Female','portrait'],['The Candid Look','Solo','Male','avatar'],
 ['Golden Hour Walk','Couple','All','sunset'],['City Explorer','Travel','Male','street'],
 ['Garden Portrait','Solo','Female','woman'],['Seated Portrait','Solo','Male','man'],
 ['Fashion Walk','Solo','Female','fashion'],['Travel Story','Travel','Female','smile'],
 ['Warm Embrace','Couple','All','together'],['Group Laugh','Group','All','friends'],
 ['Window Light','Solo','Female','studio'],['The Side Glance','Solo','Male','avatar'],
 ['Beach Stroll','Travel','Female','portrait'],['The Landmark Frame','Travel','Male','hiker'],
 ['Linked Arms','Couple','All','couple'],['City Crew','Group','All','friends'],
 ['Confident Stance','Solo','Female','fashion'],['Looking Away','Solo','Male','man'],
 ['Café Portrait','Solo','Female','smile'],['Travel Silhouette','Travel','Male','hero'],
 ['Casual Conversation','Group','All','friends'],['Portrait Pair','Couple','All','together'],
 ['Golden Light Portrait','Solo','Female','pose18'],['The Look Back','Solo','Male','pose23'],
 ['Travel Journal','Travel','Female','pose24'],['Mountain Silhouette','Travel','Male','hilltop']
];
const posePhotos=['sunset-hiker','pose02','pose03','pose01','pose05','pose07','pose20','couple-walk','group-travel','hiker','mountain-woman','outdoor-man','beach-couple','autumn-portrait','pose14','pose04','pose08','travel-hiker','street-couple','group-steps','studio','pose06','pose15','field-portrait','pose09','group-city','pose11','portrait-man','pose12','hilltop','group-field','coast-couple','pose19','portrait-glasses','pose24','rock-sunset'];
const poseDescriptions=[
 'Create a clean outline against the evening sky.','Turn back gently for a relaxed, expressive portrait.',
 'Use a slow step to bring movement into the frame.','Keep the face sharp and the background simple.',
 'Let a natural smile carry the portrait.','Use an editorial gaze and a clean color backdrop.',
 'Stand close and let the connection feel natural.','Walk together along the shoreline.',
 'Arrange friends in a relaxed group frame.','Show the scale of the mountains with a traveler in frame.',
 'Pair a scenic backdrop with an effortless stance.','Relax the shoulders for a candid expression.',
 'Walk together in warm evening light.','Use a city backdrop for a confident portrait.',
 'Look toward soft light in a quiet garden setting.','Sit comfortably with a natural posture.',
 'Bring movement to a fashion portrait.','Tell a travel story with a clear sense of place.',
 'Walk side by side through a city street.','Arrange friends at different heights on steps.',
 'Use a simple backdrop to study soft light.','Keep the expression open and easy.',
 'Capture a relaxed stroll by the coast.','Stand with confidence against a scenic backdrop.',
 'Use soft backlight to connect two subjects.','Frame a group against the city.',
 'Use a close crop for a clean editorial look.','Turn slightly to give the face more dimension.',
 'Find a quiet moment with a soft expression.','Silhouette a traveler against layered hills.',
 'Create a playful group composition outdoors.','Walk together along a coastal landscape.',
 'Use soft light and a gentle smile.','Keep the pose simple and the gaze natural.',
 'Use a clean background for a classic portrait.','Place the subject against a dark sunset sky.'
];
export const poses = poseNames.map(([name,category,gender,photo],i)=>({
 id:'pose'+i,name,category,gender,photo:posePhotos[i]||photo,level:i%4===0?'Intermediate':'Beginner',
 description:poseDescriptions[i]
}));
const ideaNames = [
 ['Heritage Vibes','Architecture','heritage'],['Sunset Ideas','Landscape','sunset'],['Alpine Reflections','Landscape','lakehouse'],
 ['Wildflower Details','Nature','flowers'],['Coastal Escape','Travel','palms'],['Forest Walk','Nature','forest'],
 ['City After Dark','Night','city'],['Golden Desert','Landscape','desert'],['Mountain Light','Landscape','mountains'],
 ['Street Stories','Street','street'],['Soft Portraits','Portrait','portrait'],['Garden Notes','Nature','garden'],
 ['Quiet Café','Portrait','cafe'],['Temple Geometry','Architecture','taj'],['Open Road','Travel','road'],
 ['Twilight Sky','Night','night'],['Morning Mist','Landscape','sunrise'],['Beach Light','Travel','beach']
];
export const ideas = ideaNames.map(([name,category,photo],i)=>({id:'idea'+i,name,category,photo,description:'Study the light, framing and color in this '+category.toLowerCase()+' scene.'}));
export const angles = [
 ['Eye-Level Shot','portrait','Natural and balanced perspective.','Portraits','Hold the camera level with the subject’s eyes.'],
 ['Low-Angle Shot','heritage','Makes a subject feel bold and towering.','Architecture','Place the camera below the subject and tilt upward.'],
 ['High-Angle Shot','flowers','A gentle, intimate perspective.','Portraits','Raise the camera slightly above eye level and tilt down.'],
 ["Bird’s-Eye View",'lake','A graphic view from directly above.','Landscapes','Shoot straight down from a safe elevated position.'],
 ['Dutch Angle','street','A tilted frame adds energy.','Street','Rotate the camera slightly to one side.'],
 ['Side Profile','woman','Emphasizes the shape of the face.','Portraits','Move to the side and align with the subject’s profile.'],
 ['Close-Up Portrait','studio','Focuses attention on small details.','Portraits','Move closer and focus on the nearest eye.'],
 ['Wide-Angle Shot','mountains','Shows the subject in context.','Travel','Step back to include foreground and background.']
].map(([name,photo,description,type,position],i)=>({id:'angle'+i,name,photo,description,type,position}));
export function initialState(){
return {profile:{name:'Guest',username:'guest',title:'Photography Enthusiast',bio:'',location:'Jaipur',avatar:'',interests:[]},theme:'light',savedLocations:[],recentLocations:[],favoritePoses:[],savedIdeas:[],favorites:[],gallery:[],plans:[],collections:[],activity:[],settings:{notifications:true,private:true}}
}
