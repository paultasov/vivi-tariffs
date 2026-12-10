let pdfEngine;

function loadPdfEngine() {
  if (!pdfEngine) {
    pdfEngine = Promise.all([
      import('pdfmake/build/pdfmake.min.js'),
      import('pdfmake/build/vfs_fonts.js'),
    ])
      .then(([engine, fonts]) => {
        const pdfMake = engine.default;
        pdfMake.addVirtualFileSystem(fonts.default);
        return pdfMake;
      })
      .catch((error) => {
        pdfEngine = undefined;
        throw error;
      });
  }
  return pdfEngine;
}

export async function downloadPdf(documentDefinition, filename) {
  const pdfMake = await loadPdfEngine();
  await pdfMake.createPdf(documentDefinition).download(filename);
}
