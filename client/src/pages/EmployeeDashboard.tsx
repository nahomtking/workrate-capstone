import EmployeeExperience from '../components/EmployeeExperience'

import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LogOut,
  UserRound,
  Save,
  MapPin,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Copy,
} from 'lucide-react'
import axios from 'axios'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'

interface EmployeeProfile {
  id: number
  headline: string | null
  bio: string | null
  location: string | null
  user: {
    id: number
    name: string
    email: string
    createdAt: string
  }
}

interface Employment {
  id: number
  jobTitle: string
  startDate: string
  endDate: string | null
  isCurrent: boolean
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED'
  organization: {
    id: number
    name: string
    verificationStatus: string
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  })
}

function EmployeeDashboard() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const [profile, setProfile] = useState<EmployeeProfile | null>(null)
  const [headline, setHeadline] = useState('')
  const [bio, setBio] = useState('')
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [copyMessage, setCopyMessage] = useState('')

  const [employments, setEmployments] = useState<Employment[]>([])
  const [employmentLoading, setEmploymentLoading] = useState(true)
  const [employmentError, setEmploymentError] = useState('')

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const response = await api.get<EmployeeProfile>('/employees/me')

        if (active) {
          setProfile(response.data)
          setHeadline(response.data.headline || '')
          setBio(response.data.bio || '')
          setLocation(response.data.location || '')
        }
      } catch (err) {
        if (active) {
          if (axios.isAxiosError(err) && err.response?.status === 401) {
            logout()
            navigate('/login')
            return
          }

          setError('Could not load your profile. Please try again.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [logout, navigate])

  useEffect(() => {
    let active = true

    async function loadEmployments() {
      try {
        const response = await api.get<Employment[]>('/employments/me')

        if (active) {
          setEmployments(response.data)
        }
      } catch (err) {
        if (active) {
          if (axios.isAxiosError(err) && err.response?.status === 401) {
            logout()
            navigate('/login')
            return
          }

          setEmploymentError(
            'Could not load your employment history. Please refresh the page.',
          )
        }
      } finally {
        if (active) setEmploymentLoading(false)
      }
    }

    loadEmployments()

    return () => {
      active = false
    }
  }, [logout, navigate])

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    try {
      const response = await api.patch<EmployeeProfile>('/employees/me', {
        headline,
        bio,
        location,
      })

      setProfile(response.data)
      setSuccess('Your professional profile has been updated.')
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            'Could not save your profile. Please try again.',
        )
      } else {
        setError('Something went wrong while saving your profile.')
      }
    } finally {
      setSaving(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  async function handleCopyEmployeeId() {
    try {
      await navigator.clipboard.writeText(String(profile?.id))
      setCopyMessage('Employee ID copied!')
    } catch {
      setCopyMessage('Copy failed. Please select the ID manually.')
    }
  }

  function getStatusStyle(status: Employment['verificationStatus']) {
    if (status === 'VERIFIED') {
      return 'bg-green-50 text-green-700'
    }

    if (status === 'REJECTED') {
      return 'bg-red-50 text-red-700'
    }

    return 'bg-amber-50 text-amber-700'
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Loading your professional profile...</p>
      </main>
    )
  }

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-red-600">
            {error || 'Your profile could not be found.'}
          </p>
          <button
            onClick={handleLogout}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white"
          >
            Sign out
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">
            Work<span className="text-blue-600">Rate</span>
          </h1>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Employee dashboard
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Welcome, {profile.user.name}
          </h2>
          <p className="mt-2 text-slate-600">
            Manage your professional identity and employment information.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <aside className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <UserRound size={28} />
              </div>

              <h3 className="mt-4 text-xl font-bold text-slate-900">
                {profile.user.name}
              </h3>
              <p className="mt-1 break-all text-sm text-slate-500">
                {profile.user.email}
              </p>

              <div className="mt-4 rounded-xl bg-blue-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                  Your Employee ID
                </p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-lg font-bold text-slate-900">
                    {profile.id}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyEmployeeId}
                    className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-blue-700 shadow-sm hover:bg-blue-100"
                  >
                    <Copy size={15} />
                    Copy ID
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-600">
                  Share this ID with your employer to connect your employment record.
                </p>
                {copyMessage && (
                  <p className="mt-2 text-xs font-medium text-blue-700">
                    {copyMessage}
                  </p>
                )}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Professional headline
                </p>
                <p className="mt-2 text-sm text-slate-700">
                  {profile.headline || 'Add a professional headline'}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                <MapPin size={16} />
                {profile.location || 'Location not added'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <BriefcaseBusiness className="text-blue-600" size={21} />
                <h3 className="font-semibold text-slate-900">
                  Professional reputation
                </h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Your employment history and professional evaluations will
                contribute to your professional reputation.
              </p>
            </div>
          </aside>

          <section className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Professional profile
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Tell employers about your experience and professional
                  background.
                </p>
              </div>

              <form onSubmit={handleSave} className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="headline"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Professional headline
                  </label>
                  <input
                    id="headline"
                    type="text"
                    maxLength={150}
                    value={headline}
                    onChange={(event) => setHeadline(event.target.value)}
                    placeholder="e.g. Operations Manager | Business Development"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="location"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Location
                  </label>
                  <input
                    id="location"
                    type="text"
                    maxLength={150}
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="e.g. Addis Ababa, Ethiopia"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bio"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Professional biography
                  </label>
                  <textarea
                    id="bio"
                    rows={6}
                    maxLength={2000}
                    value={bio}
                    onChange={(event) => setBio(event.target.value)}
                    placeholder="Describe your professional experience, strengths, and career background..."
                    className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="mt-1 text-right text-xs text-slate-400">
                    {bio.length}/2000 characters
                  </p>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                  >
                    {error}
                  </p>
                )}

                {success && (
                  <p
                    role="status"
                    className="rounded-xl bg-green-50 p-3 text-sm text-green-700"
                  >
                    {success}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  <Save size={18} />
                  {saving ? 'Saving...' : 'Save profile'}
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <BriefcaseBusiness className="text-blue-600" size={22} />
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Employment history
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Employment records added by your employers.
                  </p>
                </div>
              </div>

              {employmentLoading ? (
                <p className="mt-6 text-sm text-slate-500">
                  Loading employment history...
                </p>
              ) : employmentError ? (
                <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {employmentError}
                </p>
              ) : employments.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-5 py-8 text-center">
                  <Building2 className="mx-auto text-slate-400" size={30} />
                  <h4 className="mt-3 font-semibold text-slate-800">
                    No employment records yet
                  </h4>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    When an employer adds your employment history, it will
                    appear here for you to review.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {employments.map((employment) => (
                    <article
                      key={employment.id}
                      className="rounded-xl border border-slate-200 p-5"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <h4 className="font-semibold text-slate-900">
                            {employment.jobTitle}
                          </h4>
                          <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                            <Building2 size={15} />
                            {employment.organization.name}
                          </p>
                        </div>

                        <span
                          className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(employment.verificationStatus)}`}
                        >
                          {employment.verificationStatus === 'VERIFIED'
                            ? 'Verified'
                            : employment.verificationStatus === 'REJECTED'
                              ? 'Rejected'
                              : 'Pending verification'}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                        <CalendarDays size={15} />
                        <span>{formatDate(employment.startDate)}</span>
                        <span>—</span>
                        <span>
                          {employment.isCurrent
                            ? 'Present'
                            : employment.endDate
                              ? formatDate(employment.endDate)
                              : 'End date not provided'}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
        <EmployeeExperience />
      </section>
    </main>
  )
}

export default EmployeeDashboard
