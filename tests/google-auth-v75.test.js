import test from 'node:test';
import assert from 'node:assert/strict';
import {ANDROID_GOOGLE_CALLBACK,WEB_GOOGLE_CALLBACK,parseAndroidGoogleCallback,oauthBrowserUrl,startGoogleSignIn,finishAndroidGoogleSignIn} from '../src/googleAuthV75.js';

const projectUrl='https://project.supabase.co';
const authorize=projectUrl+'/auth/v1/authorize?provider=google';
function memory(){const s=new Map();return {getItem:k=>s.get(k)??null,setItem:(k,v)=>s.set(k,v),removeItem:k=>s.delete(k)};}

test('only exact Android callback with a single code is accepted',()=>{
 assert.deepEqual(parseAndroidGoogleCallback(ANDROID_GOOGLE_CALLBACK+'?code=abc'),{code:'abc'});
 assert.deepEqual(parseAndroidGoogleCallback(ANDROID_GOOGLE_CALLBACK+'?error=access_denied'),{error:true});
 for(const value of [ANDROID_GOOGLE_CALLBACK+'?code=a&code=b',ANDROID_GOOGLE_CALLBACK+'/x?code=abc','http://auth/callback?code=abc','com.yeohaksu.superrush://wrong/callback?code=abc',ANDROID_GOOGLE_CALLBACK+'#access_token=secret'])
   assert.equal(parseAndroidGoogleCallback(value),null);
});

test('only the configured Supabase Google authorization endpoint opens externally',()=>{
 assert.equal(oauthBrowserUrl(authorize,projectUrl),authorize);
 assert.equal(oauthBrowserUrl(authorize.replace('project.','evil.'),projectUrl),null);
 assert.equal(oauthBrowserUrl(authorize.replace('provider=google','provider=github'),projectUrl),null);
});

test('native starts in system browser with expected redirect, and exchanges callback once',async()=>{
 const storage=memory();const effects=[];
 const client={auth:{
  signInWithOAuth:async args=>(effects.push(args),{data:{url:authorize}}),
  exchangeCodeForSession:async code=>(effects.push(code),{data:{session:{}}})
 }};
 const browser={open:async args=>effects.push(args)};
 const now=100000;
 assert.equal(await finishAndroidGoogleSignIn({client,value:ANDROID_GOOGLE_CALLBACK+'?code=abc',storage,now}),null);
 await startGoogleSignIn({client,projectUrl,native:true,browser,storage,now});
 assert.equal(effects[0].provider,'google');assert.equal(effects[0].options.skipBrowserRedirect,true);
 assert.equal(effects[0].options.redirectTo,ANDROID_GOOGLE_CALLBACK);
 assert.deepEqual(effects[1],{url:authorize});
 assert.equal(await finishAndroidGoogleSignIn({client,value:ANDROID_GOOGLE_CALLBACK+'?code=abc',storage,now:now+1}),true);
 assert.equal(await finishAndroidGoogleSignIn({client,value:ANDROID_GOOGLE_CALLBACK+'?code=abc',storage,now:now+2}),null);
 assert.equal(effects[2],'abc');
 await startGoogleSignIn({client,projectUrl,native:false,browser,storage,now});
 assert.equal(effects[3].options.redirectTo,WEB_GOOGLE_CALLBACK);
 assert.equal(effects[3].options.skipBrowserRedirect,false);
 assert.equal(effects.length,4);
});
