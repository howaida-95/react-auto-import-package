/**
 * Ready-made `project.modules` maps for data libraries.
 * These are not JSX "resolvers" — use with `reactAutoImportVite({ project: { modules: mergeModules(...) } })`.
 *
 * Peers (install in your app as needed): `@tanstack/react-query`, `@reduxjs/toolkit`, `react-redux`, `swiper`.
 */

/**
 * Merge multiple `project.modules`-style maps (same package key → combined, de-duplicated).
 */
export function mergeModules(
  ...parts: Array<Record<string, string[] | readonly string[]>>
): Record<string, string[]> {
  const out: Record<string, string[]> = {};

  for (const part of parts) {
    for (const [pkg, names] of Object.entries(part)) {
      const list = names.map(String);
      out[pkg] = out[pkg] ? [...out[pkg], ...list] : [...list];
    }
  }

  for (const pkg of Object.keys(out)) {
    out[pkg] = [...new Set(out[pkg])];
  }

  return out;
}

/** TanStack Query v5 — common hooks and types entry points */
export const modulesTanStackQuery: Record<string, string[]> = {
  "@tanstack/react-query": [
    "useQuery",
    "useQueries",
    "useMutation",
    "useInfiniteQuery",
    "useSuspenseQuery",
    "useSuspenseInfiniteQuery",
    "useQueryClient",
    "QueryClient",
    "QueryClientProvider",
    "QueryErrorResetBoundary",
    "useIsFetching",
    "useIsMutating",
    "useMutationState",
    "dehydrate",
    "hydrate",
    "keepPreviousData"
  ]
};

/** Redux Toolkit — common APIs */
export const modulesReduxToolkit: Record<string, string[]> = {
  "@reduxjs/toolkit": [
    "configureStore",
    "createSlice",
    "createAsyncThunk",
    "createListenerMiddleware",
    "createEntityAdapter",
    "combineReducers",
    "createDraftSafeSelector",
    "current",
    "isAnyOf",
    "isAllOf",
    "isPending",
    "isRejected",
    "isFulfilled",
    "isRejectedWithValue",
    "prepareAutoBatched"
  ]
};

/** react-redux — bindings used with RTK */
export const modulesReactRedux: Record<string, string[]> = {
  "react-redux": [
    "Provider",
    "useDispatch",
    "useSelector",
    "useStore",
    "shallowEqual",
    "batch",
    "connect"
  ]
};

/**
 * Swiper 11+ — React components and feature modules.
 * Use with `project.libraryModules: { swiper: true }` (install `swiper` in the app).
 */
export const modulesSwiper: Record<string, string[]> = {
  "swiper/react": ["Swiper", "SwiperSlide", "useSwiper", "useSwiperSlide"],
  "swiper/modules": [
    "A11y",
    "Autoplay",
    "Controller",
    "EffectCards",
    "EffectCoverflow",
    "EffectCreative",
    "EffectCube",
    "EffectFade",
    "EffectFlip",
    "FreeMode",
    "Grid",
    "HashNavigation",
    "History",
    "Keyboard",
    "Manipulation",
    "Mousewheel",
    "Navigation",
    "Pagination",
    "Parallax",
    "Scrollbar",
    "Thumbs",
    "Virtual",
    "Zoom"
  ]
};

/** Merged map: TanStack Query + RTK + react-redux */
export const modulesDataStack = mergeModules(
  modulesTanStackQuery,
  modulesReduxToolkit,
  modulesReactRedux
);
