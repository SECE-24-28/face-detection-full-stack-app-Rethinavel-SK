interface Props {
  match: string | null;
  confidence: string | null;
  detecting: boolean;
}

export default function FaceResult({ match, confidence, detecting }: Props) {
  if (detecting) return <p className="text-yellow-400 text-sm animate-pulse">Detecting...</p>;
  if (!match) return null;

  const isKnown = match !== "Unknown";
  return (
    <div className={`px-4 py-2 rounded-lg text-sm font-semibold ${isKnown ? "bg-green-700 text-white" : "bg-red-700 text-white"}`}>
      {isKnown ? `✅ ${match} (${(parseFloat(confidence!) * 100).toFixed(0)}% match)` : "❓ Unknown Face"}
    </div>
  );
}
