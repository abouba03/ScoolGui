export async function generateConversationTitle(
  firstMessage: string
): Promise<string> {
  try {
    const response = await fetch(process.env.NEXT_PUBLIC_CHAT_API_URL!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Crée un titre très court (3-5 mots maximum) en français pour une conversation commençant par ce message: "${firstMessage}"`,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) throw new Error("Failed to generate title");

    const data = await response.json();
    return data.candidates[0].content.parts[0].text.replace(/"/g, "").trim();
  } catch (error) {
    console.error("Error generating title:", error);
    return firstMessage.split(" ").slice(0, 5).join(" ");
  }
}
