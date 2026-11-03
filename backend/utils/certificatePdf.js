const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const {formatRelation,formatIssueDate,verificationUrl,criteriaLabel} = require('../../react-frontend/src/utils/certificatePresentation');
const FONT_DIR = path.resolve(__dirname,'../assets/fonts');
const fontPaths = {body:'TH-Certificate-Body.ttf',semibold:'TH-Certificate-Semibold.ttf',heading:'TH-Certificate-Heading.ttf',hindi:'TH-Certificate-Devanagari.ttf',signature:'Sacramento-Regular.ttf'};
const navy='#0f172a',blue='#2563eb',muted='#64748b',orange='#d97706';

async function writeCertificatePdf(certificate, destination) {
  const isCourse=certificate.certificateType==='course_completion'||String(certificate.certificateId).startsWith('COURSE-CERT-');
  const name=String(certificate.userName||'').trim();
  const relation=formatRelation(certificate.fatherName,certificate.relationType||'S/o');
  const verify=verificationUrl(certificate.verificationCode,name);
  const qr=await QRCode.toBuffer(verify,{type:'png',width:440,margin:4,errorCorrectionLevel:'M',color:{dark:'#0f172a',light:'#ffffff'}});
  const doc=new PDFDocument({size:'A4',layout:'landscape',margin:0,autoFirstPage:true,
    info:{Title:`TypingHub Certificate - ${name}`,Author:'TypingHub.in',Subject:isCourse?'Course completion certificate':'Three-stage English typing assessment'}});
  for(const [key,file] of Object.entries(fontPaths))doc.registerFont(key,path.join(FONT_DIR,file));
  const stream=fs.createWriteStream(destination,{flags:'wx'});
  const completion=new Promise((resolve,reject)=>{stream.once('finish',resolve);stream.once('error',reject);doc.once('error',reject);});
  doc.pipe(stream);
  try {
    const scale=doc.page.width/1000;doc.scale(scale);
    const text=(value,x,y,width,size=13,font='body',color=navy,align='left')=>{
      doc.font(/[\u0900-\u097f]/u.test(String(value))?'hindi':font).fontSize(size).fillColor(color).text(String(value),x,y,{width,align,lineGap:0,height:Math.max(1,707-y)});
    };
    const fitted=(value,x,y,width,height,size,font='body',color=navy)=>{
      const chosen=/[\u0900-\u097f]/u.test(value)?'hindi':font;doc.font(chosen);
      let s=size;
      while(s>10){doc.fontSize(s);if(doc.heightOfString(value,{width,lineGap:0})<=height)break;s-=.5;}
      if(doc.heightOfString(value,{width,lineGap:0})>height)throw new Error('Certificate name is too long to render without clipping.');
      text(value,x,y,width,s,chosen,color,'center');
    };
    doc.rect(0,0,1000,707).fill('#ffffff');
    doc.rect(16,16,968,675).lineWidth(4).stroke(navy);
    doc.rect(24,24,952,659).lineWidth(1).stroke('#dbe5f3');
    doc.rect(16,16,130,5).fill(blue);doc.rect(854,686,130,5).fill(orange);
    const logo=path.resolve(__dirname,'../assets/TypingHub-Mascot.png');
    if(fs.existsSync(logo))doc.image(logo,350,48,{width:62,height:62});
    let brandX=426;
    for(const [part,color] of [['Typing',navy],['Hub',blue],['.in',orange]]){doc.font('heading').fontSize(33).fillColor(color).text(part,brandX,52,{lineBreak:false});brandX+=doc.widthOfString(part);}
    text('Typing practice for government exams',426,94,330,12,'body',muted);
    const pill=isCourse?'COURSE COMPLETION':'TYPING SKILL CERTIFICATE';
    doc.roundedRect(365,133,270,27,13).fillAndStroke('#eff6ff','#bfdbfe');text(pill,365,141,270,10.5,'semibold','#1d4ed8','center');
    text(isCourse?'Certificate of Course Completion':'Certificate of Typing Proficiency',70,174,860,31,'heading',navy,'center');
    text('This certificate is awarded to',100,224,800,14,'body',muted,'center');
    fitted(name,90,249,820,54,42,'heading','#1e3a8a');
    doc.moveTo(330,311).lineTo(670,311).lineWidth(1.3).stroke('#f59e0b');
    if(relation)fitted(relation,100,319,800,30,16,'semibold','#334155');
    const description=isCourse?`for completing all ${certificate.totalModules||30} levels of the ${certificate.courseName||'Complete Typing Course'} on TypingHub.`:
      'for completing the TypingHub three-stage English typing assessment (3 × 10 minutes).';
    fitted(description,110,358,780,38,13.5,'body','#475569');
    const criteria=criteriaLabel(certificate.criteria);
    if(criteria)text(criteria,100,399,800,11,'semibold','#1e3a8a','center');
    const stats=[...(isCourse?[['Levels completed',`${certificate.totalModules||30}/${certificate.totalModules||30}`]]:[]),
      [isCourse?'Final net speed':'Average net speed',`${certificate.typingSpeed} WPM`],['Character accuracy',`${certificate.accuracy}%`],['Date of issue',formatIssueDate(certificate.testDate)]];
    const widths=isCourse?[165,185,185,235]:[190,190,250];const total=widths.reduce((a,b)=>a+b,0)+(widths.length-1)*14;let x=(1000-total)/2;
    stats.forEach(([label,value],i)=>{const primary=/speed/.test(label),w=widths[i];doc.roundedRect(x,430,w,68,10).fillAndStroke(primary?'#eff6ff':'#ffffff',primary?'#bfdbfe':'#e2e8f0');
      text(label.toUpperCase(),x+6,443,w-12,9.5,'semibold',muted,'center');text(value,x+6,463,w-12,/Date/.test(label)?16:23,'heading',navy,'center');x+=w+14;});
    doc.image(qr,53,535,{width:90,height:90});doc.link(53,535,90,90,verify);
    [['Certificate ID',certificate.certificateId],['Verification code',certificate.verificationCode],['Verify online','typinghub.in/certificate-verification']].forEach(([label,value],i)=>{
      text(label.toUpperCase(),157,539+i*28,330,8.5,'semibold',muted);text(value,157,551+i*28,330,10.5,'semibold',i===2?blue:navy);
    });
    doc.link(157,606,330,16,verify);
    text('Ajay Mehra',700,553,245,36,'signature','#1e3a8a','right');
    doc.moveTo(745,594).lineTo(945,594).lineWidth(.8).stroke('#94a3b8');
    text('Ajay Mehra',700,604,245,13,'heading',navy,'right');text('Authorised Signatory, TypingHub',650,624,295,10.5,'body',muted,'right');
    text('Practice certificate from TypingHub.in, an independent platform not affiliated with any government recruitment body.',50,663,900,8.5,'body',muted,'center');
    if(certificate.preview)text('DESIGN PREVIEW · NOT A VALID CERTIFICATE',625,32,320,8,'semibold','#b91c1c','center');
    doc.end();await completion;return destination;
  }catch(error){doc.destroy();stream.destroy();await fs.promises.unlink(destination).catch(()=>{});throw error;}
}
async function generatePDFCertificate(certificate) {
  const dir=path.join(os.tmpdir(),'typinghub-certificates');await fs.promises.mkdir(dir,{recursive:true});
  return writeCertificatePdf(certificate,path.join(dir,`certificate-${crypto.randomBytes(12).toString('hex')}.pdf`));
}
module.exports={generatePDFCertificate,writeCertificatePdf};
