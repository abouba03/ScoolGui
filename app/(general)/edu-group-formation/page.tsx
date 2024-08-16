import { UserButton } from "@clerk/nextjs";

export default function FormationPage() {
    return (
        <>
            <div>
                Formation PAGE
                <UserButton
                    afterSignOutUrl="/"
                />
            </div>
        </>
    )
}