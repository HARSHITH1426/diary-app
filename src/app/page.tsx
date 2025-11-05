'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Feather,
  Lock,
  BrainCircuit,
  Image as ImageIcon,
  BarChart3,
  History,
  ArrowRight
} from 'lucide-react';
import Image from 'next/image';

function LandingNav() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold font-headline"
        >
          <Feather className="h-6 w-6 text-primary" />
          Core Diary
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          <Link href="#features" className="text-sm font-medium hover:text-primary transition-colors">
            Features
          </Link>
          <Link href="#about" className="text-sm font-medium hover:text-primary transition-colors">
            About
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/login" passHref>
            <Button variant="ghost">Login</Button>
          </Link>
          <Link href="/signup" passHref>
            <Button>
              Sign Up
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function LandingPage() {
  const features = [
    {
      icon: Lock,
      title: 'Secure & Private',
      description: 'Your entries are for your eyes only, with secure Firebase authentication.',
    },
    {
      icon: BrainCircuit,
      title: 'AI Writing Assistant',
      description: 'Never face a blank page again. Get personalized writing prompts to spark your creativity.',
    },
    {
      icon: ImageIcon,
      title: 'AI-Generated Images',
      description: 'Bring your entries to life by generating a unique, artistic image based on your title.',
    },
    {
      icon: BarChart3,
      title: 'Personal Statistics',
      description: 'Gain insights into your journaling habits with mood tracking and streak counters.',
    },
    {
      icon: History,
      title: '"On This Day" Flashbacks',
      description: 'Rediscover your memories with a special look back at entries from the same day in past years.',
    },
     {
      icon: Feather,
      title: 'Clean & Simple Editor',
      description: 'A beautiful, distraction-free interface for capturing your thoughts and experiences effortlessly.',
    },
  ];

  return (
    <div className="bg-background text-foreground">
      <LandingNav />

      {/* Hero Section */}
      <main className="mt-16">
        <section className="container mx-auto px-4 py-20 sm:py-32 text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
            <div className="relative flex items-center justify-center h-full w-full bg-primary/10 rounded-full">
              <Feather className="h-10 w-10 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold font-headline mb-4 tracking-tight">
            Your Personal Space to Reflect & Grow
          </h1>
          <p className="text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground mb-8">
            Core Diary is a modern, private digital journal that helps you capture your life's moments, with AI-powered tools to inspire and guide you.
          </p>
          <div className="flex justify-center items-center gap-4">
            <Link href="/signup" passHref>
              <Button size="lg" className="font-semibold">
                Get Started for Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
          <div className="mt-16 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-64 bg-primary/5 rounded-full blur-3xl -z-10" />
            <Image
              src="https://picsum.photos/seed/diary-showcase/1200/675"
              alt="Core Diary application screenshot"
              width={1200}
              height={675}
              className="rounded-lg shadow-2xl border border-border/10"
              data-ai-hint="app screenshot"
            />
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 sm:py-24 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto">
                <h2 className="text-3xl md:text-4xl font-bold font-headline mb-4">
                    A Journal That Does More
                </h2>
                <p className="text-muted-foreground mb-12">
                    Core Diary is packed with features designed to make journaling a rewarding and insightful habit.
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div key={index} className="bg-background p-6 rounded-lg border border-border/20 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-primary/10 text-primary mb-4">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold font-headline mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works Section */}
        <section id="about" className="py-20 sm:py-24">
            <div className="container mx-auto px-4">
                <div className="text-center max-w-2xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold font-headline mb-4">
                        About This Project
                    </h2>
                    <p className="text-muted-foreground mb-12">
                       This application was built with a modern, full-stack JavaScript framework and ecosystem, leveraging the power of AI to create a unique journaling experience.
                    </p>
                </div>
                 <div className="max-w-4xl mx-auto bg-background/50 p-8 rounded-lg border border-dashed text-center">
                    <h3 className="font-headline text-2xl font-bold mb-4">Technology Stack</h3>
                    <p className="text-muted-foreground mb-8">
                        Next.js, Firebase, Tailwind CSS, ShadCN UI, and Google's Gemini models via Genkit.
                    </p>
                    <div className="flex justify-center">
                        <Link
                            href="https://github.com/HARSHITH1426/core-diary-app"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Button variant="outline">
                                View on GitHub
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>

        {/* Call to Action Section */}
        <section className="py-20 sm:py-24 bg-muted/50">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold font-headline mb-4">
              Start Your Journey Today
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
              Your personal space for reflection is just a click away. Create your free account and begin your story.
            </p>
            <Link href="/signup" passHref>
              <Button size="lg" className="font-semibold">
                Sign Up Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-background border-t">
        <div className="container mx-auto px-4 py-6 text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} Core Diary. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}
