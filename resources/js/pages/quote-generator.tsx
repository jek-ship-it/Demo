import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    Copy,
    Heart,
    LoaderCircle,
    LogOut,
    Quote,
    Shuffle,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { logout } from '@/routes';

type QuoteItem = {
    id: string;
    quote: string;
    author: string;
};

type Notice = {
    kind: 'error' | 'info' | 'success';
    text: string;
};

const STORAGE_KEY = 'team-rndm-quote-favorites';

const offlineQuotes: QuoteItem[] = [
    {
        id: 'offline-1',
        quote: 'It always seems impossible until it is done.',
        author: 'Nelson Mandela',
    },
    {
        id: 'offline-2',
        quote: 'The secret of getting ahead is getting started.',
        author: 'Mark Twain',
    },
    {
        id: 'offline-3',
        quote: 'Do what you can, with what you have, where you are.',
        author: 'Theodore Roosevelt',
    },
    {
        id: 'offline-4',
        quote: 'Great things are done by a series of small things brought together.',
        author: 'Vincent van Gogh',
    },
    {
        id: 'offline-5',
        quote: 'Nothing will work unless you do.',
        author: 'Maya Angelou',
    },
];

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isQuoteItem(
    value: unknown,
): value is { id: string | number; quote: string; author: string } {
    return (
        isRecord(value) &&
        (typeof value.id === 'string' || typeof value.id === 'number') &&
        typeof value.quote === 'string' &&
        typeof value.author === 'string'
    );
}

function normalizeQuote(value: {
    id: string | number;
    quote: string;
    author: string;
}): QuoteItem {
    return { id: String(value.id), quote: value.quote, author: value.author };
}

function quoteMatches(quote: QuoteItem, query: string) {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return (
        quote.quote.toLocaleLowerCase().includes(normalizedQuery) ||
        quote.author.toLocaleLowerCase().includes(normalizedQuery)
    );
}

function quoteText(quote: QuoteItem) {
    return `“${quote.quote}” — ${quote.author}`;
}

