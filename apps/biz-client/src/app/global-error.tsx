'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
          <div className="mx-auto max-w-md text-center">
            <h1 className="text-6xl font-bold text-destructive">Error</h1>
            <h2 className="mt-4 text-2xl font-semibold text-foreground">
              A critical error occurred
            </h2>
            <p className="mt-4 text-muted-foreground">
              {error.message || 'Something went wrong with the application.'}
            </p>
            <button
              onClick={reset}
              className="mt-8 rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
            >
              Try Again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}

