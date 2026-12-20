import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, Quote } from 'lucide-react';

export default function Portfolio() {
    return (
        <>
            <Head title="Team_Rndm | Small tools, done well" />
            <div className="min-h-screen bg-slate-50 text-slate-800">
                <header className="border-b border-slate-200 bg-white">
                    <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
                        <a href="/" className="flex items-center gap-2 font-bold tracking-tight">
                            <span className="grid size-8 place-items-center rounded-lg bg-teal-700 text-white">
                                <Quote size={17} aria-hidden="true" />
                            </span>
                            Team_Rndm
                        </a>
                        <div className="flex items-center gap-7 text-sm font-medium">
                            <a className="hidden transition hover:text-teal-700 sm:inline" href="#project">
                                Project
                            </a>
                            <a className="hidden transition hover:text-teal-700 sm:inline" href="#team">
                                Team
                            </a>
                            <Link
                                href="/quotes"
                                className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-white transition hover:bg-teal-800"
                            >
                                Open app <ArrowUpRight size={16} aria-hidden="true" />
                            </Link>
                        </div>
                    </nav>
                </header>

                <main className="mx-auto max-w-5xl px-6 pb-20">
                    <section className="grid min-h-[510px] items-center gap-12 py-20 md:grid-cols-[1.2fr_0.8fr] md:py-24">
                        <div>
                            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                                A little inspiration, on demand
                            </p>
                            <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-6xl">
                                We build small tools that do one thing well.
                            </h1>
                            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                                We are Team_Rndm, a group of three students putting HTML, CSS and
                                JavaScript into practice. Our latest project brings a fresh quote
                                whenever you need one.
                            </p>
                            <Link
                                href="/quotes"
                                className="mt-8 inline-flex items-center gap-3 rounded-lg bg-teal-700 px-5 py-3.5 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-teal-800"
                            >
                                Launch the Quote Generator
                                <ArrowRight size={18} aria-hidden="true" />
                            </Link>
                        </div>

                        <div className="relative hidden min-h-72 items-center justify-center md:flex">
                            <div className="absolute size-64 rounded-full bg-teal-100/70 blur-3xl" />
                            <div className="relative w-full max-w-sm rotate-2 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/70">
                                <span className="text-6xl leading-none text-teal-700">“</span>
                                <p className="mt-2 font-serif text-2xl leading-relaxed text-slate-800">
                                    Small steps every day add up to remarkable things.
                                </p>
                                <p className="mt-5 text-sm font-medium text-slate-500">
                                    — The Quote Generator
                                </p>
                            </div>
                        </div>
                    </section>

                    <section
                        id="project"
                        className="grid gap-8 border-t border-slate-200 py-12 md:grid-cols-[220px_1fr]"
                    >
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
                                What we made
                            </p>
                            <h2 className="mt-2 text-2xl font-bold text-slate-900">Our project</h2>
                        </div>
                        <div className="max-w-3xl text-slate-600">
                            <p className="leading-7">
                                The <strong className="text-slate-800">Random Quote Generator</strong>{' '}
                                is a simple web app that retrieves quotes from the DummyJSON Quotes
                                API. It shows how a front end can request data, handle errors, and
                                update the page without reloading.
                            </p>
                            <ul className="mt-5 space-y-3">
                                {[
                                    'Get a random quote, or search by keyword or author.',
                                    'Copy a quote or save it to a favorites list.',
                                    'Keep using the app offline with a built-in quote collection.',
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-3">
                                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-teal-700" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    <section
                        id="team"
                        className="flex flex-col justify-between gap-5 border-t border-slate-200 py-9 sm:flex-row sm:items-center"
                    >
                        <div>
                            <h2 className="font-semibold text-slate-900">Made by Team_Rndm</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                A student project exploring practical web development.
                            </p>
                        </div>
                        <Link
                            href="/quotes"
                            className="text-sm font-semibold text-teal-700 hover:text-teal-900"
                        >
                            Try the app <span aria-hidden="true">→</span>
                        </Link>
                    </section>
                </main>
            </div>
        </>
    );
}
