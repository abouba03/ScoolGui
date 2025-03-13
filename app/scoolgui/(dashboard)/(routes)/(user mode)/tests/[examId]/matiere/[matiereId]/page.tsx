import { prisma } from "@/lib/db";
import EvaluationHeader from "./_components/evaluationHeader";
import EvaluationCarousel from "./_components/evaluationCarousel";
import { auth, currentUser } from "@clerk/nextjs";
import { checkPayment } from "@/lib/checkPayment";
import { NextResponse } from "next/server";
import EvaluationNotAccessible from "./_components/EvaluationNotAccessible";

const getRandomQuestions = (exercises: any[]) => {
    const shuffleArray = (array: any[]) => array.sort(() => Math.random() - 0.5);

    const qcmQuestions = shuffleArray(exercises.filter(q => q.type === "QCM")).slice(0, 13);
    const trueFalseQuestions = shuffleArray(exercises.filter(q => q.type === "TRUE_FALSE")).slice(0, 4);
    const audioQuestions = shuffleArray(exercises.filter(q => q.type === "AUDIO")).slice(0, 2);
    const fileQuestions = shuffleArray(exercises.filter(q => q.type === "FICHIER")).slice(0, 1);

    return [...qcmQuestions, ...trueFalseQuestions, ...audioQuestions, ...fileQuestions];
};

const EvaluationPage = async ({ params }: { params: { examId: string; matiereId: string } }) => {
    try {
        await checkPayment(params.examId);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Une erreur s'est produite.";
        return (
            <div className="container mx-auto p-6">
                <p className="text-center text-red-500">{errorMessage}</p>
                <div className="text-center mt-4">
                    <a href={`/scoolgui/tests/${params.examId}/checkout`}>
                        <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition">
                            💳 Vous devez payer pour accéder à l&apos;examen
                        </button>
                    </a>
                </div>
            </div>
        );
    }

    // 🔹 Récupération de l'utilisateur connecté
    const user = await currentUser();
    if (!user || !user.id) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const userr = await prisma.user.findUnique({
        where: { clerkId: user.id },
    });

    if (!userr) {
        return <p className="text-center text-red-600">Utilisateur introuvable.</p>;
    }

    const { examId, matiereId } = params;

    // 🔹 Vérification de l'authentification
    const { userId } = auth();
    if (!userId) {
        return <p className="text-center text-red-600">Non autorisé. Veuillez vous connecter.</p>;
    }

    // 🔹 Récupération de l'évaluation et de ses exercices
    const evaluation = await prisma.evaluation.findFirst({
        where: { matiereId },
        include: { exercices: { include: { options: true } } },
    });

    if (!evaluation) {
        return <p className="text-center text-red-600">Évaluation introuvable.</p>;
    }

    // 🔹 Vérification de l'accès à l'évaluation
    const Access = await prisma.userEvaluation.findFirst({
        where: {
            evaluationId: evaluation.id,
            userId: userr.id,
            status: {
                in: ["EN_ATTENTE", "VALIDE"],
            },
        },
    });

    if (Access) {
        return <EvaluationNotAccessible />;
    }

    // 🔹 Filtrage des exercices aléatoires
    const filteredExercices = getRandomQuestions(evaluation.exercices);

    // 🔹 Affichage de la page d'évaluation
    return (
        <div className="container mx-auto">
            <EvaluationCarousel
                exercices={filteredExercices}
                evaluationId={evaluation.id}
                matiereId={matiereId}
                examId={examId}
                dureeTotale={evaluation.duree}
                userId={userId}
            />
        </div>
    );
};

export default EvaluationPage;
