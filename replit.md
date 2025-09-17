# Overview

ENEM EXPRESS is a mobile-first Progressive Web Application (PWA) designed as a micro-SaaS platform for ENEM (Brazilian National High School Exam) preparation. The application offers two subscription tiers (Enem Basic and Enem Pro) with an intelligent study system that includes automated daily study plans, PDF-based educational content, and AI-powered essay grading functionality.

The system operates on a webhook-driven sales model through Hotmart, where user accounts are created and activated automatically upon purchase rather than through internal checkout. The application emphasizes mobile-first design with a tab-based navigation structure optimized for smartphone usage.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application is built using React with TypeScript in a full-stack configuration, utilizing Vite as the build tool and development server. The frontend follows a mobile-first design approach with PWA capabilities including service workers and app manifest. The UI is constructed using shadcn/ui components with Tailwind CSS for styling, maintaining design parity with the existing landing page through consistent typography, colors, and spacing.

Navigation is implemented through a bottom tab bar system with four main sections: Today (home dashboard), Library (content categories), Essay (AI grading), and Profile (user management). The routing system uses wouter for client-side navigation, optimized for the single-page application structure.

## Backend Architecture
The server architecture follows a REST API pattern built on Express.js with TypeScript. The application uses a full-stack approach where both client and server code coexist in the same repository with shared schema definitions. Database operations are handled through Drizzle ORM providing type-safe database interactions.

The server implements middleware for request logging, error handling, and serves both API endpoints and static assets. The development environment integrates Vite middleware for hot module replacement and development tooling.

## Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for schema management and migrations. The database schema includes user management with plan-based access control, content organization through categories and items, progress tracking, task management, and essay storage with JSON-based scoring data.

External file storage is implemented through CDN services (Supabase/Cloudflare/S3) for PDF content delivery, keeping the repository lightweight by storing only metadata while serving actual content from external sources on-demand.

## Authentication and Authorization
User authentication is implemented using Auth.js (formerly NextAuth.js) with credentials-based authentication and bcrypt for password hashing. The system includes plan-based authorization with server-side enforcement, preventing unauthorized access to premium features through HTTP 403 responses.

Session management utilizes PostgreSQL-backed session storage with configurable expiration. The authentication flow is designed around external purchase validation rather than traditional registration, with accounts created automatically via webhook integration.

## Study System Design
The core study functionality revolves around an automated daily plan generation system using a fixed JSON template for the "Trilha Express" (Express Track). The system calculates daily tasks based on subject weights, time allocations, and weekly patterns while maintaining proportional scaling without introducing unauthorized subjects or quantities.

Progress tracking is implemented through a task-based system where users complete reading assignments, essay writing, and review sessions. The system maintains state across sessions and provides visual progress indicators.

# External Dependencies

## AI Integration
Google Generative AI (Gemini) integration provides essay grading functionality with structured JSON responses. The AI system evaluates essays across five ENEM competencies, providing detailed feedback and scoring. Access to AI features is gated by subscription tier with Pro plan requirement for essay grading.

## Payment Processing
Hotmart webhook integration handles all payment processing and user account lifecycle management. The system validates webhook signatures and processes subscription events including approvals, refunds, and cancellations. No internal payment processing is implemented, with all sales occurring through the Hotmart platform.

## Database Services
Neon Database provides managed PostgreSQL hosting with connection pooling for scalability. The database configuration supports both development (local SQLite) and production (hosted PostgreSQL) environments through environment variable configuration.

## Content Delivery
External CDN services manage PDF storage and delivery, implementing lazy loading where content is only fetched when users access specific items. This approach maintains repository cleanliness while ensuring fast content delivery.

## Development Tools
The application integrates several Replit-specific development tools including runtime error overlays, cartographer for code mapping, and development banners. The build system uses esbuild for server-side bundling and Vite for client-side asset processing.

## UI Framework
The interface is built on Radix UI primitives through shadcn/ui components, providing accessible and customizable UI elements. Lucide React supplies iconography while React Hook Form handles form management with Zod for validation.