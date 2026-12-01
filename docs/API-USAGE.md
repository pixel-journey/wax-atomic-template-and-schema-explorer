# API usage

Format and mint rules stay offline in `src/` and `examples/schemaFormats.ts`. Live data is AtomicAssets schemas and templates.

```http
GET https://wax.api.atomicassets.io/atomicassets/v1/schemas?collection_name=pixeljourney&limit=30
GET https://wax.api.atomicassets.io/atomicassets/v1/templates?collection_name=pixeljourney&limit=24&order=desc&sort=created
```

`limit` above 100 is refused. Custom origin: `https` only, no path. One known Atomic host; type another if it fails.
