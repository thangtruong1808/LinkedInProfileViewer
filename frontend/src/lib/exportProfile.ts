import type { Profile } from '@/types/profile';

function slugifyName(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');

  return slug || 'profile';
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// Download one profile, or a comparison of two profiles, as JSON.
export function downloadProfilesJson(profiles: Profile[]): void {
  if (profiles.length === 1 && profiles[0]) {
    const blob = new Blob([JSON.stringify(profiles[0], null, 2)], {
      type: 'application/json',
    });
    downloadBlob(blob, `${slugifyName(profiles[0].name)}-profile.json`);
    return;
  }

  const blob = new Blob([JSON.stringify({ profiles }, null, 2)], {
    type: 'application/json',
  });
  downloadBlob(blob, 'profile-comparison.json');
}

// Print the dedicated one-page layout so the browser can save it as PDF.
export function exportProfilePdf(): void {
  window.print();
}
