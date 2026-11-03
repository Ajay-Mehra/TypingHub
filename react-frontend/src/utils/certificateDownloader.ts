import { loadCertificateFonts } from './certificateFonts';

export interface DownloadCertificateOptions {
  element: HTMLElement;
  filename?: string;
  format?: 'pdf' | 'png';
  onProgress?: (status: string) => void;
}
// File names must exclude ASCII control characters as well as path separators.
// eslint-disable-next-line no-control-regex
const safeFilename = (value:string) => value.replace(/[<>:"/\\|?*\x00-\x1f]/g,'-').replace(/[. ]+$/,'').slice(0,120)||'TypingHub-Certificate';
const bounded = async <T,>(promise:Promise<T>,ms:number,message:string):Promise<T> => {
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{return await Promise.race([promise,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),ms);})]);}
  finally{if(timer)clearTimeout(timer);}
};
const saveBlob = (blob:Blob,filename:string) => {
  const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=filename;
  document.body.appendChild(link);link.click();link.remove();
  // Mobile download managers may not consume a blob URL immediately.
  setTimeout(()=>URL.revokeObjectURL(url),60000);
};
const waitForImage = (img:HTMLImageElement) => new Promise<void>((resolve,reject)=>{
  if(img.complete){img.naturalWidth?resolve():reject(new Error('A certificate image could not load. Please retry.'));return;}
  const finish=(error?:Error)=>{clearTimeout(timer);img.removeEventListener('load',loaded);img.removeEventListener('error',failed);error?reject(error):resolve();};
  const loaded=()=>finish();const failed=()=>finish(new Error('A certificate image could not load. Please retry.'));
  const timer=setTimeout(()=>finish(new Error('A certificate image is taking too long. Please retry.')),4000);
  img.addEventListener('load',loaded,{once:true});img.addEventListener('error',failed,{once:true});
});

/** PDF is the current stored credential rendered by the server, not a screenshot
 * of editable DOM. PNG is an explicit high-resolution image of the preview. */
export const downloadRenderedCertificate = async ({element,filename='TypingHub-Certificate',format='pdf',onProgress}:DownloadCertificateOptions):Promise<void> => {
  if(!element)throw new Error('Certificate preview is not available.');
  const name=safeFilename(filename);
  if(format==='pdf'){
    const id=element.dataset.certificateId||'';
    if(!/^(?:CERT|COURSE-CERT)-[a-z0-9-]{1,90}$/i.test(id)||/PREVIEW/i.test(id))throw new Error('Generate or verify the certificate before downloading its PDF.');
    onProgress?.('Preparing the verified PDF…');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
    try{
      const response=await fetch(`/api/certificates/download/${encodeURIComponent(id)}`,{signal:controller.signal,cache:'no-store'});
      if(!response.ok){const data=await response.json().catch(()=>null);throw new Error(typeof data?.message==='string'?data.message:'PDF could not be downloaded. Please retry.');}
      if(!/application\/pdf/i.test(response.headers.get('content-type')||''))throw new Error('The server did not return a PDF. Please retry.');
      const blob=await response.blob();
      if(blob.size<100||await blob.slice(0,5).text()!=='%PDF-')throw new Error('The PDF download was incomplete. Please retry.');
      saveBlob(blob,`${name}.pdf`);onProgress?.('Done!');return;
    }catch(error){if(error instanceof Error&&error.name==='AbortError')throw new Error('PDF preparation timed out. Please retry.');throw error;}
    finally{clearTimeout(timer);}
  }

  onProgress?.('Preparing the certificate image…');
  await loadCertificateFonts();
  if(document.fonts)await bounded(document.fonts.ready,2500,'').catch(()=>undefined);
  const images=Array.from(element.querySelectorAll('img'));
  await Promise.all(images.map(waitForImage));

  // Capture a full-size isolated copy. Scaling the preview on phones must never
  // crop the right edge or bottom of the downloaded image.
  const host=document.createElement('div');host.setAttribute('aria-hidden','true');host.setAttribute('inert','');
  Object.assign(host.style,{position:'fixed',left:'0',top:'0',width:'1000px',height:'707px',zIndex:'-2147483647',pointerEvents:'none'});
  const clone=element.cloneNode(true) as HTMLElement;
  Object.assign(clone.style,{width:'1000px',height:'707px',transform:'none',zoom:'1',margin:'0',boxShadow:'none'});
  host.appendChild(clone);document.body.appendChild(host);
  try{
    const htmlToImage=await bounded(import('html-to-image'),10000,'Image tools are unavailable. Please retry.');let data:string;
    // Keep the browser's complete font src rules. Filtering preferred format
    // drops CSSOM's unquoted format(woff2) in current Chromium, losing the
    // signature font inside the SVG even though the on-screen face loaded.
    try{data=await bounded(htmlToImage.toPng(clone,{width:1000,height:707,pixelRatio:2,backgroundColor:'#ffffff',cacheBust:false}),20000,'Image rendering timed out.');}
    catch{
      const {default:html2canvas}=await bounded(import('html2canvas'),10000,'Image tools are unavailable. Please retry.');
      const canvas=await bounded(html2canvas(clone,{scale:2,width:1000,height:707,useCORS:true,allowTaint:false,backgroundColor:'#ffffff',logging:false}),15000,'Image rendering timed out. Please retry.');
      data=canvas.toDataURL('image/png');
    }
    const response=await fetch(data),blob=await response.blob();if(!blob.size)throw new Error('The image could not be rendered. Please retry.');
    saveBlob(blob,`${name}.png`);onProgress?.('Done!');
  }finally{host.remove();}
};
