# Troubleshooting Guide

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
