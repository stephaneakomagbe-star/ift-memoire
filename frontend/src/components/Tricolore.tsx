export default function Tricolore({ className = "h-1.5" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex w-full ${className}`}>
      <span className="flex-1 bg-bleu" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-rouge" />
    </div>
  );
}   