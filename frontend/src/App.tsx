import { HealthStatus } from '@/features/health/HealthStatus';

function App() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-4">
      <div className="flex w-full max-w-lg flex-col gap-4">
        <div className="space-y-1 text-center">
          <h1 className="font-heading text-2xl font-medium">
            LinkedIn Profile Viewer
          </h1>
          <p className="text-sm text-muted-foreground">
            Project skeleton is ready. Profile features are not implemented yet.
          </p>
        </div>
        <HealthStatus />
      </div>
    </main>
  );
}

export default App;
