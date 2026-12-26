/* Catálogo público de muestra. No usar esta conexión para datos privados. */
(function(root){
  'use strict';
  const spreadsheetId='1TkKmkMvbSwnz9FncLT_EEcB1a0U9PbkNj0_UldNVNS4';
  const url='https://docs.google.com/spreadsheets/d/'+spreadsheetId+'/gviz/tq?tqx=out:csv&gid=0';
  const normalize=value=>String(value).trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function csv(text){
    if(!text.trim())throw Error('La hoja está vacía. Agrega los encabezados y productos de la plantilla.');
    if(/^\s*</.test(text))throw Error('Google no entregó un CSV público. Revisa los permisos de lectura.');
    const rows=[];let row=[],cell='',quoted=false;
    text=text.replace(/^\uFEFF/,'');
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(c==='"'){
        if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;
      }else if(c===','&&!quoted){row.push(cell);cell='';}
      else if((c==='\n'||c==='\r')&&!quoted){
        if(c==='\r'&&text[i+1]==='\n')i++;
        row.push(cell);rows.push(row);row=[];cell='';
      }else cell+=c;
    }
    if(quoted)throw Error('CSV inválido: comillas sin cerrar.');
    if(cell||row.length){row.push(cell);rows.push(row);}
    return rows.filter(r=>r.some(c=>c.trim()));
  }
  function price(value){
    let s=String(value).trim().replace(/^(?:COP\s*)?\$?\s*/i,'').replace(/\s/g,'');
    if(!s)return null;
    // Formato colombiano: 32.000 o 32.000,50; también número sin separadores.
    if(/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(s))s=s.replace(/\./g,'').replace(',','.');
    else if(/^\d+(?:,\d{1,2})?$/.test(s))s=s.replace(',','.');
    else if(!/^\d+\.\d{1,2}$/.test(s))throw Error('Precio inválido. Usa 32000 o 32.000,50.');
    const n=Number(s);
    if(!Number.isFinite(n)||n<0||n>1e9)throw Error('Precio fuera del rango permitido.');
    return n;
  }
  function parse(text){
    const rows=csv(text),headers=rows.shift().map(normalize);
    const aliases={code:['codigo','sku'],name:['producto','nombre','descripcion'],unit:['unidad'],price:['precio','precio de venta','precio venta'],available:['disponible','activo']};
    const indexes=Object.fromEntries(Object.entries(aliases).map(([k,v])=>[k,headers.findIndex(h=>v.includes(h))]));
    for(const k of ['name','unit','price'])if(indexes[k]<0)throw Error('Faltan columnas: Producto, Unidad y Precio son obligatorias.');
    if(rows.length>2000)throw Error('Máximo 2.000 productos por catálogo.');
    const seen=new Set(),result=[];
    rows.forEach((row,i)=>{
      const get=k=>indexes[k]<0?'':String(row[indexes[k]]??'').trim();
      const available=normalize(get('available'));
      if(['no','false','0','inactivo'].includes(available))return;
      if(available&&!['si','true','1','activo'].includes(available))throw Error('Fila '+(i+2)+': Disponible debe ser Sí o No.');
      const name=get('name'),unit=get('unit'),code=get('code')||normalize(name)+'|'+normalize(unit);
      if(!name||!unit||name.length>120||unit.length>30)throw Error('Fila '+(i+2)+': revisa Producto y Unidad.');
      if(seen.has(code))throw Error('Fila '+(i+2)+': código o producto duplicado.');
      seen.add(code);
      let value;try{value=price(get('price'));}catch(e){throw Error('Fila '+(i+2)+': '+e.message);}
      result.push({id:result.length,code,name,unit,price:value,qty:0});
    });
    if(!result.length)throw Error('No hay productos disponibles en la hoja.');
    return result;
  }
  async function load(){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    try{
      const response=await root.fetch(url+'&_='+Date.now(),{credentials:'omit',cache:'no-store',signal:controller.signal});
      if(!response.ok)throw Error('Google Sheets respondió HTTP '+response.status+'.');
      const text=await response.text();
      if(text.length>2000000)throw Error('El catálogo es demasiado grande.');
      return parse(text);
    }catch(e){
      if(e.name==='AbortError')throw Error('Google Sheets tardó demasiado. Intenta actualizar de nuevo.');
      throw e;
    }finally{clearTimeout(timer);}
  }
  root.FerroSheets={load,parse,price,url};
})(globalThis);
