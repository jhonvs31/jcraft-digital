// Anuncios gratis con tu marca (estilo Holo) de jcraft-digital.com.
// Solo recibe la solicitud y la guarda en public.solicitudes_anuncios. La generación NO es automática:
// Jhon pide a Claude «procesa las solicitudes de anuncios», revisa el resultado y lo envía él mismo.
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const ORIGINS = ['https://jcraft-digital.com', 'https://www.jcraft-digital.com', 'http://localhost:4321', 'http://localhost:4340'];
const cors = (o: string | null) => ({
  'Access-Control-Allow-Origin': o && (ORIGINS.includes(o) || /^https:\/\/jcraft-digital-[\w-]+\.vercel\.app$/.test(o)) ? o : ORIGINS[0],
  'Access-Control-Allow-Headers': 'content-type, apikey, authorization, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
});
const json = (o: string | null, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(o), 'Content-Type': 'application/json' } });
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const OBJETIVOS = ['Vender más', 'Conseguir clientes nuevos', 'Que me conozcan', 'Lanzar algo nuevo', 'Una promoción'];

function webValida(raw: string): string | null {
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const h = u.hostname.toLowerCase();
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h) || /^(localhost|.*\.local|.*\.internal)$/.test(h)) return null;
    return u.href.slice(0, 200);
  } catch { return null; }
}
function igValido(raw: string): string | null {
  const m = raw.match(/instagram\.com\/([A-Za-z0-9._]{1,30})/i);
  const h = (m ? m[1] : raw.replace(/^@+/, '').trim()).replace(/\/$/, '');
  return /^[A-Za-z0-9._]{1,30}$/.test(h) && !['p', 'reel', 'reels', 'stories', 'explore'].includes(h.toLowerCase()) ? `@${h}` : null;
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(origin) });
  if (req.method !== 'POST') return json(origin, { error: 'method' }, 405);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json(origin, { error: 'json' }, 400); }
  if (str(b.empresa_web, 50)) return json(origin, { ok: true }); // trampa para robots: campo oculto

  const webRaw = str(b.web, 200), igRaw = str(b.instagram, 120);
  const d = {
    negocio: str(b.negocio, 120), nombre: str(b.nombre, 80),
    whatsapp: str(b.whatsapp, 30) || null, email: str(b.email, 160).toLowerCase() || null,
    web: webRaw ? webValida(webRaw) : null, instagram: igRaw ? igValido(igRaw) : null,
    objetivo: OBJETIVOS.includes(str(b.objetivo, 40)) ? str(b.objetivo, 40) : null,
    acepta_datos: b.acepta_datos === true,
  };
  if (d.negocio.length < 2 || d.nombre.length < 2 || !d.acepta_datos) return json(origin, { error: 'datos' }, 422);
  if (!d.whatsapp && !d.email) return json(origin, { error: 'contacto' }, 422);
  if ((webRaw && !d.web) || (igRaw && !d.instagram)) return json(origin, { error: 'enlace' }, 422);
  if (!d.web && !d.instagram) return json(origin, { error: 'presencia' }, 422);
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return json(origin, { error: 'email' }, 422);

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  // Freno básico: máximo 2 solicitudes por contacto en 24 horas
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const or = [d.whatsapp && `whatsapp.eq.${d.whatsapp.replace(/[,()]/g, '')}`, d.email && `email.eq.${d.email.replace(/[,()]/g, '')}`].filter(Boolean).join(',');
  const { count } = await sb.from('solicitudes_anuncios').select('id', { count: 'exact', head: true }).gte('created_at', since).or(or);
  if ((count ?? 0) >= 2) return json(origin, { error: 'limite' }, 429);

  const { error } = await sb.from('solicitudes_anuncios').insert(d);
  if (error) return json(origin, { error: 'guardar' }, 500);
  return json(origin, { ok: true });
});
