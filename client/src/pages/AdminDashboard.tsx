import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ShieldCheck,
  Building2,
  CheckCircle2,
  XCircle,
  Clock3,
  LogOut,
  RefreshCw,
} from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'

interface Organization {
  id: number
  name: string
  description: string | null
  website: string | null
  location: string | null
  registrationNumber: string | null
  createdAt: string
  memberships: {
    role: string
    user: {
      id: number
      name: string
      email: string
    }
  }[]
}

function AdminDashboard() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadOrganizations() {
    setLoading(true)
    setError('')

    try {
      const response = await api.get<Organization[]>(
        '/admin/organizations/pending',
      )
      setOrganizations(response.data)
    } catch {
      setError('Unable to load pending organizations. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadOrganizations()
  }, [])

  async function updateVerification(
    organizationId: number,
    status: 'VERIFIED' | 'REJECTED',
  ) {
    setProcessingId(organizationId)
    setError('')
    setSuccess('')

    try {
      await api.patch(
        `/admin/organizations/${organizationId}/verification`,
        { status },
      )

      setSuccess(
        status === 'VERIFIED'
          ? 'Organization approved successfully.'
          : 'Organization rejected successfully.',
      )

      setOrganizations((current) =>
        current.filter((organization) => organization.id !== organizationId),
      )
    } catch {
      setError('The action could not be completed. Please try again.')
    } finally {
      setProcessingId(null)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-2 text-indigo-700">
              <ShieldCheck size={25} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">WorkRate</h1>
              <p className="text-sm text-slate-500">Administration</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Admin panel
          </p>
          <h2 className="text-3xl font-bold text-slate-900">
            Organization verification
          </h2>
          <p className="mt-2 text-slate-500">
            Review employer organizations before granting them verified status.
          </p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Pending organizations
              </p>
              <Clock3 className="text-amber-500" size={22} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {organizations.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Review status
              </p>
              <Building2 className="text-indigo-600" size={22} />
            </div>
            <p className="mt-3 text-lg font-semibold text-slate-900">
              {loading ? 'Loading...' : 'Awaiting review'}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">
            Pending applications
          </h3>

          <button
            onClick={loadOrganizations}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
            Loading organizations...
          </div>
        ) : organizations.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <CheckCircle2 className="mx-auto mb-4 text-green-500" size={42} />
            <h3 className="text-lg font-semibold text-slate-900">
              No pending organizations
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              All organization applications have been reviewed.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {organizations.map((organization) => {
              const owner = organization.memberships.find(
                (membership) => membership.role === 'OWNER',
              )?.user

              return (
                <div
                  key={organization.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-5 md:flex-row">
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex items-center gap-2">
                        <Building2 className="text-indigo-600" size={21} />
                        <h4 className="text-lg font-bold text-slate-900">
                          {organization.name}
                        </h4>
                      </div>

                      {organization.description && (
                        <p className="mb-4 text-sm text-slate-600">
                          {organization.description}
                        </p>
                      )}

                      <div className="space-y-2 text-sm text-slate-600">
                        <p>
                          <strong>Owner:</strong>{' '}
                          {owner?.name || 'Not available'}
                        </p>
                        <p>
                          <strong>Email:</strong>{' '}
                          {owner?.email || 'Not available'}
                        </p>
                        {organization.location && (
                          <p>
                            <strong>Location:</strong> {organization.location}
                          </p>
                        )}
                        {organization.website && (
                          <p>
                            <strong>Website:</strong>{' '}
                            <a
                              href={organization.website}
                              target="_blank"
                              rel="noreferrer"
                              className="text-indigo-600 hover:underline"
                            >
                              {organization.website}
                            </a>
                          </p>
                        )}
                        {organization.registrationNumber && (
                          <p>
                            <strong>Registration number:</strong>{' '}
                            {organization.registrationNumber}
                          </p>
                        )}
                        <p>
                          <strong>Submitted:</strong>{' '}
                          {new Date(organization.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                        <Clock3 size={13} />
                        Pending verification
                      </span>
                    </div>

                    <div className="flex shrink-0 flex-row gap-3 md:flex-col md:justify-center">
                      <button
                        onClick={() =>
                          updateVerification(organization.id, 'VERIFIED')
                        }
                        disabled={processingId !== null}
                        className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle2 size={17} />
                        {processingId === organization.id
                          ? 'Processing...'
                          : 'Approve'}
                      </button>

                      <button
                        onClick={() =>
                          updateVerification(organization.id, 'REJECTED')
                        }
                        disabled={processingId !== null}
                        className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
