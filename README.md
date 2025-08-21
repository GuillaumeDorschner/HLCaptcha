<div style="display: flex; justify-content: center; align-items: center; width: 500px; margin: 0 auto;">
    <div style="padding: 20px; text-align: left;">
        <h1 style="font-size: 30px;">HLCaptcha</h1>
    </div>
    <div style="padding: 20px; text-align: right;">
        <img src="./docs/logo.png" alt="HLCaptcha Logo" style="height: 200px; width: 200px;">
    </div>
</div>

<!-- TODO: create the component publish to pnpm -->
<!-- TODO: integrate the main into the package -->
<!-- TODO; k8s -->
<!-- TODO; helm -->
<!-- TODO; testing -->
<!-- TODO; microservice compatible -->
<!-- TODO; switch ws port to path domain.com/ws-->
<!-- TODO: pass postgres for labelstudio https://labelstud.io/guide/storedata#PostgreSQL-database -->
<!-- TODO: add id annotator -->
<!-- TODO; nginx verify auth and if user is allow before giving task -->
<!-- TODO: improve the jobs with event base -->
<!-- TODO; language fr / en -->
<!-- TODO: unify the response status with code and body -->
<!-- TODO: unify the table mongo redis opensearch -->

HLCaptcha is a project designed to integrate a CAPTCHA-like labeling system into your site for your need this clearly inspired by reCAPTCHA. This project come from the need of data with annotation inside the ministary. Users complete annotation tasks via Label Studio, displayed in a pop-up. This system is designed to be user-friendly to install and use (see installation)[##Installation], for developers see the [Technical Design System](./docs/Technical%20Design%20System.md). The sytem aggregates annotations to compute ground truth values based on ODD consensus base on crowdfunding.

## Demo

In this video, you can see the CAPTCHA tool in action. The video shows two scenarios:

- **First case – Correct answer:**  
  The user solves the Known CAPTCHA correctly → We present an Unknown Task for annotation.
- **Second case – Incorrect answer:**  
  The user fails the Known CAPTCHA → We loop back and present a new Known CAPTCHA before proceeding to annotation.

For more information, see the activity diagram [here](./docs/Technical%20Design%20System.md#Annotation-Activity-Diagram).

https://github.com/user-attachments/assets/f2d3dc9d-c906-4222-af7a-7c688d74a4a8

## Key Features

- **Seamless pop-up UI** using React & shadcn/ui
- **Label Studio integration** for rich annotation interfaces
- **Consensus-based ground truth** via ODD and overlap algorithms
- **Redis-powered task distribution** for low-latency assignment
- **Modular microservices**: frontend, MITM, jobs, consensus engine, Label Studio
- **Kubernetes-ready** with Helm charts and distroless Docker images
- **Extensible & open source** stack: Node TS, Express, Python, pnpm, Docker

## Getting Started

To use the captcha you need to setup the service, then install the npm package `@captcha/captcha` in your project.

To Deploy this system there are 2 approaches:

- [Docker Compose](###Docker-Compose), for local development
- [Kubernetes](###Kubernetes), for production

All the custom images are using [distroless images](https://github.com/GoogleContainerTools/distroless?tab=readme-ov-file#distroless-container-images) to reduce size and increase security.

### Docker-Compose

This approach is recommended for local development and testing, or even for small production deployments. The env are stored in a `.env` file, you can use the `.env.example` file as a template, all env variable are required unless specified otherwise.

#### Prerequisites

you will need the following tools installed on your machine:

- **Node.js** ≥ v23.11.x & **pnpm**
- **Python** ≥ 3.13.x & **pipenv** & **Pipfile**
- **Docker** & **Docker Compose**

basic simple launch:

```bash
docker compose up
```

If you want to dev on specific service, you will need to comment the services in the `compose.yml` file. and run it with separately (don't forget to source the `source .env` file before running the service).

```bash
git clone https://github.com/GuillaumeDorschner/captcha.git
cd captcha
cp .env.example .env # modify the env file with your config
docker compose up --build
```

### Kubernetes

<!-- # TODO: in the future dev on kubernetes to test kubernetes approche | Best way to develop is to use Kubernetes with Skaffold, allows you to deploy all the services in a local cluster with hot reload -->

Use Kubernetes for scalable, secure production deployments. All services are packaged in a Helm chart (`deployments/helm/captcha`) and rely on a dedicated namespace, ConfigMaps, and Secrets for configuration. Environment variables live in Kubernetes Secrets; use `.env.example` as your local template, then inject values via `kubectl create secret`.

#### Prerequisites

- **kubectl** (v1.24+)
- **Helm** (v3.8+)
- A running **cluster** (e.g. managed GKE/EKS/AKS, or local with Minikube / kind)
- **Docker** for building and pushing images
- (Optional) **cert-manager** for TLS certificates
- (Optional) **Ingress controller** (NGINX, Traefik, etc.)

The process is trivial you will deploy a helm chart with the following command:

<!-- TODO: do the helmm getting started -->

```bash
helm install captcha ./deployments/helm/captcha \
  --namespace captcha-system

# verify the installation
kubectl get pods -n captcha-system
```

:::info
For a production deployment, you should use argoCD to follow the GitOps approach. Check the [argoCD documentation](https://argo-cd.readthedocs.io/en/stable/) for more information.
:::

### Integraion inside you project/website

The captcha composnent is a React component that can be used in your project. But don't forget to set env so the captcha can communicate with the services.

You will need to install the npm package `@captcha/captcha` in your project.

```bash
npm install @captcha/captcha
```

Samll example of usage:

```tsx
import { Captcha } from '@captcha/captcha';

export default function MyPage() {
  return <Captcha title="Verify you’re human" description="Complete this quick task to proceed" />;
}
```

For more information see the [frontend README](./frontend/README.md) & the [code here](./frontend/src/components/ui/captcha.tsx).

### Final step

#### Domain

For the captha and service to work you need to set the domain in the env file. The domain should be the same as the one used in the frontend. You can use a local domain like `captcha.local` or a public domain like `yourdomain.com`. For local development you can modify the `/etc/hosts` file to point the domain like this:

```host
<ip cluster/nginx> yourdomain.com
<ip cluster/nginx> engine.example.com
<ip cluster/nginx> labelstudio.example.com

127.0.0.1 localhost
255.255.255.255 broadcasthost
::1 localhost
```

#### MinIO

> [!NOTE]
> if you have any problems i refer you to the [doc](https://labelstud.io/guide/storage.html#Troubleshooting)
> It's also recommended to use separate buckets for each project to avoid data conflicts.

1. create 1 or more projects in Label Studio so the jobs will pick the project

   1. if the data will be store via minio
   2. create a host in minio in the `/etc/hosts` file:
      ```hosts
      127.0.0.1 minio
      ```

2. create a bucket in minio in public
3. create an access key
4. connect the bucket to Label Studio
5. see the config ![Label Studio MinIO config](./docs/label_studio_minio_config.png)
6. sync ls to minio
7. Run Jobs to sync mongo & redis
8. Open the frontend to test the captcha

## Finished 🎉

Open [http://yourdomain.com/page-captcha](http://yourdomain.com/page-captcha) with your browser to see the result.

## Development

If you want to develop on the project, the services you dev need to be commented in the `docker-compose.yml` file.

```bash
docker compose up --build
```

install the dependencies:

```bash
pnpm install
# or
pip install -r requirements.txt
```

Then you can run the service you want to dev on. For example, to run the frontend:

```bash
source .env # load the env file
pnpm run dev --filter frontend
```

## Further Reading

- [Technical Design System](./docs/Technical%20Design%20System.md)
- [Troubleshooting Guide](./docs/TROUBLESHOOTING.md)
- [Frontend README](./frontend/README.md)
- [MITM README](./backend/mitm_server/README.md)
- [Jobs README](./backend/jobs/README.md)
- [Consensus Engine README](./backend/consensus_engine/README.md)
- [Jupyter README](./dev/jupyter/README.md)
- [Label Studio README](./backend/label_studio/README.md)
- [Deployments README](./deployments/README.md)
- [Shared README](./shared/README.md)
- [Jupyter Notebook](./dev/jupyter/README.md)

## Makefile

The `Makefile` provides two practical options for streamlined development across all services:

- **test**: Run tests for all services to ensure functionality and stability.
- **build**: Build all services for quick development and deployment.

These commands are designed to simplify and accelerate your development workflow.

## Name

HLCaptcha: Human Labor Captcha
Annotate to prove you exist. Descartes approved.

## Troubleshooting

See the [troubleshooting section](./docs/TROUBLESHOOTING.md) for common issues and solutions.

## Contributing

We welcome your contributions!

1. Fork the repo
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Commit with clear messages (`git commit -m "feat: add X"`)
4. Push and open a Pull Request

Please follow our [Code of Conduct](CODE_OF_CONDUCT.md) and link relevant ADRs in your PR.

As usual ! Then wait for the review of your PR, and we will merge it if everything is good.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
