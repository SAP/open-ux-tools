export {};

declare module 'i18next' {
    interface CustomTypeOptions {
        // Disable strict interpolation checks so t() remains directly assignable to
        // (key: string, opts?: TOptions) => string without a double cast.
        // None of the packages in this monorepo use typed resource maps, so the
        // stricter overloads added in i18next v27 provide no benefit here.
        strictInterpolationChecks: false;
    }
}