export default function QuoteGenerator() {
    const [currentQuote, setCurrentQuote] = useState<QuoteItem>(
        offlineQuotes[0],
    );
    const [favorites, setFavorites] = useState<QuoteItem[]>([]);
    const [favoritesReady, setFavoritesReady] = useState(false);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [notice, setNotice] = useState<Notice | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    useEffect(() => {
        try {
            const saved = window.localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed: unknown = JSON.parse(saved);
                if (!Array.isArray(parsed)) {
                    throw new Error(
                        'Saved favorites are not in the expected format.',
                    );
                }
                setFavorites(parsed.filter(isQuoteItem).map(normalizeQuote));
            }
        } catch {
            setNotice({
                kind: 'error',
                text: 'Your saved favorites could not be loaded from this browser.',
            });
        } finally {
            setFavoritesReady(true);
        }
    }, []);

    useEffect(() => {
        if (!favoritesReady) return;

        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
        } catch {
            setNotice({
                kind: 'error',
                text: 'Favorites could not be saved. Check your browser storage settings.',
            });
        }
    }, [favorites, favoritesReady]);

    const loadQuote = useCallback(async (filter: string) => {
        setLoading(true);
        setNotice(null);
        setCopiedId(null);
        const searchTerm = filter.trim();

        try {
            // DummyJSON has no quote-search route, so filter its full list in the browser.
            const endpoint = searchTerm
                ? 'https://dummyjson.com/quotes?limit=0&select=id,quote,author'
                : 'https://dummyjson.com/quotes/random';
            const response = await fetch(endpoint);
            if (!response.ok) {
                throw new Error(`Quote service returned ${response.status}.`);
            }

            const payload: unknown = await response.json();
            if (searchTerm) {
                const results =
                    isRecord(payload) && Array.isArray(payload.quotes)
                        ? payload.quotes.filter(isQuoteItem).map(normalizeQuote)
                        : [];
                const matches = results.filter((quote) =>
                    quoteMatches(quote, searchTerm),
                );
                if (matches.length === 0) {
                    setNotice({
                        kind: 'info',
                        text: 'No matching quotes found. Try a different keyword or author.',
                    });
                    return;
                }
                setCurrentQuote(
                    matches[Math.floor(Math.random() * matches.length)],
                );
                return;
            }

            if (!isQuoteItem(payload)) {
                throw new Error('The quote service returned unexpected data.');
            }
            setCurrentQuote(normalizeQuote(payload));
        } catch {
            const localMatches = searchTerm
                ? offlineQuotes.filter((quote) =>
                      quoteMatches(quote, searchTerm),
                  )
                : offlineQuotes;
            if (localMatches.length === 0) {
                setNotice({
                    kind: 'error',
                    text: 'Could not reach the quote service, and there are no offline matches. Check your connection or try another search.',
                });
                return;
            }

            setCurrentQuote(
                localMatches[Math.floor(Math.random() * localMatches.length)],
            );
            setNotice({
                kind: 'info',
                text: 'You appear to be offline. Showing a quote from the local collection.',
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadQuote('');
    }, [loadQuote]);

    const isFavorite = favorites.some(
        (favorite) => favorite.id === currentQuote.id,
    );

    async function copyQuote(quote: QuoteItem) {
        try {
            await navigator.clipboard.writeText(quoteText(quote));
            setCopiedId(quote.id);
            setNotice({
                kind: 'success',
                text: 'Quote copied to your clipboard.',
            });
            window.setTimeout(() => setCopiedId(null), 1800);
        } catch {
            setNotice({
                kind: 'error',
                text: 'Could not copy the quote. Check clipboard permissions and try again.',
            });
        }
    }

    function toggleFavorite(quote: QuoteItem) {
        const alreadySaved = favorites.some(
            (favorite) => favorite.id === quote.id,
        );
        setFavorites((existing) =>
            existing.some((favorite) => favorite.id === quote.id)
                ? existing.filter((favorite) => favorite.id !== quote.id)
                : [...existing, quote],
        );
        setNotice({
            kind: 'success',
            text: alreadySaved
                ? 'Removed from favorites.'
                : 'Saved to your favorites.',
        });
    }

    function search(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void loadQuote(query);
    }

    return (
        <>
            <Head title="Random Quote Generator" />
            <div className="min-h-screen bg-slate-50 text-slate-800">
                <header className="border-b border-slate-200 bg-white">
                    <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
                        <Link
                            href="/"
                            className="flex items-center gap-2 font-bold tracking-tight"
                        >
                            <span className="grid size-8 place-items-center rounded-lg bg-teal-700 text-white">
                                <Quote size={17} aria-hidden="true" />
                            </span>
                            Team_Rndm
                        </Link>
                        <div className="flex items-center gap-4">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-teal-700"
                            >
                                <ArrowLeft size={16} aria-hidden="true" />
                                Back to portfolio
                            </Link>
                            <Link
                                href={logout()}
                                as="button"
                                onClick={() => router.flushAll()}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                                data-test="logout-button"
                            >
                                <LogOut size={16} aria-hidden="true" />
                                Log out
                            </Link>
                        </div>
                    </nav>
                </header>

                <main className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
                    <div className="mx-auto max-w-2xl">
                        <div className="mb-7">
                            <p className="text-sm font-semibold tracking-[0.16em] text-teal-700 uppercase">
                                A fresh thought for your day
                            </p>
                            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                                Random Quote Generator
                            </h1>
                        </div>

                        <section
                            aria-label="Current quote"
                            aria-live="polite"
                            className="relative overflow-hidden rounded-xl border border-l-[5px] border-slate-200 border-l-teal-700 bg-white p-7 shadow-sm sm:p-8"
                        >
                            <span className="absolute top-1 right-6 font-serif text-7xl leading-none text-teal-100">
                                “
                            </span>
                            {loading && (
                                <div className="absolute inset-0 z-10 grid place-items-center bg-white/70">
                                    <LoaderCircle
                                        className="animate-spin text-teal-700"
                                        size={28}
                                        aria-label="Loading quote"
                                    />
                                </div>
                            )}
                            <blockquote className="relative font-serif text-2xl leading-[1.5] text-slate-900 sm:text-[1.7rem]">
                                “{currentQuote.quote}”
                            </blockquote>
                            <p className="mt-5 text-sm font-medium text-slate-500">
                                <span aria-hidden="true">— </span>
                                {currentQuote.author}
                            </p>
                        </section>

                        <form onSubmit={search} className="mt-6">
                            <label
                                htmlFor="quote-search"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Filter by keyword or author{' '}
                                <span className="font-normal text-slate-500">
                                    (optional)
                                </span>
                            </label>
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <input
                                    id="quote-search"
                                    type="search"
                                    value={query}
                                    onChange={(event) =>
                                        setQuery(event.target.value)
                                    }
                                    placeholder="e.g. life, love, Einstein"
                                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm transition outline-none placeholder:text-slate-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                                />
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Shuffle size={16} aria-hidden="true" />
                                    {loading ? 'Finding quote…' : 'New quote'}
                                </button>
                            </div>
                        </form>

                        <div className="mt-3 flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => void copyQuote(currentQuote)}
                                className="inline-flex items-center gap-2 rounded-lg border border-teal-700 px-4 py-2.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-50"
                            >
                                {copiedId === currentQuote.id ? (
                                    <Check size={16} aria-hidden="true" />
                                ) : (
                                    <Copy size={16} aria-hidden="true" />
                                )}
                                {copiedId === currentQuote.id
                                    ? 'Copied'
                                    : 'Copy'}
                            </button>
                            <button
                                type="button"
                                onClick={() => toggleFavorite(currentQuote)}
                                className="inline-flex items-center gap-2 rounded-lg border border-teal-700 px-4 py-2.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-50"
                            >
                                <Heart
                                    size={16}
                                    aria-hidden="true"
                                    className={
                                        isFavorite ? 'fill-teal-700' : ''
                                    }
                                />
                                {isFavorite
                                    ? 'Saved to favorites'
                                    : 'Save to favorites'}
                            </button>
                        </div>

                        {notice && (
                            <p
                                role="status"
                                className={`mt-4 flex items-start gap-2 text-sm ${
                                    notice.kind === 'error'
                                        ? 'text-rose-700'
                                        : notice.kind === 'success'
                                          ? 'text-teal-800'
                                          : 'text-slate-600'
                                }`}
                            >
                                {notice.kind === 'error' ? (
                                    <X
                                        size={16}
                                        className="mt-0.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                ) : notice.kind === 'success' ? (
                                    <Check
                                        size={16}
                                        className="mt-0.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                ) : null}
                                {notice.text}
                            </p>
                        )}

                        <section className="mt-14 border-t border-slate-200 pt-7">
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        Favorites
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {favorites.length === 1
                                            ? '1 quote saved'
                                            : `${favorites.length} quotes saved`}
                                    </p>
                                </div>
                            </div>

                            {favorites.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 px-5 py-8 text-center">
                                    <Heart
                                        className="mx-auto mb-3 text-slate-300"
                                        size={22}
                                        aria-hidden="true"
                                    />
                                    <p className="text-sm text-slate-500">
                                        No favorites yet. Save a quote to see it
                                        here.
                                    </p>
                                </div>
                            ) : (
                                <ul className="space-y-3">
                                    {favorites.map((favorite) => (
                                        <li
                                            key={favorite.id}
                                            className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
                                        >
                                            <div>
                                                <blockquote className="font-serif text-lg leading-relaxed text-slate-800">
                                                    “{favorite.quote}”
                                                </blockquote>
                                                <p className="mt-2 text-sm text-slate-500">
                                                    — {favorite.author}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        void copyQuote(favorite)
                                                    }
                                                    aria-label={`Copy quote by ${favorite.author}`}
                                                    className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-teal-700"
                                                >
                                                    <Copy
                                                        size={16}
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        toggleFavorite(favorite)
                                                    }
                                                    aria-label={`Remove quote by ${favorite.author} from favorites`}
                                                    className="rounded-md p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
                                                >
                                                    <X
                                                        size={17}
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
                </main>
            </div>
        </>
    );
}
