import { addUserToDatabase } from "@/services/userService";
import { auth, UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { scoolGuiInfo } from "@/components/chat-data-info";
import { Chatbot } from "@/components/chat-bot";

export default async function FormationPage() {
    const authData = await auth();
    const userId = authData?.userId;

    if (!userId) {
        redirect("/ee");
    }

    const user = await currentUser();
    const ApiBot = process.env.NEXT_PUBLIC_CHAT_API_URL
    // console.log("Api Key", ApiBot)

    if (userId && user) {
        const fullName = user.firstName || '';
        const email = user.emailAddresses[0]?.emailAddress || '';
        const image = user.imageUrl || '';
        await addUserToDatabase(userId, fullName, email, image);
    }

    return (
        <main className="min-h-screen flex items-center justify-center flex-col bg-gradient-to-br from-white to-gray-100 px-6 py-12">
            <div className="max-w-3xl w-full bg-white shadow-xl rounded-xl p-10 text-center space-y-6 border">
                <div className="flex justify-center">
                    <Image
                        src={user?.imageUrl || "/default-avatar.png"}
                        alt="Avatar"
                        width={80}
                        height={80}
                        className="rounded-full border shadow"
                    />
                </div>

                <h1 className="text-3xl font-bold text-gray-800">
                    Bienvenue, <span className="text-primary">{user?.firstName} {user?.lastName}</span> !
                </h1>

                <p className="text-gray-600 text-md">
                    🎓 Vous êtes maintenant connecté à <strong>ScoolGui</strong>, votre plateforme d&apos;apprentissage en ligne.
                </p>

                <div className="space-y-2">
                    <Badge variant="outline" className="text-gray-600">
                        Email : {user?.emailAddresses[0]?.emailAddress}
                    </Badge>
                </div>

                <div className="mt-6">
                    <Link href="/scoolgui/accueil">
                        <Button size="sm" className="w-full rounded-full">
                            Commencer a explorer les cours
                        </Button>
                    </Link>
                    {/* <UserButton afterSignOutUrl="/" /> */}
                </div>
            </div>
            <Chatbot 
                apiUrl="https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=AIzaSyAx0Gt4g5dcQrxC6oo6o-EXJDC0CPsrglo"
                companyInfo={scoolGuiInfo}
            />
        </main >
    );
}
