
import { useState } from 'react'
import {
  ArrowRight,
  ShieldCheck,
  Star,
  BriefcaseBusiness,
  LockKeyhole,
  Menu,
  X,
  CheckCircle2,
  Users,
  ClipboardCheck,
  MessageSquareText,
  Building2,
  UserRound,
} from 'lucide-react'

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <a href="#" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <ShieldCheck size={25} />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              Work<span className="text-indigo-600">Rate</span>
            </span>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#how-it-works" className="hover:text-indigo-600">How it works</a>
            <a href="#employees" className="hover:text-indigo-600">For employees</a>
            <a href="#employers" className="hover:text-indigo-600">For employers</a>
            <a href="#trust" className="hover:text-indigo-600">Trust & privacy</a>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <a href="#get-started" className="text-sm font-semibold text-slate-700 hover:text-indigo-600">
              Sign in
            </a>
            <a href="#get-started" className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700">
              Get started <ArrowRight className="ml-2 inline" size={16} />
            </a>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-slate-700 md:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-6 py-5 md:hidden">
            <div className="flex flex-col gap-5 text-sm font-medium text-slate-700">
              <a onClick={() => setMenuOpen(false)} href="#how-it-works">How it works</a>
              <a onClick={() => setMenuOpen(false)} href="#employees">For employees</a>
              <a onClick={() => setMenuOpen(false)} href="#employers">For employers</a>
              <a onClick={() => setMenuOpen(false)} href="#trust">Trust & privacy</a>
              <a onClick={() => setMenuOpen(false)} href="#get-started" className="rounded-lg bg-indigo-600 px-5 py-3 text-center text-white">
                Get started
              </a>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-blue-50">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:py-28">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm">
                <ShieldCheck size={17} />
                A better way to build professional trust
              </div>

              <h1 className="max-w-2xl text-5xl font-bold leading-tight tracking-tight text-slate-950 md:text-6xl">
                Your professional reputation,
                <span className="text-indigo-600"> beyond your CV.</span>
              </h1>

              <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
                WorkRate helps professionals build a trusted record of their
                work experience, skills, and performance — with verified
                evaluations and control over who sees their information.
              </p>

              <div className="mt-9 flex flex-col gap-4 sm:flex-row">
                <a href="#get-started" className="rounded-xl bg-indigo-600 px-7 py-4 text-center font-semibold text-white shadow-xl shadow-indigo-600/20 transition hover:-translate-y-1 hover:bg-indigo-700">
                  Build your profile <ArrowRight className="ml-2 inline" size={18} />
                </a>
                <a href="#how-it-works" className="rounded-xl border border-slate-200 bg-white px-7 py-4 text-center font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600">
                  See how it works
                </a>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-500">
                <span className="flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-600" /> You control your profile</span>
                <span className="flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-600" /> Verified evaluations</span>
              </div>
            </div>

            {/* Profile preview */}
            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full bg-indigo-200/50 blur-3xl" />
              <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-blue-200/60 blur-3xl" />

              <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-indigo-900/10 sm:p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">PROFESSIONAL PROFILE</p>
                    <p className="mt-1 text-lg font-bold">Your work story</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                    <ShieldCheck size={25} />
                  </div>
                </div>

                <div className="mt-7 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-2xl font-bold text-indigo-700">
                    JD
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Jordan Davis</h3>
                    <p className="mt-1 text-sm text-slate-500">Marketing Professional</p>
                    <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 size={14} /> Employment verified
                    </div>
                  </div>
                </div>

                <div className="my-6 border-t border-slate-100" />

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Work experience</p>
                    <p className="mt-2 text-2xl font-bold">5+ years</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Evaluations</p>
                    <p className="mt-2 text-2xl font-bold">04</p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-slate-100 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Professional strengths</span>
                    <span className="text-xs text-slate-400">Example preview</span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {['Teamwork', 'Communication', 'Work quality'].map((skill) => (
                      <div key={skill} className="flex items-center justify-between">
                        <span className="text-sm text-slate-600">{skill}</span>
                        <span className="flex items-center gap-1 text-sm font-semibold text-amber-500">
                          <Star size={15} fill="currentColor" /> Verified feedback
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl bg-indigo-50 p-4">
                  <LockKeyhole className="shrink-0 text-indigo-600" size={21} />
                  <p className="text-sm leading-5 text-indigo-900">
                    Your professional information stays private until you choose to share it.
                  </p>
                </div>
              </div>

              <div className="absolute -bottom-5 -right-4 hidden items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-xl sm:flex">
                <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <p className="text-sm font-bold">Verified experience</p>
                  <p className="text-xs text-slate-500">Built on professional trust</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Value proposition */}
        <section className="border-y border-slate-100 bg-white py-12">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-3">
              <ShieldCheck className="text-indigo-600" size={28} />
              <div>
                <p className="font-bold">Verified information</p>
                <p className="text-sm text-slate-500">Trust built on evidence</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <LockKeyhole className="text-indigo-600" size={28} />
              <div>
                <p className="font-bold">Privacy first</p>
                <p className="text-sm text-slate-500">You control access</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Users className="text-indigo-600" size={28} />
              <div>
                <p className="font-bold">Professional growth</p>
                <p className="text-sm text-slate-500">A record beyond your CV</p>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="bg-slate-50 py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">How WorkRate works</p>
              <h2 className="mt-4 text-4xl font-bold tracking-tight">A clearer picture of professional experience</h2>
              <p className="mt-5 leading-7 text-slate-600">
                WorkRate connects professionals and verified employers through a transparent, permission-based evaluation process.
              </p>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-3">
              {[
                {
                  number: '01',
                  icon: UserRound,
                  title: 'Build your profile',
                  description: 'Create your professional profile and add your work history, skills, and experience.',
                },
                {
                  number: '02',
                  icon: ClipboardCheck,
                  title: 'Receive evaluations',
                  description: 'Verified employers provide structured feedback based on real working relationships.',
                },
                {
                  number: '03',
                  icon: LockKeyhole,
                  title: 'Share with confidence',
                  description: 'Choose when to share your professional record with verified employers.',
                },
              ].map((step) => {
                const Icon = step.icon
                return (
                  <div key={step.number} className="rounded-2xl border border-slate-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-xl">
                    <div className="flex items-center justify-between">
                      <div className="rounded-xl bg-indigo-50 p-4 text-indigo-600">
                        <Icon size={27} />
                      </div>
                      <span className="text-3xl font-bold text-slate-200">{step.number}</span>
                    </div>
                    <h3 className="mt-7 text-xl font-bold">{step.title}</h3>
                    <p className="mt-3 leading-7 text-slate-600">{step.description}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Employees */}
        <section id="employees" className="py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">For professionals</p>
              <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight">
                Your work deserves to be recognized.
              </h2>
              <p className="mt-6 leading-8 text-slate-600">
                Build a professional record that goes beyond job titles and CV descriptions. Collect verified evaluations and take your work history with you as your career grows.
              </p>

              <ul className="mt-8 space-y-4">
                {[
                  'Create and manage your professional profile',
                  'Request evaluations from previous employers',
                  'Respond to evaluations and raise disputes',
                  'Control who can access your records',
                  'Review your profile access history',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-700">
                    <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600" size={20} />
                    {item}
                  </li>
                ))}
              </ul>

              <a href="#get-started" className="mt-9 inline-flex items-center rounded-xl bg-indigo-600 px-6 py-4 font-semibold text-white transition hover:bg-indigo-700">
                Join as a professional <ArrowRight className="ml-2" size={18} />
              </a>
            </div>

            <div className="rounded-3xl bg-indigo-50 p-8 sm:p-12">
              <div className="rounded-2xl bg-white p-7 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                    <BriefcaseBusiness size={25} />
                  </div>
                  <div>
                    <p className="font-bold">Professional journey</p>
                    <p className="text-sm text-slate-500">Your experience, organized</p>
                  </div>
                </div>
                <div className="mt-8 space-y-7">
                  <div className="border-l-2 border-indigo-200 pl-5">
                    <p className="text-sm font-semibold text-indigo-600">2024 — Present</p>
                    <h4 className="mt-1 font-bold">Marketing Manager</h4>
                    <p className="text-sm text-slate-500">Example Company</p>
                    <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 size={13} /> Verified employment
                    </span>
                  </div>
                  <div className="border-l-2 border-indigo-200 pl-5">
                    <p className="text-sm font-semibold text-indigo-600">2021 — 2024</p>
                    <h4 className="mt-1 font-bold">Marketing Specialist</h4>
                    <p className="text-sm text-slate-500">Previous Company</p>
                    <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 size={13} /> Verified employment
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Employers */}
        <section id="employers" className="bg-slate-950 py-24 text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-indigo-300">For employers</p>
              <h2 className="mt-4 text-4xl font-bold leading-tight">
                Make better-informed decisions with verified experience.
              </h2>
              <p className="mt-6 leading-8 text-slate-300">
                Establish your organization's credibility, verify employment relationships, and provide structured evaluations that help professionals demonstrate their capabilities.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  'Register and verify your organization',
                  'Confirm employment relationships',
                  'Submit structured employee evaluations',
                  'Access employee profiles with permission',
                  'Manage authorized HR team members',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-200">
                    <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-400" size={20} />
                    {item}
                  </li>
                ))}
              </ul>
              <a href="#get-started" className="mt-9 inline-flex items-center rounded-xl bg-white px-6 py-4 font-semibold text-slate-950 transition hover:bg-indigo-100">
                Register your organization <ArrowRight className="ml-2" size={18} />
              </a>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-8 sm:p-10">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-indigo-500/20 p-4 text-indigo-300">
                  <Building2 size={30} />
                </div>
                <div>
                  <p className="text-lg font-bold">Organization workspace</p>
                  <p className="text-sm text-slate-400">Employer management preview</p>
                </div>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/10 p-5">
                  <p className="text-sm text-slate-400">Organization</p>
                  <p className="mt-2 text-lg font-bold">Verified</p>
                </div>
                <div className="rounded-xl bg-white/10 p-5">
                  <p className="text-sm text-slate-400">Evaluations</p>
                  <p className="mt-2 text-lg font-bold">Managed</p>
                </div>
              </div>
              <div className="mt-5 rounded-xl bg-white/10 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Evaluation workflow</span>
                  <ClipboardCheck className="text-indigo-300" size={22} />
                </div>
                <div className="mt-5 space-y-4">
                  {['Confirm employment', 'Complete structured evaluation', 'Submit for employee review'].map((item, index) => (
                    <div key={item} className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-200">{index + 1}</span>
                      <span className="text-sm text-slate-200">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 p-4">
                <LockKeyhole className="shrink-0 text-indigo-300" size={22} />
                <p className="text-sm text-slate-300">Employee records are accessed only with employee authorization.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Trust */}
        <section id="trust" className="py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Trust and privacy</p>
              <h2 className="mt-4 text-4xl font-bold tracking-tight">Your professional story belongs to you.</h2>
              <p className="mt-5 leading-7 text-slate-600">
                Professional credibility should never come at the expense of personal control. WorkRate is designed around verification, transparency, and consent.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 p-7">
                <LockKeyhole className="text-indigo-600" size={30} />
                <h3 className="mt-5 text-lg font-bold">Private by default</h3>
                <p className="mt-3 leading-7 text-slate-600">Your protected professional records aren't publicly searchable. You decide when to share them.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-7">
                <ShieldCheck className="text-indigo-600" size={30} />
                <h3 className="mt-5 text-lg font-bold">Verified organizations</h3>
                <p className="mt-3 leading-7 text-slate-600">Employer and employment verification help establish the credibility of professional evaluations.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-7">
                <MessageSquareText className="text-indigo-600" size={30} />
                <h3 className="mt-5 text-lg font-bold">A voice for employees</h3>
                <p className="mt-3 leading-7 text-slate-600">Employees can respond to evaluations and raise disputes when they believe information is inaccurate.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="get-started" className="bg-indigo-600 py-20 text-white">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-200">Your next chapter starts here</p>
            <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Let your work speak for itself.
            </h2>
            <p className="mx-auto mt-6 max-w-2xl leading-7 text-indigo-100">
              Build a professional reputation based on real experience, verified feedback, and trust.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
              <a href="mailto:hello@workrate.example" className="rounded-xl bg-white px-7 py-4 font-semibold text-indigo-700 transition hover:bg-indigo-50">
                Get started as an employee <ArrowRight className="ml-2 inline" size={18} />
              </a>
              <a href="mailto:hello@workrate.example" className="rounded-xl border border-indigo-300 px-7 py-4 font-semibold text-white transition hover:bg-indigo-500">
                Register as an employer
              </a>
            </div>
            <p className="mt-5 text-xs text-indigo-200">Registration will be connected to the WorkRate account system as we build authentication.</p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 py-10 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-7 px-6 md:flex-row md:items-center">
          <div className="flex items-center gap-2 text-white">
            <ShieldCheck size={25} className="text-indigo-400" />
            <span className="text-xl font-bold">WorkRate</span>
          </div>
          <p className="text-sm">Your professional reputation, beyond your CV.</p>
          <p className="text-xs">© {new Date().getFullYear()} WorkRate. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
