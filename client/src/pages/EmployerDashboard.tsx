
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LogOut,
  Building2,
  Save,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
} from 'lucide-react'
import axios from 'axios'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import EvaluationSection from '../components/EvaluationSection'

interface Organization {
  id: number
  name: string
  description: string | null
  website: string | null
  location: string | null
  verificationStatus: string
}

interface Employment {
  id: number
  employeeProfileId: number
  jobTitle: string
  startDate: string
  endDate: string | null
  isCurrent: boolean
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED'
  employeeProfile: {
    user: {
      id: number
      name: string
      email: string
    }
  }
}

function EmployerDashboard() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const [organization, setOrganization] = useState<Organization | null>(null)
  const [employments, setEmployments] = useState<Employment[]>([])

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [website, setWebsite] = useState('')
  const [location, setLocation] = useState('')

  const [employeeProfileId, setEmployeeProfileId] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isCurrent, setIsCurrent] = useState(true)

  const [loading, setLoading] = useState(true)
  const [savingOrganization, setSavingOrganization] = useState(false)
  const [creatingEmployment, setCreatingEmployment] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        const [organizationResponse, employmentResponse] =
          await Promise.all([
            api.get<Organization>('/organizations/me'),
            api.get<Employment[]>('/employments/organization'),
          ])

        if (active) {
          const org = organizationResponse.data

          setOrganization(org)
          setName(org.name || '')
          setDescription(org.description || '')
          setWebsite(org.website || '')
          setLocation(org.location || '')
          setEmployments(employmentResponse.data)
        }
      } catch (err) {
        if (active) {
          if (axios.isAxiosError(err) && err.response?.status === 401) {
            logout()
            navigate('/login')
            return
          }

          setError(
            axios.isAxiosError(err)
              ? err.response?.data?.message || 'Could not load the employer dashboard.'
              : 'Could not load the employer dashboard.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [logout, navigate])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  async function handleOrganizationSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSavingOrganization(true)

    try {
      const response = await api.patch<Organization>('/organizations/me', {
        name,
        description,
        website,
        location,
      })

      setOrganization(response.data)
      setSuccess('Organization details updated successfully.')
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || 'Could not update organization details.'
          : 'Something went wrong while updating the organization.',
      )
    } finally {
      setSavingOrganization(false)
    }
  }

  async function handleEmploymentCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!employeeProfileId || !jobTitle.trim() || !startDate) {
      setError('Please complete all required employment fields.')
      return
    }

    setCreatingEmployment(true)

    try {
      await api.post('/employments', {
        employeeProfileId: Number(employeeProfileId),
        jobTitle: jobTitle.trim(),
        startDate,
        endDate: isCurrent ? undefined : endDate || undefined,
        isCurrent,
      })

      const response = await api.get<Employment[]>('/employments/organization')
      setEmployments(response.data)

      setEmployeeProfileId('')
      setJobTitle('')
      setStartDate('')
      setEndDate('')
      setIsCurrent(true)
      setSuccess('Employment record created and submitted for verification.')
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || 'Could not create employment record.'
          : 'Something went wrong while creating the employment record.',
      )
    } finally {
      setCreatingEmployment(false)
    }
  }

  async function handleVerify(employmentId: number) {
    setError('')
    setSuccess('')

    try {
      await api.patch(`/employments/${employmentId}/verify`)

      const response = await api.get<Employment[]>('/employments/organization')
      setEmployments(response.data)
      setSuccess('Employment record verified successfully.')
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || 'Could not verify employment record.'
          : 'Something went wrong while verifying the record.',
      )
    }
  }

  function statusStyle(status: string) {
    if (status === 'VERIFIED') return 'bg-green-50 text-green-700'
    if (status === 'REJECTED') return 'bg-red-50 text-red-700'
    return 'bg-amber-50 text-amber-700'
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Loading employer dashboard...</p>
      </main>
    )
  }

  if (!organization) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-red-600">
            {error || 'Organization information could not be found.'}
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
            Employer dashboard
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {organization.name}
          </h2>
          <p className="mt-2 text-slate-600">
            Manage your organization and employment records.
          </p>
          <span
            className={`mt-4 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${statusStyle(organization.verificationStatus)}`}
          >
            Organization: {organization.verificationStatus}
          </span>
        </div>

        {(error || success) && (
          <div
            role={error ? 'alert' : 'status'}
            className={`mb-6 rounded-xl p-4 text-sm ${
              error
                ? 'bg-red-50 text-red-700'
                : 'bg-green-50 text-green-700'
            }`}
          >
            {error || success}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <Building2 className="text-blue-600" size={23} />
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Organization profile
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Keep your organization information up to date.
                </p>
              </div>
            </div>

            <form onSubmit={handleOrganizationSave} className="mt-6 space-y-4">
              <div>
                <label htmlFor="org-name" className="mb-2 block text-sm font-medium text-slate-700">
                  Organization name
                </label>
                <input
                  id="org-name"
                  required
                  maxLength={150}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="org-location" className="mb-2 block text-sm font-medium text-slate-700">
                  Location
                </label>
                <input
                  id="org-location"
                  maxLength={150}
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="e.g. Addis Ababa, Ethiopia"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="org-website" className="mb-2 block text-sm font-medium text-slate-700">
                  Website
                </label>
                <input
                  id="org-website"
                  type="url"
                  maxLength={150}
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="org-description" className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  id="org-description"
                  rows={4}
                  maxLength={2000}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Tell people about your organization..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <button
                type="submit"
                disabled={savingOrganization}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Save size={17} />
                {savingOrganization ? 'Saving...' : 'Save organization'}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <BriefcaseBusiness className="text-blue-600" size={23} />
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Add employment record
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Record an employee's work history.
                </p>
              </div>
            </div>

            <form onSubmit={handleEmploymentCreate} className="mt-6 space-y-4">
              <div>
                <label htmlFor="employee-id" className="mb-2 block text-sm font-medium text-slate-700">
                  Employee profile ID
                </label>
                <input
                  id="employee-id"
                  type="number"
                  min="1"
                  required
                  value={employeeProfileId}
                  onChange={(event) => setEmployeeProfileId(event.target.value)}
                  placeholder="Enter the ID provided by the employee"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Only use an ID supplied by the employee for this employment record.
                </p>
              </div>

              <div>
                <label htmlFor="job-title" className="mb-2 block text-sm font-medium text-slate-700">
                  Job title
                </label>
                <input
                  id="job-title"
                  required
                  maxLength={150}
                  value={jobTitle}
                  onChange={(event) => setJobTitle(event.target.value)}
                  placeholder="e.g. Operations Manager"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="start-date" className="mb-2 block text-sm font-medium text-slate-700">
                  Start date
                </label>
                <input
                  id="start-date"
                  type="date"
                  required
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <label className="flex items-center gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={isCurrent}
                  onChange={(event) => setIsCurrent(event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                This is the employee's current position
              </label>

              {!isCurrent && (
                <div>
                  <label htmlFor="end-date" className="mb-2 block text-sm font-medium text-slate-700">
                    End date
                  </label>
                  <input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={creatingEmployment}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <BriefcaseBusiness size={17} />
                {creatingEmployment ? 'Creating...' : 'Add employment record'}
              </button>
            </form>
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <Building2 className="text-blue-600" size={23} />
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                Organization employment records
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Review records submitted by your organization.
              </p>
            </div>
          </div>

          {employments.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-5 py-8 text-center">
              <BriefcaseBusiness className="mx-auto text-slate-400" size={30} />
              <p className="mt-3 font-semibold text-slate-800">
                No employment records yet
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Records you create will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {employments.map((employment) => (
                <article
                  key={employment.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-5 sm:flex-row sm:items-center"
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
                    <p className="mt-2 text-xs text-slate-500">
                      Profile ID: {employment.employeeProfileId}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(employment.verificationStatus)}`}>
                      {employment.verificationStatus}
                    </span>

                    {employment.verificationStatus === 'PENDING' && (
                      <button
                        type="button"
                        onClick={() => handleVerify(employment.id)}
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                      >
                        <CheckCircle2 size={16} />
                        Verify employment
                      </button>
                    )}

                    {employment.verificationStatus === 'VERIFIED' && (
                      <span className="flex items-center gap-1 text-xs text-green-700">
                        <CheckCircle2 size={15} />
                        Verified
                      </span>
                    )}

                    {employment.verificationStatus === 'PENDING' && (
                      <span className="flex items-center gap-1 text-xs text-amber-700">
                        <Clock3 size={15} />
                        Awaiting verification
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <EvaluationSection
          employments={employments}
          organizationVerified={organization.verificationStatus === 'VERIFIED'}
        />

        {organization.verificationStatus !== 'VERIFIED' && (
          <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
            Your organization is not yet verified. Organization verification
            is required before submitting professional evaluations or
            receiving employee profile access.
          </p>
        )}
      </section>
    </main>
  )
}

export default EmployerDashboard
