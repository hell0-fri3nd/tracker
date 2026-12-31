'use client';

import CustomSwitchField from '@/components/custom/custom-switch-field';

type CustomIponSwitchProps = {
  id: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

const CustomIponSwitch = (props: CustomIponSwitchProps) => (
  <CustomSwitchField
    {...props}
    label="Savings wallet"
    hint="Turn on to count all the money in this wallet as savings."
  />
);

export default CustomIponSwitch;
