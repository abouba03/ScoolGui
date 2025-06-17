import { useState } from "react";
import { FiSend as Send } from "react-icons/fi";

export default function MentorChat({ userData }: { userData: any }) {
  const [messages, setMessages] = useState<{role: "user"|"mentor", text: string}[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    if (!input.trim()) return;
    setMessages([...messages, { role: "user", text: input }]);
    setLoading(true);
    setInput("");
    const res = await fetch("/api/mentor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: input, history: messages, userData }),
    });
    const data = await res.json();
    setMessages([
      ...messages,
      { role: "user", text: input },
      { role: "mentor", text: data.reply }
    ]);
    setLoading(false);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 p-4 space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`inline-block px-3 py-2 rounded-lg ${
                msg.role === "user"
                  ? "bg-primary/10 text-primary"
                  : "bg-primary/10 text-primary"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-sm text-muted-foreground mt-2">Le mentor réfléchit...</div>
        )}
      </div>
      <form
        className="border-t p-4 flex gap-2"
        onSubmit={e => { e.preventDefault(); sendMessage(); }}
      >
        <input
          className="flex-1 border rounded px-2 py-1"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Pose ta question au mentor IA..."
        />
        <button
          className="px-3 py-2 rounded-lg bg-primary/10 text-primary font-semibold transition hover:bg-primary/20"
          type="submit"
          disabled={loading}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}