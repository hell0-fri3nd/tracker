import { Circle, CircleCheck } from 'lucide-react';

type CustomGivenMarkProps = {
  isGiven: boolean;
};

const CustomGivenMark = ({ isGiven }: CustomGivenMarkProps) =>
  isGiven ? (
    <CircleCheck aria-hidden="true" className="size-6 shrink-0 text-foreground" />
  ) : (
    <Circle aria-hidden="true" className="size-6 shrink-0 text-muted-foreground" />
  );

export default CustomGivenMark;
