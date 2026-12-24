export default function AdminLoading() {
  return (
    <div className="flex flex-col gap-5 animate-pulse">
      <div className="h-9 w-48 rounded-[10px]" style={{ background: "var(--soft)" }} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-[14px]"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          />
        ))}
      </div>
      <div
        className="h-64 rounded-[14px]"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      />
    </div>
  );
}
