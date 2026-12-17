export default function AppLoading() {
  return (
    <div className="space-y-4 pb-8" aria-busy="true" aria-live="polite">
      <div className="space-y-2">
        <div className="skeleton h-4 w-24 rounded-md" />
        <div className="skeleton h-8 w-64 rounded-lg" />
        <div className="skeleton h-3 w-80 rounded-md" />
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="skeleton h-[124px] rounded-4xl" />
        ))}
      </div>
      <div className="grid gap-3 xl:grid-cols-12">
        <div className="skeleton h-[330px] rounded-4xl xl:col-span-8" />
        <div className="skeleton h-[330px] rounded-4xl xl:col-span-4" />
      </div>
      <span className="sr-only">Loading content</span>
    </div>
  );
}
