export type RawSection = {
  label: string; // "I" | "II" | "III" | "IV" | "V"
  raw: string;
};

export function extractYear(text: string): number {
  const m = text.match(/20(\d{2})\s*[年年度]/);
  if (m) return 2000 + parseInt(m[1], 10);
  const m2 = text.match(/20(\d{2})\s*[-–]\s*Research/i) ?? text.match(/\(20(\d{2})\)/);
  if (m2) return 2000 + parseInt(m2[1], 10);
  return 0;
}

export function extractStudentType(text: string): string {
  if (/college of technology/i.test(text)) return 'college-of-technology';
  if (/special(?:i[zs]ed?)?\s+training/i.test(text)) return 'specialized-training';
  return 'research';
}

export function splitIntoSections(text: string): RawSection[] {
  const lines = text.split('\n');
  const boundaries: { label: string; lineIndex: number }[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const m = line.match(
      /^(I{1,3}V?|VI{0,3}|IV|V(?:\s+Part\s+[I]+)?)[\s:]+\s*(Choose|In the following|Read)/i,
    );
    if (m) {
      boundaries.push({ label: normaliseLabel(m[1]), lineIndex: i });
    }
  }

  if (boundaries.length === 0) return [];

  const sections: RawSection[] = boundaries.map((b, idx) => {
    const endLine =
      idx + 1 < boundaries.length ? boundaries[idx + 1].lineIndex : lines.length;
    return {
      label: b.label,
      raw: lines.slice(b.lineIndex, endLine).join('\n'),
    };
  });

  return mergeParts(sections);
}

function normaliseLabel(raw: string): string {
  return raw.trim().replace(/\s+/g, '_').toUpperCase();
}

function mergeParts(sections: RawSection[]): RawSection[] {
  let vCount = 0;
  return sections.map((s) => {
    if (s.label === 'V' || s.label === 'V_PART_I' || s.label === 'V_PART_II') {
      vCount++;
      return { ...s, label: `V_${vCount}` };
    }
    return s;
  });
}
