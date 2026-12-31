import { Image as ImageIcon } from 'lucide-react';

type CustomYourMessageProps = {
  text: string;
  imageName: string | null;
};

const CustomYourMessage = ({ text, imageName }: CustomYourMessageProps) => (
  <li className="ml-12 flex w-fit max-w-full flex-col gap-2 self-end rounded-2xl rounded-br-md bg-primary px-4 py-3 text-base text-primary-foreground">
    <span className="sr-only">You said:</span>
    {imageName ? (
      <span className="flex min-w-0 items-center gap-2 text-sm">
        <ImageIcon aria-hidden="true" className="size-4 shrink-0" />
        <span className="min-w-0 truncate" title={imageName}>
          {imageName}
        </span>
      </span>
    ) : null}
    {text === '' ? null : <p className="whitespace-pre-wrap wrap-anywhere">{text}</p>}
  </li>
);

export default CustomYourMessage;
