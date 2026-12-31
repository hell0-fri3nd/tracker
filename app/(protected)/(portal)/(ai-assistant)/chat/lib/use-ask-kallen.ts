import { useState, useTransition } from 'react';

import { askKallen } from '../actions';
import type { AskResult } from '../schemas';
import { useChatStore } from '../store';

const OFFLINE_ERROR = 'Your message did not reach K.A.L.L.E.N. Check your connection, then send it again.';

const callAsk = async (formData: FormData): Promise<AskResult> => {
  try {
    return await askKallen(formData);
  } catch {
    return { ok: false, error: OFFLINE_ERROR };
  }
};

type AskKallen = {
  isPending: boolean;
  error: string | null;
  ask: (text: string, image: File | null) => void;
  retry: () => void;
};

export const useAskKallen = (isScoldingOn: boolean, onChange: () => void): AskKallen => {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [failed, setFailed] = useState<FormData | null>(null);
  const addYours = useChatStore((state) => state.addYours);
  const addReply = useChatStore((state) => state.addReply);

  const send = (formData: FormData) => {
    setError(null);
    setFailed(null);
    startTransition(async () => {
      const result = await callAsk(formData);
      if (!result.ok) {
        setError(result.error);
        setFailed(formData);
        onChange();
        return;
      }
      addReply(result.reply);
      onChange();
    });
  };

  const ask = (text: string, image: File | null) => {
    const formData = new FormData();
    formData.set('text', text.trim());
    formData.set('isScoldingOn', String(isScoldingOn));
    if (image) formData.set('image', image);

    addYours(text.trim(), image?.name ?? null);
    onChange();
    send(formData);
  };

  const retry = () => {
    if (failed) send(failed);
  };

  return { isPending, error: failed ? error : null, ask, retry };
};
