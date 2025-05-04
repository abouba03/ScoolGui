
import { auth, clerkClient } from "@clerk/nextjs";
import { redirect } from "next/navigation";

const allowedEmails = [
    "abouba1703@gmail.com",
    // "inacioraimundodev@gmail.com",
];

const TeacherLayout = async ({ children }: { children: React.ReactNode }) => {
    const { userId } = auth();

    if (!userId) {
        return redirect("/scoolgui");
    }

    // Obtém os dados do usuário diretamente no server
    const user = await clerkClient.users.getUser(userId);
    const email = user?.emailAddresses[0]?.emailAddress || "";

    // Verifica se o email está autorizado
    if (!allowedEmails.includes(email)) {
        return redirect("/scoolgui/unauthorized");
    }

    return (
        <>
            {children}
        </>
    )
}

export default TeacherLayout;