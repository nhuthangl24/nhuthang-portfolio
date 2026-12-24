export default function PublicLoading() {
  return (
    <div className="flex flex-col gap-8 animate-pulse">
      <div className="flex flex-col gap-3">
        <div className="h-4 w-24 rounded-[6px]" style={{ background: "var(--soft)" }} />
        <div className="h-10 w-2/3 max-w-md rounded-[10px]" style={{ background: "var(--soft)" }} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-52 rounded-[14px]"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          />
        ))}
      </div>
    </div>
  );
}
