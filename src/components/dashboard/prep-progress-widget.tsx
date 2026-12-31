import { Card } from "@/components/ui/card";

type PrepModuleItem = {
  id: string;
  type: string;
  title: string;
  targetScore: string | null;
  mockTests: Array<{ overall: number | null }>;
};

export function PrepProgressWidget({ modules }: { modules: PrepModuleItem[] }) {
  const ielts = modules.find((item) => item.type === "IELTS");
  const gre = modules.find((item) => item.type === "GRE");
  const scored = modules.filter((item) => item.mockTests[0]?.overall != null).length;
  const percent = modules.length === 0 ? 0 : Math.round((scored / modules.length) * 100);

  return (
    <Card>
      <h2 className="text-lg font-semibold text-slate-900">Progres Persiapan</h2>
      {modules.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">Belum ada modul persiapan.</p>
      ) : (
        <div className="mt-3 space-y-1 text-sm">
          <p>
            IELTS: {ielts?.mockTests[0]?.overall ?? "—"} / {ielts?.targetScore ?? "—"}
          </p>
          <p>
            GRE: {gre?.mockTests[0]?.overall ?? "—"} / {gre?.targetScore ?? "—"}
          </p>
          <p>Progres keseluruhan: {percent}%</p>
        </div>
      )}
    </Card>
  );
}
