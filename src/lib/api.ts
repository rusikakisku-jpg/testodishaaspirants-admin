const API_BASE = 'https://odisha-aspirants-api.rusikakisku.workers.dev/api';

export async function fetchJobsApi(category?: string) {
  try {
    const url = category ? `${API_BASE}/jobs?category=${category}` : `${API_BASE}/jobs`;
    const res = await fetch(url);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      return json.data.map((row: any) => ({
        id: row.id,
        title: row.title,
        slug: row.slug || '',
        board: row.board,
        boardFull: row.board_full || row.board,
        vacancies: row.vacancies || '--',
        qualification: row.qualification || '--',
        lastDate: row.last_date || '--',
        publishDate: row.publish_date || '--',
        status: row.status || 'Active Now',
        category: row.category,
        ctaText: row.cta_text || 'Apply Online',
        ctaUrl: row.cta_url || '#',
        notificationUrl: row.notification_url || '#',
      }));
    }
  } catch (err) {
    console.error('Error fetching jobs:', err);
  }
  return [];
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
