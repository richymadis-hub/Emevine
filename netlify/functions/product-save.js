// Emevine product publishing endpoint.
// Lets the Super Admin and Procurement staff add / edit / delete products and upload bottle photos from the website.
// Every change is committed straight to the GitHub repository (products.json + images/products/*), which Netlify then redeploys.
//
// POST /api/product-save   (JSON body)
//   { auth:{id,pin}, action:'save'|'delete', product:{...fields}, image:{type,data(base64)}|null, removeImage:boolean }
//
// Required environment variables (Netlify > Site configuration > Environment variables):
//   GITHUB_TOKEN   Fine-grained personal access token. Repository access: ONLY this repo. Permission: Contents = Read and write.
//   GITHUB_REPO    "owner/repo", e.g. "emevine/Emevine"
//   GITHUB_BRANCH  Optional. Defaults to "main".
//   UPLOAD_USERS   JSON describing who may publish. Plain PIN or a SHA-256 hash (see tools/hash-pin.js):
//                  {"S0":{"name":"Emeka","role":"admin","pinHash":"<sha256 of S0:yourpin>"},
//                   "S2":{"name":"Ibrahim","role":"inventory","pin":"482915"}}
//   SITE_ORIGIN    Optional. e.g. "https://emevine.com". When set, requests from any other origin are refused.
//
// The GitHub token never reaches the browser.
'use strict';
const crypto = require('crypto');

const DATA_PATH = 'products.json';
const IMG_DIR = 'images/products';
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const CATS = ['Perfumes', 'Oil Perfumes', 'Body Mists', 'Body Sprays'];
const FAMILIES = ['Woody', 'Floral', 'Gourmand', 'Fresh', 'Oriental'];
const VIBES = ['Unisex', 'Feminine', 'Masculine'];
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body)
});
class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }

// ---------- auth ----------
const sha256 = s => crypto.createHash('sha256').update(s).digest('hex');
const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
async function authenticate(auth) {
  let users;
  try { users = JSON.parse(process.env.UPLOAD_USERS || '{}'); } catch (e) { throw new HttpError(500, 'UPLOAD_USERS is not valid JSON.'); }
  if (!Object.keys(users).length) throw new HttpError(500, 'Publishing is not configured: UPLOAD_USERS is empty.');
  const id = auth && String(auth.id || ''), pin = auth && String(auth.pin || '');
  const u = id && Object.prototype.hasOwnProperty.call(users, id) ? users[id] : null;
  let ok = false;
  if (u && pin) ok = u.pinHash ? safeEq(sha256(id + ':' + pin), String(u.pinHash).toLowerCase()) : u.pin != null && safeEq(pin, u.pin);
  if (!ok || !['admin', 'inventory'].includes(u.role)) {
    await new Promise(r => setTimeout(r, 1200)); // slows PIN guessing
    throw new HttpError(401, 'Wrong PIN, or this account is not allowed to publish products.');
  }
  return { id, name: u.name || id, role: u.role };
}

// ---------- GitHub Contents API ----------
const cfg = () => {
  const token = process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPO;
  if (!token || !repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new HttpError(500, 'Publishing is not configured: set GITHUB_TOKEN and GITHUB_REPO.');
  return { token, repo, branch: process.env.GITHUB_BRANCH || 'main' };
};
async function gh(method, path, body) {
  const { token, repo, branch } = cfg();
  const url = `https://api.github.com/repos/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}` + (method === 'GET' || method === 'DELETE' && !body ? `?ref=${encodeURIComponent(branch)}` : '');
  const res = await fetch(url, {
    method,
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'emevine-publisher', 'Content-Type': 'application/json' },
    body: body ? JSON.stringify({ ...body, branch }) : undefined
  });
  const text = await res.text();
  let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (e) { /* non-JSON error body */ }
  if (!res.ok && !(method === 'GET' && res.status === 404)) {
    const err = new HttpError(res.status === 409 || res.status === 422 ? 409 : 502, 'GitHub refused the change (' + res.status + '): ' + (data.message || 'unknown error'));
    err.gh = res.status; throw err;
  }
  return { status: res.status, data };
}
const readCatalog = async () => {
  const r = await gh('GET', DATA_PATH);
  if (r.status === 404) return { sha: null, list: [] };
  const list = JSON.parse(Buffer.from(r.data.content, 'base64').toString('utf8'));
  if (!Array.isArray(list)) throw new HttpError(500, 'products.json in the repository is not a list.');
  return { sha: r.data.sha, list };
};
const writeCatalog = (list, sha, message) => gh('PUT', DATA_PATH, {
  message, sha: sha || undefined,
  content: Buffer.from(JSON.stringify(list, null, 2) + '\n').toString('base64')
});

