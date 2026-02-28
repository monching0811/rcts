import LoginForm from "@/components/LoginForm";

export default function AuditorLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <LoginForm role="auditor" title="Auditor Login" />
    </div>
  );
}
