// Ejecutar desde la raíz con node scripts/portfolio-previews.mjs (requiere FFmpeg con libx264).
import sharp from 'sharp';
import {execFileSync} from 'node:child_process';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const cases = {
  'aspaen': ['post-formacion','post-agenda','post-open-day','post-libertad'],
  'cedecur': ['web-inicio','web-modelo','web-aliados','web-movil'],
  'ehrlich-naparstek': ['web-equipo','web-resultados','web-contacto','web-movil'],
  'hr-unlimited': ['web-servicios','web-nosotros','web-portafolio'],
  'ibvc-momentum': ['web-inicio','web-sostenibilidad','web-aliados','web-movil'],
  'siamco': ['web-proyectos','web-servicios','web-aliados'],
  'ya-me-fui': ['web-inicio','web-destinos','web-servicios','web-movil'],
  'lv-pretensados': ['tablero-marca','post-simbolo','carrusel-razones','reel-obra'],
  'cholados-gourmet': ['post-amparo-arrebato','storie-encuesta','carrusel-nombre-propio','reel-portada'],
  'betania-reserve': ['post-quindio','reel-cosecha','carrusel-taza','storie-ritual'],
  'caracoli': ['post-conoce','post-eventos','post-dulce-legado','post-dia-madre'],
  'pasaporte-al-mundo': ['web-inicio','web-paquetes','web-visas','web-movil'],
  'oh-lala-beauty-bar': ['web-inicio','web-marcas','web-productos','web-movil'],
};
const tmp = await mkdtemp(join(tmpdir(),'jc-preview-'));
try {
  for (const [slug,names] of Object.entries(cases)) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(slug)) continue;
    const files = names.map(n => 'public/assets/portafolio/'+slug+'/'+n+'.webp');
    const web = names[0].startsWith('web');
    for (let i=0;i<3;i++) {
      const bg = sharp(files[i]).resize(768,432);
      const layers = [];
      if (web && i===2 && files[3]) {
        layers.push({input:await sharp(files[3]).resize(192,384).png().toBuffer(),left:528,top:24});
      } else if (!web) {
        bg.blur(32).modulate({brightness:.68});
        const widths = i===0 && slug==='lv-pretensados' ? [550] : [211,211,294];
        for (const [j,width] of widths.entries()) {
          const center = widths.length===1 || j===2;
          const {data,info}=await sharp(files[center?i:(i+j+1)%4]).resize(width,center?398:310,{fit:'inside'}).png().toBuffer({resolveWithObject:true});
          layers.push({input:data,left:Math.round((center?384:j?642:126)-info.width/2),top:Math.round(216-info.height/2)});
        }
      }
      await bg.composite(layers).png().toFile(join(tmp,i+'.png'));
    }
    const transitions = web?['slideleft','smoothup']:slug==='betania-reserve'?['fade','fade']:['smoothleft','smoothright'];
    const filters = [0,1,2].map(i=>'['+i+':v]scale=2304:1296,zoompan=z=1+0.035*on/48:x=iw/2-iw/zoom/2:y=ih/2-ih/zoom/2:d=48:s=768x432:fps=24,format=yuv420p[v'+i+']').join(';');
    execFileSync('ffmpeg',['-v','error','-y',...[0,1,2].flatMap(i=>['-i',join(tmp,i+'.png')]),'-filter_complex',filters+';[v0][v1]xfade=transition='+transitions[0]+':duration=0.5:offset=1.5[m];[m][v2]xfade=transition='+transitions[1]+':duration=0.5:offset=3,format=yuv420p','-an','-c:v','libx264','-crf','23','-movflags','+faststart','public/assets/previews/'+slug+'.mp4']);
  }
} finally {await rm(tmp,{recursive:true,force:true});}
