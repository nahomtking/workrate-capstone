import { useEffect, useState, type FormEvent } from 'react'
import { MessageSquare, AlertTriangle, Shield, Clock, RefreshCw } from 'lucide-react'
import axios from 'axios'
import api from '../lib/api'

interface Evaluation {
  id: number
  title: string
  createdAt: string
  status: string
  organization: { id: number; name: string }
  ratings: {
    id: number
    category: string
    score: number | null
    notObserved: boolean
    comment: string | null
  }[]
  response: { responseText: string } | null
}

interface Dispute {
  id: number
  reason: string
  details: string
  status: string
  resolution: string | null
  createdAt: string
  evaluation: {
    id: number
    title: string
    organization: { id: number; name: string }
  }
}

interface AccessGrant {
  id: number
  createdAt: string
  expiresAt: string | null
  revokedAt: string | null
  organization: {
    id: number
    name: string
    verificationStatus: string
  }
}

interface AccessLog {
  id: number
  action: string
  accessedAt: string
  organization: { id: number; name: string }
  actor: { id: number; name: string }
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString()
}

function EmployeeExperience() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [disputes, setDisputes] = useState<Dispute[]>([])
  const [grants, setGrants] = useState<AccessGrant[]>([])
  const [logs, setLogs] = useState<AccessLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [responseId, setResponseId] = useState<number | null>(null)
  const [responseText, setResponseText] = useState('')
  const [disputeId, setDisputeId] = useState<number | null>(null)
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const [evaluationResult, disputeResult, grantResult, logResult] =
        await Promise.all([
          api.get<Evaluation[]>('/evaluations/me'),
          api.get<Dispute[]>('/evaluation-feedback/disputes/me'),
          api.get<AccessGrant[]>('/profile-access/grants/me'),
          api.get<AccessLog[]>('/profile-access/logs/me'),
        ])

      setEvaluations(evaluationResult.data)
      setDisputes(disputeResult.data)
      setGrants(grantResult.data)
      setLogs(logResult.data)
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || 'Could not load your professional records.'
          : 'Something went wrong while loading your records.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData()
  }, [])

  async function handleResponse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (responseId === null) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await api.post(`/evaluation-feedback/${responseId}/response`, {
        responseText,
      })
      setSuccess('Your response has been saved.')
      setResponseId(null)
      setResponseText('')
      await loadData()
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || 'Could not save your response.'
          : 'Something went wrong.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDispute(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (disputeId === null) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await api.post('/evaluation-feedback/disputes', {
        evaluationId: disputeId,
        reason,
        details,
      })
      setSuccess('Your dispute has been submitted.')
      setDisputeId(null)
      setReason('')
      setDetails('')
      await loadData()
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || 'Could not submit your dispute.'
          : 'Something went wrong.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleRevoke(grantId: number) {
    if (!window.confirm('Revoke this organization’s profile access?')) return

    setError('')
    setSuccess('')

    try {
      await api.delete(`/profile-access/grants/${grantId}`)
      setSuccess('Organization profile access has been revoked.')
      await loadData()
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || 'Could not revoke access.'
          : 'Something went wrong.',
      )
    }
  }

  if (loading) {
    return (
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        Loading your professional evaluations and access records...
      </section>
    )
  }

  return (
    <section className="mt-8 space-y-6">
      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {Array.isArray(error) ? error.join(', ') : error}
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Professional evaluations
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review evaluations submitted about your work.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {evaluations.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">
            You haven't received any professional evaluations yet.
          </p>
        ) : (
          <div className="mt-5 space-y-5">
            {evaluations.map((evaluation) => (
              <article
                key={evaluation.id}
                className="rounded-xl border border-slate-200 p-5"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {evaluation.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {evaluation.organization.name} · {formatDate(evaluation.createdAt)}
                    </p>
                  </div>
                  <span className="h-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {evaluation.status}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {evaluation.ratings.map((rating) => (
                    <div key={rating.id} className="rounded-lg bg-slate-50 p-3">
                      <p className="text-sm font-medium text-slate-700">
                        {rating.category.replaceAll('_', ' ')}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {rating.notObserved || rating.score === null
                          ? 'Not observed'
                          : `${rating.score} / 5`}
                      </p>
                      {rating.comment && (
                        <p className="mt-1 text-sm text-slate-500">
                          {rating.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {evaluation.response && (
                  <div className="mt-4 rounded-lg bg-blue-50 p-3">
                    <p className="text-sm font-semibold text-blue-900">
                      Your response
                    </p>
                    <p className="mt-1 text-sm text-blue-800">
                      {evaluation.response.responseText}
                    </p>
                  </div>
                )}

                {evaluation.status === 'SUBMITTED' && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setResponseId(evaluation.id)
                        setResponseText(evaluation.response?.responseText || '')
                        setDisputeId(null)
                      }}
                      className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
                    >
                      <MessageSquare size={15} /> Respond
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDisputeId(evaluation.id)
                        setResponseId(null)
                      }}
                      className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700"
                    >
                      <AlertTriangle size={15} /> Dispute
                    </button>
                  </div>
                )}

                {responseId === evaluation.id && (
                  <form onSubmit={handleResponse} className="mt-4 space-y-3">
                    <label className="block text-sm font-medium">
                      Your response (5–3,000 characters)
                    </label>
                    <textarea
                      required
                      minLength={5}
                      maxLength={3000}
                      value={responseText}
                      onChange={(event) => setResponseText(event.target.value)}
                      className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                      rows={4}
                    />
                    <div className="flex gap-2">
                      <button
                        disabled={saving}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
                      >
                        {saving ? 'Saving...' : 'Save response'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setResponseId(null)}
                        className="rounded-lg border px-4 py-2 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {disputeId === evaluation.id && (
                  <form onSubmit={handleDispute} className="mt-4 space-y-3">
                    <label className="block text-sm font-medium">
                      Reason (3–200 characters)
                    </label>
                    <input
                      required
                      minLength={3}
                      maxLength={200}
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                      placeholder="Briefly explain why you disagree"
                    />
                    <label className="block text-sm font-medium">
                      Details (10–3,000 characters)
                    </label>
                    <textarea
                      required
                      minLength={10}
                      maxLength={3000}
                      value={details}
                      onChange={(event) => setDetails(event.target.value)}
                      className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                      rows={4}
                      placeholder="Provide context for your dispute"
                    />
                    <div className="flex gap-2">
                      <button
                        disabled={saving}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-50"
                      >
                        {saving ? 'Submitting...' : 'Submit dispute'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDisputeId(null)}
                        className="rounded-lg border px-4 py-2 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-bold text-slate-900">Dispute history</h2>
        {disputes.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">You haven't submitted any disputes.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {disputes.map((dispute) => (
              <article key={dispute.id} className="rounded-xl border p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="font-semibold">{dispute.reason}</h3>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                    {dispute.status.replaceAll('_', ' ')}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {dispute.evaluation.organization.name} · {dispute.evaluation.title}
                </p>
                <p className="mt-3 text-sm text-slate-700">{dispute.details}</p>
                {dispute.resolution && (
                  <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">
                    Resolution: {dispute.resolution}
                  </p>
                )}
                <p className="mt-2 text-xs text-slate-400">
                  Submitted {formatDate(dispute.createdAt)}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <Shield size={20} /> Profile access management
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Organizations with permission to view your professional profile.
        </p>

        {grants.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            You haven't granted any organizations profile access.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {grants.map((grant) => (
              <article key={grant.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
                <div>
                  <h3 className="font-semibold">{grant.organization.name}</h3>
                  <p className="text-xs text-slate-500">
                    Granted {formatDate(grant.createdAt)}
                    {grant.expiresAt ? ` · Expires ${formatDate(grant.expiresAt)}` : ' · No expiration'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {grant.revokedAt
                      ? `Revoked ${formatDate(grant.revokedAt)}`
                      : grant.expiresAt && new Date(grant.expiresAt) <= new Date()
                        ? 'Expired'
                        : 'Active'}
                  </p>
                </div>
                {!grant.revokedAt &&
                  (!grant.expiresAt || new Date(grant.expiresAt) > new Date()) && (
                    <button
                      type="button"
                      onClick={() => void handleRevoke(grant.id)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700"
                    >
                      Revoke access
                    </button>
                  )}
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <Clock size={20} /> Profile access history
        </h2>
        {logs.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No profile access activity recorded yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="rounded-lg bg-slate-50 p-3">
                <p className="text-sm font-medium">{log.organization.name}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {log.action.replaceAll('_', ' ')} · {log.actor.name} · {formatDate(log.accessedAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default EmployeeExperience
