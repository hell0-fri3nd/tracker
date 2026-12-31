import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const finances = "app/(protected)/(portal)/(finances)";

const domains = [
  { name: "audit", folder: "app/(protected)/audit" },
  { name: "auth", folder: "app/(auth)" },
  ...["wallets", "budgets", "transactions", "insights", "settings"].map((name) => ({
    name,
    folder: `${finances}/${name}`,
  })),
];

const escapeBrackets = (text) => text.replace(/[()[\]]/g, "\\$&");

const pageFiles = [
  "app/**/{page,layout,loading,error,not-found}.tsx",
  `${escapeBrackets(`${finances}/transactions/[budget]`)}/*.{ts,tsx}`,
];

const domainNames = domains.map(({ name }) => name).join("|");

const relativeDomains = {
  regex: `^(\\.\\./)+(\\(portal\\)/)?(\\(?finances\\)?/)?(${domainNames})(/|$)`,
  message: "Import another domain by its full @/app path.",
};

const screenFiles = {
  regex: `^@/${escapeBrackets(finances)}/[^/]+/(?!interface$|([^/]+/)?(components|lib)/[^/]+$)`,
  message: "Screens use only a domain's interface, components and lib.",
};

const privateFiles = {
  regex: `^(${domains.map(({ folder }) => escapeBrackets(`@/${folder}`)).join("|")})/(?!interface$)`,
  message: "Import another domain only through its interface.",
};

const domainBoundaries = domains.map(({ folder }, index) => {
  const laterDomains = domains.slice(index + 1);
  const wrongDirection = {
    regex: `^(${laterDomains.map((later) => escapeBrackets(`@/${later.folder}`)).join("|")})/`,
    message: "This domain comes later in the dependency order.",
  };

  return {
    files: [`${escapeBrackets(folder)}/**/*.{ts,tsx}`],
    ignores: pageFiles,
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            privateFiles,
            relativeDomains,
            ...(laterDomains.length > 0 ? [wrongDirection] : []),
          ],
        },
      ],
    },
  };
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [screenFiles, relativeDomains] }],
    },
  },
  ...domainBoundaries,
  {
    files: ["lib/**/*.ts", "stores/**/*.ts", "components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/app/**"],
              message: "Shared code never depends on a domain.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "app/contract.d.ts",
    "migrations/**",
  ]),
]);

export default eslintConfig;
