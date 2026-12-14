import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon, type IconName } from "@/components/ui/Icon";
import { APPLY_URL } from "@/content/site";
import { formatDate } from "@/lib/format";
import { getJob, getJobs } from "@/lib/jobs";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const jobs = await getJobs();
  // Cache Components needs at least one entry; a placeholder simply 404s
  return jobs.length > 0 ? jobs.map((job) => ({ slug: job.slug })) : [{ slug: "placeholder" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await getJob((await params).slug);
  if (!job) return {};
  return {
    title: `${job.title}${job.company ? ` at ${job.company}` : ""}`,
    description: job.summary || `${job.employmentType} role in ${job.location}.`,
  };
}

export default async function JobPage({ params }: Props) {
  const job = await getJob((await params).slug);
  if (!job) notFound();

  const applyHref = job.applyUrl || APPLY_URL;
  const facts: { icon: IconName; label: string; value: string }[] = [
    { icon: "pin", label: "Location", value: job.location },
    { icon: "clock", label: "Job type", value: job.employmentType },
    { icon: "laptop", label: "Work mode", value: job.workMode },
    ...(job.sector ? [{ icon: "folder" as const, label: "Sector", value: job.sector }] : []),
    ...(job.salary ? [{ icon: "dollar" as const, label: "Salary", value: job.salary }] : []),
    { icon: "calendar", label: "Posted", value: formatDate(job.date) },
    ...(job.closesOn ? [{ icon: "calendar" as const, label: "Closing date", value: formatDate(job.closesOn) }] : []),
  ];

  const others = (await getJobs()).filter((item) => item.id !== job.id).slice(0, 3);

  return (
    <>
      <section className="bg-brand-gradient relative -mt-24 overflow-hidden pb-20 pt-40 md:pb-24 md:pt-44">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/15 blur-3xl animate-[float_10s_ease-in-out_infinite] motion-reduce:animate-none" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        </div>
        <div className="animate-fade-up relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center justify-center gap-2 text-sm text-white/75">
              <li>
                <Link href="/" className="hover:text-white">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/job-list/" className="hover:text-white">Job List</Link>
              </li>
            </ol>
          </nav>
          <h1 className="mx-auto mt-6 max-w-4xl text-3xl font-semibold leading-tight text-white md:text-5xl md:leading-[1.2]">
            {job.title}
          </h1>
          {job.company && <p className="mt-3 text-lg font-medium text-accent">{job.company}</p>}
          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/90">
            <span className="flex items-center gap-2">
              <Icon name="pin" size={16} className="text-accent" />
              {job.location}
            </span>
            <span className="flex items-center gap-2">
              <Icon name="clock" size={16} className="text-accent" />
              {job.employmentType}
            </span>
            <span className="flex items-center gap-2">
              <Icon name="laptop" size={16} className="text-accent" />
              {job.workMode}
            </span>
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button href={applyHref} external={applyHref.startsWith("http")} arrow>
              Apply for this role
            </Button>
            <Button href="/job-list/" variant="glass">All jobs</Button>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            {job.summary && <p className="text-lg font-light leading-relaxed text-ink">{job.summary}</p>}
            {job.html ? (
              <article className="article-body mt-8 min-w-0" dangerouslySetInnerHTML={{ __html: job.html }} />
            ) : (
              !job.summary && <p className="font-light">Contact us for the full details of this role.</p>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
            <div className="rounded-3xl bg-tint p-6">
              <p className="text-lg font-semibold text-ink">Role details</p>
              <dl className="mt-4 space-y-4">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand">
                      <Icon name={fact.icon} size={17} />
                    </span>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-body">{fact.label}</dt>
                      <dd className="text-sm font-medium text-ink">{fact.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
            <div className="bg-brand-gradient relative overflow-hidden rounded-3xl p-6 text-white">
              <span aria-hidden="true" className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/20 blur-2xl" />
              <p className="relative text-xl font-semibold text-white">
                Interested in this <span className="font-normal italic text-accent">role?</span>
              </p>
              <p className="relative mt-3 text-sm font-light leading-relaxed text-white/90">
                Send us your details and our recruitment team will get back to you.
              </p>
              <div className="relative mt-5 flex flex-wrap gap-3">
                <Button href={applyHref} external={applyHref.startsWith("http")} className="px-5 py-2.5">Apply Now</Button>
                <Button href="/contact/" variant="glass" className="px-5 py-2.5">Ask a question</Button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {others.length > 0 && (
        <section className="bg-tint py-20 md:py-24">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-3xl font-semibold sm:text-4xl">
                More <span className="font-normal italic text-sky">Openings</span>
              </h2>
              <Button href="/job-list/" variant="outline" arrow>All jobs</Button>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {others.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="group rounded-2xl bg-white p-6 shadow-[0_8px_24px_rgba(23,62,143,0.08)] transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <span className="block text-lg font-semibold text-ink group-hover:text-brand">{item.title}</span>
                  <span className="mt-2 flex items-center gap-2 text-sm text-body">
                    <Icon name="pin" size={14} className="text-sky" /> {item.location} · {item.employmentType}
                  </span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
