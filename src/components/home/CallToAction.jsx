import { useSelector } from 'react-redux'
import { selectIsAuthenticated, selectIsInitializing } from '../../features/auth/authSlice'
import Button from '../ui/Button'
import Container from '../ui/Container'

const content = {
  member: {
    text: 'Write your next post and share it with readers today.',
    to: '/posts/new',
  },
  guest: {
    text: 'Create a free account, write your first post, and reach readers today.',
    to: '/register',
  },
}

function CallToAction() {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isInitializing = useSelector(selectIsInitializing)
  const { text, to } = isAuthenticated ? content.member : content.guest

  return (
    <section className="py-16">
      <Container>
        <div className="rounded-2xl bg-indigo-600 px-6 py-12 text-center text-white sm:px-12 dark:bg-indigo-700">
          <h2 className="text-2xl font-bold sm:text-3xl">Have something to say?</h2>

          {/* Hidden (but still taking up space) until the session check finishes,
              so a logged-in user never sees the guest wording flash by. */}
          <div className={isInitializing ? 'invisible' : ''}>
            <p className="mx-auto mt-2 max-w-xl text-indigo-100">{text}</p>
            <Button to={to} variant="light" size="lg" className="mt-6">
              Start writing
            </Button>
          </div>
        </div>
      </Container>
    </section>
  )
}

export default CallToAction