# Troubleshooting Guide

## Development Deployment

### Redis Connection Error

**Error message (on macOS):**

```shell
[ioredis] Unhandled error event: Error: connect ECONNREFUSED 127.0.0.1:6379
    at TCPConnectWrap.afterConnect [as oncomplete] (node:net:1636:16)
```

**Cause:** Docker Desktop for macOS runs inside a virtual machine and does not support `network_mode: host`.

**Resolution:**

1. Remove or comment out the `network_mode: 'host'` setting in your `docker-compose.yml`:

   ```yaml
   services:
     app:
       # network_mode: 'host'
       ...
   ```

2. Alternatively, enable **Host Networking** in Docker Desktop (Settings → Experimental Features → **Enable host networking**) and restart Docker Desktop.

### Permission of no such data

This certainly means docker still has volumes from the previous run, so your redis and database still have task that don't existe, you can remove them with:

```bash
docker volume rm $(docker volume ls -q)
```

## MinIO

If you have any problems, refer to the [official documentation](https://labelstud.io/guide/storage.html#Troubleshooting).  
It's also recommended to use separate buckets for each project to avoid data conflicts.

## JWT

If you get an error such as “No JWT token found in cookies” it's because the CAPTCHA system uses JWT-based authentication.

You need to:

- Add a valid JWT.
- Visit [https://jwt.io/](https://jwt.io/) to generate one.
- Set a cookie named `access_token` with the generated token.

|  Name        | Value              | Domain         | Path | Secure | HttpOnly |
| ------------ | ------------------ | -------------- | ---- | ------ | -------- |
| access_token | your-generated-jwt | yourdomain.com | /    |        |          |

Then, configure your environment variables accordingly:

```env
GETID=JWT
OIDC_SECRET=a-string-secret-at-least-256-bits-long # or the secret from jwt.io
```
