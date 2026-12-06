import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const file=resolve(process.argv[2]||'android/app/src/main/AndroidManifest.xml');
const xml=readFileSync(file,'utf8');
const expected='<data android:scheme="com.yeohaksu.superrush" android:host="auth" android:path="/callback" />';
const original=xml.match(/<activity\b(?=[^>]*android:name="(?:\.MainActivity|com\.yeohaksu\.superrush\.MainActivity)")[^>]*>[\s\S]*?<\/activity>/)?.[0];
if(!original)throw new Error('Could not find Super Rush MainActivity.');
if(original.includes(expected)){console.log('Android Google login callback already registered.');process.exit(0);}
if(original.includes('android:scheme="com.yeohaksu.superrush"'))throw new Error('Existing Super Rush callback differs. Check manifest before modifying.');
const filter=[
 '            <intent-filter>',
 '                <action android:name="android.intent.action.VIEW" />',
 '                <category android:name="android.intent.category.DEFAULT" />',
 '                <category android:name="android.intent.category.BROWSABLE" />',
 '                '+expected,
 '            </intent-filter>',
 '', '        </activity>'
].join('\n');
const next=original.replace(/        <\/activity>$/,filter);
if(next===original)throw new Error('MainActivity formatting did not match; leave manifest unchanged.');
writeFileSync(file,xml.replace(original,next));
console.log('Android Google login callback registered.');
