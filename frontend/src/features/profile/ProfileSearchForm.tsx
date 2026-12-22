import { Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type ProfileSearchFormProps = {
  isLoading: boolean;
  onSubmit: (url: string) => void;
};

// URL input + submit. The button stays disabled with a spinner while the profile request is in flight.
export function ProfileSearchForm({
  isLoading,
  onSubmit,
}: ProfileSearchFormProps) {
  const [url, setUrl] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(url);
  };

  return (
    <form
      className="no-print flex flex-col gap-3 sm:flex-row"
      onSubmit={handleSubmit}
    >
      <label className="sr-only" htmlFor="linkedin-url">
        LinkedIn profile URL
      </label>
      <Input
        id="linkedin-url"
        name="url"
        type="text"
        inputMode="url"
        autoComplete="url"
        placeholder="https://www.linkedin.com/in/username"
        value={url}
        onChange={(event) => {
          setUrl(event.target.value);
        }}
        disabled={isLoading}
      />
      {/* Disable submit and show a spinner until the request finishes. */}
      <Button type="submit" disabled={isLoading} className="sm:w-auto">
        {isLoading ? <Loader2 className="animate-spin" /> : null}
        {isLoading ? 'Loading profile...' : 'View profile'}
      </Button>
    </form>
  );
}
