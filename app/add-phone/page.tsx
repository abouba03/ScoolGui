import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { AddPhoneNumberComponent } from "@/components/add-phone-number";
import { prisma } from "@/lib/db";

export default async function AddPhonePage() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    redirect("/sign-in");
  }

  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { phone: true }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">📱 Connexion WhatsApp</h1>
          <p className="text-gray-600">
            Ajoutez votre numéro WhatsApp pour recevoir les annonces en direct
          </p>
        </div>

        <AddPhoneNumberComponent
          currentPhone={user?.phone || ""}
          onSuccess={() => {
            // Rediriger après succès
            window.location.href = "/";
          }}
        />

        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold mb-2">💡 Conseils de Format</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>✅ France: <code className="bg-blue-100 px-1 rounded">+33612345678</code></li>
            <li>✅ Côte d'Ivoire: <code className="bg-blue-100 px-1 rounded">+2250700000000</code></li>
            <li>✅ Russie: <code className="bg-blue-100 px-1 rounded">+79966596566</code></li>
            <li>❌ OU sans + (utilise toujours le +)</li>
            <li>❌ OU sans code pays</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
