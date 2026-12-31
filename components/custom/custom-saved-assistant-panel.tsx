import type { ReactNode } from 'react';

import CustomAssistantPanel from './custom-assistant-panel';
import { isAssistantPanelSavedOpen } from './saved-assistant-panel-state';

type CustomSavedAssistantPanelProps = {
  children: ReactNode;
};

const CustomSavedAssistantPanel = async ({ children }: CustomSavedAssistantPanelProps) => (
  <CustomAssistantPanel isInitiallyOpen={await isAssistantPanelSavedOpen()}>
    {children}
  </CustomAssistantPanel>
);

export default CustomSavedAssistantPanel;
