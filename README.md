# DefCAPTCHA

The Captcha Labeling System is a project designed to integrate a CAPTCHA-like labeling system inspired by reCAPTCHA. Users complete annotation tasks via Label Studio, displayed in a pop-up iframe with a clean UI. The backend utilizes Label Studio and Redis for task distribution, and it aggregates annotations to compute ground truth values based on ODD consensus base on crowdfunding.

## Getting Started

## Dev

To dev on the project, there are 2 approaches:

- launch script Docker Compose and pnpm run dev
- Kubernetes with Skaffold
- launch all services a la mano

All the images are using distroless images to reduce size and increase security. [See there for more info](https://github.com/GoogleContainerTools/distroless).

### Kubernetes

Best way to develop is to use Kubernetes with Skaffold, allows you to deploy all the services in a local cluster with hot reload

prequisite:

- Docker & Docker Compose
- Kubernetes
- Skaffold
- pnpm
- Minikube or kind
- kubectl

### Launch & Tmux

prequisite:

- Docker & Docker Compose
- pnpm
- Tmux

Use the following command to launch all services.

```bash
sudo ./sript/lunch.sh
```

Open [http://localhost:3001](http://localhost:3001) with your browser to see the result.

### Launch like this

basic simple launch:

```bash
cd backend/label_studio && docker compose up -d
cd database/redis && docker compose up -d
cd database/mongoDB && docker compose up -d
cd backend/consensus_engine/src && python main.py
cd backend/mitm_server && pnpm run dev
cd frontend && pnpm run dev
```

## Contributing

We welcome contributions to the Captcha Labeling System project! If you're interested in contributing, please follow these steps:

1. Fork the repository.
2. Create a new branch for your feature or bug fix.
3. Make your changes and commit them with clear messages.
4. Push your changes to your forked repository.
5. Create a pull request to the main repository, describing your changes and why they should be merged.

As usual ! Then wait for the review of your PR, and we will merge it if everything is good.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Tech documentation

all the tech documentation is in there [docs](docs/README.md)
