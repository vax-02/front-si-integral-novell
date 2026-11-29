/** Extrae la primera URL http/https válida de un texto (igual que el backend). */
export function extractLinkUrl(text: string): string | null {
  const match = (text || '').match(/https?:\/\/[^\s<>"']+/i);
  if (!match) return null;

  let url = match[0].replace(/[.,;:!?\]}]+$/, '');
  while (url.endsWith(')') && countChar(url, ')') > countChar(url, '(')) {
    url = url.slice(0, -1);
  }

  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol) ? url : null;
  } catch {
    return null;
  }
}

/** Detecta materiales guardados como enlace sin columnas nuevas en la BD. */
export function isLinkMaterial(material: any): boolean {
  return material?.file_type === 'link' || String(material?.file_path || '').startsWith('link:');
}

function countChar(value: string, char: string): number {
  return value.split(char).length - 1;
}
