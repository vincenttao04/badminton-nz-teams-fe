// import Image from "next/image";
import { BrandLogo } from "@/components/brand-logo";
import { NavBar } from "@/components/nav-bar";
import { PageHeader } from "@/components/page-header";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <h1 className="text-2xl font-semibold">Badminton NZ Team Events</h1>
      <p className="mt-2 text-sm text-zinc-500">Frontend foundation.</p>

      <BrandLogo />
      <NavBar />
      <PageHeader
        title="Page Header"
        description="This is a description for the page header."
        actions={<button className="btn">Action</button>}
      />
    </main>
  );
}
