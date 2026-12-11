const spreadsheetNamespace='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const officeRelationship='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const packageRelationship='http://schemas.openxmlformats.org/package/2006/relationships';
const xmlHeader='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

function excelText(value){
  return String(value).slice(0,32767)
    .replace(/[^\u0009\u000a\u000d\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'')
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}

function worksheet(rows,widths,wrapColumn){
  const columns=widths.map((width,index)=>`<col min="${index+1}" max="${index+1}" width="${width}" customWidth="1"/>`).join('');
  const data=rows.map((row,index)=>`<row r="${index+1}">${row.map((value,column)=>{
    if(value==null)return '<c/>';
    if(typeof value==='number'&&Number.isFinite(value))return `<c><v>${value}</v></c>`;
    const style=column===wrapColumn?' s="1"':'';
    return `<c t="inlineStr"${style}><is><t xml:space="preserve">${excelText(value)}</t></is></c>`;
  }).join('')}</row>`).join('');
  return `${xmlHeader}<worksheet xmlns="${spreadsheetNamespace}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${columns}</cols><sheetData>${data}</sheetData></worksheet>`;
}

export async function downloadEditorWorkbook(filename,summary,raw){
  const zipUrl=new URL('jszip.js',import.meta.url);
  zipUrl.search=new URL(import.meta.url).search;
  const {default:JSZip}=await import(zipUrl.href);
  const workbook=new JSZip();
  const sheets=[
    {name:'Tổng hợp phiếu',rows:summary,widths:[14,38,12,26,19,...summary[0].slice(5,-2).map(()=>10),20,68],wrapColumn:summary[0].length-1},
    {name:'Dữ liệu gốc',rows:raw,widths:[14,38,12,26,15,9,60,16,20]}
  ];
  const workbookType='application/vnd.openxmlformats-officedocument.spreadsheetml';
  workbook.file('[Content_Types].xml',`${xmlHeader}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${workbookType}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${workbookType}.styles+xml"/>${sheets.map((sheet,index)=>`<Override PartName="/xl/worksheets/sheet${index+1}.xml" ContentType="${workbookType}.worksheet+xml"/>`).join('')}</Types>`);
  workbook.file('_rels/.rels',`${xmlHeader}<Relationships xmlns="${packageRelationship}"><Relationship Id="rId1" Type="${officeRelationship}/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  workbook.file('xl/workbook.xml',`${xmlHeader}<workbook xmlns="${spreadsheetNamespace}" xmlns:r="${officeRelationship}"><bookViews><workbookView/></bookViews><sheets>${sheets.map((sheet,index)=>`<sheet name="${sheet.name}" sheetId="${index+1}" r:id="rId${index+1}"/>`).join('')}</sheets></workbook>`);
  workbook.file('xl/_rels/workbook.xml.rels',`${xmlHeader}<Relationships xmlns="${packageRelationship}">${sheets.map((sheet,index)=>`<Relationship Id="rId${index+1}" Type="${officeRelationship}/worksheet" Target="worksheets/sheet${index+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${officeRelationship}/styles" Target="styles.xml"/></Relationships>`);
  workbook.file('xl/styles.xml',`${xmlHeader}<styleSheet xmlns="${spreadsheetNamespace}">
    <fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
    <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
    <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
    <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
    <cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
      <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs>
    <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
  </styleSheet>`);
  sheets.forEach((sheet,index)=>workbook.file(`xl/worksheets/sheet${index+1}.xml`,worksheet(sheet.rows,sheet.widths,sheet.wrapColumn)));

  const file=await workbook.generateAsync({type:'blob',mimeType:`${workbookType}.sheet`,compression:'DEFLATE'});
  const url=URL.createObjectURL(file);
  const link=document.createElement('a');
  link.href=url;
  link.download=filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60_000);
}
