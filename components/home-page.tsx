'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowDown, ExternalLink, Facebook, Github, Linkedin, Mail } from 'lucide-react';
import Image, { StaticImageData } from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import Link from 'next/link';
import profilePic from '../assets/profile_pic.jpeg';
import backgroundImage from '../assets/forest_background.jpeg';
import pricing_1 from '../assets/project_images/cat_pricing/pricing_1.png';
import pricing_2 from '../assets/project_images/cat_pricing/pricing_2.png';
import roc from '../assets/project_images/cc_fraud/roc.png';
import table from '../assets/project_images/cc_fraud/table.png';
import confusion from '../assets/project_images/cc_fraud/confusion_matrix.png';
import mlPipelineArchitecture from '../assets/project_images/e2e_ml_pipeline/architecture.png';
import AST from '../assets/project_images/lang_detect/AST.png';
import metrics from '../assets/project_images/lang_detect/metrics.png';
import plots from '../assets/project_images/lang_detect/plots.png';
import spotParking from '../assets/project_images/spot-parking-architecture.png';
import kitchenfrontDiscover from '../assets/project_images/kitchenfront/discover.png';
import salonInventoryChat from '../assets/project_images/salon-inventory/chat.png';
import hearthAccount from '../assets/project_images/hearth/account.png';
import React from 'react';
import { ProjectMarkdownDialog } from '@/components/project-markdown-dialog';
import { CompaniesSection } from '@/components/companies-section';
import { PhotographySection, type PhotoCollections } from '@/components/photography-section';

interface Project {
  title: string;
  description: string;
  github_url?: string;
  live_url?: string;
  markdownPublicPath?: string;
  images?: StaticImageData[];
  pdf?: string;
  component?: React.FC;
  customComponent?: React.FC;
}

interface ProjectGroup {
  label: string;
  projects: Project[];
}

