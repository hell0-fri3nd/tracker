import type { Metadata } from 'next';

import CustomKallenChat from './components/custom-kallen-chat';
import { NOT_WIRED_SAVE_ACTIONS } from './lib/save-actions';

export const metadata: Metadata = { title: 'K.A.L.L.E.N' };

const ChatPage = () => <CustomKallenChat saveActions={NOT_WIRED_SAVE_ACTIONS} />;

export default ChatPage;
