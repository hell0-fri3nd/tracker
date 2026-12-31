import type { ReactNode } from 'react';

type CustomKallenMessageProps = {
  text: string;
  isStub: boolean;
  children?: ReactNode;
};

const CustomKallenMessage = ({ text, isStub, children }: CustomKallenMessageProps) => (
  <li className="flex min-w-0 flex-col gap-3">
    <div className="flex flex-col gap-1 border-l-2 border-brand pl-4">
      <span className="sr-only">K.A.L.L.E.N said:</span>
      <p className="text-base whitespace-pre-wrap wrap-anywhere">{text}</p>
      {isStub ? <p className="text-sm text-muted-foreground">Sample reply</p> : null}
    </div>
    {children}
  </li>
);

export default CustomKallenMessage;