export default function HomePage({ photos }: { photos: PhotoCollections }) {
  const [markdownDialog, setMarkdownDialog] = React.useState<{
    title: string;
    url: string;
  } | null>(null);

  const projectGroups: ProjectGroup[] = [
    {
      label: 'Personal Projects',
      projects: [
        {
          title: 'Hearth',
          description:
            'Private family photo albums: no public profiles and no strangers. Only the people you invite can see your photos. On iOS, screenshots and saving are blocked so family members cannot post photos to the public internet without permission or put children into AI tools without consent.',
          live_url: 'https://hearth.braydendev.com/',
          images: [hearthAccount],
        },
        {
          title: 'Home Lab (Raspberry Pi 5)',
          description:
            'Raspberry Pi 5 home server running Dockerized self-hosted services and smart home bridges, reachable remotely over Tailscale and WireGuard with no public port forwards. It also hosts my Frigate NVR and the Salon Inventory Agent backend.',
          images: [],
        },
        {
          title: 'Home Camera Dashboard 2.0 (Frigate NVR)',
          description:
            'Local Frigate NVR on a Raspberry Pi 5: Pi Zero CSI, two Thingino Wyze Cam v3s, a Ring camera and a Nanit Pro baby monitor, one go2rtc pull each, motion clips on a USB SSD, Tailscale HTTPS for remote view and two-way talk. Forked go2rtc so the Ring OAuth flow re-runs automatically instead of needing a manual re-login every month.',
          images: [],
          markdownPublicPath: '/projects/home-camera-dashboard-2.md',
        },
        {
          title: 'Salon Inventory Agent',
          description:
            'Mastra-powered AI assistant for salon hair color inventory: natural-language stock updates, PostgreSQL-backed data, Open WebUI chat, hybrid Raspberry Pi and AWS deployment over WireGuard.',
          images: [salonInventoryChat],
          markdownPublicPath: '/projects/salon-inventory.md',
        },
        {
          title: 'KitchenFront (Startup MVP)',
          description:
            'Marketplace MVP for home-run kitchens: consumers discover vendors on a map and place orders; sellers manage menus, orders, and analytics. Next.js + Supabase Auth with consumer/seller roles.',
          images: [kitchenfrontDiscover],
          markdownPublicPath: '/projects/kitchenfront.md',
        },
        {
          title: 'Home Camera Dashboard',
          description:
            'Private camera dashboard with LiveKit WHIP streaming from a Pi Zero + Pi 5 bridge, plus YOLO11n cat detection on a gaming PC GPU that saves snapshots to Supabase. Full home LAN architecture.',
          images: [],
          markdownPublicPath: '/projects/home-camera-dashboard.md',
        },
      ],
    },
    {
      label: 'School-Related Projects',
      projects: [
        {
          title: 'ML Ops Spot Parking Final Project',
          description:
            'AWS ML Ops final project moving an a small-scale video inference system to AWS',
          images: [spotParking],
        },
        {
          title: 'End-to-End ML Pipeline',
          description:
            'AWS ML Ops midterm project using AWS Glue, S3, and Sagemaker for the EDA, feature engineering, model training, selection, and deployment, and API Gateway for the public endpoint.',
          images: [mlPipelineArchitecture],
        },
        {
          title: 'Credit Card Fraud detection model',
          description:
            'Machine Learning group final project using Kaggle dataset to predict credit card fraud. Used SMOTE, PCA, and XGBoost to achieve 99% accuracy.',
          github_url: 'https://github.com/brayway05/fraud-detection',
          images: [roc, confusion, table],
        },
        {
          title: 'Deep Learning Final Project',
          description: 'Language classification using deep learning techniques',
          github_url: 'https://github.com/brayway05/language-classification',
          images: [AST, metrics, plots],
        },
      ],
    },
    {
      label: 'Internship',
      projects: [
        {
          title: 'Category Pricing Tool @ Pattern',
          description:
            'Data warehouse analysis on US Amazon category price trends. Streamlit app to automate data query, run category pricing algorithm and download data for marketing team analysis and visualization.',
          images: [pricing_1, pricing_2],
        },
      ],
    },
  ];

  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative flex h-screen items-center justify-center">
        <div className="absolute inset-0 z-0">
          <Image src={backgroundImage} alt="Background" fill className="object-cover opacity-20" />
        </div>
        <div className="z-10 px-4 text-center">
          <h1 className="mb-6 text-6xl font-bold">Brayden Christensen</h1>
          <p className="mb-8 text-2xl text-muted-foreground">Software Engineer | AI Engineer</p>
          <div className="flex justify-center gap-4">
            <Link href="https://github.com/brayway05" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="icon">
                <Github className="h-5 w-5" />
              </Button>
            </Link>
            <Link
              href="https://www.linkedin.com/in/brayden-w-christensen/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="icon">
                <Linkedin className="h-5 w-5" />
              </Button>
            </Link>
            <Link
              href="https://www.facebook.com/profile.php?id=100010743316440"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="icon">
                <Facebook className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="mailto:brayway05@gmail.com">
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
            <Image src={profilePic} alt="Profile" fill className="rounded-2xl object-cover" />
          </div>
          <div>
            <p className="mb-6 text-lg text-muted-foreground">
              I love building things and having real-world impact. 
              Some of the topics that I'm most interested in are networking, machine learning, and computer vision.
              Here are some of my personal projects!
            </p>
            <Button asChild>
              <a href="/files/resume.pdf" target="_blank" rel="noopener noreferrer">
                Download CV
              </a>
            </Button>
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

      <CompaniesSection />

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
                  {group.projects.map((project, index) => (
                    <Card
                      key={`${group.label}-${index}`}
                      className="transform overflow-hidden shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
                    >
                      {!project.customComponent &&
                        !project.pdf &&
                        project.images &&
                        project.images.length > 0 && (
                          <Carousel className="w-full">
                            <CarouselContent>
                              {project.images.map((image, imageIndex) => (
                                <CarouselItem key={imageIndex}>
                                  <div
                                    className="relative aspect-video cursor-pointer"
                                    onClick={() => window.open(image.src, '_blank')}
                                  >
                                    <Image
                                      src={image}
                                      alt={`${project.title} - Image ${imageIndex + 1}`}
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
                        {project.customComponent && (
                          <div className="pb-8">
                            <project.customComponent />
                          </div>
                        )}
                        {project.pdf && (
                          <Link
                            href={project.pdf}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-lg font-semibold text-white"
                          >
                            View PDF
                          </Link>
                        )}
                        <h4 className="mb-4 text-2xl font-semibold">{project.title}</h4>
                        <div className="mb-4 flex flex-wrap gap-2">
                          {project.github_url && (
                            <Button
                              onClick={() => window.open(project.github_url, '_blank')}
                              rel="noopener noreferrer"
                              className="inline-flex items-center"
                            >
                              <Github className="mr-2 h-5 w-5" />
                              View on GitHub
                            </Button>
                          )}
                          {project.live_url && (
                            <Button
                              variant="outline"
                              onClick={() => window.open(project.live_url, '_blank', 'noopener,noreferrer')}
                              className="inline-flex items-center"
                            >
                              <ExternalLink className="mr-2 h-5 w-5" />
                              Visit Site
                            </Button>
                          )}
                          {project.markdownPublicPath && (
                            <Button
                              variant="secondary"
                              className="inline-flex items-center"
                              onClick={() =>
                                setMarkdownDialog({
                                  title: project.title,
                                  url: project.markdownPublicPath!,
                                })
                              }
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

      <PhotographySection photos={photos} />

      <ProjectMarkdownDialog
        open={markdownDialog !== null}
        onOpenChange={(open) => {
          if (!open) {
            setMarkdownDialog(null);
          }
        }}
        title={markdownDialog?.title ?? ''}
        markdownUrl={markdownDialog?.url ?? ''}
      />
    </main>
  );
}
