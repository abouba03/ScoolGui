import Image from "next/image";

export const Logo = () => {
    return(
        <Image 
            height={80}
            width={160}
            alt="logo du site"
            src="/test-logo.png"
            className="w-auto h-[44px] sm:h-[52px] drop-shadow-lg transition-all duration-300"
            priority
        />
    )
}