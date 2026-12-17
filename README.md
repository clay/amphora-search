# Amphora Search

Making it easier to use Elastic Search with Amphora

## Install

`$ npm install --save amphora-search`

## The Why

When dealing with component data we sometimes want to have feeds of data and that's where Elastic Search (ES) comes in. This module uses Amphora's plugin model to do three things:

1) Mange two internal indices: `sites` and `pages`
2) Expose a way for you, the implementer, to tap into data in the database and pass it to ES
3) Access a client-side endpoint to query ES

With this module you should be able to generate all the feeds your users and readers need.

## Requirements

- Node.js 26.12.1 or later.
- Amphora 8 (checked against 8.4.1): the plugin is called with `(router, storage, publish, sites)`.
- Elasticsearch 6.x. The client is set to the 6.8 API; the indices use the single `_doc` type.
- Redis, for the event bus Amphora publishes to (`CLAY_BUS_HOST`).

## Integration

Require `amphora-search` where you instantiate Amphora. Calling it sets up Elasticsearch (the client, and the indices, aliases and mappings it finds) and connects to the event bus. It resolves with the plugin you hand to Amphora, so do it _before_ Amphora is instantiated: your components may need the ES client during Amphora's bootstrap.

```javascript
const amphoraSearch = require('amphora-search');

amphoraSearch({
  // skipMappings: true,  // load no mappings: not ./search/mappings, and not the package's own pages, layouts, sites and users indices
  // skipHandlers: true   // do not load ./search/handlers
}).then(plugin => amphora({
  app,
  providers: ['apikey', amphoraProvider],
  sessionStore: redisStore,
  storage,
  eventBus,
  plugins: [plugin]
}));
```

Mappings are `.yml` files in `./search/mappings` (the file name is the index name) and handlers are `.js` files in `./search/handlers`, both relative to the working directory. The package manages the `sites`, `pages`, `layouts` and `users` indices itself.

### Environment variables

| Variable | |
| --- | --- |
| `ELASTIC_HOST` | The Elasticsearch URL. Required. |
| `ELASTIC_PREFIX` | Prefix for every index and alias name (`<prefix>_pages`), for feature branches and local development. |
| `CLAY_BUS_HOST` | Redis URL of the event bus, `redis://<host>[:<port>][/<db>]`. Required. |
| `CLAY_BUS_NAMESPACE` | Prefix of the bus channels. Defaults to `clay`. |
| `AMPHORA_SEARCH_UPDATE_LISTS` | `false` to stop this process from updating the `pages`, `layouts` and `users` indices from bus events. |
| `AMPHORA_SEARCH_PAGES_RETRY` | `retryOnConflict` for updates of the `pages` index. |

## What it exports

- `elastic`, `getInstance()`: the Elasticsearch wrapper (`put`, `update`, `batch`, `getDocument`, `existsDocument`, `del`, `query`, index and alias helpers) and the client itself.
- `helpers`, `filters`: what handlers use to turn the ops of a save event into documents (`convertRedisBatchtoElasticBatch`, `parseOpValue`, `normalizeOpValuesWithMapping`, `isPublished`, `filterRefs`...).
- `subscribe(topic[, filter])`, `on(topic, handler[, filter])`, `dispatch(topic, payload)`: events from Amphora (`save`, `saveMeta`, `publishPage`...). `subscribe` returns a Highland stream and is deprecated in favour of `on`.
- `indexWithPrefix`, `stripPrefix`.

## How to use

Once instantiated Amphora Search will begin managing it's own internal indices, but it also allows for the creation of ES indices, aliases, mappings and queries that fit in with the Amphora data flow. For more details on how to do this and more details on instantiation be sure to read the Wiki.

- Instantiation Details
- Creating an index
- Available helpers and filters
- Querying an index

## Contributing

Want a feature or find a bug? Create an issue or a PR and someone will get on it.
