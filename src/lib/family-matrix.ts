export type FamilyProgram = {
  name: string;
  shortlistTier: string | null;
  familySupport: string | null;
  remoteWorkRule: string | null;
  university: { country: string };
};

export type FamilyMatrixRow = {
  country: string;
  dependentVisa: string;
  housing: string;
  maternity: string;
  remoteWork: string;
  details: string;
};

function summarize(values: Array<string | null | undefined>, fallback: string): string {
  const unique = [...new Set(values.map((value) => value?.trim()).filter(Boolean))] as string[];
  if (unique.length === 0) {
    return fallback;
  }
  return unique[0].length > 72 ? `${unique[0].slice(0, 69)}…` : unique[0];
}

export function isShortlisted(tier: string | null | undefined): boolean {
  return Boolean(tier && tier !== "longlist");
}

export function buildFamilyMatrix(
  programs: FamilyProgram[],
  shortlistedOnly: boolean,
): FamilyMatrixRow[] {
  const relevant = programs.filter((program) => {
    if (!program.familySupport && !program.remoteWorkRule) {
      return false;
    }
    return shortlistedOnly ? isShortlisted(program.shortlistTier) : true;
  });

  const byCountry = new Map<string, FamilyProgram[]>();
  for (const program of relevant) {
    const country = program.university.country;
    byCountry.set(country, [...(byCountry.get(country) ?? []), program]);
  }

  return [...byCountry.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "id"))
    .map(([country, items]) => {
      const notes = items.map((item) => item.familySupport).filter(Boolean) as string[];
      const remote = items.map((item) => item.remoteWorkRule);
      const support = summarize(notes, "Belum ada catatan");
      return {
        country,
        dependentVisa: support,
        housing: support,
        maternity: support,
        remoteWork: summarize(remote, "Belum ada catatan"),
        details: [
          ...notes,
          ...items
            .map((item) => item.remoteWorkRule)
            .filter((value): value is string => Boolean(value)),
        ].join("\n"),
      };
    });
}
