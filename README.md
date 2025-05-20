<div style="display: flex; justify-content: center; align-items: center; width: 500px; margin: 0 auto;">
    <img src="./docs/MinARM.png" width="100" style="align-self: center;">
    <div style="padding: 20px; text-align: left;">
        <h1 style="font-size: 30px;">Captcha</h3>
        <h2 style="font-size: 16px;">Guillaume Dorschner</h3>
    </div>
</div>

<!-- TODO: pass postgres for labelstudio https://labelstud.io/guide/storedata#PostgreSQL-database -->

The Captcha Labeling System is a project designed to integrate a CAPTCHA-like labeling system inspired by reCAPTCHA. Users complete annotation tasks via Label Studio, displayed in a pop-up. This system is designed to be user-friendly to install and use (see installation)[##Installation], for developers see the [Technical Design System](./docs/Technical%20Design%20System.md). The sytem aggregates annotations to compute ground truth values based on ODD consensus base on crowdfunding.

## Demo

## Getting Started

to use the captcha you need to setup the service, then install the npm package `@captcha/captcha` in your project.

To Deploy this system there are 2 approaches:

- [Docker Compose](###Docker-Compose), for local development
- [Kubernetes](###Kubernetes), for production

All the cukstom images are using [distroless images](https://github.com/GoogleContainerTools/distroless?tab=readme-ov-file#distroless-container-images) to reduce size and increase security.

### Docker-Compose

the env variables are stored in a `.env` file, you can use the `.env.example` file as a template.

you will need docker and docker-compose installed on your machine
for dev:

- Python
- Pipfile
- NodeJS
- pnpm

basic simple launch:

```bash
docker compose up
```

If you want to dev on specific service, you will need to comment the services in the `compose.yml` file. and run it with separately (don't forget to source the `source .env` file before running the service).

### Kubernetes

<!-- # TODO: in the future dev on kubernetes to test kubernetes approche | Best way to develop is to use Kubernetes with Skaffold, allows you to deploy all the services in a local cluster with hot reload -->

the env variables needed are stored in `.env.example` file, you can use it as a template.

- Docker
- Minikube or kind
- kubectl
- Helm

The process is trivial you will deploy a helm chart with the following command:

```bash
helm install captcha ./helm/captcha --set image.tag=latest
```

## Integraion inside you project/website

You will need to install the npm package `@captcha/captcha` in your project.

```bash
npm install @captcha/captcha
```

Then you can use the component in your project:

```js
/**
 * @component Captcha
 * @param {Object} props - Component props
 * @param {string} props.title - Title of the dialog
 * @param {string} props.description - Description text
 * @param {function} props.onResult - Callback for captcha result: (status: 'success' | 'phone' | 'error') => void
 * @param {function} props.onTaskComplete - Callback with annotation data when task is completed: (data: any) => void
 */

// Example usage:
import { Captcha } from '@captcha/captcha';

function MyPage() {
  const handleCaptchaResult = (status) => {
    if (status === 'success') {
      console.log('Captcha completed successfully');
    } else if (status === 'phone') {
      console.log('Phone verification required');
    } else {
      console.log('Error completing captcha');
    }
  };

  const handleTaskComplete = (annotationData) => {
    console.log('Task completed with data:', annotationData);
  };

  return (
    <div>
      <h1>My Website</h1>
      <Captcha
        title="Verify you're human"
        description="Please complete this quick task to continue"
        onResult={handleCaptchaResult}
        onTaskComplete={handleTaskComplete}
      />
    </div>
  );
}
```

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
8. Run Jobs to sync mongo & redis
9. Open the frontend to test the captcha

:::info
if you have any problems i refer you to the [doc](https://labelstud.io/guide/storage.html#Troubleshooting)
It's also recommended to use separate buckets for each project to avoid data conflicts.
:::

if you get an error on jwt or id not found it because the captcha base this auth on jwt.

Open [http://your-domain:80](http://your-domain:80) with your browser to see the result.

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
