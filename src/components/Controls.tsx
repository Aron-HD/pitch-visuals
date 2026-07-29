export function Controls({
  presentationMode,
  onTogglePresentation,
}: {
  presentationMode: boolean;
  onTogglePresentation: () => void;
}) {
  if (presentationMode) return null;
  return (
    <div className="controls" style={{ bottom: "1rem" }}>
      <button onClick={onTogglePresentation}>Presentation Mode</button>
    </div>
  );
}
