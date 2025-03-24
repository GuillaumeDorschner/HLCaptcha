# PopUp Def Captcha

This is the module for a Captcha

## Getting Started

Use the captcha composent:

```tsx
<Captcha />
```

Captcha have a callback function

```tsx
{
  showCaptcha && (
    <Captcha
      onResult={(status) => {
        if (status === 'success') {
        } else {
        }
      }}
    />
  );
}
```

## Info for dev

I'm using shacdn and raduix for the component and tailwind for the css.
