// Standalone local review copy. All media are read from the tested offline build.
import {build} from 'esbuild'
import {readFile,writeFile,readdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const root=fileURLToPath(new URL('..',import.meta.url))
const read=(path)=>readFile(resolve(root,path),'utf8')
const resources={}
const types={webp:'image/webp',mp3:'audio/mpeg',wav:'audio/wav',svg:'image/svg+xml'}
for(const folder of ['audio','audio/voice','audio/music','audio/sfx','art','']){
  for(const f of await readdir(resolve(root,'dist-grades',folder))){
    const type=types[f.split('.').at(-1)]
    if(!type)continue
    const path=folder?folder+'/'+f:f
    resources[path]='data:'+type+';base64,'+(await readFile(resolve(root,'dist-grades',path))).toString('base64')
  }
}
const output=await build({
  absWorkingDir:root,entryPoints:['src/main.tsx'],outfile:'portable.js',bundle:true,write:false,
  jsx:'automatic',format:'iife',target:'es2020',minify:true,
  define:{'process.env.NODE_ENV':'"production"','import.meta.env':JSON.stringify({MODE:'grades',PROD:false,BASE_URL:'./',DEV:false})},
  plugins:[{name:'inline-local-assets',setup(api){
    api.onLoad({filter:/[\\/]src[\\/](Art|App|main|voice|audio-director)\.tsx?$/},async({path})=>{
      const code=(await read(path))
        .replace("return import.meta.env.BASE_URL + file","return embedded[file]")
        .replace("base + 'art/' + file + '.webp'","embedded['art/'+file+'.webp']")
        .replace("import.meta.env.BASE_URL + 'art/' + scene.file + '.webp'","embedded['art/'+scene.file+'.webp']")
        .replace('src="./compass.svg"',"src={embedded['compass.svg']}")
        .replace('import.meta.env.BASE_URL+clip.file','embedded[clip.file]')
        .replace("import.meta.env.BASE_URL+'audio/chime.wav'","embedded['audio/chime.wav']")
      return {contents:code,loader:path.endsWith('tsx')?'tsx':'ts'}
    })
  }}]
})
const chunk=ext=>output.outputFiles.find(f=>f.path.endsWith(ext)).text
const js='const embedded='+JSON.stringify(resources)+';'+chunk('.js')
const html=(await read('index.html')).replace(/<link rel="(manifest|preload)"[^>]*>/g,'')
  .replaceAll('./compass.svg',resources['compass.svg'])
  .replace('</head>',()=>'<style>'+chunk('.css')+'</style></head>')
  .replace('<script type="module" src="/src/main.tsx"></script>',()=>'<script>'+js.replaceAll('</script','<\\/script')+'</script>')
await writeFile(resolve(root,'dist-grades-portable.html'),html)
console.log('Portable preview assets',Object.keys(resources).length)
