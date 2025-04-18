import { cn } from "@/lib/utils";
import Image from "next/image";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { pt } from 'date-fns/locale';
import { Copy } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from "@/hooks/use-toast";

type ChatMessageProps = {
  chat: {
    hideInChat?: boolean;
    role: "model" | "user";
    text: string;
    isError?: boolean;
    createdAt?: Date;
  };
};

export const ChatMessage = ({ chat }: ChatMessageProps) => {
  const { toast } = useToast();

  if (chat.hideInChat) return null;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(chat.text);
    toast({
      title: "Message copié",
      description: "Le texte a été copié dans le presse-papiers",
    });
  };

  const formattedDate = chat.createdAt ? format(new Date(chat.createdAt), 'HH:mm', {
    locale: navigator.language.startsWith('fr') ? fr : pt
  }) : '';

  return (
    <div
      className={cn(
        "flex gap-3 items-end group",
        chat.role === "model" ? "justify-start" : "justify-end"
      )}
    >
      {chat.role === "model" && (
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-background flex items-center justify-center border border-gray-400">
          <Image
            src="/hero1bot.png"
            width={30}
            height={30}
            alt=""
          />
        </div>
      )}

      <div className={cn(
        "flex flex-col max-w-[75%]",
        chat.role === "user" ? "items-end" : "items-start"
      )}>
        <div className="flex items-center gap-2">
          {chat.role === "user" && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={copyToClipboard}
            >
              <Copy className="h-3 w-3" />
            </Button>
          )}

          <p
            className={cn(
              "px-4 py-3 text-sm break-words whitespace-pre-line",
              chat.role === "model"
                ? "bg-secondary rounded-tl-none rounded-tr-xl rounded-br-xl rounded-bl-xl"
                : "bg-primary text-primary-foreground rounded-tr-none rounded-tl-xl rounded-bl-xl rounded-br-xl",
              chat.isError && "text-destructive"
            )}
          >
            {chat.text}
          </p>

          {chat.role === "model" && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={copyToClipboard}
            >
              <Copy className="h-3 w-3" />
            </Button>
          )}
        </div>

        {formattedDate && (
          <span className="text-xs text-muted-foreground mt-1">
            {formattedDate}
          </span>
        )}
      </div>
    </div>
  );
};