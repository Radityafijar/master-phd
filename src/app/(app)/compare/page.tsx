import { redirect } from "next/navigation";

export default async function CompareAliasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.ids) ? params.ids[0] : params.ids;
  redirect(raw ? `/programs/compare?ids=${raw}` : "/programs/compare");
}
