import { useEffect, useRef, useState } from 'react';
import { getConversation, sendMessage } from './api/chatApi';
import { ApiError } from './api/http';
import ChatInput from './components/ChatInput';
import MessageBubble from './components/MessageBubble';
import type { ChatMessage } from './types/chat';
import { createMessage } from './utils/message';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0); // bump this to try loading again
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load the saved conversation when the page opens (and when the customer taps "Try again").
  useEffect(() => {
    let cancelled = false;

    getConversation()
      .then((saved) => {
        if (!cancelled) setMessages(saved);
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(
          error instanceof ApiError ? error.message : 'Could not load your conversation.'
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending, isLoading]);

  const addMessage = (message: ChatMessage) => {
    setMessages((previous) => [...previous, message]);
  };

  const handleSend = async (text: string) => {
    addMessage(createMessage('user', text));
    setIsSending(true);
    try {
      const reply = await sendMessage(text);
      addMessage(createMessage('bot', reply.text));
      if (reply.paymentUrl) {
        window.location.assign(reply.paymentUrl);
      }
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
      addMessage(createMessage('bot', message));
    } finally {
      setIsSending(false);
    }
  };

  const inputDisabled = isSending || isLoading || loadError !== null;

  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {isLoading && <p className="text-center text-sm text-gray-500">Loading your conversation…</p>}

        {loadError && (
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-red-700">{loadError}</p>
            <button
              type="button"
              onClick={() => {
                setIsLoading(true);
                setLoadError(null);
                setReloadKey((key) => key + 1);
              }}
              className="rounded-full bg-green-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-green-800"
            >
              Try again
            </button>
          </div>
        )}

        {messages.map((message, index) => (
          <MessageBubble key={index} message={message} />
        ))}

        {isSending && (
          <div className="self-start rounded-2xl bg-gray-100 px-3.5 py-2.5 text-gray-500">
            Typing…
          </div>
        )}
        <div ref={bottomRef} />
      </main>
      <ChatInput onSend={handleSend} disabled={inputDisabled} />
    </div>
  );
}

export default App;