import { useState, type FormEvent } from 'react'
import axios from 'axios'
import { ClipboardList, Star } from 'lucide-react'
import api from '../lib/api'

interface Employment {
  id: number
  employeeProfileId: number
  jobTitle: string
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED'
  employeeProfile: {
    user: {
      name: string
      email: string
    }
  }
}

const categories = [
  { value: 'PUNCTUALITY', label: 'Punctuality' },
  { value: 'JOB_KNOWLEDGE', label: 'Job knowledge' },
  { value: 'WORK_QUALITY', label: 'Work quality' },
  { value: 'PRODUCTIVITY', label: 'Productivity' },
  { value: 'TEAMWORK', label: 'Teamwork' },
  { value: 'COMMUNICATION', label: 'Communication' },
  { value: 'PROBLEM_SOLVING', label: 'Problem solving' },
  { value: 'PROFESSIONAL_CONDUCT', label: 'Professional conduct' },
  { value: 'ADAPTABILITY', label: 'Adaptability' },
  { value: 'INITIATIVE', label: 'Initiative' },
] as const

type CategoryValue = (typeof categories)[number]['value']

interface RatingInput {
  selected: boolean
  score: number
  notObserved: boolean
  comment: string
}

const initialRatings = (): Record<CategoryValue, RatingInput> =>
  Object.fromEntries(
    categories.map((category) => [
      category.value,
      {
        selected: false,
        score: 3,
        notObserved: false,
        comment: '',
      },
    ]),
  ) as Record<CategoryValue, RatingInput>

interface EvaluationSectionProps {
  employments: Employment[]
  organizationVerified: boolean
}

function EvaluationSection({
  employments,
  organizationVerified,
}: EvaluationSectionProps) {
  const [selectedEmployment, setSelectedEmployment] =
    useState<Employment | null>(null)
  const [title, setTitle] = useState('')
  const [ratings, setRatings] = useState(initialRatings)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const verifiedEmployments = employments.filter(
    (employment) => employment.verificationStatus === 'VERIFIED',
  )

  function updateRating(
    category: CategoryValue,
    changes: Partial<RatingInput>,
  ) {
    setRatings((current) => ({
      ...current,
      [category]: {
        ...current[category],
        ...changes,
      },
    }))
  }

  function openEvaluation(employment: Employment) {
    setSelectedEmployment(employment)
    setTitle('')
    setRatings(initialRatings())
    setError('')
    setSuccess('')
  }

  function closeEvaluation() {
    setSelectedEmployment(null)
    setError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedEmployment) return

    const selectedRatings = categories
      .filter((category) => ratings[category.value].selected)
      .map((category) => {
        const rating = ratings[category.value]

        return {
          category: category.value,
          ...(rating.notObserved ? {} : { score: rating.score }),
          notObserved: rating.notObserved,
          ...(rating.comment.trim()
            ? { comment: rating.comment.trim() }
            : {}),
        }
      })

    if (selectedRatings.length === 0) {
      setError('Please select at least one rating category.')
      return
    }

    setSubmitting(true)

    try {
      await api.post('/evaluations', {
        employmentId: selectedEmployment.id,
        title: title.trim(),
        ratings: selectedRatings,
      })

      setSuccess(
        `Evaluation submitted successfully for ${selectedEmployment.employeeProfile.user.name}.`,
      )
      setSelectedEmployment(null)
      setTitle('')
      setRatings(initialRatings())
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message ||
              'Could not submit the evaluation.'
          : 'Something went wrong while submitting the evaluation.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <ClipboardList className="text-blue-600" size={23} />
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Employee evaluations
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Submit structured professional feedback for verified employees.
          </p>
        </div>
      </div>

      {!organizationVerified && (
        <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Your organization must be verified before you can submit evaluations.
        </p>
      )}

      {success && (
        <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {success}
        </p>
      )}

      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {verifiedEmployments.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center">
          <p className="font-semibold text-slate-800">
            No verified employment records
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Verified employment records will appear here when they are available.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {verifiedEmployments.map((employment) => (
            <article
              key={employment.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <h4 className="font-semibold text-slate-900">
                  {employment.employeeProfile.user.name}
                </h4>
                <p className="mt-1 text-sm text-slate-600">
                  {employment.jobTitle}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {employment.employeeProfile.user.email}
                </p>
              </div>

              <button
                type="button"
                disabled={!organizationVerified}
                onClick={() => openEvaluation(employment)}
                className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Write evaluation
              </button>
            </article>
          ))}
        </div>
      )}

      {selectedEmployment && (
        <form
          onSubmit={handleSubmit}
          className="mt-8 border-t border-slate-200 pt-6"
        >
          <div className="mb-6">
            <h4 className="text-lg font-bold text-slate-900">
              Evaluate {selectedEmployment.employeeProfile.user.name}
            </h4>
            <p className="mt-1 text-sm text-slate-600">
              {selectedEmployment.jobTitle}
            </p>
          </div>

          <div className="mb-6">
            <label
              htmlFor="evaluation-title"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Evaluation title
            </label>
            <input
              id="evaluation-title"
              required
              maxLength={150}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Annual performance evaluation"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="space-y-4">
            <h5 className="font-semibold text-slate-900">
              Rating categories
            </h5>

            {categories.map((category) => {
              const rating = ratings[category.value]

              return (
                <div
                  key={category.value}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={rating.selected}
                      onChange={(event) =>
                        updateRating(category.value, {
                          selected: event.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span className="font-medium text-slate-800">
                      {category.label}
                    </span>
                  </label>

                  {rating.selected && (
                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                      <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={rating.notObserved}
                          onChange={(event) =>
                            updateRating(category.value, {
                              notObserved: event.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-slate-300"
                        />
                        Not observed
                      </label>

                      {!rating.notObserved && (
                        <div>
                          <label
                            htmlFor={`score-${category.value}`}
                            className="mb-2 block text-sm font-medium text-slate-700"
                          >
                            Score
                          </label>
                          <select
                            id={`score-${category.value}`}
                            value={rating.score}
                            onChange={(event) =>
                              updateRating(category.value, {
                                score: Number(event.target.value),
                              })
                            }
                            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 sm:max-w-xs"
                          >
                            {[1, 2, 3, 4, 5].map((score) => (
                              <option key={score} value={score}>
                                {score} - {score === 1
                                  ? 'Needs improvement'
                                  : score === 2
                                    ? 'Below expectations'
                                    : score === 3
                                      ? 'Meets expectations'
                                      : score === 4
                                        ? 'Exceeds expectations'
                                        : 'Outstanding'}
                              </option>
                            ))}
                          </select>
                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                            <Star size={12} />
                            Rate based on observed work performance.
                          </p>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor={`comment-${category.value}`}
                          className="mb-2 block text-sm font-medium text-slate-700"
                        >
                          Comment (optional)
                        </label>
                        <textarea
                          id={`comment-${category.value}`}
                          rows={2}
                          maxLength={1000}
                          value={rating.comment}
                          onChange={(event) =>
                            updateRating(category.value, {
                              comment: event.target.value,
                            })
                          }
                          placeholder="Add specific, constructive feedback..."
                          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit evaluation'}
            </button>

            <button
              type="button"
              onClick={closeEvaluation}
              disabled={submitting}
              className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default EvaluationSection
