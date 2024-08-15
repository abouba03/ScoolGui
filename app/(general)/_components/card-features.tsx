import { MonitorCog, CalendarDays, User } from 'lucide-react';

export const Features = () => {
    const features = [
        {
            icon: <MonitorCog size={40} className="text-blue-500" />,
            title: "Online Billing, Invoicing, & Contracts",
            description: "Simple and secure control of your organization’s financial and legal transactions. Send customized invoices and contracts.",
        },
        {
            icon: <CalendarDays size={40} className="text-orange-500" />,
            title: "Easy Scheduling & Attendance Tracking",
            description: "Schedule and reserve classrooms at one campus or multiple campuses. Keep detailed records of student attendance.",
        },
        {
            icon: <User size={40} className="text-blue-500" />,
            title: "Customer Tracking",
            description: "Automate and track emails to individuals or groups. Skilline’s built-in system helps organize your organization.",
        },
    ];

    return (
        <>
            <div className="text-center py-8">
                <h2 className="text-3xl font-bold text-gray-800">
                    Tout en un avec <span className="text-green-700">EduGroup</span>
                </h2>
                <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
                    EduGroup est une puissante plateforme en ligne qui combine tous les outils nécessaires pour gérer avec succès une école et avoir une vie académique saine.
                </p>

                <div className="flex flex-col lg:flex-row lg:justify-center lg:items-start gap-8 py-10 px-5">
                    {features.map((feature, index) => (
                        <div key={index} className="max-w-xs lg:max-w-sm p-6 shadow-2xl rounded-lg text-center transition-transform transform hover:scale-105">
                            <div className="flex justify-center mb-4">
                                {feature.icon}
                            </div>
                            <h3 className="text-lg lg:text-xl font-semibold text-gray-900">{feature.title}</h3>
                            <p className="mt-3 text-gray-600">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
