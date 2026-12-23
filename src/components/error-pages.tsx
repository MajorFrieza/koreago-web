import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router'

export function NotFoundPage() {
  return (
    <main className="status-page">
      <div className="status-card">
        <p className="status-code">404</p>
        <h1>Page not found</h1>
        <p>This page doesn’t exist. Check the address or return to the home page.</p>
        <div className="status-actions">
          <Link to="/" className="button-primary">Go home</Link>
        </div>
      </div>
    </main>
  )
}

export function RouteErrorPage({ reset }: ErrorComponentProps) {
  const router = useRouter()

  return (
    <main className="status-page">
      <div className="status-card">
        <h1>This page couldn’t load</h1>
        <p role="alert">Please try again, or return to the home page.</p>
        <div className="status-actions">
          <button
            className="button-primary"
            onClick={() => {
              void router.invalidate()
              reset()
            }}
          >
            Try again
          </button>
          <a href={import.meta.env.BASE_URL} className="button-secondary">Go home</a>
        </div>
      </div>
    </main>
  )
}
