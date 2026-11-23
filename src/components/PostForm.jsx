import { useState } from 'react'
import { useForm } from 'react-hook-form'
import Alert from './ui/Alert'
import Button from './ui/Button'
import CoverImageField from './CoverImageField'
import Input from './ui/Input'
import Select from './ui/Select'
import Textarea from './ui/Textarea'
import { maxLengthRule, postLimits } from '../utils/validation'

const emptyValues = { title: '', categorySlug: '', excerpt: '', content: '' }

// Fields that must be filled in before a post can go public.
const PUBLISH_REQUIREMENTS = [
  ['categorySlug', 'Choose a category to publish'],
  ['excerpt', 'Write an excerpt to publish'],
  ['content', 'Write some content to publish'],
]

// onSubmit(values, status, cover) where status is 'draft' or 'published'.
// mode="moderator" is for admins: one "Save changes" button, no cover field,
// and the post keeps its current status.
function PostForm({
  categories,
  defaultValues = emptyValues,
  onSubmit,
  error,
  currentStatus = 'draft',
  existingCoverUrl = null,
  mode = 'author',
}) {
  const isModerator = mode === 'moderator'
  const isPublished = currentStatus === 'published'

  const [cover, setCover] = useState({ file: null, remove: false })
  const [pendingStatus, setPendingStatus] = useState(null) // which button is working

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues, mode: 'onTouched' })

  // Builds the click handler for a button that saves the post with `status`.
  // Drafts only need a title. Publishing also needs everything in PUBLISH_REQUIREMENTS.
  function submitAs(status) {
    return handleSubmit(async (values) => {
      if (status === 'published') {
        const missing = PUBLISH_REQUIREMENTS.filter(([field]) => !values[field])
        if (missing.length > 0) {
          missing.forEach(([field, message], index) =>
            setError(field, { message }, { shouldFocus: index === 0 })
          )
          return
        }
      }

      setPendingStatus(status)
      try {
        await onSubmit(values, status, cover)
      } finally {
        setPendingStatus(null)
      }
    })
  }

  const draftLabel = isPublished ? 'Move to drafts' : 'Save draft'
  const draftBusyLabel = isPublished ? 'Moving...' : 'Saving...'
  const publishLabel = isPublished ? 'Save changes' : 'Publish'
  const publishBusyLabel = isPublished ? 'Saving...' : 'Publishing...'

  return (
    // No submit button exists, so Enter in the title could still submit implicitly.
    // We block that, so a post can never be published by accident.
    <form onSubmit={(event) => event.preventDefault()} noValidate className="space-y-5">
      {error && <Alert>{error}</Alert>}

      <Input
        label="Title"
        type="text"
        error={errors.title?.message}
        {...register('title', {
          setValueAs: (value) => value.trim(),
          required: 'Title is required',
          maxLength: maxLengthRule(postLimits.title, 'Title'),
        })}
      />

      <Select label="Category" error={errors.categorySlug?.message} {...register('categorySlug')}>
        <option value="">Select a category</option>
        {categories.map((category) => (
          <option key={category.slug} value={category.slug}>
            {category.name}
          </option>
        ))}
      </Select>

      {!isModerator && <CoverImageField existingUrl={existingCoverUrl} onChange={setCover} />}

      <Textarea
        label="Excerpt"
        rows={3}
        hint="A short summary shown on blog cards (max 300 characters)."
        error={errors.excerpt?.message}
        {...register('excerpt', {
          setValueAs: (value) => value.trim(),
          maxLength: maxLengthRule(postLimits.excerpt, 'Excerpt'),
        })}
      />

      <Textarea
        label="Content"
        rows={14}
        hint="Plain text. Separate paragraphs with a blank line."
        error={errors.content?.message}
        {...register('content', {
          setValueAs: (value) => value.trim(),
          maxLength: maxLengthRule(postLimits.content, 'Content'),
        })}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        {isModerator ? (
          <Button disabled={isSubmitting} onClick={submitAs(currentStatus)}>
            {isSubmitting ? 'Saving...' : 'Save changes'}
          </Button>
        ) : (
          <>
            <Button variant="secondary" disabled={isSubmitting} onClick={submitAs('draft')}>
              {pendingStatus === 'draft' ? draftBusyLabel : draftLabel}
            </Button>
            <Button disabled={isSubmitting} onClick={submitAs('published')}>
              {pendingStatus === 'published' ? publishBusyLabel : publishLabel}
            </Button>
          </>
        )}
      </div>
    </form>
  )
}

export default PostForm