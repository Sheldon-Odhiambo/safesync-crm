
# SafeSync Technologies

### Protect. Alert. Respond.

SafeSync Technologies is an emergency response and coordination platform designed to connect individuals, organizations, emergency responders, and service providers through a centralized digital system.

Our mission is to simplify emergency reporting, improve response coordination, and help save lives through technology.

---

## About SafeSync

SafeSync provides a digital platform that enables users and organizations to report emergencies and coordinate assistance efficiently.

The platform is designed to support emergency response services, including:

- Ambulance and medical emergency coordination.
- Fire emergency reporting and response.
- GPS-enabled emergency location sharing.
- Real-time emergency notifications.
- Organization and user management.
- Responder and dispatch coordination.

**Every Second Matters. Every Life Counts.**

---

## Core Features

- **Emergency Alerts:** Initiate emergency requests through the SafeSync platform.
- **GPS Location Tracking:** Share location information to support faster response coordination.
- **Emergency Management:** Manage and monitor emergency requests through centralized dashboards.
- **Role-Based Access Control:** Provide appropriate access for Super Administrators, Administrators, Responders, and other authorized users.
- **Organization Onboarding:** Enable organizations to register and manage their users.
- **Response Coordination:** Support communication between emergency management teams and responders.

---

## Technology Stack

The application is built using modern web technologies.

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Tailwind CSS | Styling |
| Firebase | Backend services and integrations |
| Google Gemini API | AI-powered functionality |
| Lucide React | Interface icons |
| Motion | UI animations |
| Express | Server-side functionality |

---

## Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

Ensure you have the following installed:

- Node.js (20.19+ or 22.12+)
- npm
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate into the project directory:

```bash
cd safesync.co.ke
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the required environment variables:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Add any additional Firebase or service credentials required by your local configuration.

**Security:** Never commit `.env.local`, API keys, private credentials, or service account files to GitHub.

### 4. Start the Development Server

```bash
npm run dev
```

The application will be available at:

http://localhost:3000

---

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Build production application |
| `npm run preview` | Preview production build |
| `npm run lint` | Run TypeScript checks |

---

## Project Structure


safesync.co.ke/
├── public/             # Static assets
├── src/
│   ├── assets/         # Images and resources
│   ├── components/     # Reusable UI components
│   ├── pages/          # Application pages
│   ├── contexts/       # Application contexts
│   ├── hooks/          # Custom React hooks
│   ├── services/       # API and service integrations
│   └── ...
├── .env.local          # Local environment variables
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

*Directory names may vary depending on the current implementation.*

---

## Deployment

SafeSync uses Vercel for production deployment.

Production deployment workflow:

1. Push approved changes to the production branch.
2. Vercel retrieves the latest source code from GitHub.
3. Dependencies are installed.
4. The production build is generated.
5. Successful builds are deployed to the configured domain.

Production website:

https://safesync.co.ke

---

## Development Guidelines

To maintain code quality and project stability:

- Work on dedicated feature branches when developing new functionality.
- Avoid committing directly to `main` unless changes are approved.
- Test changes locally before pushing.
- Run `npm run build` before submitting changes.
- Never expose API keys or confidential credentials.
- Keep dependencies updated and compatible.
- Review pull requests before merging into production.

---

## Security

Security and data protection are important considerations in the development of SafeSync.

All contributors should:

- Protect sensitive user and organizational information.
- Avoid exposing authentication credentials.
- Follow secure coding practices.
- Validate user inputs.
- Apply appropriate access controls.

---

## Project Information

**Organization:** SafeSync Technologies Ltd.

**Website:** https://safesync.co.ke

**Platform:** Emergency Response & Dispatch

**Industry:** Emergency Technology | Safety | Digital Solutions

---

## Our Commitment

At SafeSync Technologies, we believe that access to emergency assistance should be simple, reliable, and coordinated.

We are building technology that helps individuals and organizations respond when every second matters.

**SafeSync Technologies**

*Protect. Alert. Respond.*

*Every Second Matters. Every Life Counts.*