/**
 * Client-side direct PDF download utility
 * Formats the pass card cleanly on an A4 page without clipping emojis or icons
 */
export async function downloadPassPdf(elementId: string, filename: string) {
  const element = document.getElementById(elementId);
  if (!element) {
    window.print();
    return;
  }

  try {
    // Dynamic import to avoid SSR issues
    // @ts-ignore
    const html2pdf = (await import('html2pdf.js')).default;

    // Clone element to sanitize for pdf generation without altering active screen
    const clone = element.cloneNode(true) as HTMLElement;
    clone.style.width = '750px';
    clone.style.maxWidth = '750px';
    clone.style.margin = '0 auto';
    clone.style.boxShadow = 'none';
    clone.style.borderRadius = '10px';
    clone.style.backgroundColor = '#fdfaf2';
    clone.style.border = '2px solid #8c6d3b';
    clone.style.padding = '28px';

    // Hide interactive buttons (like Copy) inside clone
    clone.querySelectorAll('button').forEach((btn) => btn.remove());

    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '0';
    container.style.width = '800px';
    container.style.backgroundColor = '#ffffff';
    container.style.padding = '20px';
    container.appendChild(clone);
    document.body.appendChild(container);

    const opt = {
      margin: [15, 10, 15, 10] as [number, number, number, number],
      filename: filename.endsWith('.pdf') ? filename : `${filename}.pdf`,
      image: { type: 'jpeg' as const, quality: 1.0 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: 800,
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
    };

    try {
      await html2pdf().set(opt).from(clone).save();
    } finally {
      document.body.removeChild(container);
    }
  } catch (err) {
    console.error('Direct PDF download failed, falling back to print dialog:', err);
    window.print();
  }
}
