import { useEffect, useRef, useState, type FormEvent } from 'react';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Put the cursor back in the box once the bot has answered.
  useEffect(() => {
    if (!disabled) inputRef.current?.focus();
  }, [disabled]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 border-t border-gray-200 p-3">
      <input
        ref={inputRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        disabled={disabled}
        maxLength={100}
        placeholder="Type a number, e.g. 1"
        className="flex-1 rounded-full border border-gray-300 px-4 py-2 outline-none focus:border-green-700 disabled:bg-gray-100"
      />
      <button
        type="submit"
        disabled={disabled}
        className="rounded-full bg-green-700 px-5 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-50"
      >
        Send
      </button>
    </form>
  );
}

export default ChatInput;