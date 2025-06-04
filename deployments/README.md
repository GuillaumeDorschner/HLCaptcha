# Deployments

This folder contains all deployment manifests and Helm charts required to deploy the **Captcha System** either via raw Kubernetes manifests or using Helm.

You can deploy everything from the `captcha-system` namespace, including:

- Microservices: Frontend, MITM, Jobs, Consensus Engine
- Dependencies: Redis, MongoDB, MinIO, Label Studio, Postgres

## Structure

```

deployments/
├── helm/               # Helm chart for full system deployment
│   └── captcha/        # Main
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/
└── manifests/          # Raw Kubernetes YAML files (debugging & minimal setup)
    ├── redis.yaml
    ├── label-studio.yaml
    ├── jobs.yaml
    ├── postgres.yaml
    ├── minio.yaml
    └── namespace.yaml
```

## Deployment Options

- [Helm (recommended)](#helm)
- [Raw Kubernetes Manifests](#raw-kubernetes-manifests)

### Helm

Use the Helm chart to deploy everything under a dedicated namespace.

#### Requirements

- Kubernetes cluster
- `kubectl` ≥ v1.24
- `helm` ≥ v3.8

#### Deploy with Helm

```bash
helm install captcha ./helm/captcha --namespace captcha-system
kubectl get all -n captcha-system
```

#### Customize your deployment

Edit `helm/captcha/values.yaml` to configure:

- Environment variables
- Resource limits
- Replicas / HPA
- Ingress domain and TLS

#### Enable Ingress

```yaml
# values.yaml
ingress:
  enabled: true
  className: 'nginx'
  hosts:
    - host: captcha.example.com
      paths:
        - path: /
          pathType: Prefix
```

> Make sure your DNS and ingress controller are properly configured !!!!

### Raw Kubernetes Manifests

#### Requirements

- Kubernetes cluster
- `kubectl` ≥ v1.24

These are useful for Lightweight dev deployments and debugging the following commands are for deploy:

```bash
kubectl apply -f manifests/namespace.yaml
kubectl apply -f manifests/redis.yaml
kubectl apply -f manifests/postgres.yaml
kubectl apply -f manifests/label-studio.yaml
kubectl apply -f manifests/mitm.yaml
kubectl apply -f manifests/minio.yaml
kubectl apply -f manifests/jobs.yaml
```

I didn't include the frontend in the raw manifests as it is a separate React app and should be deployed and managed by your self.

## Security Tips

- Always use secrets for passwords and tokens.
- Use `readOnlyRootFilesystem: true` when possible.
- Restrict ingress access with `ipWhitelist` or authentication if needed.

## License

See the [LICENSE](../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
