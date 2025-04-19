import { SVGProps } from "react";
import ChatBotIcon from "@/public/hero1bot.png"


export const ChatbotIcon = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      version="1.1"
      width="50"
      height="50"
      viewBox="0 0 478 501"
      {...props}
    >
      <image
        width="478"
        height="501"
        href={`${ChatBotIcon}`}
      />
    </svg>
  );
};
