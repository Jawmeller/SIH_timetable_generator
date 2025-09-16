# EduSchedule Pro - Intelligent Class Scheduling System

## Overview

EduSchedule Pro is a web-based platform designed for higher education institutions to optimize class scheduling through AI-powered algorithms. The system addresses common scheduling challenges including limited infrastructure, faculty constraints, elective courses, and overlapping departmental requirements. It provides authorized personnel with tools to create optimized timetables, manage approval workflows, and generate comprehensive reports on resource utilization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Framework**: Radix UI primitives with shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod for validation and type safety

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the stack
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL storage
- **Authentication**: OpenID Connect integration with Replit Auth
- **API Design**: RESTful endpoints with consistent error handling

### Database Design
- **Primary Database**: PostgreSQL via Neon serverless
- **Schema Management**: Drizzle migrations for version control
- **Key Entities**: 
  - Users (roles: admin, coordinator, faculty)
  - Departments, Academic Years, Semesters
  - Classrooms, Faculty, Subjects, Batches
  - Scheduling Parameters, Schedules, Time Slots
  - Conflicts, Fixed Time Slots, Session storage

### Authentication & Authorization
- **SSO Integration**: Replit OpenID Connect for seamless authentication
- **Role-based Access**: Multi-level permissions (admin, coordinator, faculty)
- **Session Security**: HTTP-only cookies with secure flags and proper expiration
- **Request Validation**: Middleware for authenticated route protection

### Core Scheduling Engine
- **Algorithm**: Custom optimization service balancing multiple constraints
- **Parameters**: Configurable class durations, break times, working days, room types
- **Optimization Goals**: Room utilization, faculty workload balance, conflict minimization
- **Multiple Solutions**: Generates several optimized options for selection
- **Conflict Detection**: Real-time identification and resolution suggestions

### Data Flow Architecture
- **Client-Server Communication**: JSON APIs with TypeScript interfaces
- **Real-time Updates**: Optimistic updates with query invalidation
- **Error Handling**: Centralized error boundaries with user-friendly messages
- **Loading States**: Skeleton components and progress indicators

## External Dependencies

### Database Infrastructure
- **Neon PostgreSQL**: Serverless PostgreSQL for scalable data storage
- **Connection Pooling**: Efficient database connection management

### Authentication Services
- **Replit OIDC**: Identity provider integration for secure authentication
- **Session Storage**: PostgreSQL-backed session management

### Development Tools
- **Replit Platform**: Integrated development environment and deployment
- **Vite Plugins**: Development enhancements including error overlays and dev banners

### UI Component Libraries
- **Radix UI**: Accessible component primitives for complex interactions
- **Lucide Icons**: Comprehensive icon library for consistent visual language
- **Recharts**: Data visualization for reports and analytics

### Form & Validation
- **Zod**: Runtime type validation and schema definition
- **React Hook Form**: Performant form handling with minimal re-renders

### Development Dependencies
- **TypeScript**: Static type checking across the entire stack
- **ESBuild**: Fast bundling for production builds
- **PostCSS**: CSS processing pipeline with Tailwind integration