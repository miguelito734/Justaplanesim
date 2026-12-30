import {test} from 'node:test';
import assert from 'node:assert/strict';
import {elevation,regionalCoverage,rawRegionalMeters,demBounds,airportElevationMeters} from './elevation';
import {EARTH_RADIUS,geoToWorld,worldToGeo,toECEF,fromECEF,destination} from './geodesy';
import {airports,getSpawn,airportList} from '../sim/airports';
import {buildTile,tileAt,tilePoint,SEGMENTS} from './terrain';
import {aircraftRenderPosition,airportPadRelativeHeight} from './render';
import {altitudeAboveTerrain} from '../sim/autonomous';

test('real regional DSM is not a flat surface; approximate airport elevations match sampled data',()=>{
 assert.equal(regionalCoverage(airports.SBGR),'regional');
 assert.equal(regionalCoverage(airports.SBSP),'regional');
 assert.ok(Math.abs(airportElevationMeters(airports.SBGR)-749.27)<2);
 assert.ok(Math.abs(airportElevationMeters(airports.SBSP)-795.04)<2);
 assert.ok(rawRegionalMeters({latitude:-23.78,longitude:-46.44})!>700);
 assert.ok(rawRegionalMeters({latitude:-23.94,longitude:-46.20})!<35);
 assert.equal(rawRegionalMeters(airports.LPPT),null);
 for(const ap of airportList.filter(a=>a.id!=='SBGR'&&a.id!=='SBSP'))assert.equal(airportElevationMeters(ap),0);
});
test('regional boundary feathers to the legacy world without a vertical discontinuity',()=>{
 const latitude=-23.45;
 const p={latitude,longitude:demBounds.west};
 assert.equal(elevation.sampleMeters(p),0);
 assert.equal(regionalCoverage({...p,longitude:p.longitude+.01}),'transition');
 assert.ok(Math.abs(elevation.sampleMeters({...p,longitude:p.longitude+.0001}))<.1);
 assert.equal(elevation.sampleMeters({...p,longitude:p.longitude-.001}),0);
 const deep={latitude,longitude:p.longitude+.1};assert.equal(regionalCoverage(deep),'regional');
 assert.ok(elevation.sampleMeters(deep)>500);
});
test('runways, gates, ground vehicles and pad use the same estimated elevation',()=>{
 for(const ap of [airports.SBGR,airports.SBSP]){
  const datum=airportElevationMeters(ap);
  for(const point of ['gate','runway'] as const){
   const spawn=getSpawn(ap.id,point);assert.equal(spawn.y,0);
   assert.ok(Math.abs(elevation.sampleMeters(worldToGeo(spawn))-datum)<.001);
   const pos=aircraftRenderPosition(spawn,ap);
   assert.ok(Math.abs(pos.y-datum)<.001);
  }
  assert.ok(Math.abs(airportPadRelativeHeight(ap,0,0)-.015)<.001);
  assert.ok(Math.abs(airportPadRelativeHeight(ap,1500,1000)-.015)<.001);
  const beyond=destination(ap,1,5000);
  assert.equal(regionalCoverage(beyond),'regional');
  assert.ok(Number.isFinite(elevation.sampleMeters(beyond)));
 }
});
test('terrain vertex radial elevation matches the same sampler and produces slope normals',()=>{
 const p={latitude:-23.78,longitude:-46.44},t=tileAt(p,12),data=buildTile(t);
 let realSlope=false,min=Infinity,max=-Infinity;
 for(let j=0;j<=SEGMENTS;j++)for(let i=0;i<=SEGMENTS;i++){
  const k=(j*(SEGMENTS+1)+i)*3,point=tilePoint(t,i,j),geo=fromECEF(point);
  const r=Math.hypot(data.center.x+data.positions[k],data.center.y+data.positions[k+1],data.center.z+data.positions[k+2])-EARTH_RADIUS;
  const h=elevation.sampleMeters(geo);assert.ok(Math.abs(r-h)<.03,`${r} != ${h}`);
  const nx=data.normals[k],ny=data.normals[k+1],nz=data.normals[k+2];assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<.0001);assert.ok(nx*point.x+ny*point.y+nz*point.z>0);
  realSlope ||= Math.hypot(nx-point.x,ny-point.y,nz-point.z)>.015;
  max=Math.max(max,h);min=Math.min(min,h);
 }
 assert.ok(max-min>20,'tile deve conter relevo variável');
 assert.ok(realSlope,'deve existir iluminação da inclinação real');
});
test('flight keeps geometric clearance above high ground and maintains AGL semantics',()=>{
 const a=airports.SBGR,h=elevation.sampleMeters(a);
 assert.equal(altitudeAboveTerrain(a,h+1200,35),1200);
 assert.equal(altitudeAboveTerrain(a,h-40,35),35);
 const w=geoToWorld(-23.78,-46.44),geo=worldToGeo(w),agl=altitudeAboveTerrain(geo,2200,35);
 assert.ok(Math.abs(agl+elevation.sampleMeters(geo)-2200)<1e-6);
 const pos=aircraftRenderPosition({...w,y:agl},geo);
 assert.ok(Math.abs(pos.y-2200)<.001);
});
