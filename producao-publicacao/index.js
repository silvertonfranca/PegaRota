var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/admin.ts
var ADMIN_HTML = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dashboard do Admin PegaRota</title>
<style>
:root{--navy:#0a1634;--green:#20c24a;--yellow:#ffc400;--red:#e53935;--bg:#f4f6fb;--muted:#5b6b8c;--line:#dde3f0}
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;background:var(--bg);color:var(--navy)}
header{background:var(--navy);color:#fff;padding:18px 24px;display:flex;justify-content:space-between;align-items:center}
.logo{font-size:26px;font-weight:800}.logo span{color:var(--green)}main{max-width:1180px;margin:auto;padding:24px}
.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;margin:14px 0;box-shadow:0 8px 24px rgba(10,22,52,.06)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}.num{font-size:30px;font-weight:800}
label{display:block;font-size:13px;color:var(--muted);margin:10px 0 4px}input,select,textarea{width:100%;padding:11px;border:1px solid var(--line);border-radius:10px}
button{background:var(--green);border:0;border-radius:10px;padding:11px 16px;font-weight:700;cursor:pointer}
button.secondary{background:#eef1f8}button.danger{background:var(--red);color:#fff}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:9px;border-bottom:1px solid var(--line);font-size:14px}
.badge{display:inline-block;padding:3px 8px;border-radius:99px;background:#fff3c4}.hidden{display:none}.error{color:var(--red)}
</style></head><body>
<header><div class="logo">Pega<span>Rota</span> Admin</div><button id="logout" class="secondary hidden">Sair</button></header>
<main>
<section id="login" class="card"><h1>Acesso do admin</h1><p>Login separado do aplicativo. Use senha forte e c\xF3digo do autenticador quando estiver configurado.</p>
<label>E-mail</label><input id="email" type="email" autocomplete="username">
<label>Senha</label><input id="password" type="password" autocomplete="current-password">
<label>C\xF3digo do autenticador (se configurado)</label><input id="totp" inputmode="numeric" autocomplete="one-time-code">
<p id="loginError" class="error"></p><button id="loginBtn">Entrar</button></section>

<section id="panel" class="hidden">
<div class="grid" id="cards"></div>
<section class="card"><h2>Configura\xE7\xF5es</h2><div class="grid">
<div><label>Cobrar taxa do motorista</label><select id="feeEnabled"><option value="true">Ligada</option><option value="false">Desligada</option></select></div>
<div><label>Taxa (%)</label><input id="feePercent" type="number" step="0.1" min="0" max="100"></div>
<div><label>Carro m\xEDnimo (centavos)</label><input id="carroMin" type="number"></div>
<div><label>Carro por km (centavos)</label><input id="carroKm" type="number"></div>
<div><label>Cidade de lan\xE7amento</label><input id="launchCity"></div>
<div><label>Raio da origem (km)</label><input id="radius" type="number" step="0.1"></div>
</div><p><button id="saveSettings">Salvar configura\xE7\xF5es</button></p><p id="settingsMsg"></p></section>
<section class="card"><h2>Motoristas aguardando aprova\xE7\xE3o</h2><div id="drivers"></div></section>
<section class="card"><h2>Corridas recentes</h2><div id="rides"></div></section>
<section class="card"><h2>Suporte aberto</h2><div id="support"></div></section>
<section class="card"><h2>Registro de altera\xE7\xF5es</h2><div id="audit"></div></section>
</section></main>
<script>
const $=id=>document.getElementById(id);
async function api(path,opt={}){const r=await fetch(path,{headers:{'content-type':'application/json'},...opt});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Erro');return d}
function money(c){return (c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function load(){
 const d=await api('/api/admin/overview');
 $('login').classList.add('hidden');$('panel').classList.remove('hidden');$('logout').classList.remove('hidden');
 $('cards').innerHTML=[['Corridas hoje',d.ridesToday],['Motoristas online',d.driversOnline],['Aguardando aprova\xE7\xE3o',d.pendingDrivers],['Taxas hoje',money(d.feesTodayCents)],['Recargas pendentes',d.pendingRecharges],['Suporte aberto',d.openSupport]].map(x=>'<div class="card"><div>'+x[0]+'</div><div class="num">'+x[1]+'</div></div>').join('');
 const s=d.settings;$('feeEnabled').value=String(s.fee_enabled);$('feePercent').value=s.fee_percent_bp/100;$('carroMin').value=s.carro_min_cents;$('carroKm').value=s.carro_per_km_cents;$('launchCity').value=s.launch_city;$('radius').value=s.origin_radius_km;
 $('drivers').innerHTML=d.pendingDriverList.length?'<table><tr><th>Nome</th><th>Categoria</th><th>Placa</th><th></th></tr>'+d.pendingDriverList.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.category)+'</td><td>'+esc(x.plate)+'</td><td><button onclick="decideDriver(\\''+x.user_id+'\\',true)">Aprovar</button> <button class="danger" onclick="decideDriver(\\''+x.user_id+'\\',false)">Recusar</button></td></tr>').join('')+'</table>':'Nenhum motorista aguardando.';
 $('rides').innerHTML=d.recentRides.length?'<table><tr><th>Status</th><th>Categoria</th><th>Origem</th><th>Destino</th><th>Valor</th></tr>'+d.recentRides.map(x=>'<tr><td><span class="badge">'+esc(x.status)+'</span></td><td>'+esc(x.category)+'</td><td>'+esc(x.origin_label)+'</td><td>'+esc(x.destination_label)+'</td><td>'+money(x.final_fare_cents||x.offer_fare_cents)+'</td></tr>').join('')+'</table>':'Nenhuma corrida ainda.';
 $('support').innerHTML=d.supportList.length?d.supportList.map(x=>'<p><strong>'+esc(x.subject)+'</strong> \u2014 '+esc(x.status)+'</p>').join(''):'Nenhum chamado aberto.';
 $('audit').innerHTML=d.auditList.length?d.auditList.map(x=>'<p>'+new Date(x.created_at).toLocaleString('pt-BR')+' \u2014 '+esc(x.action)+' em '+esc(x.entity)+'</p>').join(''):'Sem altera\xE7\xF5es registradas.';
}
window.decideDriver=async(id,approve)=>{await api('/api/admin/drivers/'+id+'/decision',{method:'POST',body:JSON.stringify({approve})});load()};
$('loginBtn').onclick=async()=>{try{await api('/api/admin/login',{method:'POST',body:JSON.stringify({email:$('email').value,password:$('password').value,totp:$('totp').value})});load()}catch(e){$('loginError').textContent=e.message}};
$('logout').onclick=async()=>{await api('/api/admin/logout',{method:'POST',body:'{}'});location.reload()};
$('saveSettings').onclick=async()=>{try{await api('/api/admin/settings',{method:'PUT',body:JSON.stringify({fee_enabled:$('feeEnabled').value==='true',fee_percent_bp:Math.round(Number($('feePercent').value)*100),carro_min_cents:Number($('carroMin').value),carro_per_km_cents:Number($('carroKm').value),launch_city:$('launchCity').value,origin_radius_km:Number($('radius').value)})});$('settingsMsg').textContent='Configura\xE7\xF5es salvas.';load()}catch(e){$('settingsMsg').textContent=e.message}};
load().catch(()=>{});
<\/script></body></html>`;

// src/auth.ts
var PASSWORD_MIN_LENGTH = 8;
var PASSWORD_MAX_LENGTH = 128;
var LOGIN_MAX_FAILURES = 5;
var LOGIN_LOCK_MS = 15 * 6e4;
var PASSWORD_RESET_TTL_MS = 30 * 6e4;
function normalizeEmail(value) {
  return String(value ?? "").trim().toLowerCase();
}
__name(normalizeEmail, "normalizeEmail");
function validateEmail(value) {
  const email = normalizeEmail(value);
  if (email.length < 5 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.includes("..")) {
    throw new Error("email_invalido");
  }
  return email;
}
__name(validateEmail, "validateEmail");
function validatePassword(password, confirmation) {
  const value = String(password ?? "");
  if (value.length < PASSWORD_MIN_LENGTH) throw new Error("senha_curta");
  if (value.length > PASSWORD_MAX_LENGTH) throw new Error("senha_muito_longa");
  if (!/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(value) || !/\d/.test(value)) {
    throw new Error("senha_fraca");
  }
  if (confirmation !== void 0 && String(confirmation ?? "") !== value) {
    throw new Error("senhas_nao_conferem");
  }
  return value;
}
__name(validatePassword, "validatePassword");
function loginLockUntil(failedAttempts, now2) {
  return failedAttempts >= LOGIN_MAX_FAILURES ? now2 + LOGIN_LOCK_MS : null;
}
__name(loginLockUntil, "loginLockUntil");
function passwordResetIsUsable(input) {
  return input.usedAt === null && input.now < input.expiresAt;
}
__name(passwordResetIsUsable, "passwordResetIsUsable");
function bytesToBase64(bytes) {
  return btoa(String.fromCharCode(...bytes));
}
__name(bytesToBase64, "bytesToBase64");
function base64ToBytes(value) {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}
__name(base64ToBytes, "base64ToBytes");
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
__name(timingSafeEqual, "timingSafeEqual");
var PBKDF2_ITERATIONS = 1e5;
async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS },
    key,
    256
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToBase64(salt)}$${bytesToBase64(new Uint8Array(bits))}`;
}
__name(hashPassword, "hashPassword");
async function verifyPassword(password, stored) {
  if (!stored) {
    await hashPassword(password || "senha-invalida-123");
    return false;
  }
  const [kind, iterationsRaw, saltB64, hashB64] = stored.split("$");
  const iterations = Number(iterationsRaw);
  if (kind !== "pbkdf2" || !Number.isInteger(iterations) || iterations < 1e5 || !saltB64 || !hashB64) {
    return false;
  }
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: base64ToBytes(saltB64), iterations },
      key,
      256
    );
    return timingSafeEqual(bytesToBase64(new Uint8Array(bits)), hashB64);
  } catch {
    return false;
  }
}
__name(verifyPassword, "verifyPassword");

