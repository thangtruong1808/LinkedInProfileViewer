import { Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type CompareSearchFormProps = {
  isLoading: boolean;
  onSubmit: (leftUrl: string, rightUrl: string) => void;
};

// Two URL inputs for side-by-side compare. Submit stays disabled with a spinner while either lookup is in flight.
export function CompareSearchForm({
  isLoading,
  onSubmit,
}: CompareSearchFormProps) {
  const [leftUrl, setLeftUrl] = useState('');
  const [rightUrl, setRightUrl] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(leftUrl, rightUrl);
  };

  return (
    <form className="no-print flex flex-col gap-3" onSubmit={handleSubmit}>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label className="sr-only" htmlFor="compare-left-url">
            First LinkedIn profile URL
          </label>
          <Input
            id="compare-left-url"
            name="leftUrl"
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="https://www.linkedin.com/in/first-profile"
            value={leftUrl}
            onChange={(event) => {
              setLeftUrl(event.target.value);
            }}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="sr-only" htmlFor="compare-right-url">
            Second LinkedIn profile URL
          </label>
          <Input
            id="compare-right-url"
            name="rightUrl"
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="https://www.linkedin.com/in/second-profile"
            value={rightUrl}
            onChange={(event) => {
              setRightUrl(event.target.value);
            }}
            disabled={isLoading}
          />
        </div>
      </div>
      <Button
        type="submit"
        disabled={isLoading}
        className="sm:w-auto sm:self-start"
      >
        {isLoading ? <Loader2 className="animate-spin" /> : null}
        {isLoading ? 'Comparing profiles...' : 'Compare profiles'}
      </Button>
    </form>
  );
}
