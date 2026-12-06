import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('android/app/src/main/java');
const candidates=[];
function walk(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const p=path.join(dir,e.name);
  if(e.isDirectory())walk(p);
  else if(e.name==='MainActivity.java')candidates.push(p);
 }
}
walk(root);
if(candidates.length!==1) throw Error('Find the existing Android MainActivity.java before applying immersive mode.');
const file=candidates[0], original=fs.readFileSync(file,'utf8');
if(original.includes('// SUPER_RUSH_IMMERSIVE_V72')){console.log('Transient Android system bars already configured.');process.exit(0);}
const target=/public\s+class\s+MainActivity\s+extends\s+BridgeActivity\s*\{/;
if(!target.test(original)||/\bonWindowFocusChanged\s*\(/.test(original))
 throw Error('Custom MainActivity detected; merge immersive behavior manually rather than replacing it.');
const updated=original.replace(target,(position)=>position+`
    // SUPER_RUSH_IMMERSIVE_V72
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (!hasFocus) return;
        var insets = androidx.core.view.WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        insets.setSystemBarsBehavior(androidx.core.view.WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        insets.hide(androidx.core.view.WindowInsetsCompat.Type.systemBars());
    }
`);
fs.writeFileSync(file,updated);
console.log('Android immersive swipe behavior configured in the existing activity.');
