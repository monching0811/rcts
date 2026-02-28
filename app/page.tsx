// app/page.tsx
import Link from "next/link";
import { Building2, Users, ShieldCheck, Search } from "lucide-react";

export default function LandingPage() {
  const portals = [
    {
      title: "QCitizen Online Portal",
      description:
        "Pay Real Property Tax, Business Permits, and Market Rentals.",
      icon: <Users className="w-12 h-12 text-blue-600" />,
      link: "/auth/citizen",
      color: "border-blue-500",
    },
    {
      title: "Treasury Operations",
      description:
        "Internal access for Revenue Officers and the LGU Treasurer.",
      icon: <Building2 className="w-12 h-12 text-green-600" />,
      link: "/auth/staff",
      color: "border-green-500",
    },
    {
      title: "Audit & Transparency",
      description: "Read-only access for COA and External Auditors.",
      icon: <Search className="w-12 h-12 text-orange-600" />,
      link: "/auth/auditor",
      color: "border-orange-500",
    },
    {
      title: "System Administration",
      description: "IT Management, API Monitoring, and User Logs.",
      icon: <ShieldCheck className="w-12 h-12 text-red-600" />,
      link: "/auth/admin",
      color: "border-red-500",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          RCTS - Quezon City
        </h1>
        <p className="text-gray-600">
          Revenue Collection & Treasury Services Management System
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full">
        {portals.map((portal) => (
          <Link key={portal.title} href={portal.link}>
            <div
              className={`p-8 bg-white rounded-xl shadow-sm border-t-4 ${portal.color} hover:shadow-md transition-all cursor-pointer flex flex-col items-center text-center`}
            >
              {portal.icon}
              <h2 className="mt-4 text-xl font-semibold text-gray-800">
                {portal.title}
              </h2>
              <p className="mt-2 text-sm text-gray-500">{portal.description}</p>
            </div>
          </Link>
        ))}
      </div>

      <footer className="mt-16 text-gray-400 text-xs text-center">
        © 2024 Quezon City Local Government Unit | Integrated Microservices
        Environment
      </footer>
    </main>
  );
}
