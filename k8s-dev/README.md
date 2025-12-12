# KMS Frontend - Kubernetes Deployment (Dev)

This directory contains Kubernetes manifests for deploying the KMS Frontend manually.

## Prerequisites

1. Docker installed
2. Kubernetes cluster running
3. kubectl configured
4. KMS backend service running (named `key-management` on port 8080)

## Step 1: Build Docker Image

From the `/Users/raviranjan/kms-frontend` directory:

```bash
cd /Users/raviranjan/kms-frontend

# Build the Docker image
docker build -t kms-frontend:latest .

# If using Minikube, load the image into Minikube
minikube image load kms-frontend:latest

# If using kind, load the image into kind
kind load docker-image kms-frontend:latest

# If using a remote registry, tag and push
docker tag kms-frontend:latest your-registry/kms-frontend:latest
docker push your-registry/kms-frontend:latest
# Then update the image in deployment.yaml
```

## Step 2: Update Configuration

### Update Backend Service URL (if needed)

Edit `deployment.yaml` and update the `VITE_API_BASE_URL` environment variable:

```yaml
env:
- name: VITE_API_BASE_URL
  value: "http://key-management:8080/v1"  # Update service name/port if different
```

### Update Image (if using remote registry)

Edit `deployment.yaml` and update the image:

```yaml
image: your-registry/kms-frontend:latest  # Update if using remote registry
```

### Change NodePort (optional)

Edit `service.yaml` to change the NodePort:

```yaml
nodePort: 30300  # Change to any port between 30000-32767
```

## Step 3: Deploy to Kubernetes

Deploy all manifests:

```bash
cd /Users/raviranjan/kms-frontend/k8s-dev

# Deploy ConfigMap
kubectl apply -f configmap.yaml

# Deploy the application
kubectl apply -f deployment.yaml

# Deploy the service
kubectl apply -f service.yaml

# Or apply all at once
kubectl apply -f .
```

## Step 4: Verify Deployment

```bash
# Check if pod is running
kubectl get pods -l app=kms-frontend

# Check pod logs
kubectl logs -f deployment/kms-frontend

# Check service
kubectl get svc kms-frontend

# Describe pod for more details
kubectl describe pod -l app=kms-frontend
```

## Step 5: Access the Application

### Using NodePort

```bash
# Get the node IP
kubectl get nodes -o wide

# Access the app at:
# http://<node-ip>:30300

# If using Minikube
minikube service kms-frontend --url

# If using kind on localhost
# Access at http://localhost:30300
```

### Port Forward (Alternative)

```bash
kubectl port-forward svc/kms-frontend 8080:80

# Access at http://localhost:8080
```

## Troubleshooting

### Pod not starting

```bash
# Check pod status
kubectl get pods -l app=kms-frontend

# Check pod events
kubectl describe pod -l app=kms-frontend

# Check logs
kubectl logs -l app=kms-frontend
```

### Image pull errors

```bash
# If using local image with Minikube
minikube image load kms-frontend:latest

# If using local image with kind
kind load docker-image kms-frontend:latest

# Verify image is loaded (Minikube)
minikube image ls | grep kms-frontend
```

### Backend connection issues

```bash
# Verify backend service exists
kubectl get svc key-management

# Check if backend is in different namespace
kubectl get svc -A | grep key-management

# If in different namespace, update deployment.yaml:
# value: "http://key-management.<namespace>:8080/v1"
```

### Health check failing

```bash
# Check nginx logs
kubectl logs -l app=kms-frontend

# Exec into pod
kubectl exec -it deployment/kms-frontend -- sh

# Test health endpoint
wget -O- http://localhost/health
```

## Update Deployment

After making changes to the code:

```bash
# Rebuild image
cd /Users/raviranjan/kms-frontend
docker build -t kms-frontend:latest .

# Reload image (if using Minikube/kind)
minikube image load kms-frontend:latest
# OR
kind load docker-image kms-frontend:latest

# Restart deployment
kubectl rollout restart deployment/kms-frontend

# Watch rollout status
kubectl rollout status deployment/kms-frontend
```

## Cleanup

Remove all resources:

```bash
kubectl delete -f service.yaml
kubectl delete -f deployment.yaml
kubectl delete -f configmap.yaml

# Or delete all at once
kubectl delete -f .
```

## Common Commands

```bash
# View logs
kubectl logs -f deployment/kms-frontend

# Get pod shell
kubectl exec -it deployment/kms-frontend -- sh

# Check resource usage
kubectl top pod -l app=kms-frontend

# Scale replicas
kubectl scale deployment/kms-frontend --replicas=2

# Edit deployment
kubectl edit deployment kms-frontend
```

## Configuration Reference

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | KMS backend API URL | `http://key-management:8080/v1` |
| `VITE_APP_NAME` | Application name | `Kluisz KMS` |
| `VITE_APP_VERSION` | Application version | `1.0.0` |

### Ports

- **Container Port**: 80 (nginx)
- **Service Port**: 80
- **NodePort**: 30300 (configurable)

### Resources

- **CPU Request**: 100m
- **CPU Limit**: 200m
- **Memory Request**: 128Mi
- **Memory Limit**: 256Mi

---

**Note**: Make sure the KMS backend service (`key-management`) is running before deploying the frontend.
