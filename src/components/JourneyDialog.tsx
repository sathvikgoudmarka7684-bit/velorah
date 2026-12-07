import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface JourneyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialMode?: 'journey' | 'reach-us';
}

export function JourneyDialog({
  open,
  onOpenChange,
  initialMode = 'journey',
}: JourneyDialogProps) {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [error, setError] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  React.useEffect(() => {
    if (!open) {
      setError('');
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setError('');
    setSubmitted(false);
    onOpenChange(false);
  };

  const heading =
    initialMode === 'reach-us' ? 'Reach the studio.' : 'Request early access.';
  const description =
    initialMode === 'reach-us'
      ? 'Leave your email and we will follow up directly from the Velorah studio.'
      : 'Enter your details to receive an invitation to our quiet digital workspace.';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#080808] border border-border text-foreground sm:max-w-md p-8 rounded-2xl ring-0">
        {submitted ? (
          <div className="flex flex-col items-start gap-4 py-2">
            <DialogHeader className="text-left">
              <DialogTitle
                className="text-3xl font-normal tracking-tight text-foreground"
                style={{ fontFamily: "'Instrument Serif', serif" }}
              >
                You&apos;re on the list.
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground leading-relaxed pt-1">
                We&apos;ve reserved a place for{' '}
                <span className="text-foreground">{email.trim()}</span>. Expect a
                quiet note when your space is ready.
              </DialogDescription>
            </DialogHeader>
            <Button
              type="button"
              variant="ghost"
              onClick={handleReset}
              className="liquid-glass rounded-full h-auto px-6 py-2.5 text-sm font-normal text-foreground mt-2 hover:bg-transparent hover:text-foreground hover:scale-[1.03] transition-transform duration-200 cursor-pointer"
            >
              Return to Velorah
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader className="text-left">
              <DialogTitle
                className="text-4xl font-normal tracking-tight text-foreground"
                style={{ fontFamily: "'Instrument Serif', serif" }}
              >
                {heading}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground leading-relaxed pt-1">
                {description}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4" noValidate>
              <div className="flex flex-col gap-2">
                <label htmlFor="velorah-name" className="text-xs text-muted-foreground">
                  Name
                </label>
                <Input
                  id="velorah-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className="h-11 rounded-xl border-border bg-black px-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus-visible:border-white/40 focus-visible:ring-0"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="velorah-email" className="text-xs text-muted-foreground">
                  Email address
                </label>
                <Input
                  id="velorah-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="you@domain.com"
                  autoComplete="email"
                  aria-invalid={Boolean(error)}
                  className="h-11 rounded-xl border-border bg-black px-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus-visible:border-white/40 focus-visible:ring-0"
                />
                {error && (
                  <p role="alert" className="text-xs text-red-400">
                    {error}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="ghost"
                className="liquid-glass rounded-full h-auto w-full py-3.5 text-sm font-normal text-foreground mt-2 hover:bg-transparent hover:text-foreground hover:scale-[1.02] active:scale-[0.99] transition-transform duration-200 cursor-pointer"
              >
                Continue
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
