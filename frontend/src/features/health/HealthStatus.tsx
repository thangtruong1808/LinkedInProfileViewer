import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchHealth } from '@/lib/api';
import type { HealthResponse } from '@/types/health';

type HealthState =
  | { status: 'loading' }
  | { status: 'success'; data: HealthResponse }
  | { status: 'error'; message: string };

// Prefer the thrown Error message, otherwise fall back to a generic health-check failure.
function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to reach the API';
}

// Optional API health card used during setup. The main profile page does not render this.
export function HealthStatus() {
  const [healthState, setHealthState] = useState<HealthState>({
    status: 'loading',
  });

  const applyHealthResult = useCallback(async () => {
    try {
      const data = await fetchHealth();
      setHealthState({ status: 'success', data });
    } catch (error) {
      setHealthState({ status: 'error', message: getErrorMessage(error) });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void fetchHealth()
      .then((data) => {
        if (!cancelled) {
          setHealthState({ status: 'success', data });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setHealthState({ status: 'error', message: getErrorMessage(error) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleRetry = async () => {
    setHealthState({ status: 'loading' });
    await applyHealthResult();
  };

  const isBusy = healthState.status === 'loading';

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>API health</CardTitle>
        <CardDescription>
          Confirms the frontend can reach <code>GET /api/health</code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {healthState.status === 'loading' ? (
          <div className="space-y-2" aria-live="polite" aria-busy="true">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
        ) : null}

        {healthState.status === 'success' ? (
          <Alert>
            <AlertTitle>Backend is reachable</AlertTitle>
            <AlertDescription>
              Health status: {healthState.data.status}
            </AlertDescription>
          </Alert>
        ) : null}

        {healthState.status === 'error' ? (
          <Alert variant="destructive">
            <AlertTitle>Health check failed</AlertTitle>
            <AlertDescription>{healthState.message}</AlertDescription>
          </Alert>
        ) : null}

        <Button
          type="button"
          onClick={() => {
            void handleRetry();
          }}
          disabled={isBusy}
        >
          {isBusy ? <Loader2 className="animate-spin" /> : null}
          {isBusy ? 'Checking...' : 'Retry health check'}
        </Button>
      </CardContent>
    </Card>
  );
}
