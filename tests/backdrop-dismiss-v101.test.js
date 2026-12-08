import test from 'node:test';
import assert from 'node:assert/strict';
import {backdropDismiss} from '../src/backdropDismissV101.js';

function fixture(native=false){
 const root={getBoundingClientRect:()=>({left:30,top:30,right:80,bottom:100})};
 const child={};const events=[];
 const props=backdropDismiss(()=>events.push('close'),native);
 const event=(x=10,y=10,target=root)=>({target,currentTarget:root,button:0,isPrimary:true,clientX:x,clientY:y,
  preventDefault:()=>events.push('prevent'),stopPropagation:()=>events.push('stop')});
 return {props,event,events,child};
}
test('only an intentional backdrop tap closes; its click cannot bubble to game actions',()=>{
 const {props,event,events,child}=fixture();
 props.onPointerDown(event(50,50,child));props.onClick(event());
 props.onPointerDown(event());props.onClick(event(50,50,child));
 assert.deepEqual(events,[]);
 props.onPointerDown(event());props.onClick(event());
 assert.deepEqual(events,['prevent','stop','close']);
});
test('native dialog padding stays interactive and canceled pointer gestures do not dismiss',()=>{
 const {props,event,events}=fixture(true);
 props.onPointerDown(event(50,50));props.onClick(event(50,50));
 props.onPointerDown(event());props.onPointerCancel(event());props.onClick(event());
 assert.deepEqual(events,[]);
 props.onPointerDown(event());props.onClick(event());
 assert.deepEqual(events,['prevent','stop','close']);
});
