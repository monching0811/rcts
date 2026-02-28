import LoginForm from "@/components/LoginForm";

export default function StaffLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <LoginForm role="treasury" title="Treasury Operations Login" />
    </div>
  );
}
