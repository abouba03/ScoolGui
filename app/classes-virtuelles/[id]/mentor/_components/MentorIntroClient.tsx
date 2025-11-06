'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import MentorChatModal from './MentorChatModal';
import { BookOpen, Clock, Zap, Users } from 'lucide-react';

type UserProfile = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string;
  academicLevel?: string | null;
};

export default function MentorIntroClient({ user, classroomId }: { user: UserProfile | null, classroomId?: string }) {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState<number | null>(null)
  const [loadingProgress, setLoadingProgress] = useState(false)
  const [classroomName, setClassroomName] = useState<string | null>(null)
  const [loadingClassroomName, setLoadingClassroomName] = useState(false)

  const name = user?.firstName ? `${user.firstName}${user?.lastName ? ' ' + user.lastName : ''}` : (user?.email ?? 'Étudiant');

  // fetch progression from the insights API
  React.useEffect(() => {
    let mounted = true
    const fetchProgress = async () => {
      if (!user?.id) return
      setLoadingProgress(true)
      try {
        const params = new URLSearchParams()
        params.set('clerkId', user.id)
        if (classroomId) params.set('classroomId', classroomId)
        const res = await fetch(`/api/mentor/insights?${params.toString()}`)
        if (!res.ok) throw new Error(`Status ${res.status}`)
        const data = await res.json()
        if (!mounted) return
        const pct = typeof data.completionPercent === 'number' ? Math.max(0, Math.min(100, Math.round(data.completionPercent))) : null
        setProgress(pct)
      } catch (err) {
        console.error('fetch progress error', err)
        if (mounted) setProgress(null)
      } finally {
        if (mounted) setLoadingProgress(false)
      }
    }
    fetchProgress()
    return () => { mounted = false }
  }, [user?.id, classroomId])

  // fetch classroom name for display
  React.useEffect(() => {
    let mounted = true
    const fetchName = async () => {
      if (!classroomId) return
      setLoadingClassroomName(true)
      try {
        const res = await fetch(`/api/virtual-classroom/${classroomId}`)
        if (!res.ok) throw new Error(`Status ${res.status}`)
        const data = await res.json()
        if (!mounted) return
        setClassroomName(typeof data.name === 'string' ? data.name : null)
      } catch (err) {
        console.error('fetch classroom name error', err)
        if (mounted) setClassroomName(null)
      } finally {
        if (mounted) setLoadingClassroomName(false)
      }
    }
    fetchName()
    return () => { mounted = false }
  }, [classroomId])

  return (
    <div>
      <div className="grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight">Mentor IA — Ton assistant de révision intelligent</h1>
          <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-2xl">Bonjour <span className="font-semibold text-primary">{name}</span> — le Mentor IA t'aide à progresser sur ScoolGui avec un plan personnalisé, des quiz ciblés et des explications pas-à-pas. Rapide, fiable et adapté à ton rythme.</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => setOpen(true)} className="inline-flex items-center gap-3 bg-primary text-white">Ouvrir le chat Mentor IA</Button>
            <a href="#how-it-works" className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm bg-white/90 border border-primary/10 text-primary">Découvrir comment il aide</a>
            <a href="#features" className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm bg-transparent border border-muted/10 text-muted-foreground">Voir les fonctionnalités</a>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatCard icon={<BookOpen className="w-5 h-5" />} title="Plan personnalisé" desc="Séances courtes & quiz" />
            <StatCard icon={<Clock className="w-5 h-5" />} title="Rythme adapté" desc="Sessions de 15–30 min" />
            <StatCard icon={<Zap className="w-5 h-5" />} title="Progrès visible" desc="Conseils actionnables" />
          </div>

          <div id="how-it-works" className="mt-10">
            <h3 className="text-lg font-semibold text-primary">Comment le Mentor IA t'aide</h3>
            <ol className="mt-3 space-y-3 text-sm text-muted-foreground list-decimal list-inside">
              <li><span className="font-medium">Analyse</span> — le Mentor identifie tes points faibles à partir de tes activités et quiz.</li>
              <li><span className="font-medium">Plan</span> — il propose un plan hebdo simple (sessions courtes, exercices ciblés).</li>
              <li><span className="font-medium">Pratique</span> — quizzes et exercices pour consolider, avec corrections étape par étape.</li>
              <li><span className="font-medium">Suivi</span> — suggestions et actions concrètes pour améliorer ta moyenne.</li>
            </ol>
          </div>

        </div>

        <div className="lg:col-span-5">
          <Card className="p-6 bg-gradient-to-br from-white/60 to-white/30 shadow-lg">
            <div className="flex flex-col items-start gap-4">
              <div className="w-full flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">Progression estimée</div>
                  <div className="text-2xl font-extrabold text-primary">{loadingProgress ? '—' : (progress !== null ? `${progress}%` : '—')}</div>
                </div>
                <div className="text-sm text-muted-foreground">Classe: <span className="font-medium text-primary">{loadingClassroomName ? '…' : (classroomName ?? (classroomId ? classroomId.slice(0,6) : '—'))}</span></div>
              </div>

              <div className="w-full bg-primary/5 rounded-full h-2 overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-primary to-secondary" style={{ width: `${progress ?? 0}%`, transition: 'width 400ms ease' }}></div>
              </div>

              <div className="w-full mt-4 text-sm text-muted-foreground">Demande au Mentor un plan personnalisé, des quiz ciblés ou une explication détaillée d'un concept.</div>

              <div className="w-full mt-4 flex gap-3">
                <Button onClick={() => setOpen(true)} className="flex-1 bg-primary text-white">Discuter maintenant</Button>
                <button className="px-3 py-2 rounded-md border border-primary/10 text-sm text-primary bg-white/90">Télécharger plan</button>
              </div>
            </div>
          </Card>

          <div id="features" className="mt-6 grid grid-cols-1 gap-3">
            <FeatureCard title="Quiz ciblés" desc="Petits tests pour consolider des notions précises."/>
            <FeatureCard title="Explications pas-à-pas" desc="Corrections détaillées et adaptées à ton niveau."/>
            <FeatureCard title="Plan de révision" desc="Plan hebdo simple, prêt à utiliser."/>
          </div>
        </div>
      </div>

      <MentorChatModal
        open={open}
        onOpenChange={setOpen}
        user={user ? { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email } : null}
        classId={classroomId}
      />
    </div>
  )
}

function StatCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }){
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-white/95 border border-primary/5">
      <div className="p-2 rounded-md bg-primary/10 text-primary">{icon}</div>
      <div>
        <div className="text-xs text-muted-foreground">{title}</div>
        <div className="text-sm font-semibold text-slate-900 dark:text-white">{desc}</div>
      </div>
    </div>
  )
}

function FeatureCard({ title, desc }: { title: string; desc: string }){
  return (
    <div className="p-4 rounded-lg bg-white/95 border border-primary/5 shadow-sm">
      <div className="text-sm font-semibold text-primary">{title}</div>
      <div className="mt-2 text-xs text-muted-foreground">{desc}</div>
    </div>
  )
}
