# PopUp Def Captcha

This is the **React TypeScript** frontend Composent for the Captcha system. It provides a customizable pop-up component that embeds labeling tasks via Label Studio Frontend (deprecated front in futur move to the new see the [label studio documentation](https://labelstud.io/guide/frontend.html)). Designed for easy integration into any React app.

## Getting Started

The current frontend is a Next.js app that use use as a demo example for the captcha component there is the example of use:

- Default

  ```tsx
  <Captcha />
  ```

- full featured with example:

  ```tsx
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

## Info for dev

I'm using shacdn and raduix for the component and tailwind for the css.

## License

See the [LICENSE](../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
