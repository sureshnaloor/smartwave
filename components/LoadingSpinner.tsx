import { LogoMark } from "@/components/Logo";

export default function LoadingSpinner() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
      <div className="animate-pulse">
        <LogoMark size={56} />
      </div>
    </div>
  );
} 