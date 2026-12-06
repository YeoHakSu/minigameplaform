export const ANDROID_GOOGLE_CALLBACK='com.yeohaksu.superrush://auth/callback';
export const WEB_GOOGLE_CALLBACK='https://minigameplaform.vercel.app/';
const PENDING='sr75-google-oauth-start';
const MAX_AGE=15*60*1000;

export function parseAndroidGoogleCallback(value){
 try{
  const url=new URL(value);
  if(url.protocol!=='com.yeohaksu.superrush:'||url.host!=='auth'||url.pathname!=='/callback'||url.username||url.password)return null;
  const codes=url.searchParams.getAll('code');
  if(codes.length===1&&codes[0]&&codes[0].length<=2048&&!url.searchParams.has('error'))return {code:codes[0]};
  return url.searchParams.has('error')?{error:true}:null;
 }catch{return null;}
}

export function oauthBrowserUrl(value,projectUrl){
 try{
  const url=new URL(value), expected=new URL(projectUrl);
  if(url.protocol==='https:'&&url.origin===expected.origin&&url.pathname==='/auth/v1/authorize'&&!url.username&&!url.password&&url.searchParams.get('provider')==='google')return url.href;
 }catch{}
 return null;
}

export async function startGoogleSignIn({client, projectUrl, native, browser, storage, now=Date.now()}){
 if(native)storage.setItem(PENDING,String(now));
 try{
  const redirectTo=native?ANDROID_GOOGLE_CALLBACK:WEB_GOOGLE_CALLBACK;
  const result=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo,skipBrowserRedirect:native,queryParams:{prompt:'select_account'}}});
  if(result.error)throw new Error('OAuth start failed.');
  if(native){
   const url=oauthBrowserUrl(result.data?.url,projectUrl);
   if(!url)throw new Error('Unexpected OAuth browser URL.');
   await browser.open({url});
  }
 }catch(error){if(native)storage.removeItem(PENDING);throw error;}
}

export async function finishAndroidGoogleSignIn({client, value, storage, now=Date.now()}){
 const result=parseAndroidGoogleCallback(value);
 if(!result)return null;
 const raw=storage.getItem(PENDING), started=Number(raw);
 if(raw===null||!Number.isFinite(started)||started>now||now-started>MAX_AGE)return null;
 storage.removeItem(PENDING);
 if(!result.code)return false;
 const {data,error}=await client.auth.exchangeCodeForSession(result.code);
 return !error&&Boolean(data?.session);
}
