type RequirementItem = {
  id: string;
  requirement: string;
  mandatory: boolean;
  status: string;
};

export function RequirementsList({
  items,
  highlightGre = false,
  greMinimumScore,
}: {
  items: RequirementItem[];
  highlightGre?: boolean;
  greMinimumScore?: string | null;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-600">Belum ada persyaratan tercatat.</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((item) => {
        const isGre = item.requirement.toLowerCase().includes("gre");
        return (
          <li
            key={item.id}
            className={`rounded-md border p-3 text-sm ${
              highlightGre && isGre
                ? "border-rose-300 bg-rose-50"
                : "border-slate-200"
            }`}
          >
            <p className="font-medium">{item.requirement}</p>
            <p className="text-slate-600">
              {item.mandatory ? "Wajib" : "Opsional"} · {item.status}
            </p>
            {highlightGre && isGre && greMinimumScore ? (
              <p className="mt-1 text-xs font-semibold text-rose-700">
                Minimum GRE: {greMinimumScore}
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
