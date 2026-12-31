import type { ReactNode } from 'react';

type CustomDialogActionsProps = {
  children: ReactNode;
};

const CustomDialogActions = ({ children }: CustomDialogActionsProps) => (
  <div className="sticky -bottom-6 z-10 mt-auto -mb-6 flex items-center gap-3 bg-popover pt-3 pb-6">
    {children}
  </div>
);

export default CustomDialogActions;
