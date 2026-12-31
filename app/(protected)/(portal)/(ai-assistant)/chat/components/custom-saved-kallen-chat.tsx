import { listWallets } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { isScoldingOn } from '@/app/(protected)/(portal)/(settings)/preferences/interface';

import { SAVE_ACTIONS } from '../lib/save-actions';
import CustomKallenChat from './custom-kallen-chat';

type CustomSavedKallenChatProps = { variant?: 'page' | 'panel' };

const CustomSavedKallenChat = async ({ variant }: CustomSavedKallenChatProps) => {
  const [isOn, wallets] = await Promise.all([isScoldingOn(), listWallets()]);

  return (
    <CustomKallenChat
      saveActions={SAVE_ACTIONS}
      wallets={wallets.map(({ id, name, icon }) => ({ id, name, icon }))}
      isScoldingOn={isOn}
      variant={variant}
    />
  );
};

export default CustomSavedKallenChat;
