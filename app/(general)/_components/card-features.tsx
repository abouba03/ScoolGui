import { MonitorCog, CalendarDays, User } from 'lucide-react';

export const Features = () => {
    const features = [
        {
            icon: <MonitorCog size={40} className="text-blue-500" />,
            title: "Facturation, Invoicing et Contrats en ligne",
            description: "Gestion simple et sécurisée des transactions financières et juridiques de votre établissement. Envoyez des factures et contrats personnalisés.",
        },
        {
            icon: <CalendarDays size={40} className="text-orange-500" />,
            title: "Planification facile & suivi des présences",
            description: "Réservez et gérez les salles de classe sur un ou plusieurs campus. Gardez une trace détaillée de la fréquentation des élèves.",
        },
        {
            icon: <User size={40} className="text-blue-500" />,
            title: "Suivi des élèves et de la clientèle",
            description: "Automatisez et suivez les communications par email. Le système intégré de EduGroup aide à organiser votre établissement efficacement.",
        },
    ];

    return (
        <div className="text-center py-12 bg-gray-50">
            <h2 className="text-3xl font-bold text-gray-800">
                Une gestion complète avec <span className="text-green-700">EduGroup</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto px-4 sm:px-6">
                EduGroup est une plateforme en ligne qui regroupe tous les outils essentiels pour gérer efficacement votre école et assurer un parcours académique fluide.
            </p>

            <div className="flex flex-col lg:flex-row lg:justify-center items-center gap-8 py-10 px-4 sm:px-6 lg:px-0">
                {features.map((feature, index) => (
                    <div key={index} className="w-full max-w-xs lg:max-w-sm p-6 bg-white shadow-xl rounded-lg text-center transition-transform transform hover:scale-105 hover:shadow-2xl">
                        <div className="flex justify-center mb-4">
                            {feature.icon}
                        </div>
                        <h3 className="text-lg lg:text-xl font-semibold text-gray-900">{feature.title}</h3>
                        <p className="mt-3 text-gray-600">{feature.description}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
