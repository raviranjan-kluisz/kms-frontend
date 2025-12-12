# Kluisz KMS Frontend

A modern React-based web interface for Kluisz Key Management System (KMS). Provides a user-friendly interface for managing encryption keys, performing cryptographic operations, and configuring key rotation policies.

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite 7** - Build tool and dev server
- **TanStack Query v5** - Server state management and caching
- **Zustand** - Client state management
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Router v7** - Routing

## Features

- 🔑 **Key Management**: Create, enable, disable, and schedule deletion of encryption keys
- 🔄 **Key Rotation**: Manual rotation and automatic rotation configuration
- 🔐 **Cryptographic Operations**: Encrypt and decrypt data using managed keys
- 🔧 **Base64 Converter**: Built-in encoder/decoder for data preparation
- 📊 **Key Listing**: Table view with filtering and sortable columns
- 🎨 **Modern UI**: Clean, responsive design with Kluisz branding

## Prerequisites

- Node.js 18+ and pnpm
- Docker (for containerization)
- Kubernetes cluster (for deployment)
- Kluisz KMS backend service running

## Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Development Server

```bash
pnpm dev
```

The app will be available at `http://localhost:5173`

### 3. Build for Production

```bash
pnpm build
```

## Docker Deployment

### Build Docker Image

```bash
docker build -t kms-frontend:latest .
```

### Load to Kubernetes Cluster

For Minikube:
```bash
minikube image load kms-frontend:latest
```

For Kind:
```bash
kind load docker-image kms-frontend:latest
```

### Deploy to Kubernetes

```bash
# Apply all manifests
kubectl apply -f k8s-dev/

# Check deployment status
kubectl get pods -l app=kms-frontend
kubectl logs -f deployment/kms-frontend

# Access the application
# NodePort: http://<node-ip>:30300
```

## Configuration

### Backend API URL

Update the backend URL in `k8s-dev/configmap.yaml`:

```yaml
location /api/key-management/ {
    proxy_pass http://YOUR_BACKEND_URL:PORT;
    # ...
}
```

### Authentication Token

For testing, the auth token is hardcoded in `src/services/api.ts`.
For production, integrate with your authentication system.

### Organization Unit (OU)

Default OU is configured in `src/config/api.config.ts`:

```typescript
export const DEFAULT_OU = 'your-ou-id';
```

## Project Structure

```
kms-frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Base UI components (Button, Card, etc.)
│   │   ├── features/       # Feature-specific components
│   │   └── shared/         # Shared layout components
│   ├── pages/              # Page components (routing)
│   ├── services/           # API services
│   ├── state/              # State management (Zustand stores & React Query hooks)
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   ├── config/             # Configuration files
│   └── styles/             # Global styles
├── k8s-dev/                # Kubernetes manifests for development
│   ├── configmap.yaml      # Nginx configuration
│   ├── deployment.yaml     # Deployment spec
│   └── service.yaml        # NodePort service
├── public/                 # Static assets
├── Dockerfile              # Multi-stage Docker build
├── nginx.conf              # Nginx configuration template
└── package.json            # Dependencies and scripts
```

## API Integration

The frontend integrates with Kluisz KMS backend API (gRPC-Gateway):

### Key Management Endpoints
- `GET /ou/{ou}/keys` - List all keys
- `POST /ou/{ou}/keys` - Create new key
- `GET /ou/{ou}/key/{key}` - Get key details
- `POST /ou/{ou}/key/{key}/enable` - Enable key
- `POST /ou/{ou}/key/{key}/disable` - Disable key
- `DELETE /ou/{ou}/key/{key}?pendingWindowInDays=N` - Schedule deletion (7-30 days)
- `POST /ou/{ou}/key/{key}/cancel-deletion` - Cancel scheduled deletion
- `POST /ou/{ou}/key/{key}/rotate` - Manually rotate key
- `POST /ou/{ou}/key/{key}/enable-rotation` - Enable automatic rotation
- `POST /ou/{ou}/key/{key}/disable-rotation` - Disable automatic rotation

### Cryptographic Operations
- `POST /ou/{ou}/key/{key}/encrypt` - Encrypt data
- `POST /ou/{ou}/key/{key}/decrypt` - Decrypt data

## Development

### Available Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm preview      # Preview production build
pnpm lint         # Run ESLint
```

### Code Style

- TypeScript for type safety
- Functional components with hooks
- Async/await for API calls
- React Query for server state
- Zustand for client state

## Kubernetes Manifests

### ConfigMap (nginx.conf)
- Serves the SPA
- Proxies API requests to backend
- Handles SPA routing

### Deployment
- Single replica for development
- Uses local Docker image
- Resource limits configured

### Service
- Type: NodePort
- Port: 30300
- For development/testing access

## Security Notes

⚠️ **Current Implementation:**
- Auth token is hardcoded for testing
- No SSL/TLS termination
- NodePort service (not for production)

🔒 **Production Requirements:**
- Integrate with actual authentication system (Keycloak)
- Use Ingress with TLS termination
- Use ClusterIP service behind Ingress
- Store secrets in Kubernetes Secrets
- Enable CORS properly
- Add rate limiting

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

Proprietary - Kluisz

## Support

For issues or questions, contact the Kluisz team.
# kms-frontend
