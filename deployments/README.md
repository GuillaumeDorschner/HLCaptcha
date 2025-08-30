# Deployments

This folder contains all deployment manifests and Helm charts required to deploy the **Captcha System** either via raw Kubernetes or using Helm.

You can deploy everything from the `captcha` namespace, including:

- Microservices: Frontend, MITM, Jobs, Consensus Engine
- Dependencies: Redis, MongoDB, MinIO, Label Studio, Postgres

## Deployment Options

- [Helm (recommended)](#helm)
- [Raw Kubernetes Manifests](#raw-kubernetes-manifests)

## Structure

```
deployments/
├── captcha-chart        # Helm chart for the Captcha System
│   ├── Chart.yaml
│   ├── charts
│   ├── templates
│   │   ├── _helpers.tpl
│   │   ├── deployment.yaml
│   │   ├── hpa.yaml
│   │   ├── ingress.yaml
│   │   ├── NOTES.txt
│   │   ├── service.yaml
│   │   ├── serviceaccount.yaml
│   │   └── tests
│   │       └── test-connection.yaml
│   ├── values-dev.yaml
│   └── values-prod.yaml
└── deploy.yaml     # Raw Kubernetes manifests for quick deployment
```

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

### Requirements

- Kubernetes cluster
- `kubectl` ≥ v1.24

#### Kubernetes Manifests

These are useful for Lightweight dev deployments and debugging the following commands are for deploy:

<!-- TODO: create the classic manifest -->

```bash
kubectl apply -f https://raw.githubusercontent.com/GuillaumeDorschner/captcha/refs/heads/main/deployments/deploy.yaml
```

> [!NOTE]
> I didn't include the frontend in the raw manifests as it is a separate React app and should be deployed and managed by your self.

Verify the deployment:

```bash
kubectl get all -n captcha
kubectl get pvc -n captcha-system
```

#### Helm deployment

configure the values in `./captcha-chart/values.yaml`

```bash
helm install captcha ./captcha-chart --namespace captcha-system
```

> [!NOTE]
> I didn't include the frontend in the raw manifests as it is a separate React app and should be deployed and managed by your self.

## Security Tips

- Always use secrets for passwords and tokens.
- Use `readOnlyRootFilesystem: true` when possible.
- Restrict ingress access with `ipWhitelist` or authentication if needed.

## License

See the [LICENSE](../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
