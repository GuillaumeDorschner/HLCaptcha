# CAPTCHA

<!-- TODO: pass postgres for labelstudio https://labelstud.io/guide/storedata#PostgreSQL-database -->

The Captcha Labeling System is a project designed to integrate a CAPTCHA-like labeling system inspired by reCAPTCHA. Users complete annotation tasks via Label Studio, displayed in a pop-up. This system is designed to be user-friendly to install and use (see installation)[##Installation], for developers see the [Technical Design System](./docs/Technical%20Design%20System.md). The sytem aggregates annotations to compute ground truth values based on ODD consensus base on crowdfunding.

## Demo

## Getting Started

To Deploy this system there are 2 approaches:

- [Docker Compose](###Docker-Compose)
- [Kubernetes](###Kubernetes)

All the cukstom images are using distroless images to reduce size and increase security. [See there for more info](https://github.com/GoogleContainerTools/distroless).

### Docker-Compose

basic simple launch:

```bash
docker compose up
```

If you want to dev on specific service, you will need to comment the other services in the `compose.yml` file. and run it with separately.

Open [http://localhost:3001](http://localhost:3001) with your browser to see the result.

### Kubernetes

Best way to develop is to use Kubernetes with Skaffold, allows you to deploy all the services in a local cluster with hot reload

prequisite:

- Docker & Docker Compose
- pnpm
- Minikube or kind
- kubectl
- Helm

The process is trivial you will deploy a helm chart with the following command:

```bash
helm install captcha ./helm/captcha --set image.tag=latest
```

Open [http://localhost:3001](http://localhost:3001) with your browser to see the result.

## Integraion inside you project/website

## Other / info / troubleshooting

to finish the captchat you still need the following:

1. create 1 or more projects in Label Studio
   1. if the data will be store via minio
   2. create a host in minio in the `/etc/hosts` file:
   ```
   127.0.0.1 minio
   ```
   3. create a bucket in minio in public
   4. create an access key
   5. connect the bucket to Label Studio
   6. see the config ![alt text](<Screenshot from 2025-04-28 15-33-18.png>)
   7. sync ls to minio
2. Run Jobs to sync mongo & redis
3. Open the frontend to test the captcha

:::info
if you have any problems i refer you to the [doc](https://labelstud.io/guide/storage.html#Troubleshooting)
It's also recommended to use separate buckets for each project to avoid data conflicts.
:::

if you get an error on jwt or id not found it because the captcha base this auth on jwt.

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
