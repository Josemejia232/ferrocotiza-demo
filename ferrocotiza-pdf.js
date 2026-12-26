/* PDF de demostración: precios públicos de Sheets; ejemplos locales solo si no se suministra precio. */
(function (root) {
  'use strict';
  const EXAMPLES = [
    ['Cemento gris 50 kg','bulto',32000],['Arena','m³',90000],['Gravilla','m³',110000],
    ['Ladrillo farol','unidad',1100],['Bloque de cemento','unidad',2600],['Varilla 3/8 × 6 m','unidad',18000],
    ['Malla electrosoldada','unidad',95000],['Alambre negro','kg',7500],['Puntilla','kg',8000],
    ['Estuco plástico','cuñete',48000],['Vinilo blanco','cuñete',130000],['Esmalte','galón',75000],
    ['Rodillo','unidad',12000],['Brocha 3 pulgadas','unidad',7000],['Lija','pliego',2000],
    ['Cerámica piso','m²',35000],['Porcelanato','m²',60000],['Pegante cerámico 25 kg','bulto',22000],
    ['Boquilla 2 kg','bolsa',9000],['Lámina drywall','unidad',32000],['Perfil drywall','unidad',7000],
    ['Panel PVC cielo raso','unidad',18000],['Tubo PVC sanitario 4 pulgadas','unidad',75000],
    ['Tubo presión 1/2 pulgada','unidad',18000],['Pegante PVC 1/4','unidad',28000],
    ['Sanitario','unidad',260000],['Lavamanos','unidad',110000],['Cable #12','metro',3200],
    ['Toma doble','unidad',8500],['Bombillo LED','unidad',7000]
  ];
  const normalize = value => String(value).trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
  const prices = new Map(EXAMPLES.map(([name,unit,value]) => [normalize(name)+'|'+normalize(unit),value]));
  const money = value => new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(value);
  function calculate(items) {
    if (!Array.isArray(items) || !items.length) throw new Error('Selecciona al menos un material para crear tu cotización.');
    if (items.length > 2000) throw new Error('La demo admite hasta 2.000 referencias por cotización.');
    const lines = items.map(item => {
      const qty = Number(item.qty);
      if (!Number.isFinite(qty) || qty <= 0 || qty > 100000) throw new Error('Revisa las cantidades de los materiales.');
      const price = Object.prototype.hasOwnProperty.call(item,'price') ? item.price : (prices.get(normalize(item.name)+'|'+normalize(item.unit)) ?? null);
      if(price!==null&&(typeof price!=='number'||!Number.isFinite(price)||price<0||price>1e9))throw new Error('Precio de catálogo inválido. Actualiza el catálogo.');
      return {name:String(item.name).slice(0,120),unit:String(item.unit).slice(0,30),qty,price,amount:price === null ? null : Math.round(price*qty)};
    });
    return {lines,total:lines.reduce((sum,line)=>sum+(line.amount??0),0),pending:lines.filter(line=>line.price===null).length};
  }
  async function create({business,client,phone,requestId,items,notes='',date=new Date()}) {
    if (!root.PDFLib) throw new Error('No se pudo cargar el generador de PDF. Recarga la página y vuelve a intentarlo.');
    const quote=calculate(items),{PDFDocument,StandardFonts,rgb}=root.PDFLib;
    const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
    doc.setTitle('Cotización de demostración - '+String(requestId));doc.setAuthor(String(business.name));doc.setSubject('Precios de ejemplo. Transporte no incluido.');
    const colors={ink:rgb(.09,.16,.23),muted:rgb(.36,.42,.48),line:rgb(.86,.88,.9),soft:rgb(.96,.97,.98),yellow:rgb(.96,.72,0)};
    const width=595.28,height=841.89,left=42,right=553.28,bottom=60;
    let page,y;
    function safe(value) { return Array.from(String(value)).map(char=>{if(char==='\n'||char==='\r')return ' ';try{font.encodeText(char);return char;}catch{return '?';}}).join(''); }
    function text(value,x,baseline,size=10,heavy=false,color=colors.ink){page.drawText(safe(value),{x,y:baseline,size,font:heavy?bold:font,color});}
    function wrap(value,maxWidth,size=10,heavy=false){
      const f=heavy?bold:font,lines=[];
      for(const paragraph of String(value).split(/\r?\n/)){
        let current='';
        for(const word of safe(paragraph).split(/\s+/)){
          if(!word)continue;
          const candidate=current?current+' '+word:word;
          if(f.widthOfTextAtSize(candidate,size)<=maxWidth){current=candidate;continue;}
          if(current){lines.push(current);current='';}
          if(f.widthOfTextAtSize(word,size)<=maxWidth){current=word;continue;}
          for(const char of word){if(current&&f.widthOfTextAtSize(current+char,size)>maxWidth){lines.push(current);current='';}current+=char;}
        }
        lines.push(current.trimEnd());
      }
      return lines.length?lines:[''];
    }
    function newPage(){page=doc.addPage([width,height]);y=height-45;text('FERROCOTIZA / COTIZACIÓN DE DEMOSTRACIÓN',left,y,9,true,colors.muted);page.drawRectangle({x:left,y:y-13,width:right-left,height:3,color:colors.yellow});y-=40;}
    function need(space){if(y-space<bottom)newPage();}
    function paragraph(value,{size=10,heavy=false,color=colors.ink,gap=8,maxWidth=right-left}={}){for(const line of wrap(value,maxWidth,size,heavy)){need(size+6);text(line,left,y,size,heavy,color);y-=size+5;}y-=gap;}
    function rightText(value,x,baseline,size=10,heavy=false){const f=heavy?bold:font,t=safe(value);text(t,x-f.widthOfTextAtSize(t,size),baseline,size,heavy);}
    function tableHead(){need(45);page.drawRectangle({x:left,y:y-10,width:right-left,height:27,color:colors.soft});text('MATERIAL',left+8,y,8,true,colors.muted);text('CANTIDAD',298,y,8,true,colors.muted);rightText('PRECIO / COP',445,y,8,true);rightText('IMPORTE / COP',right-8,y,8,true);y-=31;}
    newPage();
    paragraph(business.name,{size:23,heavy:true,gap:5});
    paragraph('Cotización: '+requestId,{size:9,color:colors.muted,gap:2});
    const issued=new Date(date),valid=new Date(issued);valid.setDate(valid.getDate()+7);
    paragraph('Fecha: '+issued.toLocaleDateString('es-CO')+'  |  Vigencia: hasta '+valid.toLocaleDateString('es-CO'),{size:9,color:colors.muted,gap:12});
    paragraph('Cliente: '+client,{heavy:true,gap:2});paragraph('WhatsApp: '+phone,{size:9,gap:14});
    tableHead();
    for(const line of quote.lines){
      const names=wrap(line.name,238,10),units=wrap(line.qty.toLocaleString('es-CO')+' '+line.unit,66,9),rowHeight=Math.max(names.length*15,units.length*14,28)+10;
      if(y-rowHeight<bottom){newPage();tableHead();}
      names.forEach((name,i)=>text(name,left+8,y-i*15,10));units.forEach((unit,i)=>text(unit,298,y-i*14,9));
      rightText(line.price===null?'Pendiente':money(line.price),445,y,9);rightText(line.amount===null?'Pendiente':money(line.amount),right-8,y,9,true);
      y-=rowHeight;page.drawLine({start:{x:left,y:y+12},end:{x:right,y:y+12},thickness:.5,color:colors.line});
    }
    need(85);y-=9;page.drawRectangle({x:left,y:y-37,width:right-left,height:49,color:colors.soft});text(quote.pending?'SUBTOTAL CON PRECIO / COP':'TOTAL PRODUCTOS / COP',left+12,y-7,9,true);rightText(money(quote.total),right-12,y-10,22,true);y-=62;
    paragraph('TRANSPORTE NO INCLUIDO.',{heavy:true,size:11,gap:2});paragraph('El sistema cotiza únicamente los productos. El transporte se acuerda por separado con la ferretería.',{size:9,color:colors.muted,gap:10});
    if(quote.pending)paragraph('Cotización parcial: '+quote.pending+' referencia(s) sin precio de ejemplo. No se incluyen en el subtotal y requieren revisión de la ferretería.',{size:9,heavy:true,gap:10});
    if(notes.trim())paragraph('Notas del cliente: '+notes.trim().slice(0,600),{size:9,gap:10});
    paragraph('DEMO: los precios son ilustrativos y no constituyen una oferta comercial. Este PDF no confirma existencias ni reserva materiales. No se calculan impuestos adicionales. No es una factura de venta.',{size:8,color:colors.muted,gap:8});
    if(business.phone)paragraph('Contacto de la ferretería: '+business.phone,{size:9,color:colors.muted,gap:0});
    const pages=doc.getPages();pages.forEach((p,index)=>{p.drawLine({start:{x:left,y:43},end:{x:right,y:43},thickness:.5,color:colors.line});p.drawText('Precios de ejemplo | Transporte no incluido',{x:left,y:28,size:8,font,color:colors.muted});p.drawText((index+1)+' / '+pages.length,{x:right-30,y:28,size:8,font,color:colors.muted});});
    return {bytes:await doc.save(),filename:'Cotizacion-demo-'+String(requestId).replace(/[^a-zA-Z0-9-]/g,'').slice(0,65)+'.pdf',...quote};
  }
  root.FerroPDF={calculate,create};
})(globalThis);
