import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import xlsx from 'xlsx';

const envPath = path.resolve(process.cwd(), '.env.local');
const env = fs.readFileSync(envPath, 'utf8').split('\n').reduce((acc, line) => {
  const idx = line.indexOf('=');
  if (idx > 0) {
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (key && val) acc[key] = val;
  }
  return acc;
}, {} as Record<string, string>);

const supabaseAdmin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

function toTitleCase(val: string): string {
  const trimmed = val.trim().toLowerCase();
  if (!trimmed) return 'N/A';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function resolveExcelPath(): string {
  const argPath = process.argv[2];
  const candidates = [
    argPath,
    path.resolve(process.cwd(), 'DTC SIZE - Copy.xlsx'),
    'C:/Users/kanha/OneDrive/Desktop/DTC SIZE - Copy.xlsx',
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error(`Could not find DTC Excel file in: ${candidates.join(', ')}`);
}

async function ensureDtcSite(): Promise<string> {
  const { data: existing, error: fetchErr } = await supabaseAdmin
    .from('sites')
    .select('id, slug')
    .eq('slug', 'dtc')
    .maybeSingle();

  if (fetchErr) throw new Error(`Failed checking dtc site: ${fetchErr.message}`);
  if (existing) {
    console.log(`Found existing dtc site (id: ${existing.id})`);
    return existing.id;
  }

  const { data: created, error: insertErr } = await supabaseAdmin
    .from('sites')
    .insert({
      name: 'Durg Trade Center',
      slug: 'dtc',
      svg_width: 4746,
      svg_height: 3304,
      is_active: true,
    })
    .select('id')
    .single();

  if (insertErr || !created) {
    throw new Error(`Failed creating dtc site: ${insertErr?.message || 'unknown error'}`);
  }
  console.log(`Created dtc site in Supabase (id: ${created.id})`);
  return created.id;
}

async function runSync() {
  const excelPath = resolveExcelPath();
  console.log(`Reading Excel from: ${excelPath}`);
  const workbook = xlsx.readFile(excelPath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as unknown[][];

  const siteId = await ensureDtcSite();

  // Load any existing DTC plots so re-running preserves manual coordinates/status
  const { data: existingPlots, error: plotsErr } = await supabaseAdmin
    .from('plots')
    .select('id, label')
    .eq('site_id', siteId);

  if (plotsErr) throw new Error(`Failed reading existing plots: ${plotsErr.message}`);
  const existingByLabel = new Map<string, string>();
  for (const p of existingPlots || []) {
    existingByLabel.set(String(p.label).trim().toUpperCase(), p.id);
  }

  const toInsert: Record<string, unknown>[] = [];
  let updatedCount = 0;

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const block = String(r[0] ?? '').trim().toUpperCase();
    const plotNoRaw = r[1];
    const plotNo = typeof plotNoRaw === 'number' ? plotNoRaw : parseInt(String(plotNoRaw), 10);

    if (!block || !Number.isFinite(plotNo)) continue;

    const label = `${block}${plotNo}`;
    const facing = toTitleCase(String(r[2] ?? ''));
    const frontFt = Number(r[4]) || 0;
    const depthFt = Number(r[7]) || 0;
    const plotAreaSqM = Number(r[8]) || 0;
    const plotAreaSqFt = Number(r[9]) || 0;
    const conArea = Number(r[10]) || 0;

    const areaText =
      frontFt > 0 && depthFt > 0
        ? `${plotAreaSqFt.toFixed(2)} Sq ft (${frontFt.toFixed(2)} × ${depthFt.toFixed(2)})`
        : `${plotAreaSqFt.toFixed(2)} Sq ft`;

    const description = conArea > 0 ? `Construction Area: ${conArea.toFixed(2)} Sq ft` : null;

    const existingId = existingByLabel.get(label);
    if (existingId) {
      const { error } = await supabaseAdmin
        .from('plots')
        .update({
          number: plotNo,
          label,
          size_sqft: Math.round(plotAreaSqFt),
          size_sqm: Math.round(plotAreaSqM),
          area_text: areaText,
          facing,
          type: 'Commercial',
          description,
        })
        .eq('id', existingId);
      if (error) throw new Error(`Failed updating shop ${label}: ${error.message}`);
      updatedCount++;
    } else {
      toInsert.push({
        id: `dtc-${label.toLowerCase()}`,
        site_id: siteId,
        number: plotNo,
        label,
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        size_sqft: Math.round(plotAreaSqFt),
        size_sqm: Math.round(plotAreaSqM),
        area_text: areaText,
        facing,
        type: 'Commercial',
        price: 1500000,
        status: 'available',
        phase: 'N/A',
        description,
        hero_images: [],
      });
    }
  }

  if (toInsert.length > 0) {
    // Insert in chunks of 100
    for (let i = 0; i < toInsert.length; i += 100) {
      const chunk = toInsert.slice(i, i + 100);
      const { error } = await supabaseAdmin.from('plots').insert(chunk);
      if (error) throw new Error(`Failed inserting shops chunk ${i}: ${error.message}`);
    }
  }

  console.log(`DTC sync complete: inserted ${toInsert.length} shops, updated ${updatedCount} existing shops.`);
}

runSync().catch(err => {
  console.error(err);
  process.exit(1);
});
