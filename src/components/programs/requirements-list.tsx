type RequirementItem = {
  id: string;
  requirement: string;
  mandatory: boolean;
  status: string;
};

export function RequirementsList({ items }: { items: RequirementItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-600">Belum ada persyaratan tercatat.</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id} className="rounded-md border border-slate-200 p-3 text-sm">
          <p className="font-medium">{item.requirement}</p>
          <p className="text-slate-600">
            {item.mandatory ? "Wajib" : "Opsional"} · {item.status}
          </p>
        </li>
      ))}
    </ul>
  );
}
