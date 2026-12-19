import type { ChatMessage, Sender } from '../types/chat';
import { formatFullDate, formatTime } from '../utils/time';

interface MessageBubbleProps {
    message: ChatMessage;
}

const alignment: Record<Sender, string> = {
    bot: 'self-start items-start',
    user: 'self-end items-end',
};

const bubbleColors: Record<Sender, string> = {
    bot: 'bg-gray-100 text-gray-900',
    user: 'bg-green-700 text-white',
};

function MessageBubble({ message }: MessageBubbleProps) {
    return (
        <div className={`flex max-w-[80%] flex-col gap-0.5 ${alignment[message.sender]}`}>
            <div
                className={`whitespace-pre-wrap wrap-break-word rounded-2xl px-3.5 py-2.5 leading-snug ${bubbleColors[message.sender]}`}
            >
                {message.text}
            </div>
            <time
                dateTime={message.createdAt}
                title={formatFullDate(message.createdAt)}
                className="px-1 text-[11px] text-gray-500"
            >
                {formatTime(message.createdAt)}
            </time>
        </div>
    );
}

export default MessageBubble;