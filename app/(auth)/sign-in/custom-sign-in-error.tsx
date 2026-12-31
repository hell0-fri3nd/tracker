import { TriangleAlert } from 'lucide-react';
import { z } from 'zod';

const signInSearchSchema = z
  .object({ error: z.union([z.string(), z.array(z.string())]).optional() })
  .catch({});

type CustomSignInErrorProps = {
  searchParams: PageProps<'/sign-in'>['searchParams'];
};

const CustomSignInError = async ({ searchParams }: CustomSignInErrorProps) => {
  const { error } = signInSearchSchema.parse(await searchParams);
  if (error === undefined) return null;

  return (
    <div role="alert" className="flex gap-3 rounded-2xl bg-card p-4">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-destructive" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-base font-medium text-destructive">You are not signed in</p>
        <p className="text-base">
          Google sign-in was closed or did not finish. Choose Continue with Google to try again.
        </p>
      </div>
    </div>
  );
};

export default CustomSignInError;
