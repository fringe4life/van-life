import type { RouteConfig } from "@react-router/dev/routes";
import { index, layout, prefix, route } from "@react-router/dev/routes";

export default [
  layout("./routes/layout/layout.tsx", [
    index("./routes/public/home.tsx"),
    route("about", "./routes/public/about.tsx"),
    ...prefix("vans", [
      index("./routes/public/vans.tsx"),
      route(":vanSlug", "./routes/public/van-detail.tsx"),
    ]),
    layout("./routes/layout/auth-layout.tsx", [
      route("login", "./routes/auth/login.tsx"),
      route("signup", "./routes/auth/sign-up.tsx"),
    ]),
    layout("./routes/layout/host-layout.tsx", [
      ...prefix("host", [
        index("./routes/host/host.tsx"),
        route("rental-activity", "./routes/host/rental-activity.tsx"),
        route("wallet-activity", "./routes/host/wallet-activity.tsx"),
        route("review", "./routes/host/reviews.tsx"),
        ...prefix("rentals", [
          index("./routes/host/rentals/rentals.tsx"),
          route("rent/:vanSlug", "./routes/host/rentals/rental-detail.tsx"),
          route(
            "returnRental/:rentId",
            "./routes/host/rentals/return-rental.tsx"
          ),
        ]),
        ...prefix("vans", [
          index("./routes/host/host-vans.tsx"),
          route(":vanSlug", "./routes/host/vans/index.tsx", [
            index("./routes/host/vans/details.tsx"),
            route("pricing", "./routes/host/vans/pricing.tsx"),
            route("photos", "./routes/host/vans/photos.tsx"),
          ]),
        ]),
        route("*", "./routes/host/404.tsx"),
      ]),
    ]),
    route("*", "./routes/public/404.tsx"),
  ]),
  route("signout", "./routes/auth/sign-out.ts"),
  route("theme", "./routes/theme.ts"),
  route("/api/auth/*", "./routes/api/auth.ts"),
  route("robots.txt", "./routes/public/robots.txt.ts"),
  route("sitemap.xml", "./routes/public/sitemap.xml.ts"),
] satisfies RouteConfig;
