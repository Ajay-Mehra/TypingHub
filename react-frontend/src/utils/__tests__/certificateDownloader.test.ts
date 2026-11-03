import {downloadRenderedCertificate} from '../certificateDownloader';
import * as htmlToImage from 'html-to-image';
import html2canvas from 'html2canvas';
import {Blob as NodeBlob} from 'buffer';
jest.mock('../certificateFonts',()=>({loadCertificateFonts:()=>Promise.resolve()}));
jest.mock('html-to-image',()=>({toPng:jest.fn()}));
jest.mock('html2canvas',()=>jest.fn());
const oldFetch=global.fetch;
const pdf=()=>new NodeBlob(['%PDF-1.7\n'+'x'.repeat(200)],{type:'application/pdf'});
let click:jest.SpyInstance,element:HTMLElement;
beforeEach(()=>{
 jest.useFakeTimers();element=document.createElement('div');element.dataset.certificateId='CERT-ABC123';element.textContent='Stored credential';document.body.appendChild(element);
 global.fetch=jest.fn();URL.createObjectURL=jest.fn(()=> 'blob:local-download');URL.revokeObjectURL=jest.fn();click=jest.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
});
afterEach(()=>{global.fetch=oldFetch;click.mockRestore();document.body.innerHTML='';jest.runOnlyPendingTimers();jest.useRealTimers();jest.clearAllMocks();});
test('PDF comes from the stored ID, validates its bytes and preserves the DOM',async()=>{
 (global.fetch as jest.Mock).mockResolvedValue({ok:true,headers:{get:()=> 'application/pdf'},blob:async()=>pdf()});
 await downloadRenderedCertificate({element,filename:'Candidate:/Certificate',format:'pdf'});
 expect((global.fetch as jest.Mock).mock.calls[0][0]).toBe('/api/certificates/download/CERT-ABC123');
 expect((global.fetch as jest.Mock).mock.calls[0][1].cache).toBe('no-store');expect(click).toHaveBeenCalledTimes(1);
 expect(element.textContent).toBe('Stored credential');expect(htmlToImage.toPng).not.toHaveBeenCalled();
 expect(URL.revokeObjectURL).not.toHaveBeenCalled();jest.advanceTimersByTime(60000);expect(URL.revokeObjectURL).toHaveBeenCalled();
});
test.each([404,410])('missing/revoked PDF (%s) is never replaced by a DOM screenshot',async status=>{
 (global.fetch as jest.Mock).mockResolvedValue({ok:false,status,json:async()=>({message:'Certificate is not available'})});
 await expect(downloadRenderedCertificate({element})).rejects.toThrow('not available');expect(click).not.toHaveBeenCalled();expect(htmlToImage.toPng).not.toHaveBeenCalled();
});
test('HTML or truncated data cannot be saved as a PDF',async()=>{
 (global.fetch as jest.Mock).mockResolvedValue({ok:true,headers:{get:()=> 'text/html'}});
 await expect(downloadRenderedCertificate({element})).rejects.toThrow('did not return a PDF');
 (global.fetch as jest.Mock).mockResolvedValue({ok:true,headers:{get:()=> 'application/pdf'},blob:async()=>new NodeBlob(['broken'])});
 await expect(downloadRenderedCertificate({element})).rejects.toThrow('incomplete');expect(click).not.toHaveBeenCalled();
});
test('preview IDs cannot be used as issued credentials',async()=>{
 element.dataset.certificateId='CERT-PREVIEW';await expect(downloadRenderedCertificate({element})).rejects.toThrow('Generate or verify');expect(global.fetch).not.toHaveBeenCalled();
});
test('PNG captures an unscaled copy and always cleans up',async()=>{
 element.style.transform='scale(0.3)';
 (htmlToImage.toPng as jest.Mock).mockImplementation(async(clone,options)=>{expect(clone).not.toBe(element);expect(clone.style.transform).toBe('none');expect(options).toMatchObject({width:1000,height:707,pixelRatio:2});expect(options.preferredFontFormat).toBeUndefined();return 'data:image/png;base64,fixture';});
 (global.fetch as jest.Mock).mockResolvedValue({blob:async()=>new NodeBlob(['png'],{type:'image/png'})});
 await downloadRenderedCertificate({element,format:'png'});expect(element.style.transform).toBe('scale(0.3)');expect(document.querySelector('[inert]')).toBeNull();expect(click).toHaveBeenCalledTimes(1);
});
test('PNG fallback forbids tainted canvases; failure removes the temporary copy',async()=>{
 (htmlToImage.toPng as jest.Mock).mockRejectedValue(Error('SVG failure'));(html2canvas as unknown as jest.Mock).mockRejectedValue(Error('Canvas failure'));
 await expect(downloadRenderedCertificate({element,format:'png'})).rejects.toThrow('Canvas failure');expect(html2canvas).toHaveBeenCalledWith(expect.any(HTMLElement),expect.objectContaining({allowTaint:false}));expect(document.querySelector('[inert]')).toBeNull();
});
