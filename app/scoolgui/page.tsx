import { addUserToDatabase } from "@/services/userService";
import { auth, UserButton } from "@clerk/nextjs";
import { currentUser, SignInToken, Token, User } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";


export default async function FormationPage() {
    const authData = await auth(); 
    const userId = authData?.userId; 

    if (!userId) {
        redirect("/ee")
    }

    const user = await currentUser();


    // Ajoutez l'utilisateur à la base de données
    if (userId && user) {
        const fullName = user.firstName ||  '';
        const email = user.emailAddresses[0]?.emailAddress ||  '';
        const image = user.imageUrl || '';
        await addUserToDatabase(userId, fullName, email, image);
    }

    return (
        <>
            <div>
                <h1> Bienvenue: {user?.firstName} {user?.lastName}</h1>
                <p> Email: {user?.emailAddresses[0]?.emailAddress}</p>
            </div>
        </>
    )
}