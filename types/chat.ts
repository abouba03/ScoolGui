export type MessageRole = "user" | "model";

export type ChatMessage = {
  role: MessageRole;
  content: string;
  createdAt?: Date;
  isError?: boolean;
}

export type ChatMessageProps = {
  chat: {
    role: "model" | "user";
    text: string;
    createdAt?: Date;
    isError?: boolean;
  };
};
