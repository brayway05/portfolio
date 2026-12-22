'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowDown, ExternalLink, Facebook, Github, Linkedin, Mail } from 'lucide-react';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import Link from 'next/link';
import backgroundImage from '../assets/forest_background.jpeg';
import React from 'react';
import { ProjectMarkdownDialog } from '@/components/project-markdown-dialog';
import { CompaniesSection } from '@/components/companies-section';
import { PhotographySection } from '@/components/photography-section';
import type { Project, SiteContent } from '@/lib/sanity';

// The Sanity dataset is public, so these contact links stay in code.
const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=100010743316440';
const EMAIL_URL = 'mailto:brayway05@gmail.com';

const PROJECT_GROUPS = [
  { category: 'personal', label: 'Personal Projects' },
  { category: 'school', label: 'School-Related Projects' },
  { category: 'internship', label: 'Internship' },
];

export default function HomePage({ content }: { content: SiteContent }) {
  const [openProject, setOpenProject] = React.useState<Project | null>(null);

  const socialUrl = (platform: string) =>
    content.socialLinks.find((link) => link.platform === platform)?.url;
  const githubUrl = socialUrl('github');
  const linkedinUrl = socialUrl('linkedin');

  const projectGroups = PROJECT_GROUPS.map(({ category, label }) => ({
    label,
    projects: content.projects.filter((project) => project.category === category),
  })).filter((group) => group.projects.length > 0);

  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative flex h-screen items-center justify-center">
        <div className="absolute inset-0 z-0">
          <Image src={backgroundImage} alt="Background" fill className="object-cover opacity-20" />
        </div>
        <div className="z-10 px-4 text-center">
          <h1 className="mb-6 text-6xl font-bold">{content.name}</h1>
          <p className="mb-8 text-2xl text-muted-foreground">{content.tagline}</p>
          <div className="flex justify-center gap-4">
            {githubUrl && (
              <Link href={githubUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="icon">
                  <Github className="h-5 w-5" />
                </Button>
              </Link>
            )}
            {linkedinUrl && (
              <Link href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="icon">
                  <Linkedin className="h-5 w-5" />
                </Button>
              </Link>
            )}
            <Link href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="icon">
                <Facebook className="h-5 w-5" />
              </Button>
            </Link>
            <Link href={EMAIL_URL}>
              <Button variant="outline" size="icon">
                <Mail className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6 lg:px-8">
        <h2 className="mb-12 text-center text-4xl font-bold">About Me</h2>
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div className="relative aspect-square">
            {content.profilePhoto && (
              <Image
                src={content.profilePhoto.src}
                alt={content.profilePhoto.alt}
                fill
                className="rounded-2xl object-cover"
              />
            )}
          </div>
          <div>
            <p className="mb-6 whitespace-pre-line text-lg text-muted-foreground">{content.bio}</p>
            {content.resumeUrl && (
              <Button asChild>
                <a href={content.resumeUrl} target="_blank" rel="noopener noreferrer">
                  Download CV
                </a>
              </Button>
            )}
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 font-medium underline underline-offset-4 hover:text-muted-foreground"
              >
                Jump to Projects
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#photography"
                className="inline-flex items-center gap-2 font-medium underline underline-offset-4 hover:text-muted-foreground"
              >
                Jump to Photography
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <CompaniesSection companies={content.companies} />

      {/* Projects Section */}
      <section id="projects" className="relative py-20">
        <div className="absolute inset-0 z-0 bg-black bg-[linear-gradient(rgba(75,75,75,0.3)_1px,transparent_1px),linear-gradient(to_right,rgba(75,75,75,0.3)_1px,transparent_1px)] bg-[size:20px_20px]" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold text-white">My Projects</h2>
          </div>

          <div className="flex flex-col gap-16">
            {projectGroups.map((group) => (
              <div key={group.label}>
                <h3 className="mb-8 text-2xl font-semibold tracking-tight text-white md:text-3xl">
                  {group.label}
                </h3>
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {group.projects.map((project) => (
                    <Card
                      key={project.id}
                      className="transform overflow-hidden shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
                    >
                      {project.images.length > 0 && (
                        <Carousel className="w-full">
                          <CarouselContent>
                            {project.images.map((image) => (
                              <CarouselItem key={image.key}>
                                <div
                                  className="relative aspect-video cursor-pointer"
                                  onClick={() => window.open(image.fullSrc, '_blank')}
                                >
                                  <Image
                                    src={image.src}
                                    alt={image.alt}
                                    fill
                                    className="object-contain"
                                  />
                                </div>
                              </CarouselItem>
                            ))}
                          </CarouselContent>
                          {project.images.length > 1 && (
                            <>
                              <CarouselPrevious className="left-2" />
                              <CarouselNext className="right-2" />
                            </>
                          )}
                        </Carousel>
                      )}
                      <CardContent className="p-8">
                        <h4 className="mb-4 text-2xl font-semibold">{project.title}</h4>
                        <div className="mb-4 flex flex-wrap gap-2">
                          {project.githubUrl && (
                            <Button
                              onClick={() => window.open(project.githubUrl!, '_blank')}
                              rel="noopener noreferrer"
                              className="inline-flex items-center"
                            >
                              <Github className="mr-2 h-5 w-5" />
                              View on GitHub
                            </Button>
                          )}
                          {project.liveUrl && (
                            <Button
                              variant="outline"
                              onClick={() =>
                                window.open(project.liveUrl!, '_blank', 'noopener,noreferrer')
                              }
                              className="inline-flex items-center"
                            >
                              <ExternalLink className="mr-2 h-5 w-5" />
                              Visit Site
                            </Button>
                          )}
                          {project.writeUp && (
                            <Button
                              variant="secondary"
                              className="inline-flex items-center"
                              onClick={() => setOpenProject(project)}
                            >
                              Read More
                            </Button>
                          )}
                        </div>
                        <p className="text-lg text-muted-foreground">{project.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PhotographySection photos={content.photos} youtubeUrl={socialUrl('youtube')} />

      <ProjectMarkdownDialog
        open={openProject !== null}
        onOpenChange={(open) => {
          if (!open) {
            setOpenProject(null);
          }
        }}
        title={openProject?.title ?? ''}
        markdown={openProject?.writeUp ?? ''}
      />
    </main>
  );
}
