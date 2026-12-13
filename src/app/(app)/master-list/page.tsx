import { OpportunityListView } from "@/components/opportunities/list-view";
import { PageHeader } from "@/components/ui/page-header";
import { LinkButton } from "@/components/ui/button";

export const metadata = { title: "Master List" };

export default async function MasterListPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return (
    <>
      <PageHeader title="Master List" description="Every Facebook group and page you track, with search, combined filters, sorting, saved presets and bulk management."
        actions={<><LinkButton href="/import-export" variant="secondary">Import list</LinkButton><LinkButton href="/opportunities/new">Add opportunity</LinkButton></>} />
      <OpportunityListView searchParams={sp} scope="master" showPromo
        emptyText={<>No opportunities yet. <a className="text-accent underline" href="/opportunities/new">Add one</a>, use <a className="text-accent underline" href="/discovery">Discovery</a>, or <a className="text-accent underline" href="/import-export">import a CSV</a>.</>} />
    </>
  );
}