// ---------- validation ----------
const str = (v, max, label, req = true) => {
  const s = String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  if (req && !s) throw new HttpError(400, label + ' is required.');
  if (s.length > max) throw new HttpError(400, label + ' is too long (max ' + max + ' characters).');
  return s;
};
const int = (v, min, max, label) => {
  const n = Number(v);
  if (!Number.isFinite(n) || Math.floor(n) !== n || n < min || n > max) throw new HttpError(400, label + ' must be a whole number from ' + min + ' to ' + max + '.');
  return n;
};
const oneOf = (v, list, label) => { if (!list.includes(v)) throw new HttpError(400, label + ' must be one of: ' + list.join(', ') + '.'); return v; };
const notes = (v, label) => (Array.isArray(v) ? v : String(v || '').split(','))
  .map(x => str(x, 40, label, false)).filter(Boolean).slice(0, 6);

function cleanProduct(p, role, existing) {
  if (!p || typeof p !== 'object') throw new HttpError(400, 'Missing product details.');
  // Stock, batch and expiry are operational data. When editing an existing product they are left exactly as they are.
  const ops = existing ? {} : {
    batch: str(p.batch, 40, 'Batch number', false),
    expiry: str(p.expiry, 7, 'Expiry', false),
    stock: int(p.stock == null || p.stock === '' ? 0 : p.stock, 0, 100000, 'Opening stock'),
    low: int(p.low == null || p.low === '' ? 10 : p.low, 0, 100000, 'Low-stock level')
  };
  const out = {
    ...(existing || {}),
    name: str(p.name, 60, 'Product name'),
    cat: oneOf(p.cat, CATS, 'Category'),
    size: str(p.size, 20, 'Size'),
    family: oneOf(p.family, FAMILIES, 'Scent family'),
    vibe: oneOf(p.vibe, VIBES, 'Vibe'),
    color: /^#[0-9a-fA-F]{6}$/.test(p.color || '') ? p.color : (existing && existing.color) || '#000066',
    notes: { top: notes(p.top, 'Top notes'), heart: notes(p.heart, 'Heart notes'), base: notes(p.base, 'Base notes') },
    longevity: int(p.longevity, 1, 10, 'Longevity'),
    sillage: int(p.sillage, 1, 10, 'Sillage'),
    ...ops
  };
  const tag = str(p.tag, 20, 'Tag', false);
  if (tag) out.tag = tag; else delete out.tag;
  // Price is a Super Admin decision. Procurement can set it only on a brand-new product, and cannot change it afterwards.
  if (!existing || role === 'admin') out.price = int(p.price, 0, 10000000, 'Price');
  if (out.expiry && !/^\d{4}-\d{2}$/.test(out.expiry)) throw new HttpError(400, 'Expiry must look like 2029-10.');
  return out;
}
function checkImage(img) {
  if (!img || !img.data) return null;
  const type = String(img.type || '');
  if (!EXT[type]) throw new HttpError(400, 'Photo must be a JPG, PNG or WebP image.');
  const buf = Buffer.from(String(img.data), 'base64');
  if (!buf.length) throw new HttpError(400, 'The photo is empty.');
  if (buf.length > MAX_IMAGE_BYTES) throw new HttpError(413, 'Photo is too large. Maximum is 2 MB after resizing.');
  const sig = { 'image/jpeg': b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff, 'image/png': b => b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image/webp': b => b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP' };
  if (!sig[type](buf)) throw new HttpError(400, 'That file is not a real ' + EXT[type].toUpperCase() + ' image.');
  return { buf, ext: EXT[type] };
}
const nextId = list => 'P' + String(list.reduce((m, p) => Math.max(m, parseInt(String(p.id).slice(1), 10) || 0), 0) + 1).padStart(2, '0');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'product';
const imgPathOf = src => (typeof src === 'string' && src.startsWith('/' + IMG_DIR + '/')) ? src.slice(1) : null;

