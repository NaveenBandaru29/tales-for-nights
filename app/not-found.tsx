import LinkButton from '@/app/components/ui/LinkButton'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[75vh] w-full max-w-md flex-col justify-center px-4 text-center">
      <p className="eyebrow">Error 404</p>
      <h2 className="mt-3 text-4xl leading-tight text-ink sm:text-5xl">This page is not found</h2>
      <p className="mt-4 text-sm text-muted">The page may have moved, or the address is wrong.</p>
      <div className="mt-8">
        <LinkButton href="/" variant="primary">
          Return Home
        </LinkButton>
      </div>
    </div>
  )
}
