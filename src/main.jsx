import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,useLocation,Routes,Route,Navigate} from 'react-router-dom';
import {MotionConfig} from 'framer-motion';
import {AppProvider,useApp} from './context/AppContext';
import {AppLayout} from './layouts/AppLayout';
import {Dialogs} from './components/Dialogs';
import {Dashboard} from './pages/Dashboard';
import {Explore,PoseStudio,Inspiration,LocationDetails} from './pages/Discovery';
import {Planner,Profile} from './pages/Personal';
import {Assistant,Guide,SettingsPage,Auth} from './pages/Tools';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import './styles/app.css';
function App(){
 const {registered}=useApp();
 const {pathname}=useLocation()
 if(['/login','/signup'].includes(pathname))return registered?<Navigate to="/" replace/>:<Auth key={pathname} signup={pathname==='/signup'}/>;
 return <><Routes><Route element={<AppLayout/>}><Route index element={<Dashboard/>}/><Route path="explore" element={<Explore/>}/><Route path="locations/:id" element={<LocationDetails/>}/><Route path="saved" element={<Explore saved/>}/><Route path="poses" element={<PoseStudio/>}/><Route path="inspiration" element={<Inspiration/>}/><Route path="planner" element={<Planner/>}/><Route path="profile" element={<Profile/>}/><Route path="assistant" element={<Assistant/>}/><Route path="guide" element={<Guide/>}/><Route path="settings" element={<SettingsPage/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Route></Routes><Dialogs/></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><MotionConfig reducedMotion="user"><AppProvider><App/></AppProvider></MotionConfig></BrowserRouter>);
