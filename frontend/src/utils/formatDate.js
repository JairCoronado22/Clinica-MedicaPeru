export const formatCitaDate = (c) => {
  if (!c) return '—';
  if (c.fecha && c.hora) {
    const d = new Date(`${c.fecha}T${c.hora}`);
    if (!isNaN(d.getTime())) return d.toLocaleString();
    return `${c.fecha} ${c.hora}`;
  }
  if (c.fecha) return c.fecha;
  return '—';
};
