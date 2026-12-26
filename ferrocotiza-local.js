/* Registro local de demostración. No es autenticación ni protección contra manipulación. */
(function (root) {
  'use strict';
  const PREFIX = 'ferrocotiza.registro.v1.';
  function phone(raw) {
    const text = String(raw || '').trim();
    if (!/^[+\d\s().-]+$/.test(text)) throw new Error('Escribe un WhatsApp válido con indicativo internacional.');
    let value = text.replace(/\D/g, '');
    if (text.startsWith('00')) value = value.slice(2);
    else if (!text.startsWith('+') && value.length === 10) value = '57' + value;
    if (!/^[1-9]\d{7,14}$/.test(value)) throw new Error('Colombia: 10 dígitos. Para otro país, usa + y el indicativo.');
    return value;
  }
  function id(prefix) {
    return prefix + '-' + (root.crypto?.randomUUID ? root.crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
  }
  function nameKey(name) { return name.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function key(businessId) {
    if (typeof businessId !== 'string' || !businessId.trim()) throw new Error('Falta identificar la ferretería.');
    return PREFIX + businessId;
  }
  function read(businessId) {
    const raw = root.localStorage.getItem(key(businessId));
    if (!raw) return {version: 1, customers: [], requests: []};
    let db;
    try { db = JSON.parse(raw); } catch { throw new Error('El registro local no se puede leer. No se sobrescribieron los datos.'); }
    if (db?.version !== 1 || !Array.isArray(db.customers) || !Array.isArray(db.requests)) throw new Error('Formato de registro local no compatible.');
    // Completar registros anteriores sin cambiar sus identificadores internos.
    const counters = new Map();
    for (const request of db.requests) {
      const number = request.phone || request.customerId;
      const last = counters.get(number) || 0;
      if (!Number.isSafeInteger(request.sequence) || request.sequence <= last) request.sequence = last + 1;
      counters.set(number, request.sequence);
    }
    return db;
  }
  function reference(request) {
    if (!Number.isSafeInteger(request.sequence) || request.sequence < 1) throw new Error('Falta el consecutivo de la solicitud.');
    return 'COT-' + String(request.sequence).padStart(4, '0');
  }
  function write(businessId, db) {
    try { root.localStorage.setItem(key(businessId), JSON.stringify(db)); }
    catch { throw new Error('No se pudo guardar el registro local. Comprueba el espacio y los permisos del navegador.'); }
  }
  function createRequest(businessId, rawName, rawPhone, now = new Date().toISOString()) {
    const name = String(rawName || '').trim().replace(/\s+/g, ' ').slice(0, 100);
    if (name.length < 2) throw new Error('Escribe el nombre del cliente (mínimo 2 caracteres).');
    const number = phone(rawPhone), db = read(businessId);
    let customer = db.customers.find(c => c.phone === number);
    if (!customer) {
      customer = {id: id('CLI'), name, phone: number, createdAt: now};
      db.customers.push(customer);
    }
    const previous = db.requests.filter(r => r.customerId === customer.id);
    const alerts = [];
    if (previous.length) alerts.push('repeat');
    if (nameKey(customer.name) !== nameKey(name)) alerts.push('name-change');
    const recent = previous.filter(r => Date.parse(now) - Date.parse(r.createdAt) >= 0 && Date.parse(now) - Date.parse(r.createdAt) < 24 * 60 * 60 * 1000);
    if (recent.length >= 2) alerts.push('frequent');
    const sequence = db.requests.filter(r => r.phone === number).reduce((max, r) => Math.max(max, r.sequence || 0), 0) + 1;
    const request = {id: id('SOL'), sequence, customerId: customer.id, submittedName: name, phone: number, createdAt: now, updatedAt: now, status: 'draft', items: [], notes: '', alerts};
    db.requests.push(request);
    write(businessId, db);
    return {customer, request};
  }
  function updateRequest(businessId, requestId, items, notes, status = 'draft') {
    const db = read(businessId), request = db.requests.find(r => r.id === requestId);
    if (!request) throw new Error('No encontramos la solicitud local. Registra de nuevo tus datos.');
    request.items = items.filter(p => p && Number.isFinite(Number(p.qty)) && Number(p.qty) > 0).slice(0, 2000).map(p => ({name: String(p.name).slice(0, 120), unit: String(p.unit || '').slice(0, 30), qty: Math.min(100000, Number(p.qty))}));
    request.notes = String(notes || '').slice(0, 600);
    request.status = ['prepared', 'quoted'].includes(status) ? status : 'draft';
    request.updatedAt = new Date().toISOString();
    if (request.items.length >= 10 && !request.alerts.includes('many-products')) request.alerts.push('many-products');
    write(businessId, db);
    return request;
  }
  root.FerroLocal = {phone, id, reference, read, createRequest, updateRequest};
})(globalThis);
