const API_BASE = 'https://odisha-aspirants-api.rusikakisku.workers.dev/api';

export function getJobSlug(job: { id?: number; board?: string; title?: string; slug?: string }): string {
  if (job.slug && job.slug.trim().length > 0) return job.slug;
  const raw = `${job.board || ''}-${job.title || ''}`.toLowerCase();
  const clean = raw.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  return clean || `job-${job.id || Date.now()}`;
}

export async function fetchJobsApi(category?: string) {
  let list: any[] = [];
  try {
    const url = category ? `${API_BASE}/jobs?category=${category}` : `${API_BASE}/jobs`;
    const res = await fetch(url);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      list = json.data.map((row: any) => ({
        id: row.id,
        title: row.title,
        slug: row.slug || getJobSlug(row),
        board: row.board,
        boardFull: row.board_full || row.board,
        vacancies: row.vacancies || '--',
        qualification: row.qualification || '--',
        lastDate: row.last_date || '--',
        publishDate: row.publish_date || '--',
        status: row.status || 'Active Now',
        category: row.category,
        overview: row.overview || '',
        subtitle: row.subtitle || row.overview || '',
        author: row.author || 'Odisha Aspirants',
        eligibilityHtml: row.eligibility_html || '',
        datesHtml: row.dates_html || '',
        feeHtml: row.fee_html || '',
        syllabusHtml: row.syllabus_html || '',
        applyHtml: row.apply_html || '',
        ctaText: row.cta_text || 'Apply Online',
        ctaUrl: row.cta_url || '#',
        notificationUrl: row.notification_url || '#',
        officialUrl: row.official_url || row.officialUrl || '',
      }));
    }
  } catch (err) {
    console.error('Error fetching jobs:', err);
  }

  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('oa_admin_jobs_list');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const storedIds = new Set(parsed.map((p: any) => String(p.id)));
          list = [...parsed, ...list.filter((j: any) => !storedIds.has(String(j.id)))];
        }
      }
    } catch {}
  }

  if (category) {
    return list.filter((j: any) => j.category === category);
  }
  return list;
}

export async function fetchSyllabusApi() {
  try {
    const res = await fetch(`${API_BASE}/syllabus`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      return json.data;
    }
  } catch (err) {}
  return [];
}

export async function fetchPyqsApi() {
  try {
    const res = await fetch(`${API_BASE}/pyq`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      return json.data;
    }
  } catch (err) {}
  return [];
}

export async function fetchNotesApi() {
  try {
    const res = await fetch(`${API_BASE}/notes`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      return json.data;
    }
  } catch (err) {}
  return [];
}
