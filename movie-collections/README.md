# MovieCollections

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.9.

## API key setup

This app uses [The Movie Database (TMDB)](https://www.themoviedb.org/) API. You need a TMDB API Read Access Token before the app can fetch data.

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/signup).
2. Go to [Settings → API](https://www.themoviedb.org/settings/api) and request an API key.
3. Copy the **API Read Access Token** (the long JWT-style string, not the short v3 key).
4. Open [src/environments/environment.ts](src/environments/environment.ts) and replace `YOUR_API_KEY_HERE` with your token:

   ```ts
   export const environment = {
     production: false,
     apiKey: 'your-tmdb-read-access-token',
   };
   ```

5. For local development, also update [src/environments/environment.development.ts](src/environments/environment.development.ts) the same way.

The token is attached as an `Authorization: Bearer <token>` header by [api-key-interceptor.ts](src/app/core/interceptors/api-key-interceptor.ts) on every outgoing HTTP request.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
