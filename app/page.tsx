import { Show, SignInButton, SignUpButton } from '@clerk/nextjs'
import {
  ArrowRightIcon,
  BarChart3Icon,
  LinkIcon,
  MousePointerClickIcon,
  ShieldCheckIcon,
  ZapIcon,
} from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

const features = [
  {
    icon: ZapIcon,
    title: 'Instant short links',
    description:
      'Paste any long URL and get a clean, shareable link in a single click.',
  },
  {
    icon: BarChart3Icon,
    title: 'Click analytics',
    description:
      'See how often each link is used so you know what is working.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Private by default',
    description:
      'Your links live in your own account. Only you can view and manage them.',
  },
]

const steps = [
  {
    icon: LinkIcon,
    title: 'Paste your URL',
    description: 'Drop in the long link you want to share.',
  },
  {
    icon: ZapIcon,
    title: 'Get a short link',
    description: 'We generate a compact link that is ready to copy.',
  },
  {
    icon: MousePointerClickIcon,
    title: 'Track the clicks',
    description: 'Watch the visits roll in from your dashboard.',
  },
]

function GetStartedActions() {
  return (
    <Suspense>
      <Show when="signed-out">
        <SignUpButton mode="modal">
          <Button size="lg">
            Get started for free
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </SignUpButton>
        <SignInButton mode="modal">
          <Button size="lg" variant="outline">
            Sign In
          </Button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <Button size="lg" render={<Link href="/dashboard" />} nativeButton={false}>
          Go to dashboard
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </Show>
    </Suspense>
  )
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center gap-16 px-4 py-16 sm:px-6 sm:py-24">
      <section className="flex max-w-3xl flex-col items-center gap-6 text-center">
        <Badge variant="secondary">Free link shortener</Badge>
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">
          Short links, big insights
        </h1>
        <p className="max-w-xl text-lg text-balance text-muted-foreground">
          Turn long, messy URLs into short links that are easy to share, then
          track every click from one simple dashboard.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <GetStartedActions />
        </div>
      </section>

      <Separator className="max-w-5xl" />

      <section className="flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-col gap-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Everything you need to share smarter
          </h2>
          <p className="text-muted-foreground">
            Simple tools that make every link work harder.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <feature.icon />
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-col gap-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            How it works
          </h2>
          <p className="text-muted-foreground">
            From long URL to shareable link in three steps.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <Card key={step.title}>
              <CardHeader>
                <Badge variant="outline">Step {index + 1}</Badge>
                <CardTitle>{step.title}</CardTitle>
                <CardDescription>{step.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <step.icon />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="w-full max-w-5xl">
        <Card>
          <CardHeader className="items-center text-center">
            <CardTitle className="text-2xl">Ready to shorten your first link?</CardTitle>
            <CardDescription>
              Create a free account and start sharing in seconds.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center gap-3">
            <GetStartedActions />
          </CardFooter>
        </Card>
      </section>
    </main>
  )
}