// src/email.ts
var DEFAULT_EMAIL_FROM = "pegarota@pegarota.gastrofoodsys.com.br";
var DEFAULT_APP_BASE_URL = "https://pegarota.gastrofoodsys.com.br";
function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
__name(escapeHtml, "escapeHtml");
function firstName(name) {
  return name.trim().split(/\s+/)[0] || "Ol\xE1";
}
__name(firstName, "firstName");
function layout(env, title, bodyHtml) {
  const baseUrl = (env.APP_BASE_URL || DEFAULT_APP_BASE_URL).replace(/\/$/, "");
  const logoUrl = env.EMAIL_LOGO_URL || `${baseUrl}/assets/logo-pegarota.png`;
  return `<!doctype html>
<html lang="pt-BR"><body style="margin:0;background:#f4f6f8;font-family:Arial,sans-serif;color:#0a1634">
  <div style="max-width:560px;margin:0 auto;padding:28px 18px">
    <div style="background:#ffffff;border-radius:18px;padding:30px 26px">
      <img src="${escapeHtml(logoUrl)}" alt="PegaRota" width="190" style="display:block;max-width:190px;height:auto;margin:0 0 24px">
      <h1 style="font-size:26px;line-height:1.2;margin:0 0 16px">${escapeHtml(title)}</h1>
      ${bodyHtml}
      <p style="font-size:13px;line-height:1.5;color:#5b6575;margin:28px 0 0">PegaRota \u2014 Sua rota. Seu pre\xE7o.</p>
    </div>
  </div>
</body></html>`;
}
__name(layout, "layout");
function envelope(env, kind, to, subject, text, html) {
  const from = env.EMAIL_FROM || DEFAULT_EMAIL_FROM;
  return {
    kind,
    from,
    fromName: env.EMAIL_FROM_NAME || "PegaRota",
    replyTo: from,
    to,
    subject,
    text,
    html
  };
}
__name(envelope, "envelope");
function welcomeEmail(env, input) {
  const name = firstName(input.name);
  const subject = "Bem-vindo ao PegaRota";
  const text = `Ol\xE1, ${name}!

Sua conta no PegaRota foi criada. Voc\xEA j\xE1 pode pedir sua corrida pelo aplicativo.

Para trabalhar como motorista, abra o menu do aplicativo e toque em \u201CTrabalhar como motorista\u201D.

Nunca compartilhe sua senha. A equipe do PegaRota nunca vai pedir sua senha por e-mail, telefone ou mensagem.

PegaRota \u2014 Sua rota. Seu pre\xE7o.`;
  const html = layout(
    env,
    `Bem-vindo ao PegaRota, ${name}!`,
    `<p style="font-size:16px;line-height:1.6;margin:0 0 14px">Sua conta foi criada. Voc\xEA j\xE1 pode pedir sua corrida pelo aplicativo.</p>
     <p style="font-size:16px;line-height:1.6;margin:0 0 14px">Para trabalhar como motorista, abra o menu do aplicativo e toque em <strong>\u201CTrabalhar como motorista\u201D</strong>.</p>
     <p style="font-size:14px;line-height:1.6;margin:0;color:#5b6575">Nunca compartilhe sua senha. A equipe do PegaRota nunca vai pedir sua senha por e-mail, telefone ou mensagem.</p>`
  );
  return envelope(env, "welcome", input.email, subject, text, html);
}
__name(welcomeEmail, "welcomeEmail");
function passwordResetEmail(env, input) {
  const name = firstName(input.name);
  const baseUrl = (env.APP_BASE_URL || DEFAULT_APP_BASE_URL).replace(/\/$/, "");
  const resetUrl = `${baseUrl}/redefinir-senha?token=${encodeURIComponent(input.token)}`;
  const subject = "Redefina sua senha do PegaRota";
  const text = `Ol\xE1, ${name}!

Recebemos um pedido para redefinir a senha da sua conta no PegaRota.

Abra este endere\xE7o em at\xE9 30 minutos:
${resetUrl}

O link s\xF3 pode ser usado uma vez. Se n\xE3o foi voc\xEA que pediu, ignore este e-mail; sua senha continua a mesma.

PegaRota \u2014 Sua rota. Seu pre\xE7o.`;
  const html = layout(
    env,
    "Redefina sua senha",
    `<p style="font-size:16px;line-height:1.6;margin:0 0 14px">Ol\xE1, ${escapeHtml(name)}! Recebemos um pedido para redefinir a senha da sua conta no PegaRota.</p>
     <p style="margin:22px 0"><a href="${escapeHtml(resetUrl)}" style="display:inline-block;background:#20c24a;color:#ffffff;text-decoration:none;font-weight:bold;border-radius:12px;padding:14px 20px">Criar nova senha</a></p>
     <p style="font-size:14px;line-height:1.6;margin:0 0 10px;color:#5b6575">O link vale por 30 minutos e s\xF3 pode ser usado uma vez.</p>
     <p style="font-size:14px;line-height:1.6;margin:0;color:#5b6575">Se n\xE3o foi voc\xEA que pediu, ignore este e-mail. Sua senha continua a mesma.</p>`
  );
  return envelope(env, "password_reset", input.email, subject, text, html);
}
__name(passwordResetEmail, "passwordResetEmail");
async function sendTransactionalEmail(env, message) {
  if (!env.EMAIL_PROVIDER_WEBHOOK_URL) throw new Error("provedor_email_nao_configurado");
  const response = await fetch(env.EMAIL_PROVIDER_WEBHOOK_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${env.EMAIL_PROVIDER_TOKEN ?? ""}`
    },
    body: JSON.stringify({ from: `${message.fromName || "PegaRota"} <${message.from}>`, to: [message.to], reply_to: "contato.pegarota@gastrofoodsys.com.br", subject: message.subject, text: message.text, html: message.html })
  });
  if (!response.ok) throw new Error("falha_envio_email");
  let providerMessageId = null;
  try {
    const data = await response.json();
    const candidate = data.id ?? data.messageId ?? data.message_id;
    providerMessageId = typeof candidate === "string" ? candidate : null;
  } catch {
  }
  return { providerMessageId };
}
__name(sendTransactionalEmail, "sendTransactionalEmail");

// src/rules.ts
function minimumFareCents(category, table) {
  return category === "moto" ? table.motoMinCents : table.carroMinCents;
}
__name(minimumFareCents, "minimumFareCents");
function suggestedFareCents(category, distanceM, table) {
  if (!Number.isFinite(distanceM) || distanceM < 0) throw new Error("distancia_invalida");
  const perKm = category === "moto" ? table.motoPerKmCents : table.carroPerKmCents;
  const raw = minimumFareCents(category, table) + distanceM / 1e3 * perKm;
  return Math.round(raw / 50) * 50;
}
__name(suggestedFareCents, "suggestedFareCents");
function validateOfferCents(category, offerCents, table) {
  if (!Number.isInteger(offerCents) || offerCents < minimumFareCents(category, table)) {
    throw new Error("oferta_abaixo_do_minimo");
  }
}
__name(validateOfferCents, "validateOfferCents");
function appFeeCents(finalFareCents, feeEnabled, feePercentBp) {
  if (!feeEnabled) return 0;
  if (feePercentBp < 0 || feePercentBp > 1e4) throw new Error("taxa_invalida");
  return Math.round(finalFareCents * feePercentBp / 1e4);
}
__name(appFeeCents, "appFeeCents");
function waitFeeCents(waitSeconds, freeSeconds = 300, centsPerMinute = 100) {
  const extra = Math.max(0, Math.floor(waitSeconds) - freeSeconds);
  return Math.round(extra / 60 * centsPerMinute);
}
__name(waitFeeCents, "waitFeeCents");
function driverCanReceive(input) {
  if (!input.approved || !input.online) return false;
  if (input.driverCategory !== input.rideCategory) return false;
  if (input.paymentMethod === "maquininha" && !input.hasCardMachine) return false;
  if (input.feeEnabled && input.balanceCents < input.estimatedFeeCents) return false;
  return true;
}
__name(driverCanReceive, "driverCanReceive");
function haversineKm(aLat, aLng, bLat, bLng) {
  const rad = /* @__PURE__ */ __name((deg) => deg * Math.PI / 180, "rad");
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
__name(haversineKm, "haversineKm");
function originAllowed(input) {
  return haversineKm(input.originLat, input.originLng, input.launchLat, input.launchLng) <= input.radiusKm;
}
__name(originAllowed, "originAllowed");
function passengerCanCancel(status) {
  return status === "open" || status === "accepted" || status === "driver_arrived";
}
__name(passengerCanCancel, "passengerCanCancel");
function canDriverTransition(status, action) {
  const allowed = {
    accepted: ["arrive", "cancel"],
    driver_arrived: ["start", "cancel"],
    in_progress: ["arrive_stop", "finish"],
    waiting_stop: ["resume"]
  };
  return (allowed[status] ?? []).includes(action);
}
__name(canDriverTransition, "canDriverTransition");
function codeIsUsable(input) {
  return input.consumedAt === null && input.now < input.expiresAt && input.attempts < input.maxAttempts;
}
__name(codeIsUsable, "codeIsUsable");
function proposalIsLive(now2, expiresAt, status) {
  return status === "pending" && now2 < expiresAt;
}
__name(proposalIsLive, "proposalIsLive");

// src/index.ts
var now = /* @__PURE__ */ __name(() => Date.now(), "now");
var id = /* @__PURE__ */ __name(() => crypto.randomUUID(), "id");
var json = /* @__PURE__ */ __name((data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", ...headers } }), "json");
var fail = /* @__PURE__ */ __name((error, status = 400) => json({ error }, status), "fail");
async function body(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}
__name(body, "body");
function cleanPhone(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) throw new Error("telefone_invalido");
  return digits.startsWith("55") ? `+${digits}` : `+55${digits}`;
}
__name(cleanPhone, "cleanPhone");
function requiredText(value, field, max = 240) {
  const text = String(value ?? "").trim();
  if (!text || text.length > max) throw new Error(`${field}_invalido`);
  return text;
}
__name(requiredText, "requiredText");
function coord(value, field) {
  const n = Number(value);
  if (!Number.isFinite(n)) throw new Error(`${field}_invalido`);
  return n;
}
__name(coord, "coord");
async function sha256(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha256, "sha256");
function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
__name(randomToken, "randomToken");
function timingSafeEqual2(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
__name(timingSafeEqual2, "timingSafeEqual");
async function settings(env) {
  const rows = await env.DB.prepare("SELECT key, value_json FROM settings").all();
  const out = {};
  for (const row of rows.results) out[row.key] = JSON.parse(row.value_json);
  return out;
}
__name(settings, "settings");
function fareTable(s) {
  return {
    motoMinCents: s.moto_min_cents,
    motoPerKmCents: s.moto_per_km_cents,
    carroMinCents: s.carro_min_cents,
    carroPerKmCents: s.carro_per_km_cents
  };
}
__name(fareTable, "fareTable");
async function currentUser(req, env) {
  const auth = req.headers.get("authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return null;
  const tokenHash = await sha256(`${env.SESSION_PEPPER ?? ""}:${auth.slice(7)}`);
  return env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id
     WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>? AND u.status='active'`
  ).bind(tokenHash, now()).first();
}
__name(currentUser, "currentUser");
async function requireUser(req, env) {
  const user = await currentUser(req, env);
  if (!user) throw new Error("nao_autenticado");
  return user;
}
__name(requireUser, "requireUser");
async function driverProfile(env, userId) {
  return env.DB.prepare("SELECT * FROM driver_profiles WHERE user_id=?").bind(userId).first();
}
__name(driverProfile, "driverProfile");
async function requireApprovedDriver(env, userId) {
  const profile = await driverProfile(env, userId);
  if (!profile || profile.status !== "approved") throw new Error("motorista_nao_aprovado");
  return profile;
}
__name(requireApprovedDriver, "requireApprovedDriver");
async function audit(env, action, entity, entityId, before, after) {
  await env.DB.prepare(
    "INSERT INTO admin_audit_log(id,action,entity,entity_id,before_json,after_json,created_at) VALUES(?,?,?,?,?,?,?)"
  ).bind(id(), action, entity, entityId, before ? JSON.stringify(before) : null, after ? JSON.stringify(after) : null, now()).run();
}
__name(audit, "audit");
async function rideEvent(env, rideId, actorId, type, payload = {}) {
  await env.DB.prepare("INSERT INTO ride_events(id,ride_id,actor_id,type,payload_json,created_at) VALUES(?,?,?,?,?,?)").bind(id(), rideId, actorId, type, JSON.stringify(payload), now()).run();
}
__name(rideEvent, "rideEvent");
async function getRide(env, rideId) {
  return env.DB.prepare("SELECT * FROM rides WHERE id=?").bind(rideId).first();
}
__name(getRide, "getRide");
function assertRideParticipant(ride, userId) {
  if (ride.passenger_id !== userId && ride.driver_id !== userId) throw new Error("sem_acesso");
}
__name(assertRideParticipant, "assertRideParticipant");
async function sendLoginCode(env, phone, code, channel) {
  if (!env.CODE_PROVIDER_WEBHOOK_URL) throw new Error("provedor_codigo_nao_configurado");
  const res = await fetch(env.CODE_PROVIDER_WEBHOOK_URL, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${env.CODE_PROVIDER_TOKEN ?? ""}` },
    body: JSON.stringify({ phone, code, channel, app: "PegaRota" })
  });
  if (!res.ok) throw new Error("falha_envio_codigo");
}
__name(sendLoginCode, "sendLoginCode");
function publicUser(user) {
  return { id: user.id, name: user.name, phone: user.phone_e164, email: user.email };
}
__name(publicUser, "publicUser");
async function createSession(env, userId, data) {
  const token = randomToken();
  await env.DB.prepare(
    "INSERT INTO sessions(id,user_id,token_hash,device_name,platform,expires_at,created_at,last_seen_at) VALUES(?,?,?,?,?,?,?,?)"
  ).bind(
    id(),
    userId,
    await sha256(`${env.SESSION_PEPPER ?? ""}:${token}`),
    typeof data.deviceName === "string" ? data.deviceName.slice(0, 120) : null,
    typeof data.platform === "string" ? data.platform.slice(0, 40) : null,
    now() + 90 * 864e5,
    now(),
    now()
  ).run();
  return token;
}
__name(createSession, "createSession");
async function recordEmailAttempt(env, userId, message) {
  const outboxId = id();
  await env.DB.prepare(
    `INSERT INTO email_outbox(id,user_id,kind,to_email,subject,status,attempts,created_at,updated_at)
     VALUES(?,?,?,?,?,'pending',0,?,?)`
  ).bind(outboxId, userId, message.kind, message.to, message.subject, now(), now()).run();
  try {
    const result = await sendTransactionalEmail(env, message);
    await env.DB.prepare(
      "UPDATE email_outbox SET status='sent',provider_message_id=?,attempts=1,sent_at=?,updated_at=? WHERE id=?"
    ).bind(result.providerMessageId, now(), now(), outboxId).run();
    if (message.kind === "welcome" && userId) {
      await env.DB.prepare("UPDATE users SET welcome_email_sent_at=?,updated_at=? WHERE id=?").bind(now(), now(), userId).run();
    }
    return "sent";
  } catch (error) {
    const reason = error instanceof Error ? error.message : "falha_envio_email";
    const status = reason === "provedor_email_nao_configurado" ? "pending" : "failed";
    await env.DB.prepare(
      "UPDATE email_outbox SET status=?,error=?,attempts=1,updated_at=? WHERE id=?"
    ).bind(status, reason, now(), outboxId).run();
    return status;
  }
}
__name(recordEmailAttempt, "recordEmailAttempt");
async function authAttemptHashes(env, req, identifier) {
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  return {
    identifierHash: await sha256(`${env.SESSION_PEPPER ?? ""}:auth:${identifier}`),
    ipHash: ip ? await sha256(`${env.SESSION_PEPPER ?? ""}:ip:${ip}`) : null
  };
}
__name(authAttemptHashes, "authAttemptHashes");
async function recordAuthAttempt(env, kind, identifierHash, ipHash, success) {
  await env.DB.prepare(
    "INSERT INTO auth_attempts(id,kind,identifier_hash,ip_hash,success,created_at) VALUES(?,?,?,?,?,?)"
  ).bind(id(), kind, identifierHash, ipHash, success ? 1 : 0, now()).run();
}
__name(recordAuthAttempt, "recordAuthAttempt");
async function handleAuth(req, env, path) {
  const data = await body(req);
  if (path === "/api/auth/register" && req.method === "POST") {
    const name = requiredText(data.name, "nome", 120);
    if (name.length < 2) return fail("nome_invalido");
    const phone = cleanPhone(data.phone);
    const email = validateEmail(data.email);
    const password = validatePassword(data.password, data.passwordConfirmation);
    const existing = await env.DB.prepare(
      "SELECT id FROM users WHERE email=? OR phone_e164=? LIMIT 1"
    ).bind(email, phone).first();
    if (existing) return fail("conta_ja_existe", 409);
    const user = { id: id(), name, phone_e164: phone, email, status: "active" };
    try {
      await env.DB.prepare(
        `INSERT INTO users(id,name,phone_e164,email,password_hash,password_changed_at,created_at,updated_at)
         VALUES(?,?,?,?,?,?,?,?)`
      ).bind(user.id, name, phone, email, await hashPassword(password), now(), now(), now()).run();
    } catch (error) {
      if (String(error).toLowerCase().includes("unique")) return fail("conta_ja_existe", 409);
      throw error;
    }
    const token = await createSession(env, user.id, data);
    const emailStatus = await recordEmailAttempt(env, user.id, welcomeEmail(env, { name, email }));
    return json({
      token,
      user: publicUser(user),
      driver: null,
      welcome: {
        title: `Bem-vindo ao PegaRota, ${name.split(/\s+/)[0]}!`,
        message: "Sua conta foi criada. Voc\xEA j\xE1 pode pedir sua corrida.",
        nextStep: "passenger_home",
        emailStatus
      }
    }, 201);
  }
  if (path === "/api/auth/login" && req.method === "POST") {
    const identifierRaw = String(data.identifier ?? data.email ?? data.phone ?? "").trim();
    if (!identifierRaw) return fail("credenciais_invalidas", 401);
    const isEmail = identifierRaw.includes("@");
    let identifier;
    try {
      identifier = isEmail ? validateEmail(identifierRaw) : cleanPhone(identifierRaw);
    } catch {
      return fail("credenciais_invalidas", 401);
    }
    const { identifierHash, ipHash } = await authAttemptHashes(env, req, identifier);
    const recentFailures = await env.DB.prepare(
      `SELECT
         SUM(CASE WHEN identifier_hash=? THEN 1 ELSE 0 END) AS identifier_failures,
         SUM(CASE WHEN ip_hash IS NOT NULL AND ip_hash=? THEN 1 ELSE 0 END) AS ip_failures
       FROM auth_attempts
       WHERE kind='login' AND success=0 AND created_at>?`
    ).bind(identifierHash, ipHash, now() - LOGIN_LOCK_MS).first();
    if (Number(recentFailures?.identifier_failures ?? 0) >= LOGIN_MAX_FAILURES || Number(recentFailures?.ip_failures ?? 0) >= 20) {
      return fail("login_temporariamente_bloqueado", 429);
    }
    const user = await env.DB.prepare(
      isEmail ? "SELECT * FROM users WHERE email=?" : "SELECT * FROM users WHERE phone_e164=?"
    ).bind(identifier).first();
    if (user?.locked_until && Number(user.locked_until) > now()) {
      return fail("login_temporariamente_bloqueado", 429);
    }
    const passwordOk = await verifyPassword(String(data.password ?? ""), user?.password_hash);
    if (!user || user.status !== "active" || !passwordOk) {
      await recordAuthAttempt(env, "login", identifierHash, ipHash, false);
      if (user && user.status === "active") {
        const failures = Number(user.failed_login_attempts ?? 0) + 1;
        await env.DB.prepare(
          "UPDATE users SET failed_login_attempts=?,locked_until=?,updated_at=? WHERE id=?"
        ).bind(failures, loginLockUntil(failures, now()), now(), user.id).run();
      }
      return fail("credenciais_invalidas", 401);
    }
    await recordAuthAttempt(env, "login", identifierHash, ipHash, true);
    await env.DB.prepare(
      "UPDATE users SET failed_login_attempts=0,locked_until=NULL,updated_at=? WHERE id=?"
    ).bind(now(), user.id).run();
    const token = await createSession(env, user.id, data);
    return json({ token, user: publicUser(user), driver: await driverProfile(env, user.id) });
  }
  if (path === "/api/auth/password/forgot" && req.method === "POST") {
    const email = normalizeEmail(data.email);
    const generic = {
      ok: true,
      message: "Se houver uma conta com esse e-mail, enviaremos as instru\xE7\xF5es para redefinir a senha."
    };
    if (!email) return json(generic);
    const { identifierHash, ipHash } = await authAttemptHashes(env, req, email);
    const recent = await env.DB.prepare(
      `SELECT COUNT(*) AS total FROM auth_attempts
       WHERE kind='password_reset_request' AND created_at>?
         AND (identifier_hash=? OR (ip_hash IS NOT NULL AND ip_hash=?))`
    ).bind(now() - 15 * 6e4, identifierHash, ipHash).first();
    await recordAuthAttempt(env, "password_reset_request", identifierHash, ipHash, true);
    if (Number(recent?.total ?? 0) >= 5) return json(generic);
    let user = null;
    try {
      user = await env.DB.prepare("SELECT * FROM users WHERE email=? AND status='active'").bind(validateEmail(email)).first();
    } catch {
      return json(generic);
    }
    if (user) {
      await env.DB.prepare(
        "UPDATE password_reset_tokens SET used_at=? WHERE user_id=? AND used_at IS NULL"
      ).bind(now(), user.id).run();
      const token = randomToken();
      await env.DB.prepare(
        "INSERT INTO password_reset_tokens(id,user_id,token_hash,expires_at,created_at) VALUES(?,?,?,?,?)"
      ).bind(
        id(),
        user.id,
        await sha256(`${env.SESSION_PEPPER ?? ""}:password-reset:${token}`),
        now() + PASSWORD_RESET_TTL_MS,
        now()
      ).run();
      await recordEmailAttempt(
        env,
        user.id,
        passwordResetEmail(env, { name: user.name, email: user.email, token })
      );
    }
    return json(generic);
  }
  if (path === "/api/auth/password/reset" && req.method === "POST") {
    const token = String(data.token ?? "").trim();
    const password = validatePassword(data.password, data.passwordConfirmation);
    if (!token) return fail("link_invalido_ou_expirado", 401);
    const row = await env.DB.prepare(
      "SELECT * FROM password_reset_tokens WHERE token_hash=?"
    ).bind(await sha256(`${env.SESSION_PEPPER ?? ""}:password-reset:${token}`)).first();
    if (!row || !passwordResetIsUsable({ now: now(), expiresAt: row.expires_at, usedAt: row.used_at })) {
      return fail("link_invalido_ou_expirado", 401);
    }
    const consumed = await env.DB.prepare(
      "UPDATE password_reset_tokens SET used_at=? WHERE id=? AND used_at IS NULL AND expires_at>?"
    ).bind(now(), row.id, now()).run();
    if (!consumed.meta?.changes) return fail("link_invalido_ou_expirado", 401);
    await env.DB.prepare(
      `UPDATE users SET password_hash=?,password_changed_at=?,failed_login_attempts=0,
       locked_until=NULL,updated_at=? WHERE id=?`
    ).bind(await hashPassword(password), now(), now(), row.user_id).run();
    await env.DB.prepare("UPDATE sessions SET revoked_at=? WHERE user_id=? AND revoked_at IS NULL").bind(now(), row.user_id).run();
    return json({ ok: true, message: "Senha redefinida. Entre novamente com a nova senha." });
  }
  if (path === "/api/auth/password/change" && req.method === "POST") {
    const user = await requireUser(req, env);
    if (!await verifyPassword(String(data.currentPassword ?? ""), user.password_hash)) {
      return fail("credenciais_invalidas", 401);
    }
    const password = validatePassword(data.password, data.passwordConfirmation);
    await env.DB.prepare(
      "UPDATE users SET password_hash=?,password_changed_at=?,updated_at=? WHERE id=?"
    ).bind(await hashPassword(password), now(), now(), user.id).run();
    const currentToken = (req.headers.get("authorization") ?? "").slice(7);
    await env.DB.prepare(
      "UPDATE sessions SET revoked_at=? WHERE user_id=? AND revoked_at IS NULL AND token_hash<>?"
    ).bind(now(), user.id, await sha256(`${env.SESSION_PEPPER ?? ""}:${currentToken}`)).run();
    return json({ ok: true });
  }
  if (path === "/api/auth/code/request" || path === "/api/auth/code/verify") {
    if (env.CODE_LOGIN_ENABLED !== "true") return fail("login_codigo_desativado", 503);
  }
  if (path === "/api/auth/code/request") {
    const phone = cleanPhone(data.phone);
    const channel = data.channel === "sms" ? "sms" : env.CODE_CHANNEL === "sms" ? "sms" : "whatsapp";
    const recent = await env.DB.prepare(
      "SELECT COUNT(*) AS total FROM login_codes WHERE phone_e164=? AND created_at>?"
    ).bind(phone, now() - 10 * 6e4).first();
    if (Number(recent?.total ?? 0) >= 3) return fail("muitas_tentativas", 429);
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, "0");
    const codeId = id();
    await env.DB.prepare(
      "INSERT INTO login_codes(id,phone_e164,code_hash,channel,expires_at,created_at) VALUES(?,?,?,?,?,?)"
    ).bind(codeId, phone, await sha256(`${env.SESSION_PEPPER ?? ""}:${phone}:${code}`), channel, now() + 5 * 6e4, now()).run();
    try {
      await sendLoginCode(env, phone, code, channel);
    } catch (error) {
      await env.DB.prepare("DELETE FROM login_codes WHERE id=?").bind(codeId).run();
      throw error;
    }
    return json({ ok: true, channel, expiresInSeconds: 300 });
  }
  if (path === "/api/auth/code/verify") {
    const phone = cleanPhone(data.phone);
    const code = String(data.code ?? "").replace(/\D/g, "");
    const row = await env.DB.prepare(
      "SELECT * FROM login_codes WHERE phone_e164=? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1"
    ).bind(phone).first();
    if (!row || !codeIsUsable({ now: now(), expiresAt: row.expires_at, attempts: row.attempts, maxAttempts: row.max_attempts, consumedAt: row.consumed_at })) {
      return fail("codigo_expirado_ou_bloqueado", 401);
    }
    const expected = await sha256(`${env.SESSION_PEPPER ?? ""}:${phone}:${code}`);
    if (!timingSafeEqual2(expected, row.code_hash)) {
      await env.DB.prepare("UPDATE login_codes SET attempts=attempts+1 WHERE id=?").bind(row.id).run();
      return fail("codigo_invalido", 401);
    }
    await env.DB.prepare("UPDATE login_codes SET consumed_at=? WHERE id=? AND consumed_at IS NULL").bind(now(), row.id).run();
    const user = await env.DB.prepare("SELECT * FROM users WHERE phone_e164=?").bind(phone).first();
    if (!user) return fail("cadastro_necessario", 404);
    if (user.status !== "active") return fail("conta_bloqueada", 403);
    const token = await createSession(env, user.id, data);
    return json({ token, user: publicUser(user), driver: await driverProfile(env, user.id) });
  }
  if (path === "/api/auth/logout") {
    const user = await requireUser(req, env);
    const token = (req.headers.get("authorization") ?? "").slice(7);
    await env.DB.prepare("UPDATE sessions SET revoked_at=? WHERE user_id=? AND token_hash=?").bind(now(), user.id, await sha256(`${env.SESSION_PEPPER ?? ""}:${token}`)).run();
    return json({ ok: true });
  }
  return fail("rota_nao_encontrada", 404);
}
__name(handleAuth, "handleAuth");
async function handleDriver(req, env, path, user) {
  const data = await body(req);
  if (path === "/api/driver/register" && req.method === "POST") {
    const category = data.category === "carro" ? "carro" : data.category === "moto" ? "moto" : null;
    if (category === "moto") return fail("categoria_moto_pausada", 403);
    if (!category) return fail("categoria_invalida");
    const plate = requiredText(data.plate, "placa", 12).toUpperCase().replace(/[^A-Z0-9]/g, "");
    const existing = await driverProfile(env, user.id);
    if (existing?.status === "approved") return json({ driver: existing });
    await env.DB.prepare(
      `INSERT INTO driver_profiles(user_id,category,plate,vehicle_model,vehicle_color,status,created_at,updated_at)
       VALUES(?,?,?,?,?,'pending',?,?)
       ON CONFLICT(user_id) DO UPDATE SET category=excluded.category,plate=excluded.plate,
       vehicle_model=excluded.vehicle_model,vehicle_color=excluded.vehicle_color,status='pending',updated_at=excluded.updated_at`
    ).bind(user.id, category, plate, data.vehicleModel ?? null, data.vehicleColor ?? null, now(), now()).run();
    await env.DB.prepare("INSERT OR IGNORE INTO wallet_accounts(driver_user_id,balance_cents,updated_at) VALUES(?,0,?)").bind(user.id, now()).run();
    return json({ driver: await driverProfile(env, user.id) }, 201);
  }
  if (path === "/api/driver/documents" && req.method === "POST") {
    const profile = await driverProfile(env, user.id);
    if (!profile) return fail("cadastro_motorista_ausente", 404);
    const kind = requiredText(data.kind, "documento", 30);
    const storageKey = requiredText(data.storageKey, "arquivo", 300);
    const docId = id();
    await env.DB.prepare("INSERT INTO driver_documents(id,driver_user_id,kind,storage_key,expires_at,created_at) VALUES(?,?,?,?,?,?)").bind(docId, user.id, kind, storageKey, data.expiresAt ?? null, now()).run();
    return json({ id: docId, status: "pending" }, 201);
  }
  if (path === "/api/driver/payment-config" && req.method === "PUT") {
    await requireApprovedDriver(env, user.id);
    await env.DB.prepare(
      "UPDATE driver_profiles SET pix_key_type=?,pix_key_encrypted=?,pix_bank_name=?,accepts_pix=?,has_card_machine=?,updated_at=? WHERE user_id=?"
    ).bind(
      data.pixKeyType ?? null,
      data.pixKeyEncrypted ?? null,
      data.pixBankName ?? null,
      data.acceptsPix === false ? 0 : 1,
      data.hasCardMachine ? 1 : 0,
      now(),
      user.id
    ).run();
    return json({ ok: true });
  }
  if (path === "/api/driver/presence" && req.method === "PUT") {
    await requireApprovedDriver(env, user.id);
    await env.DB.prepare(
      `INSERT INTO driver_presence(driver_user_id,online,lat,lng,heading,accuracy_m,updated_at)
       VALUES(?,?,?,?,?,?,?) ON CONFLICT(driver_user_id) DO UPDATE SET online=excluded.online,
       lat=excluded.lat,lng=excluded.lng,heading=excluded.heading,accuracy_m=excluded.accuracy_m,updated_at=excluded.updated_at`
    ).bind(user.id, data.online ? 1 : 0, data.lat ?? null, data.lng ?? null, data.heading ?? null, data.accuracyM ?? null, now()).run();
    return json({ ok: true });
  }
  if (path === "/api/driver/available-rides" && req.method === "GET") {
    const profile = await requireApprovedDriver(env, user.id);
    const presence = await env.DB.prepare("SELECT * FROM driver_presence WHERE driver_user_id=?").bind(user.id).first();
    if (!presence?.online) return json({ rides: [] });
    const s = await settings(env);
    const wallet = await env.DB.prepare("SELECT balance_cents FROM wallet_accounts WHERE driver_user_id=?").bind(user.id).first();
    const rows = await env.DB.prepare(
      "SELECT * FROM rides WHERE status='open' AND category=? AND expires_at>? ORDER BY requested_at DESC LIMIT 50"
    ).bind(profile.category, now()).all();
    const rides = rows.results.filter((ride) => driverCanReceive({
      approved: true,
      online: true,
      driverCategory: profile.category,
      rideCategory: ride.category,
      paymentMethod: ride.payment_method,
      hasCardMachine: !!profile.has_card_machine,
      balanceCents: wallet?.balance_cents ?? 0,
      estimatedFeeCents: appFeeCents(ride.offer_fare_cents, !!s.fee_enabled, s.fee_percent_bp),
      feeEnabled: !!s.fee_enabled
    })).map((ride) => ({
      ...ride,
      pickupDistanceKm: presence.lat == null ? null : haversineKm(presence.lat, presence.lng, ride.origin_lat, ride.origin_lng)
    })).sort((a, b) => (a.pickupDistanceKm ?? 999) - (b.pickupDistanceKm ?? 999));
    return json({ rides });
  }
  return fail("rota_nao_encontrada", 404);
}
__name(handleDriver, "handleDriver");
async function approveProposal(env, ride, proposal) {
  const result = await env.DB.prepare(
    `UPDATE rides SET status='accepted',driver_id=?,accepted_proposal_id=?,fare_cents=?,accepted_at=?,updated_at=?
     WHERE id=? AND status='open' AND driver_id IS NULL`
  ).bind(proposal.driver_id, proposal.id, proposal.amount_cents, now(), now(), ride.id).run();
  if (!result.meta.changes) return false;
  await env.DB.prepare("UPDATE proposals SET status='approved',decided_at=? WHERE id=?").bind(now(), proposal.id).run();
  await env.DB.prepare("UPDATE proposals SET status='expired',decided_at=? WHERE ride_id=? AND id<>? AND status='pending'").bind(now(), ride.id, proposal.id).run();
  await rideEvent(env, ride.id, proposal.driver_id, "proposal_approved", { amountCents: proposal.amount_cents });
  return true;
}
__name(approveProposal, "approveProposal");
async function handleRides(req, env, path, user) {
  const data = req.method === "GET" ? {} : await body(req);
  if (path === "/api/rides/quote" && req.method === "POST") {
    const s = await settings(env);
    const category = data.category;
    if (category === "moto") return fail("categoria_moto_pausada", 403);
    if (category !== "carro") return fail("categoria_invalida");
    const distanceM = Math.round(coord(data.distanceM, "distancia"));
    return json({
      category,
      distanceM,
      minimumFareCents: minimumFareCents(category, fareTable(s)),
      suggestedFareCents: suggestedFareCents(category, distanceM, fareTable(s))
    });
  }
  if (path === "/api/rides" && req.method === "POST") {
    const s = await settings(env);
    const category = data.category;
    const payment = data.paymentMethod;
    if (category === "moto") return fail("categoria_moto_pausada", 403);
    if (category !== "carro") return fail("categoria_invalida");
    if (!["pix", "dinheiro", "maquininha"].includes(payment)) return fail("pagamento_invalido");
    const originLat = coord(data.origin?.lat, "origem_lat");
    const originLng = coord(data.origin?.lng, "origem_lng");
    const destLat = coord(data.destination?.lat, "destino_lat");
    const destLng = coord(data.destination?.lng, "destino_lng");
    if (!originAllowed({ originLat, originLng, launchLat: s.launch_lat, launchLng: s.launch_lng, radiusKm: s.origin_radius_km })) {
      return fail("origem_fora_da_area", 422);
    }
    const straightM = Math.round(haversineKm(originLat, originLng, destLat, destLng) * 1e3);
    const distanceM = Math.max(straightM, Math.round(coord(data.distanceM, "distancia")));
    if (distanceM > 5e5) return fail("distancia_fora_do_limite", 422);
    const suggested = suggestedFareCents(category, distanceM, fareTable(s));
    const offer = Math.round(coord(data.offerFareCents, "oferta"));
    validateOfferCents(category, offer, fareTable(s));
    const rideId = id();
    const requestedAt = now();
    await env.DB.prepare(
      `INSERT INTO rides(id,passenger_id,category,payment_method,status,origin_label,origin_lat,origin_lng,
       destination_label,destination_lat,destination_lng,distance_m,duration_s,suggested_fare_cents,offer_fare_cents,
       auto_accept,requested_at,expires_at,created_at,updated_at)
       VALUES(?,?,?,?, 'open',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(
      rideId,
      user.id,
      category,
      payment,
      requiredText(data.origin?.label, "origem"),
      originLat,
      originLng,
      requiredText(data.destination?.label, "destino"),
      destLat,
      destLng,
      distanceM,
      data.durationS ?? null,
      suggested,
      offer,
      data.autoAccept ? 1 : 0,
      requestedAt,
      requestedAt + Number(s.ride_request_seconds ?? 120) * 1e3,
      requestedAt,
      requestedAt
    ).run();
    const stops = Array.isArray(data.stops) ? data.stops.slice(0, 5) : [];
    for (let i = 0; i < stops.length; i++) {
      await env.DB.prepare("INSERT INTO ride_stops(id,ride_id,position,label,lat,lng) VALUES(?,?,?,?,?,?)").bind(id(), rideId, i + 1, requiredText(stops[i].label, "parada"), coord(stops[i].lat, "parada_lat"), coord(stops[i].lng, "parada_lng")).run();
    }
    await rideEvent(env, rideId, user.id, "ride_requested", { category, payment, offer });
    return json({ ride: await getRide(env, rideId) }, 201);
  }
  if (path === "/api/rides/mine" && req.method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT * FROM rides WHERE passenger_id=? OR driver_id=? ORDER BY created_at DESC LIMIT 100"
    ).bind(user.id, user.id).all();
    return json({ rides: rows.results });
  }
  const match = path.match(/^\/api\/rides\/([^/]+)(?:\/(.+))?$/);
  if (!match) return fail("rota_nao_encontrada", 404);
  const ride = await getRide(env, match[1]);
  if (!ride) return fail("corrida_nao_encontrada", 404);
  const action = match[2] ?? "";
  if (!action && req.method === "GET") {
    assertRideParticipant(ride, user.id);
    const stops = await env.DB.prepare("SELECT * FROM ride_stops WHERE ride_id=? ORDER BY position").bind(ride.id).all();
    const proposals = ride.passenger_id === user.id ? await env.DB.prepare("SELECT * FROM proposals WHERE ride_id=? ORDER BY amount_cents").bind(ride.id).all() : { results: [] };
    return json({ ride, stops: stops.results, proposals: proposals.results });
  }
  if (action === "proposals" && req.method === "POST") {
    const profile = await requireApprovedDriver(env, user.id);
    const s = await settings(env);
    const wallet = await env.DB.prepare("SELECT balance_cents FROM wallet_accounts WHERE driver_user_id=?").bind(user.id).first();
    const presence = await env.DB.prepare("SELECT online FROM driver_presence WHERE driver_user_id=?").bind(user.id).first();
    const kind = data.kind === "counter" ? "counter" : "accept";
    const amount = kind === "accept" ? ride.offer_fare_cents : Math.round(coord(data.amountCents, "valor"));
    validateOfferCents(ride.category, amount, fareTable(s));
    if (ride.status !== "open" || ride.expires_at <= now()) return fail("corrida_indisponivel", 409);
    if (!driverCanReceive({
      approved: true,
      online: !!presence?.online,
      driverCategory: profile.category,
      rideCategory: ride.category,
      paymentMethod: ride.payment_method,
      hasCardMachine: !!profile.has_card_machine,
      balanceCents: wallet?.balance_cents ?? 0,
      estimatedFeeCents: appFeeCents(amount, !!s.fee_enabled, s.fee_percent_bp),
      feeEnabled: !!s.fee_enabled
    })) return fail("motorista_inelegivel", 422);
    const proposalId = id();
    await env.DB.prepare(
      "INSERT INTO proposals(id,ride_id,driver_id,kind,amount_cents,status,expires_at,created_at) VALUES(?,?,?,?,?,'pending',?,?)"
    ).bind(proposalId, ride.id, user.id, kind, amount, now() + Number(s.proposal_seconds ?? 15) * 1e3, now()).run();
    const proposal = await env.DB.prepare("SELECT * FROM proposals WHERE id=?").bind(proposalId).first();
    if (kind === "accept" && ride.auto_accept) {
      const approved = await approveProposal(env, ride, proposal);
      return json({ proposal, approved, ride: await getRide(env, ride.id) }, approved ? 201 : 409);
    }
    return json({ proposal }, 201);
  }
  const proposalMatch = action.match(/^proposals\/([^/]+)\/(approve|refuse|withdraw)$/);
  if (proposalMatch && req.method === "POST") {
    const proposal = await env.DB.prepare("SELECT * FROM proposals WHERE id=? AND ride_id=?").bind(proposalMatch[1], ride.id).first();
    if (!proposal) return fail("proposta_nao_encontrada", 404);
    if (proposalMatch[2] === "withdraw") {
      if (proposal.driver_id !== user.id) return fail("sem_acesso", 403);
      await env.DB.prepare("UPDATE proposals SET status='withdrawn',decided_at=? WHERE id=? AND status='pending'").bind(now(), proposal.id).run();
      return json({ ok: true });
    }
    if (ride.passenger_id !== user.id) return fail("sem_acesso", 403);
    if (!proposalIsLive(now(), proposal.expires_at, proposal.status)) return fail("proposta_expirada", 409);
    if (proposalMatch[2] === "refuse") {
      await env.DB.prepare("UPDATE proposals SET status='refused',decided_at=? WHERE id=? AND status='pending'").bind(now(), proposal.id).run();
      return json({ ok: true });
    }
    const approved = await approveProposal(env, ride, proposal);
    if (!approved) return fail("corrida_ja_aceita", 409);
    return json({ ride: await getRide(env, ride.id) });
  }
  if (action === "cancel" && req.method === "POST") {
    if (ride.passenger_id === user.id) {
      if (!passengerCanCancel(ride.status)) return fail("passageiro_nao_pode_cancelar_em_andamento", 409);
      await env.DB.prepare("UPDATE rides SET status='cancelled_by_passenger',cancelled_at=?,cancel_reason=?,updated_at=? WHERE id=?").bind(now(), data.reason ?? null, now(), ride.id).run();
    } else if (ride.driver_id === user.id && canDriverTransition(ride.status, "cancel")) {
      await env.DB.prepare("UPDATE rides SET status='cancelled_by_driver',cancelled_at=?,cancel_reason=?,updated_at=? WHERE id=?").bind(now(), data.reason ?? null, now(), ride.id).run();
    } else return fail("cancelamento_nao_permitido", 409);
    await rideEvent(env, ride.id, user.id, "ride_cancelled", { reason: data.reason ?? null });
    return json({ ride: await getRide(env, ride.id) });
  }
  if (action === "change" && req.method === "POST") {
    if (ride.passenger_id !== user.id) return fail("sem_acesso", 403);
    if (!["accepted", "driver_arrived", "in_progress", "waiting_stop"].includes(ride.status)) return fail("alteracao_nao_permitida", 409);
    const payment = data.paymentMethod ?? ride.payment_method;
    if (!["pix", "dinheiro", "maquininha"].includes(payment)) return fail("pagamento_invalido");
    const destLat = data.destination ? coord(data.destination.lat, "destino_lat") : ride.destination_lat;
    const destLng = data.destination ? coord(data.destination.lng, "destino_lng") : ride.destination_lng;
    const destLabel = data.destination ? requiredText(data.destination.label, "destino") : ride.destination_label;
    const distanceM = data.distanceM ? Math.round(coord(data.distanceM, "distancia")) : ride.distance_m;
    const s = await settings(env);
    const recalculated = suggestedFareCents(ride.category, distanceM, fareTable(s));
    const fare = Math.max(minimumFareCents(ride.category, fareTable(s)), recalculated);
    await env.DB.prepare(
      "UPDATE rides SET payment_method=?,destination_label=?,destination_lat=?,destination_lng=?,distance_m=?,fare_cents=?,updated_at=? WHERE id=?"
    ).bind(payment, destLabel, destLat, destLng, distanceM, fare, now(), ride.id).run();
    if (data.stop) {
      const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM ride_stops WHERE ride_id=?").bind(ride.id).first();
      await env.DB.prepare("INSERT INTO ride_stops(id,ride_id,position,label,lat,lng) VALUES(?,?,?,?,?,?)").bind(id(), ride.id, Number(count?.total ?? 0) + 1, requiredText(data.stop.label, "parada"), coord(data.stop.lat, "parada_lat"), coord(data.stop.lng, "parada_lng")).run();
    }
    await rideEvent(env, ride.id, user.id, "ride_changed", { payment, fare });
    return json({ ride: await getRide(env, ride.id) });
  }
  if (["arrive", "start", "arrive-stop", "resume", "finish"].includes(action) && req.method === "POST") {
    if (ride.driver_id !== user.id) return fail("somente_motorista", 403);
    const s = await settings(env);
    if (action === "arrive") {
      if (!canDriverTransition(ride.status, "arrive")) return fail("transicao_invalida", 409);
      await env.DB.prepare("UPDATE rides SET status='driver_arrived',arrived_at=?,updated_at=? WHERE id=?").bind(now(), now(), ride.id).run();
    } else if (action === "start") {
      if (!canDriverTransition(ride.status, "start")) return fail("transicao_invalida", 409);
      const waitSeconds = ride.arrived_at ? Math.floor((now() - ride.arrived_at) / 1e3) : 0;
      const fee = waitFeeCents(waitSeconds, s.wait_free_seconds, s.wait_fee_cents_per_minute);
      await env.DB.prepare("UPDATE rides SET status='in_progress',started_at=?,wait_fee_cents=wait_fee_cents+?,updated_at=? WHERE id=?").bind(now(), fee, now(), ride.id).run();
    } else if (action === "arrive-stop") {
      if (!canDriverTransition(ride.status, "arrive_stop")) return fail("transicao_invalida", 409);
      const stop = await env.DB.prepare("SELECT * FROM ride_stops WHERE ride_id=? AND arrived_at IS NULL ORDER BY position LIMIT 1").bind(ride.id).first();
      if (!stop) return fail("sem_parada_pendente", 409);
      await env.DB.prepare("UPDATE ride_stops SET arrived_at=? WHERE id=?").bind(now(), stop.id).run();
      await env.DB.prepare("UPDATE rides SET status='waiting_stop',updated_at=? WHERE id=?").bind(now(), ride.id).run();
    } else if (action === "resume") {
      if (!canDriverTransition(ride.status, "resume")) return fail("transicao_invalida", 409);
      const stop = await env.DB.prepare("SELECT * FROM ride_stops WHERE ride_id=? AND arrived_at IS NOT NULL AND departed_at IS NULL ORDER BY position LIMIT 1").bind(ride.id).first();
      if (!stop) return fail("sem_parada_ativa", 409);
      const waitSeconds = Math.floor((now() - stop.arrived_at) / 1e3);
      const fee = waitFeeCents(waitSeconds, s.wait_free_seconds, s.wait_fee_cents_per_minute);
      await env.DB.prepare("UPDATE ride_stops SET departed_at=?,wait_seconds=?,wait_fee_cents=? WHERE id=?").bind(now(), waitSeconds, fee, stop.id).run();
      await env.DB.prepare("UPDATE rides SET status='in_progress',wait_fee_cents=wait_fee_cents+?,updated_at=? WHERE id=?").bind(fee, now(), ride.id).run();
    } else if (action === "finish") {
      if (!canDriverTransition(ride.status, "finish")) return fail("transicao_invalida", 409);
      if (data.paymentConfirmed !== true) return fail("confirmacao_pagamento_obrigatoria", 422);
      const finalFare = Number(ride.fare_cents ?? ride.offer_fare_cents) + Number(ride.wait_fee_cents ?? 0);
      const fee = appFeeCents(finalFare, !!s.fee_enabled, s.fee_percent_bp);
      const net = finalFare - fee;
      const updated = await env.DB.prepare(
        `UPDATE rides SET status='completed',final_fare_cents=?,app_fee_cents=?,driver_net_cents=?,
         fee_enabled=?,fee_percent_bp=?,payment_confirmed_at=?,completed_at=?,updated_at=?
         WHERE id=? AND status='in_progress'`
      ).bind(finalFare, fee, net, s.fee_enabled ? 1 : 0, s.fee_percent_bp, now(), now(), now(), ride.id).run();
      if (!updated.meta.changes) return fail("corrida_ja_finalizada", 409);
      if (fee > 0) {
        await env.DB.prepare("INSERT OR IGNORE INTO wallet_accounts(driver_user_id,balance_cents,updated_at) VALUES(?,0,?)").bind(user.id, now()).run();
        await env.DB.prepare("UPDATE wallet_accounts SET balance_cents=balance_cents-?,updated_at=? WHERE driver_user_id=?").bind(fee, now(), user.id).run();
        const wallet = await env.DB.prepare("SELECT balance_cents FROM wallet_accounts WHERE driver_user_id=?").bind(user.id).first();
        await env.DB.prepare(
          "INSERT INTO wallet_entries(id,driver_user_id,kind,amount_cents,balance_after_cents,ride_id,description,created_at) VALUES(?,?,'ride_fee',?,?,?,?,?)"
        ).bind(id(), user.id, -fee, wallet?.balance_cents ?? 0, ride.id, "Taxa da corrida", now()).run();
      }
    }
    await rideEvent(env, ride.id, user.id, `driver_${action.replace("-", "_")}`);
    return json({ ride: await getRide(env, ride.id) });
  }
  if (action === "messages" && req.method === "POST") {
    assertRideParticipant(ride, user.id);
    const messageId = id();
    await env.DB.prepare("INSERT INTO ride_messages(id,ride_id,sender_id,body,created_at) VALUES(?,?,?,?,?)").bind(messageId, ride.id, user.id, requiredText(data.body, "mensagem", 1e3), now()).run();
    return json({ id: messageId }, 201);
  }
  if (action === "rating" && req.method === "POST") {
    assertRideParticipant(ride, user.id);
    if (ride.status !== "completed") return fail("corrida_nao_concluida", 409);
    const to = ride.passenger_id === user.id ? ride.driver_id : ride.passenger_id;
    const stars = Math.round(coord(data.stars, "estrelas"));
    if (stars < 1 || stars > 5) return fail("avaliacao_invalida");
    await env.DB.prepare("INSERT INTO ratings(id,ride_id,from_user_id,to_user_id,stars,comment,created_at) VALUES(?,?,?,?,?,?,?)").bind(id(), ride.id, user.id, to, stars, data.comment ?? null, now()).run();
    await env.DB.prepare(
      "UPDATE users SET rating_avg=(rating_avg*rating_count+?)/(rating_count+1),rating_count=rating_count+1,updated_at=? WHERE id=?"
    ).bind(stars, now(), to).run();
    return json({ ok: true }, 201);
  }
  return fail("rota_nao_encontrada", 404);
}
__name(handleRides, "handleRides");
async function handleWallet(req, env, path, user) {
  await requireApprovedDriver(env, user.id);
  const data = req.method === "GET" ? {} : await body(req);
  if (path === "/api/wallet" && req.method === "GET") {
    const wallet = await env.DB.prepare("SELECT balance_cents FROM wallet_accounts WHERE driver_user_id=?").bind(user.id).first();
    const entries = await env.DB.prepare("SELECT * FROM wallet_entries WHERE driver_user_id=? ORDER BY created_at DESC LIMIT 100").bind(user.id).all();
    const recharges = await env.DB.prepare("SELECT id,amount_cents,status,expires_at,paid_at,created_at FROM pix_recharges WHERE driver_user_id=? ORDER BY created_at DESC LIMIT 50").bind(user.id).all();
    return json({ balanceCents: wallet?.balance_cents ?? 0, entries: entries.results, recharges: recharges.results });
  }
  if (path === "/api/wallet/recharge" && req.method === "POST") {
    const amount = Math.round(coord(data.amountCents, "valor"));
    if (amount < 800) return fail("recarga_minima_8_reais", 422);
    const rechargeId = id();
    await env.DB.prepare(
      "INSERT INTO pix_recharges(id,driver_user_id,amount_cents,status,provider,expires_at,created_at,updated_at) VALUES(?,?,?,'pending','configuravel',?,?,?)"
    ).bind(rechargeId, user.id, amount, now() + 30 * 6e4, now(), now()).run();
    if (!env.PIX_PROVIDER_WEBHOOK_URL) {
      return json({ rechargeId, status: "pending", providerConfigured: false }, 201);
    }
    const res = await fetch(env.PIX_PROVIDER_WEBHOOK_URL, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${env.PIX_PROVIDER_TOKEN ?? ""}` },
      body: JSON.stringify({ rechargeId, amountCents: amount, description: "Recarga de cr\xE9dito PegaRota" })
    });
    if (!res.ok) return fail("falha_provedor_pix", 502);
    const charge = await res.json();
    await env.DB.prepare("UPDATE pix_recharges SET provider_charge_id=?,pix_copy_paste=?,pix_qr_code=?,updated_at=? WHERE id=?").bind(charge.providerChargeId ?? null, charge.pixCopyPaste ?? null, charge.pixQrCode ?? null, now(), rechargeId).run();
    return json({ rechargeId, status: "pending", providerConfigured: true, pixCopyPaste: charge.pixCopyPaste, pixQrCode: charge.pixQrCode }, 201);
  }
  return fail("rota_nao_encontrada", 404);
}
__name(handleWallet, "handleWallet");
async function handlePixWebhook(req, env) {
  const raw = await req.text();
  if (!env.PIX_WEBHOOK_SECRET) return fail("webhook_nao_configurado", 503);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.PIX_WEBHOOK_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw));
  const expected = [...new Uint8Array(signature)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (!timingSafeEqual2(expected, req.headers.get("x-pegarota-signature") ?? "")) return fail("assinatura_invalida", 401);
  const data = JSON.parse(raw);
  if (data.status !== "paid") return json({ ok: true, ignored: true });
  const recharge = await env.DB.prepare("SELECT * FROM pix_recharges WHERE id=? OR provider_charge_id=?").bind(data.rechargeId ?? "", data.providerChargeId ?? "").first();
  if (!recharge) return fail("recarga_nao_encontrada", 404);
  if (recharge.status === "paid") return json({ ok: true, duplicate: true });
  if (Number(data.amountCents) !== Number(recharge.amount_cents)) return fail("valor_divergente", 422);
  const updated = await env.DB.prepare("UPDATE pix_recharges SET status='paid',paid_at=?,updated_at=? WHERE id=? AND status='pending'").bind(now(), now(), recharge.id).run();
  if (!updated.meta.changes) return json({ ok: true, duplicate: true });
  await env.DB.prepare("INSERT OR IGNORE INTO wallet_accounts(driver_user_id,balance_cents,updated_at) VALUES(?,0,?)").bind(recharge.driver_user_id, now()).run();
  await env.DB.prepare("UPDATE wallet_accounts SET balance_cents=balance_cents+?,updated_at=? WHERE driver_user_id=?").bind(recharge.amount_cents, now(), recharge.driver_user_id).run();
  const wallet = await env.DB.prepare("SELECT balance_cents FROM wallet_accounts WHERE driver_user_id=?").bind(recharge.driver_user_id).first();
  await env.DB.prepare(
    "INSERT INTO wallet_entries(id,driver_user_id,kind,amount_cents,balance_after_cents,recharge_id,description,created_at) VALUES(?,?,'recharge',?,?,?,?,?)"
  ).bind(id(), recharge.driver_user_id, recharge.amount_cents, wallet?.balance_cents ?? 0, recharge.id, "Recarga via Pix", now()).run();
  return json({ ok: true });
}
__name(handlePixWebhook, "handlePixWebhook");
async function handleSupport(req, env, path, user) {
  const data = req.method === "GET" ? {} : await body(req);
  if (path === "/api/support/tickets" && req.method === "POST") {
    const ticketId = id();
    await env.DB.prepare("INSERT INTO support_tickets(id,user_id,ride_id,subject,created_at,updated_at) VALUES(?,?,?,?,?,?)").bind(ticketId, user.id, data.rideId ?? null, requiredText(data.subject, "assunto", 160), now(), now()).run();
    await env.DB.prepare("INSERT INTO support_messages(id,ticket_id,sender_kind,sender_id,body,created_at) VALUES(?,?,'user',?,?,?)").bind(id(), ticketId, user.id, requiredText(data.body, "mensagem", 2e3), now()).run();
    return json({ id: ticketId }, 201);
  }
  if (path === "/api/support/tickets" && req.method === "GET") {
    const rows = await env.DB.prepare("SELECT * FROM support_tickets WHERE user_id=? ORDER BY updated_at DESC").bind(user.id).all();
    return json({ tickets: rows.results });
  }
  const match = path.match(/^\/api\/support\/tickets\/([^/]+)\/messages$/);
  if (match && req.method === "POST") {
    const ticket = await env.DB.prepare("SELECT * FROM support_tickets WHERE id=? AND user_id=?").bind(match[1], user.id).first();
    if (!ticket) return fail("chamado_nao_encontrado", 404);
    await env.DB.prepare("INSERT INTO support_messages(id,ticket_id,sender_kind,sender_id,body,created_at) VALUES(?,?,'user',?,?,?)").bind(id(), ticket.id, user.id, requiredText(data.body, "mensagem", 2e3), now()).run();
    await env.DB.prepare("UPDATE support_tickets SET status='open',updated_at=? WHERE id=?").bind(now(), ticket.id).run();
    return json({ ok: true }, 201);
  }
  return fail("rota_nao_encontrada", 404);
}
__name(handleSupport, "handleSupport");
function base32ToBytes(value) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0, buffer = 0;
  const out = [];
  for (const char of value.toUpperCase().replace(/[^A-Z2-7]/g, "")) {
    buffer = buffer << 5 | alphabet.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      out.push(buffer >>> bits - 8 & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}
__name(base32ToBytes, "base32ToBytes");
async function verifyTotp(secret, code) {
  const counter = Math.floor(now() / 3e4);
  for (const offset of [-1, 0, 1]) {
    const msg = new DataView(new ArrayBuffer(8));
    msg.setBigUint64(0, BigInt(counter + offset));
    const key = await crypto.subtle.importKey("raw", base32ToBytes(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
    const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg.buffer));
    const start = sig[sig.length - 1] & 15;
    const value = (sig[start] & 127) << 24 | sig[start + 1] << 16 | sig[start + 2] << 8 | sig[start + 3];
    if (String(value % 1e6).padStart(6, "0") === code) return true;
  }
  return false;
}
__name(verifyTotp, "verifyTotp");
async function adminSession(req, env) {
  const cookie = req.headers.get("cookie") ?? "";
  const token = cookie.match(/pegarota_admin=([^;]+)/)?.[1];
  if (!token) return false;
  const row = await env.DB.prepare("SELECT id FROM admin_sessions WHERE token_hash=? AND revoked_at IS NULL AND expires_at>?").bind(await sha256(`${env.SESSION_PEPPER ?? ""}:${token}`), now()).first();
  return !!row;
}
__name(adminSession, "adminSession");
async function handleAdmin(req, env, path) {
  if (path === "/admin" && req.method === "GET") {
    return new Response(ADMIN_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  }
  const data = req.method === "GET" ? {} : await body(req);
  if (path === "/api/admin/login" && req.method === "POST") {
    if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD_HASH) return fail("admin_nao_configurado", 503);
    if (String(data.email ?? "").toLowerCase() !== env.ADMIN_EMAIL.toLowerCase()) return fail("credenciais_invalidas", 401);
    if (!await verifyPassword(String(data.password ?? ""), env.ADMIN_PASSWORD_HASH)) return fail("credenciais_invalidas", 401);
    if (env.ADMIN_TOTP_SECRET && !await verifyTotp(env.ADMIN_TOTP_SECRET, String(data.totp ?? ""))) {
      return fail("codigo_autenticador_invalido", 401);
    }
    const token = randomToken();
    await env.DB.prepare("INSERT INTO admin_sessions(id,token_hash,expires_at,created_at) VALUES(?,?,?,?)").bind(id(), await sha256(`${env.SESSION_PEPPER ?? ""}:${token}`), now() + 12 * 36e5, now()).run();
    return json({ ok: true }, 200, {
      "set-cookie": `pegarota_admin=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=43200`
    });
  }
  if (!await adminSession(req, env)) return fail("admin_nao_autenticado", 401);
  if (path === "/api/admin/logout" && req.method === "POST") {
    const token = (req.headers.get("cookie") ?? "").match(/pegarota_admin=([^;]+)/)?.[1] ?? "";
    await env.DB.prepare("UPDATE admin_sessions SET revoked_at=? WHERE token_hash=?").bind(now(), await sha256(`${env.SESSION_PEPPER ?? ""}:${token}`)).run();
    return json({ ok: true }, 200, { "set-cookie": "pegarota_admin=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0" });
  }
  if (path === "/api/admin/overview" && req.method === "GET") {
    const start = /* @__PURE__ */ new Date();
    start.setHours(0, 0, 0, 0);
    const counts = await env.DB.prepare(
      `SELECT
       (SELECT COUNT(*) FROM rides WHERE created_at>=?) AS rides_today,
       (SELECT COUNT(*) FROM driver_presence WHERE online=1 AND updated_at>?) AS drivers_online,
       (SELECT COUNT(*) FROM driver_profiles WHERE status='pending') AS pending_drivers,
       (SELECT COALESCE(SUM(app_fee_cents),0) FROM rides WHERE completed_at>=?) AS fees_today,
       (SELECT COUNT(*) FROM pix_recharges WHERE status='pending') AS pending_recharges,
       (SELECT COUNT(*) FROM support_tickets WHERE status='open') AS open_support`
    ).bind(start.getTime(), now() - 12e4, start.getTime()).first();
    const pendingDriverList = await env.DB.prepare(
      `SELECT d.user_id,u.name,d.category,d.plate FROM driver_profiles d JOIN users u ON u.id=d.user_id
       WHERE d.status='pending' ORDER BY d.created_at`
    ).all();
    const recentRides = await env.DB.prepare("SELECT * FROM rides ORDER BY created_at DESC LIMIT 50").all();
    const supportList = await env.DB.prepare("SELECT * FROM support_tickets WHERE status<>'closed' ORDER BY updated_at DESC LIMIT 50").all();
    const auditList = await env.DB.prepare("SELECT * FROM admin_audit_log ORDER BY created_at DESC LIMIT 50").all();
    return json({
      ridesToday: counts?.rides_today ?? 0,
      driversOnline: counts?.drivers_online ?? 0,
      pendingDrivers: counts?.pending_drivers ?? 0,
      feesTodayCents: counts?.fees_today ?? 0,
      pendingRecharges: counts?.pending_recharges ?? 0,
      openSupport: counts?.open_support ?? 0,
      settings: await settings(env),
      pendingDriverList: pendingDriverList.results,
      recentRides: recentRides.results,
      supportList: supportList.results,
      auditList: auditList.results
    });
  }
  if (path === "/api/admin/settings" && req.method === "PUT") {
    const before = await settings(env);
    if ("moto_min_cents" in data || "moto_per_km_cents" in data) return fail("categoria_moto_pausada", 403);
    const allowed = [
      "fee_enabled",
      "fee_percent_bp",
      "carro_min_cents",
      "carro_per_km_cents",
      "launch_city",
      "launch_lat",
      "launch_lng",
      "origin_radius_km",
      "allow_nearby_city_destination",
      "wait_free_seconds",
      "wait_fee_cents_per_minute",
      "proposal_seconds",
      "ride_request_seconds"
    ];
    for (const key of allowed) {
      if (!(key in data)) continue;
      if (key === "fee_percent_bp" && (Number(data[key]) < 0 || Number(data[key]) > 1e4)) return fail("taxa_invalida");
      await env.DB.prepare("UPDATE settings SET value_json=?,updated_at=?,updated_by='admin' WHERE key=?").bind(JSON.stringify(data[key]), now(), key).run();
    }
    const after = await settings(env);
    await audit(env, "settings_update", "settings", null, before, after);
    return json({ settings: after });
  }
  const driverMatch = path.match(/^\/api\/admin\/drivers\/([^/]+)\/decision$/);
  if (driverMatch && req.method === "POST") {
    const before = await driverProfile(env, driverMatch[1]);
    if (!before) return fail("motorista_nao_encontrado", 404);
    const status = data.approve ? "approved" : "rejected";
    await env.DB.prepare("UPDATE driver_profiles SET status=?,approved_at=?,rejected_reason=?,updated_at=? WHERE user_id=?").bind(status, data.approve ? now() : null, data.approve ? null : data.reason ?? null, now(), driverMatch[1]).run();
    await audit(env, `driver_${status}`, "driver_profiles", driverMatch[1], before, { status });
    return json({ ok: true, status });
  }
  const supportMatch = path.match(/^\/api\/admin\/support\/([^/]+)\/reply$/);
  if (supportMatch && req.method === "POST") {
    await env.DB.prepare("INSERT INTO support_messages(id,ticket_id,sender_kind,body,created_at) VALUES(?,?,'admin',?,?)").bind(id(), supportMatch[1], requiredText(data.body, "mensagem", 2e3), now()).run();
    await env.DB.prepare("UPDATE support_tickets SET status=?,updated_at=? WHERE id=?").bind(data.close ? "closed" : "answered", now(), supportMatch[1]).run();
    await audit(env, "support_reply", "support_tickets", supportMatch[1], null, { close: !!data.close });
    return json({ ok: true });
  }
  return fail("rota_nao_encontrada", 404);
}
__name(handleAdmin, "handleAdmin");
var PASSWORD_RESET_HTML = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Redefinir senha \u2014 PegaRota</title>
<style>body{margin:0;background:#f4f6f8;font-family:Arial,sans-serif;color:#0a1634}.card{max-width:440px;margin:32px auto;background:#fff;border-radius:18px;padding:28px 24px}img{width:190px;max-width:100%;height:auto}label{display:block;font-weight:bold;margin:18px 0 7px}input{box-sizing:border-box;width:100%;padding:14px;border:1px solid #cbd3dd;border-radius:12px;font-size:16px}button{width:100%;margin-top:22px;padding:15px;border:0;border-radius:12px;background:#20c24a;color:#fff;font-size:16px;font-weight:bold}.hint,.msg{line-height:1.5;color:#5b6575}.msg{font-weight:bold}</style></head>
<body><main class="card"><img src="/assets/logo-pegarota.png" alt="PegaRota">
<h1>Criar nova senha</h1><p class="hint">Use pelo menos 8 caracteres, com letras e n\xFAmeros. O link vale por 30 minutos e s\xF3 pode ser usado uma vez.</p>
<label for="password">Nova senha</label><input id="password" type="password" autocomplete="new-password">
<label for="confirmation">Repita a nova senha</label><input id="confirmation" type="password" autocomplete="new-password">
<button id="submit">Salvar nova senha</button><p id="message" class="msg" role="status"></p></main>
<script>
const token=new URLSearchParams(location.search).get('token')||'';
const message=document.getElementById('message');
document.getElementById('submit').onclick=async()=>{
  const password=document.getElementById('password').value;
  const passwordConfirmation=document.getElementById('confirmation').value;
  message.textContent='Salvando...';
  try{
    const response=await fetch('/api/auth/password/reset',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,password,passwordConfirmation})});
    const data=await response.json();
    if(!response.ok) throw new Error(data.error||'erro');
    history.replaceState({},'',location.pathname);
    message.textContent='Senha redefinida. Volte ao aplicativo e entre com a nova senha.';
  }catch(error){
    const errors={senha_curta:'A senha precisa ter pelo menos 8 caracteres.',senha_fraca:'Use letras e n\xFAmeros na senha.',senhas_nao_conferem:'As senhas n\xE3o conferem.',link_invalido_ou_expirado:'Este link expirou ou j\xE1 foi usado. Pe\xE7a um novo no aplicativo.'};
    message.textContent=errors[error.message]||'N\xE3o foi poss\xEDvel redefinir agora. Tente novamente.';
  }
};
<\/script></body></html>`;
var index_default = {
  async scheduled(_event, env) {
    const pending = await env.DB.prepare(
      `SELECT o.id,o.to_email,u.id AS user_id,u.name
       FROM email_outbox o LEFT JOIN users u ON u.id=o.user_id
       WHERE o.kind='welcome' AND o.status IN ('pending','failed') AND o.attempts<5
       ORDER BY o.created_at LIMIT 20`
    ).all();
    for (const row of pending.results) {
      if (!row.name) continue;
      const message = welcomeEmail(env, { name: row.name, email: row.to_email });
      try {
        const result = await sendTransactionalEmail(env, message);
        await env.DB.prepare(
          "UPDATE email_outbox SET status='sent',provider_message_id=?,attempts=attempts+1,sent_at=?,updated_at=? WHERE id=?"
        ).bind(result.providerMessageId, now(), now(), row.id).run();
        await env.DB.prepare("UPDATE users SET welcome_email_sent_at=?,updated_at=? WHERE id=?").bind(now(), now(), row.user_id).run();
      } catch (error) {
        await env.DB.prepare(
          "UPDATE email_outbox SET status='failed',error=?,attempts=attempts+1,updated_at=? WHERE id=?"
        ).bind(error instanceof Error ? error.message : "falha_envio_email", now(), row.id).run();
      }
    }
  },
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;
    try {
      if (path === "/health") return json({ ok: true, service: "pegarota-api" });
      if (path === "/redefinir-senha" && req.method === "GET") {
        return new Response(PASSWORD_RESET_HTML, {
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
            "referrer-policy": "no-referrer",
            "x-content-type-options": "nosniff"
          }
        });
      }
      if (path === "/admin" || path.startsWith("/api/admin/")) return await handleAdmin(req, env, path);
      if (path.startsWith("/api/auth/")) return await handleAuth(req, env, path);
      if (path === "/api/webhooks/pix" && req.method === "POST") return await handlePixWebhook(req, env);
      if (path === "/api/me" && req.method === "GET") {
        const user2 = await requireUser(req, env);
        return json({ user: publicUser(user2), driver: await driverProfile(env, user2.id) });
      }
      if (path === "/api/settings/public" && req.method === "GET") {
        const s = await settings(env);
        return json({
          launchCity: s.launch_city,
          originRadiusKm: s.origin_radius_km,
          allowNearbyCityDestination: s.allow_nearby_city_destination,
          categories: ["carro"],
          motoEnabled: false,
          fareTable: { carroMinCents: s.carro_min_cents, carroPerKmCents: s.carro_per_km_cents }
        });
      }
      const user = await requireUser(req, env);
      if (path.startsWith("/api/driver/")) return await handleDriver(req, env, path, user);
      if (path.startsWith("/api/rides")) return await handleRides(req, env, path, user);
      if (path.startsWith("/api/wallet")) return await handleWallet(req, env, path, user);
      if (path.startsWith("/api/support/")) return await handleSupport(req, env, path, user);
      return fail("rota_nao_encontrada", 404);
    } catch (error) {
      const message = error instanceof Error ? error.message : "erro_interno";
      const status = message === "nao_autenticado" ? 401 : message === "sem_acesso" ? 403 : 400;
      return fail(message, status);
    }
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
