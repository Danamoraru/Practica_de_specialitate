async function request(collection) {
  const response = await fetch(`/api/${collection}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Datele „${collection}” nu au putut fi încărcate.`);
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

export const getOutages = () => request('outages');
export const getServices = () => request('services');
export const getNews = () => request('news');
export const getStats = () => request('stats');
export const getDistricts = () => request('districts');
