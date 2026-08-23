import boundaries from "eslint-plugin-boundaries";
import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";

/** @type {import("eslint").Linter.FlatConfig[]} */
export default [
    {
        files: ["database/**/*.ts"],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                project: "./tsconfig.json",
            },
        },
        plugins: {
            "@typescript-eslint": tsPlugin,
        },
        rules: {
            ...tsPlugin.configs.recommended.rules,
        },
    },
    {
        files: ["api/src/**/*.ts"],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                project: "./tsconfig.json",
            },
        },
        plugins: {
            "@typescript-eslint": tsPlugin,
            boundaries,
        },
        settings: {
            "boundaries/elements": [
                { type: "database", pattern: "database/*" },
                { type: "shared", pattern: "api/src/shared/*" },
                { type: "auth", pattern: "api/src/auth/*" },
                { type: "links", pattern: "api/src/links/*" },
                { type: "app", pattern: "api/src/index.ts" },
            ],
        },
        rules: {
            ...tsPlugin.configs.recommended.rules,
            "boundaries/element-types": [
                "error",
                {
                    default: "disallow",
                    rules: [
                        { from: "app", allow: ["auth", "links", "shared", "database"] },
                        { from: "auth", allow: ["shared", "database"] },
                        { from: "links", allow: ["shared", "database"] },
                        { from: "shared", allow: ["shared"] },
                        { from: "database", allow: ["database"] },
                    ],
                },
            ],
        },
    },
];