async function deleteFile(path, message) {
  try {
    const r = await gh('GET', path);
    if (r.status === 200) await gh('DELETE', path, { message, sha: r.data.sha });
  } catch (e) { /* cleanup is best effort; never fail the request over an orphan file */ }
}

// ---------- handler ----------
exports.handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') throw new HttpError(405, 'Use POST.');
    const origin = event.headers.origin || event.headers.Origin;
    if (process.env.SITE_ORIGIN && origin && origin !== process.env.SITE_ORIGIN) throw new HttpError(403, 'Origin not allowed.');
    let body; try { body = JSON.parse(event.body || '{}'); } catch (e) { throw new HttpError(400, 'Invalid request.'); }

    const who = await authenticate(body.auth);
    const action = body.action || 'save';
    const by = who.name + ' (' + who.role + ')';

    let result;
    for (let attempt = 0; attempt < 3; attempt++) { // retry if someone else committed at the same moment
      try {
        const { sha, list } = await readCatalog();
        if (action === 'delete') {
          if (who.role !== 'admin') throw new HttpError(403, 'Only the Super Admin can delete a product.');
          const id = str(body.product && body.product.id, 10, 'Product id');
          const i = list.findIndex(p => p.id === id);
          if (i < 0) throw new HttpError(404, 'Product not found.');
          const [gone] = list.splice(i, 1);
          await writeCatalog(list, sha, `Remove product ${gone.name} (${gone.id}) - by ${by}`);
          const old = imgPathOf(gone.img); if (old) await deleteFile(old, `Remove photo of ${gone.name}`);
          result = { deleted: id, products: list };
        } else if (action === 'save') {
          const incoming = body.product || {};
          const idx = incoming.id ? list.findIndex(p => p.id === incoming.id) : -1;
          if (incoming.id && idx < 0) throw new HttpError(404, 'Product not found. Refresh the page and try again.');
          const existing = idx >= 0 ? list[idx] : null;
          const prod = cleanProduct(incoming, who.role, existing);
          prod.id = existing ? existing.id : nextId(list);
          const img = checkImage(body.image);
          const oldImg = existing && imgPathOf(existing.img);
          if (img) {
            const path = `${IMG_DIR}/${prod.id}-${slug(prod.name)}-${crypto.randomBytes(4).toString('hex')}.${img.ext}`;
            await gh('PUT', path, { message: `Add photo for ${prod.name} (${prod.id}) - by ${by}`, content: img.buf.toString('base64') });
            prod.img = '/' + path;
          } else if (body.removeImage) delete prod.img;
          if (idx >= 0) list[idx] = prod; else list.push(prod);
          await writeCatalog(list, sha, `${existing ? 'Update' : 'Add'} product ${prod.name} (${prod.id}) - by ${by}`);
          if (oldImg && oldImg !== imgPathOf(prod.img)) await deleteFile(oldImg, `Remove replaced photo of ${prod.name}`);
          result = { product: prod, created: !existing, products: list };
        } else throw new HttpError(400, 'Unknown action.');
        break;
      } catch (e) {
        if (e.gh === 409 && attempt < 2) continue;
        throw e;
      }
    }
    return json(200, { ok: true, by: who.name, note: 'Saved to GitHub. The live site updates when Netlify finishes redeploying (about a minute).', ...result });
  } catch (e) {
    if (e instanceof HttpError) return json(e.code, { ok: false, error: e.message });
    console.error('product-save failed:', e);
    return json(500, { ok: false, error: 'Unexpected server error.' });
  }
};
