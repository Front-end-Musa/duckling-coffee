import {
  bootstrapApplication,
  BootstrapContext,
} from "@angular/platform-browser";
import { provideServerRendering, withRoutes, RenderMode } from "@angular/ssr";
import { App, config } from "./app/app";
export default (context: BootstrapContext) =>
  bootstrapApplication(
    App,
    {
      providers: [
        ...config.providers,
        provideServerRendering(
          withRoutes([{ path: "**", renderMode: RenderMode.Prerender }]),
        ),
      ],
    },
    context,
  );
