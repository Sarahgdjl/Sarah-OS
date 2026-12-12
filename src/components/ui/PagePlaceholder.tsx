export default function PagePlaceholder({ title }: { title: string }) {
  return (
    <div>
      <h1 className="text-4xl text-champagne">{title}</h1>
      <div className="mt-6 card text-muted">Coming soon.</div>
    </div>
  )
}