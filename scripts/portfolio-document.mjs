import { readFile, writeFile, access } from "node:fs/promises";
import { join } from "node:path";

// Compile the already published portfolio selection into an offline PDF,
// without replacing the original presentation or introducing a runtime dependency.
function jpegInfo(buffer) {
  if(buffer.readUInt16BE(0)!==0xffd8) throw new Error("JPEG inválido");
  let p=2;
  while(p<buffer.length){
    if(buffer[p++]!==0xff)throw new Error("Marcador JPEG inválido");
    while(buffer[p]===0xff)p++;
    const marker=buffer[p++];
    if(marker===0xda||marker===0xd9)break;
    if(marker===1||(marker>=0xd0&&marker<=0xd7))continue;
    const size=buffer.readUInt16BE(p);
    if(size<2||p+size>buffer.length)throw new Error("Segmento JPEG inválido");
    if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)){
      const height=buffer.readUInt16BE(p+3),width=buffer.readUInt16BE(p+5),channels=buffer[p+7];
      if(!width||!height||![1,3].includes(channels)||buffer[p+2]!==8)throw new Error("JPEG não suportado");
      return {width,height,channels};
    }
    p+=size;
  }
  throw new Error("Dimensões JPEG não encontradas");
}
export function makeSelectionPdf(images){
  const blocks=[Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n","latin1")],offsets=[0];let length=blocks[0].length;
  const add=(id,...parts)=>{offsets[id]=length;const object=Buffer.concat([Buffer.from(id+" 0 obj\n"),...parts.map(p=>Buffer.isBuffer(p)?p:Buffer.from(p)),Buffer.from("\nendobj\n")]);blocks.push(object);length+=object.length;};
  add(1,"<< /Type /Catalog /Pages 2 0 R >>");
  add(2,"<< /Type /Pages /Count "+images.length+" /Kids ["+images.map((_,i)=>(3+3*i)+" 0 R").join(" ")+"] >>");
  images.forEach((jpeg,i)=>{
    const {width,height,channels}=jpegInfo(jpeg);
    const page=3+3*i,img=page+1,draw=page+2;
    const w=720,h=Number((720*height/width).toFixed(3));
    const stream="q\n"+w+" 0 0 "+h+" 0 0 cm\n/Im0 Do\nQ\n";
    add(page,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+w+" "+h+"] /Resources << /XObject << /Im0 "+img+" 0 R >> >> /Contents "+draw+" 0 R >>");
    add(img,"<< /Type /XObject /Subtype /Image /Width "+width+" /Height "+height+" /ColorSpace "+(channels===1?"/DeviceGray":"/DeviceRGB")+" /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpeg.length+" >>\nstream\n",jpeg,"\nendstream");
    add(draw,"<< /Length "+Buffer.byteLength(stream)+" >>\nstream\n"+stream+"endstream");
  });
  blocks.push(Buffer.from("xref\n0 "+offsets.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+length+"\n%%EOF\n"));
  return Buffer.concat(blocks);
}
export async function preparePortfolioDocuments(root,catalog){
  const numbers=[...new Set(catalog.groups.flatMap(g=>g.records.map(([page])=>page)))].sort((a,b)=>a-b);
  const images=await Promise.all(numbers.map(n=>readFile(join(root,"assets/img/idealizador/portfolio/paginas",n+".jpg"))));
  await writeFile(join(root,catalog.selectionDocument),makeSelectionPdf(images));
  // The full source presentation is shown only if actually committed and available.
  delete catalog.document;
  try {await access(join(root,catalog.originalDocument));catalog.document=catalog.originalDocument;} catch(error){if(error.code!=="ENOENT")throw error;}
}
