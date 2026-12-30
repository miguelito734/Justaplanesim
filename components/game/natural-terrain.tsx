'use client';
import { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { aircraftRenderPosition } from '@/lib/world/render';
import { GRU } from '@/lib/world/geodesy';
import { airportList, distanceMeters } from '@/lib/sim/airports';
/** No roads, urban objects or third-party assets between airports. Deterministic instancing. */
export default function NaturalTerrain(){
 const trees=useMemo(()=>{
  const placements:{x:number;z:number;size:number}[]=[];
  let seed=53471;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<850;i++){
   const x=-43000+random()*70000,z=-19000+random()*65000;
   if(airportList.some(a=>distanceMeters({x,z},a.world)<2500))continue;
   placements.push({x,z,size:3+random()*5});
  }
  return placements;
 },[]);
 const trunk=useMemo(()=>{const mesh=new THREE.InstancedMesh(new THREE.CylinderGeometry(.4,.7,1,5),new THREE.MeshStandardMaterial({color:'#666a4d',roughness:1}),trees.length);
  const matrix=new THREE.Matrix4();trees.forEach((t,i)=>{matrix.compose(aircraftRenderPosition({x:t.x,y:t.size*.5,z:t.z},GRU),new THREE.Quaternion(),new THREE.Vector3(1,t.size,1));mesh.setMatrixAt(i,matrix);});mesh.instanceMatrix.needsUpdate=true;return mesh;
 },[trees]);
 const foliage=useMemo(()=>{const mesh=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,6),new THREE.MeshStandardMaterial({color:'#628563',roughness:1}),trees.length);
  const matrix=new THREE.Matrix4();trees.forEach((t,i)=>{const width=t.size*.95,height=t.size*2;matrix.compose(aircraftRenderPosition({x:t.x,y:t.size+height*.45,z:t.z},GRU),new THREE.Quaternion(),new THREE.Vector3(width,height,width));mesh.setMatrixAt(i,matrix);});mesh.instanceMatrix.needsUpdate=true;return mesh;
 },[trees]);
 useEffect(()=>()=>{for(const mesh of [trunk,foliage]){mesh.geometry.dispose();(mesh.material as THREE.Material).dispose();}},[trunk,foliage]);
 return <group>
  <primitive object={trunk}/><primitive object={foliage}/>
 </group>;
}
