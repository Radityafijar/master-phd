"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";

type Options = {
  countries: string[];
  fields: string[];
  levels: string[];
  windowTags: string[];
  shortlistTiers: string[];
};

const selectClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm";

export function ProgramFilters({ options }: { options: Options }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function update(key: string, value: string | boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "" || value === false) {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
    router.push(`/programs?${params.toString()}`);
  }

  return (
    <form className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-3">
      <label className="text-sm">
        Negara
        <select
          className={selectClass}
          value={searchParams.get("country") ?? ""}
          onChange={(event) => update("country", event.target.value)}
        >
          <option value="">Semua</option>
          {options.countries.map((country) => (
            <option key={country} value={country}>
              {country}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Bidang
        <select
          className={selectClass}
          value={searchParams.get("field") ?? ""}
          onChange={(event) => update("field", event.target.value)}
        >
          <option value="">Semua</option>
          {options.fields.map((field) => (
            <option key={field} value={field}>
              {field}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Jenjang
        <select
          className={selectClass}
          value={searchParams.get("level") ?? ""}
          onChange={(event) => update("level", event.target.value)}
        >
          <option value="">Semua</option>
          {options.levels.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Window
        <select
          className={selectClass}
          value={searchParams.get("windowTag") ?? ""}
          onChange={(event) => update("windowTag", event.target.value)}
        >
          <option value="">Semua</option>
          {options.windowTags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Shortlist
        <select
          className={selectClass}
          value={searchParams.get("shortlistTier") ?? ""}
          onChange={(event) => update("shortlistTier", event.target.value)}
        >
          <option value="">Semua</option>
          {options.shortlistTiers.map((tier) => (
            <option key={tier} value={tier}>
              {tier}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Prioritas pendanaan
        <select
          className={selectClass}
          value={searchParams.get("fundingPriority") ?? ""}
          onChange={(event) => update("fundingPriority", event.target.value)}
        >
          <option value="">Semua</option>
          <option value="1,2">1,2</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
          <option value="6">6</option>
        </select>
      </label>
      <label className="text-sm">
        GRE
        <select
          className={selectClass}
          value={searchParams.get("gre") ?? ""}
          onChange={(event) => update("gre", event.target.value)}
          aria-label="GRE"
        >
          <option value="">Semua</option>
          <option value="required">GRE Required</option>
          <option value="optional">GRE Optional</option>
          <option value="none">No GRE Required</option>
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={searchParams.get("hideLpdpFallback") === "true"}
          onChange={(event) => update("hideLpdpFallback", event.target.checked)}
        />
        Sembunyikan fallback LPDP
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={searchParams.get("showDeprioritized") === "true"}
          onChange={(event) => update("showDeprioritized", event.target.checked)}
        />
        Tampilkan deprioritized
      </label>
      <Button variant="secondary" onClick={() => router.push("/programs")}>
        Reset filter
      </Button>
    </form>
  );
}
