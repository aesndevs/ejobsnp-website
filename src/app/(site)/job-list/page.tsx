import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/sections/PageHero";
import { SectorPanel } from "@/components/sections/SectorPanel";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { jobsEmpty, jobsHero, sectorsIntro } from "@/content/jobs";
import { howWeHelp } from "@/content/home";
import { formatDate } from "@/lib/format";
import { getJobs } from "@/lib/jobs";

export const metadata: Metadata = {
  title: "Job List",
  description: jobsHero.text,
};

export default async function JobListPage() {
  const jobs = await getJobs();

  return (
    <>
      <PageHero {...jobsHero} breadcrumbs={[{ label: "Home", href: "/" }]} />

      <section className="bg-tint py-16 md:py-20">
        <Container>
          <p className="text-sm text-body">
            Showing <span className="font-semibold text-ink">{jobs.length}</span> {jobs.length === 1 ? "role" : "roles"}
          </p>

          {jobs.length > 0 ? (
            <Reveal stagger className="mt-6 grid gap-4">
              {jobs.map((job) => (
                <div key={job.id}>
                  <Link
                    href={job.href}
                    className="group flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-[0_8px_24px_rgba(23,62,143,0.08)] ring-1 ring-transparent transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:ring-sky/40 sm:flex-row sm:items-center"
                  >
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-tint text-brand transition group-hover:bg-brand group-hover:text-white">
                      <Icon name="briefcase" size={26} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-semibold text-ink group-hover:text-brand">{job.title}</span>
                      {job.company && <span className="block text-sm font-medium text-sky">{job.company}</span>}
                      {job.summary && <span className="mt-1 line-clamp-2 block text-sm font-light">{job.summary}</span>}
                      <span className="mt-3 flex flex-wrap gap-2 text-xs">
                        <JobChip icon="pin">{job.location}</JobChip>
                        <JobChip icon="clock">{job.employmentType}</JobChip>
                        <JobChip icon="laptop">{job.workMode}</JobChip>
                        {job.salary && <JobChip icon="dollar">{job.salary}</JobChip>}
                      </span>
                      <span className="mt-3 flex items-center gap-2 text-xs text-body">
                        <Icon name="calendar" size={14} className="text-sky" /> Posted {formatDate(job.date)}
                        {job.closesOn && <> · Closes {formatDate(job.closesOn)}</>}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-semibold text-brand">
                      View role <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                </div>
              ))}
            </Reveal>
          ) : (
            <div className="relative mt-6 overflow-hidden rounded-3xl bg-white px-6 py-14 text-center shadow-[0_8px_24px_rgba(23,62,143,0.08)] sm:px-12">
              <span className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-tint text-brand">
                <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-sky/20 [animation-duration:2.5s] motion-reduce:hidden" />
                <Icon name="search" size={34} />
              </span>
              <h2 className="mt-6 text-2xl font-semibold sm:text-3xl">{jobsEmpty.title}</h2>
              <p className="mx-auto mt-4 max-w-xl font-light leading-relaxed">{jobsEmpty.text}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button href={jobsEmpty.primary.href} external arrow>
                  {jobsEmpty.primary.label}
                </Button>
                <Button href={jobsEmpty.secondary.href} variant="outline">
                  {jobsEmpty.secondary.label}
                </Button>
              </div>
            </div>
          )}
        </Container>
      </section>

      <section className="bg-white py-20 md:py-28">
        <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="font-semibold text-sky">{sectorsIntro.eyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl lg:leading-[1.2]">
              {sectorsIntro.title} <span className="font-normal italic text-sky">{sectorsIntro.titleAccent}</span>
            </h2>
            <p className="mt-6 max-w-lg font-light leading-relaxed">{sectorsIntro.text}</p>
            <ul className="mt-8 space-y-4">
              {howWeHelp.points.map((point) => (
                <li key={point} className="flex items-center gap-3 text-ink">
                  <Icon name="check" size={18} className="shrink-0 text-accent" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <SectorPanel />
        </Container>
      </section>
    </>
  );
}

function JobChip({ icon, children }: { icon: "pin" | "clock" | "laptop" | "dollar"; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-tint px-3 py-1 font-medium text-navy-900">
      <Icon name={icon} size={13} className="text-sky" />
      {children}
    </span>
  );
}
