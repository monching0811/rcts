import LoginForm from "@/components/LoginForm";

export default function CitizenLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <LoginForm role="citizen" title="QCitizen Login" />
    </div>
  );
}
