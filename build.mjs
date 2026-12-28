import {build} from 'esbuild'
import {readFileSync as file,writeFileSync as write,readdirSync,mkdirSync} from 'node:fs'
const packed={}
// Unused source materials and their normal maps would also be decoded on startup.
const unused=/^(?:in_(?:asphalt|beads|cloth|vinyl)|kb_(?:apron|cloth|hair|iron|skin)|pl_(?:bark|moss)|bd_(?:denim|glove|wool)|ic_(?:rug|wallpaper|print|maize))N?\.jpg$/
for(const f of readdirSync('assets').filter(x=>!x.startsWith('.'))){
 if(unused.test(f))continue
 const mime={bin:'application/octet-stream',png:'image/png',glb:'model/gltf-binary',jpg:'image/jpeg',webp:'image/webp',wav:'audio/wav',mp3:'audio/mpeg'}[f.split('.').pop()]
 if(mime)packed[f]='data:'+mime+';base64,'+file('assets/'+f).toString('base64')
}
const code=(await build({entryPoints:['src/game.js'],charset:'utf8',bundle:true,format:'iife',target:'es2020',minify:true,write:false})).outputFiles[0].text
const page=file('src/page.html','utf8').replace('<!--CODE-->',()=>'<script>/* '+file('THREE-LICENSE.txt','utf8')+'*/\nconst DATA='+JSON.stringify(packed)+';\n'+code.replace(/<\/script/gi,'<\\/script')+'</script>')
mkdirSync('outputs',{recursive:true})
write('outputs/The Drowned Bell.html',page)
