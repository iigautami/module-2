const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function ascii85Decode(str) {
  // Strip whitespace and delimiters
  let s = str.replace(/<~|~>|\s/g, '');
  const out = [];
  let i = 0;
  while (i < s.length) {
    if (s[i] === 'z') {
      out.push(0, 0, 0, 0);
      i++;
      continue;
    }
    const chunk = s.slice(i, i + 5);
    let val = 0;
    const pad = 5 - chunk.length;
    let padded = chunk;
    for (let p = 0; p < pad; p++) padded += 'u';
    for (let j = 0; j < 5; j++) {
      val = val * 85 + (padded.charCodeAt(j) - 33);
    }
    const b0 = (val >>> 24) & 0xff;
    const b1 = (val >>> 16) & 0xff;
    const b2 = (val >>> 8) & 0xff;
    const b3 = val & 0xff;
    const bytes = [b0, b1, b2, b3];
    for (let k = 0; k < 4 - pad; k++) {
      out.push(bytes[k]);
    }
    i += chunk.length;
  }
  return Buffer.from(out);
}

function extractTextFromPDF(filePath) {
  const buf = fs.readFileSync(filePath);
  const textMatches = [];
  let pos = 0;
  
  while (pos < buf.length) {
    const streamStart = buf.indexOf('stream', pos);
    if (streamStart === -1) break;
    
    const streamEnd = buf.indexOf('endstream', streamStart);
    if (streamEnd === -1) break;
    
    // Check preceding dictionary for filters
    const objStart = buf.lastIndexOf('<<', streamStart);
    let isAscii85 = false;
    let isFlate = false;
    if (objStart !== -1 && objStart < streamStart) {
      const dictStr = buf.subarray(objStart, streamStart).toString('latin1');
      if (dictStr.includes('ASCII85Decode')) isAscii85 = true;
      if (dictStr.includes('FlateDecode')) isFlate = true;
    }
    
    let sStart = streamStart + 6;
    if (buf[sStart] === 0x0d && buf[sStart+1] === 0x0a) sStart += 2;
    else if (buf[sStart] === 0x0a || buf[sStart] === 0x0d) sStart += 1;
    
    let sEnd = streamEnd;
    if (buf[sEnd-2] === 0x0d && buf[sEnd-1] === 0x0a) sEnd -= 2;
    else if (buf[sEnd-1] === 0x0a || buf[sEnd-1] === 0x0d) sEnd -= 1;
    
    let streamData = buf.subarray(sStart, sEnd);
    if (isAscii85) {
      streamData = ascii85Decode(streamData.toString('latin1'));
    }
    
    let decompressed;
    try {
      decompressed = zlib.inflateSync(streamData);
    } catch(e) {
      try {
        decompressed = zlib.inflateRawSync(streamData);
      } catch(e2) {
        decompressed = streamData;
      }
    }
    
    const str = decompressed.toString('latin1');
    
    // Extract BT ... ET blocks
    const btRegex = /BT([\s\S]*?)ET/g;
    let btMatch;
    while ((btMatch = btRegex.exec(str)) !== null) {
      const block = btMatch[1];
      
      const regex = /\((.*?)\)\s*Tj|\[(.*?)\]\s*TJ/g;
      let m;
      while ((m = regex.exec(block)) !== null) {
        if (m[1] !== undefined) {
          textMatches.push(cleanPdfText(m[1]));
        } else if (m[2] !== undefined) {
          const innerMatches = m[2].match(/\((.*?)\)/g);
          if (innerMatches) {
            textMatches.push(innerMatches.map(s => cleanPdfText(s.slice(1, -1))).join(''));
          }
        }
      }
    }
    
    pos = streamEnd + 9;
  }
  
  return textMatches.join('\n');
}

function cleanPdfText(str) {
  return str
    .replace(/\\([0-7]{1,3})/g, (match, oct) => String.fromCharCode(parseInt(oct, 8)))
    .replace(/\\r/g, '\r')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\b/g, '\b')
    .replace(/\\f/g, '\f')
    .replace(/\\([()\\])/g, '$1');
}

const dir = 'D:/NeuroNest/apps/desktop/module2/module2_activities';
const files = [
  'NeuroNest_Manners_yesno.pdf',
  'Manners_Sorting_Bucket.pdf',
  'NeuroNest_Manners_FillUps_Final.pdf'
];

for (const file of files) {
  const fullPath = path.join(dir, file);
  if (fs.existsSync(fullPath)) {
    const text = extractTextFromPDF(fullPath);
    const outName = file.replace('.pdf', '_extracted.txt');
    fs.writeFileSync(path.join(dir, outName), text, 'utf-8');
    console.log(`Extracted ${file} -> ${outName} (${text.length} chars)`);
  }
}
