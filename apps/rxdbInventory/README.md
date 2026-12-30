# Application source

`Feed.mjs` owns the RxDB session; `QuoteProjection.mjs` forwards committed row notifications to each independent view. The DockWorkspace moves the actual native pane. Generated `sdk.mjs` is built from the root `client.mjs`, never committed.
