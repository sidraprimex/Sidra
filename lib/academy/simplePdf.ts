function escapePdfText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7E]/g, " ");
}

function wrap(line: string, width = 88): string[] {
  if (!line.trim()) return [""];
  const words = line.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > width && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function textPdf(
  title: string,
  body: string,
): Uint8Array {
  const lines = body
    .split("\n")
    .flatMap((line) => wrap(line));

  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += 46) {
    pages.push(lines.slice(i, i + 46));
  }
  if (pages.length === 0) pages.push([""]);

  const objects: string[] = [];
  const add = (value: string): number => {
    objects.push(value);
    return objects.length;
  };

  const fontId = add(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  );
  const boldId = add(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  );

  const pageObjectIds: number[] = [];
  const pendingPages: Array<{
    pageIndex: number;
    contentId: number;
  }> = [];

  for (const [pageIndex, pageLines] of pages.entries()) {
    const commands: string[] = [
      "BT",
      `/F2 15 Tf`,
      "54 790 Td",
      `(${escapePdfText(pageIndex === 0 ? title : `${title} - continued`)}) Tj`,
      `/F1 9.5 Tf`,
      "0 -24 Td",
    ];

    pageLines.forEach((line, index) => {
      if (index > 0) commands.push("0 -15 Td");
      commands.push(`(${escapePdfText(line)}) Tj`);
    });

    commands.push(
      "ET",
      "BT",
      "/F1 8 Tf",
      "54 28 Td",
      `(${escapePdfText(`Sidra - Page ${pageIndex + 1} of ${pages.length}`)}) Tj`,
      "ET",
    );

    const stream = commands.join("\n");
    const contentId = add(
      `<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream`,
    );

    const placeholderIndex = objects.length;
    const pageId = add("");
    pageObjectIds.push(pageId);
    pendingPages.push({ pageIndex: placeholderIndex, contentId });
  }

  const pagesId = add(
    `<< /Type /Pages /Count ${pageObjectIds.length} /Kids [${pageObjectIds
      .map((id) => `${id} 0 R`)
      .join(" ")}] >>`,
  );

  pendingPages.forEach(({ pageIndex, contentId }) => {
    objects[pageIndex] =
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] ` +
      `/Resources << /Font << /F1 ${fontId} 0 R /F2 ${boldId} 0 R >> >> ` +
      `/Contents ${contentId} 0 R >>`;
  });

  const catalogId = add(
    `<< /Type /Catalog /Pages ${pagesId} 0 R >>`,
  );

  let output = "%PDF-1.4\n";
  const offsets: number[] = [0];

  objects.forEach((object, index) => {
    offsets[index + 1] = Buffer.byteLength(output, "utf8");
    output += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(output, "utf8");
  output += `xref\n0 ${objects.length + 1}\n`;
  output += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i += 1) {
    output += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  output +=
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\n` +
    `startxref\n${xrefOffset}\n%%EOF`;

  return new TextEncoder().encode(output);
}
