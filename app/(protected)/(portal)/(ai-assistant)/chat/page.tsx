import type { Metadata } from 'next';

import CustomSavedKallenChat from './components/custom-saved-kallen-chat';

export const metadata: Metadata = { title: 'K.A.L.L.E.N' };

const ChatPage = () => <CustomSavedKallenChat />;

export default ChatPage;
