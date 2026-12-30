import { geoToWorld, type GeoPoint } from './geodesy';
import { airports } from '../sim/airports';
import grid from './data/sp-dem.json';

/** Regional demo surface (not surveyed terrain, geoid conversion, or a training datum).
 * The flight state stays AGL, while scene heights include this terrain surface. */
export interface ElevationProvider {
 readonly id: string;
 readonly accuracy: 'approximate';
 sampleMeters(point: GeoPoint): number;
}
export const demBounds={west:grid.west,east:grid.east,south:grid.south,north:grid.north};
export const DEM_ATTRIBUTION='produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved';
export const DEM_LICENCE='https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf';
export const DEM_NOTICE='As organizações responsáveis pelo programa Copernicus por lei ou por delegação não incorrem em qualquer responsabilidade pelo uso do Copernicus WorldDEM-30.';
const clamp=(x:number,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
const EDGE_DEGREES=.075;
const PAD_FLAT_METERS=2500, PAD_EDGE_METERS=4500;
function decode():Int16Array {
 const b=atob(grid.data),values=new Int16Array(grid.columns*grid.rows);
 let offset=0,prev=0;
 for(let i=0;i<values.length;i++){
  let n=0,shift=0,byte=0;
  do{if(offset>=b.length||shift>21)throw new Error('DEM regional inválido');byte=b.charCodeAt(offset++);n|=(byte&127)<<shift;shift+=7;}while(byte&128);
  if(i%grid.columns===0)prev=0;
  prev+=(n&1)?-((n+1)/2):n/2;values[i]=prev;
 }
 if(offset!==b.length)throw new Error('DEM regional com bytes excedentes');
 return values;
}
const values=decode();
export function regionalCoverage(p:GeoPoint):'regional'|'transition'|'approximate'{
 if(!Number.isFinite(p.latitude)||!Number.isFinite(p.longitude))return 'approximate';
 const edge=Math.min(p.longitude-grid.west,grid.east-p.longitude,p.latitude-grid.south,grid.north-p.latitude);
 return edge<=0?'approximate':edge<EDGE_DEGREES?'transition':'regional';
}
/** Interpolated DSM value in meters. Uncovered areas deliberately return null, not a fabricated measurement. */
export function rawRegionalMeters(p:GeoPoint):number|null {
 if(!Number.isFinite(p.latitude)||!Number.isFinite(p.longitude)||p.longitude<grid.west||p.longitude>grid.east||p.latitude<grid.south||p.latitude>grid.north)return null;
 const x=clamp((p.longitude-grid.west)/(grid.east-grid.west)*(grid.columns-1),0,grid.columns-1);
 const y=clamp((grid.north-p.latitude)/(grid.north-grid.south)*(grid.rows-1),0,grid.rows-1);
 const ix=Math.min(grid.columns-2,Math.floor(x)),iy=Math.min(grid.rows-2,Math.floor(y));
 const tx=x-ix,ty=y-iy,k=iy*grid.columns+ix;
 const top=values[k]*(1-tx)+values[k+1]*tx,bottom=values[k+grid.columns]*(1-tx)+values[k+grid.columns+1]*tx;
 return top*(1-ty)+bottom*ty;
}
function regionalSurface(p:GeoPoint):number {
 const raw=rawRegionalMeters(p);
 if(raw===null)return 0;
 const edge=Math.min(p.longitude-grid.west,grid.east-p.longitude,p.latitude-grid.south,grid.north-p.latitude);
 return raw*smooth(edge/EDGE_DEGREES);
}
/** Airport height estimated from the DEM; only SBGR/SBSP are changed in this first region. */
const pads=[airports.SBGR,airports.SBSP].map(a=>({...a,datum:regionalSurface(a)}));
export function airportElevationMeters(p:GeoPoint):number {
 return regionalSurface(p);
}
export const elevation: ElevationProvider={
 id:'copernicus-glo30-sp-v1',accuracy:'approximate',
 sampleMeters(point){
  const base=regionalSurface(point);
  if(regionalCoverage(point)==='approximate')return base;
  const w=geoToWorld(point.latitude,point.longitude);
  for(const ap of pads){
   const d=Math.hypot(w.x-ap.world.x,w.z-ap.world.z);
   if(d<PAD_EDGE_METERS){
    const blend=smooth((d-PAD_FLAT_METERS)/(PAD_EDGE_METERS-PAD_FLAT_METERS));
    return ap.datum+(base-ap.datum)*blend;
   }
  }
  return base;
 },
};
